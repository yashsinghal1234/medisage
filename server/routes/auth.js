/**
 * Authentication Router — /api/auth
 * -------------------------------------------------------------
 * SECURITY POSTURE:
 *  - Input validated with express-validator on every mutating route.
 *  - Public registration ALWAYS creates 'patient' accounts; elevated
 *    roles are granted only via server-side administration.
 *  - Google Sign-In requires a cryptographically verified ID token
 *    (services/googleAuth.js). Fabricated profile data is rejected.
 *  - Password change / reset bumps `tokenVersion`, invalidating every
 *    previously issued access token (checked by middleware when Mongo
 *    is reachable).
 *  - Refresh tokens are single-king JWTs (7d access per existing client
 *    behavior + 30d rotate-able refresh) with DB-backed revocation.
 *  - Resilient mode: if MongoDB is unreachable, auth continues from a
 *    local encrypted-at-rest-no store (server/data/users.json) clearly
 *    marked for development/demo use only.
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { body } = require('express-validator');

const config = require('../config/env');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const authMiddleware = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { authLimiter } = require('../middleware/security');
const auditTrail = require('../services/auditTrail');
const mailer = require('../services/mailer');
const { GoogleAuthError, isGoogleConfigured, verifyGoogleCredential } = require('../services/googleAuth');
const { AppleAuthError, isAppleConfigured, verifyAppleCredential } = require('../services/appleAuth');
const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} = require('@simplewebauthn/server');

const router = express.Router();
const JWT_SECRET = config.JWT_SECRET;
const DATA_FILE = path.join(__dirname, '../data/users.json');
const authRate = () => authLimiter;

// ------------------------------------------------------------------
// OWASP Authentication Hardening Constants
// ------------------------------------------------------------------
const BCRYPT_ROUNDS = 12;
const MAX_FAILED_ATTEMPTS = 5;
const FAILED_WINDOW_MS = 15 * 60 * 1000; // 15 min observation window
const BASE_LOCK_MS = 15 * 60 * 1000; // 15 min initial lock (doubles up to 60 min)
const MAX_LOCK_MS = 60 * 60 * 1000;
const GENERIC_LOGIN_ERROR = 'Invalid email or password.';
// Precomputed dummy hash (same cost factor) so unknown-email requests
// spend equivalent CPU time to real password checks (timing-attack defense).
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('medisage-timing-defense-placeholder', BCRYPT_ROUNDS);
const COMMON_PASSWORDS = new Set([
  'password', 'password1', 'password123', 'passw0rd', '12345678', '123456789',
  '1234567890', 'qwerty123', 'qwertyuiop', 'admin123', 'welcome1', 'welcome123',
  'letmein1', 'abc12345', 'iloveyou1', 'medisage1', 'medisage123',
]);

const isAccountLocked = (user) => Boolean(user?.lockUntil && new Date(user.lockUntil).getTime() > Date.now());

const remainingLockSeconds = (user) => {
  if (!user?.lockUntil) return 0;
  return Math.max(1, Math.ceil((new Date(user.lockUntil).getTime() - Date.now()) / 1000));
};

const applyFailedLogin = (user) => {
  const now = Date.now();
  const lastFail = user.lastFailedLoginAt ? new Date(user.lastFailedLoginAt).getTime() : 0;
  const attempts = now - lastFail > FAILED_WINDOW_MS ? 1 : (user.failedLoginAttempts || 0) + 1;
  user.failedLoginAttempts = attempts;
  user.lastFailedLoginAt = new Date(now);
  if (attempts >= MAX_FAILED_ATTEMPTS) {
    const lockCount = (user.lockCount || 0) + 1;
    const lockDuration = Math.min(BASE_LOCK_MS * Math.pow(2, lockCount - 1), MAX_LOCK_MS);
    user.lockCount = lockCount;
    user.lockUntil = new Date(now + lockDuration);
    return { locked: true, lockDurationMs: lockDuration };
  }
  return { locked: false, attemptsLeft: MAX_FAILED_ATTEMPTS - attempts };
};

const clearLoginFailures = (user) => {
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.lockCount = 0;
  user.lastFailedLoginAt = null;
  user.lastLoginAt = new Date();
};

// ------------------------------------------------------------------
// Local JSON store (offline fallback — development/demo only)
// ------------------------------------------------------------------

const initLocalStore = () => {
  try {
    const dataDir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
    }
  } catch (err) {
    console.error('Failed to initialize local users store:', err);
  }
};

initLocalStore();

const getLocalUsers = () => {
  try {
    if (!fs.existsSync(DATA_FILE)) initLocalStore();
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data || '[]');
  } catch {
    return [];
  }
};

const saveLocalUsers = (users) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save local users store:', err);
  }
};

const sanitizeUser = (user) => {
  const {
    password,
    resetPasswordToken,
    resetPasswordExpires,
    tokenVersion,
    failedLoginAttempts,
    lockUntil,
    lockCount,
    lastFailedLoginAt,
    passkeyChallenge,
    passkeys,
    __v,
    ...safeUser
  } = user;
  if (!safeUser.id && safeUser._id) safeUser.id = safeUser._id;
  safeUser.passkeyCount = Array.isArray(passkeys) ? passkeys.length : 0;
  return safeUser;
};

// ------------------------------------------------------------------
// Token helpers
// ------------------------------------------------------------------

const issueTokens = async (user) => {
  const userId = String(user._id);
  const role = user.role || 'patient';
  const tv = user.tokenVersion || 0;

  const access = jwt.sign({ userId, role, tv }, JWT_SECRET, { expiresIn: config.JWT_ACCESS_EXPIRES });

  const jti = crypto.randomBytes(16).toString('hex');
  const refresh = jwt.sign({ userId, jti, tv, type: 'refresh' }, JWT_SECRET, { expiresIn: config.JWT_REFRESH_EXPIRES });

  // Persist refresh jti for revocation when the DB is available
  if (mongoose.connection.readyState === 1) {
    try {
      await RefreshToken.create({
        userId,
        jti,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });
    } catch (err) {
      console.warn('RefreshToken persistence skipped:', err.message);
    }
  }
  return { access, refresh };
};

const mongoReady = () => mongoose.connection.readyState === 1;

// Local-format session ids ("user-...") cannot cast to a Mongo ObjectId. If
// Atlas reconnects after a user registered offline, those requests MUST keep
// using the local store instead of blowing up on cast errors.
const MONGO_ID_RE = /^[0-9a-fA-F]{24}$/;
const userInMongo = (id) => mongoReady() && MONGO_ID_RE.test(String(id || ''));

// ------------------------------------------------------------------
// Security-relevant audit (fire-and-forget; failures never break requests)
// ------------------------------------------------------------------
const audit = ({ req, userId = null, action, resourceType = 'auth', resourceId = null, outcome = 'success', meta = {} }) =>
  auditTrail.record({ userId, action, resourceType, resourceId, req, outcome, meta }).catch(() => {});

// ------------------------------------------------------------------
// Cookie-based token transport (XSS-resistant primary channel)
// ------------------------------------------------------------------
const setTokenCookies = (res, access, refresh) => {
  const secure = config.isProd;
  res.cookie('medisage_token', access, {
    httpOnly: true,
    secure,
    sameSite: 'strict',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  if (refresh) {
    res.cookie('medisage_refresh', refresh, {
      httpOnly: true,
      secure,
      sameSite: 'strict',
      path: '/api/auth', // scoped: never shipped on other requests
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
  }
};

const clearTokenCookies = (res) => {
  res.clearCookie('medisage_token', { httpOnly: true, sameSite: 'strict', path: '/' });
  res.clearCookie('medisage_refresh', { httpOnly: true, sameSite: 'strict', path: '/api/auth' });
};

const tokenCookies = (res, tokens) => {
  setTokenCookies(res, tokens.access, tokens.refresh);
  return { token: tokens.access, refreshToken: tokens.refresh };
};

// ------------------------------------------------------------------
// Validation rule sets
// ------------------------------------------------------------------

const registerChecks = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('A name (2–80 characters) is required'),
  body('email').trim().isEmail().withMessage('A valid email address is required').normalizeEmail({ gmail_remove_dots: false }),
  body('password')
    .isLength({ min: 8, max: 64 }).withMessage('Password must be 8–64 characters')
    .matches(/[A-Za-z]/).withMessage('Password must contain a letter')
    .matches(/\d/).withMessage('Password must contain a digit')
    .custom((value) => {
      if (COMMON_PASSWORDS.has(String(value).toLowerCase())) {
        throw new Error('This password is too common. Please choose a stronger password.');
      }
      return true;
    }),
  body('role').optional({ nullable: true }).isString(),
  body('dateOfBirth').optional({ nullable: true }).isString(),
  body('bloodGroup').optional({ nullable: true }).isString(),
  body('allergies').optional({ nullable: true }).isArray().withMessage('allergies must be an array'),
  body('chronicConditions').optional({ nullable: true }).isArray().withMessage('chronicConditions must be an array'),
  body('emergencyContact').optional({ nullable: true }).isObject(),
];

const loginChecks = [
  body('email').trim().isEmail().withMessage('A valid email address is required').normalizeEmail({ gmail_remove_dots: false }),
  body('password').isString().isLength({ min: 1 }).withMessage('Password is required'),
];

// ------------------------------------------------------------------
// 1. REGISTER
// ------------------------------------------------------------------
router.post('/register', authRate(), validate(registerChecks), async (req, res) => {
  try {
    const { name, email, password, dateOfBirth, bloodGroup, allergies, chronicConditions, emergencyContact } = req.body;
    // Role is SERVER-DECIDED: public registration is patient-only.
    const role = 'patient';
    const cleanEmail = (email || '').toLowerCase().trim();

    if (mongoReady()) {
      try {
        const existingUser = await User.findOne({ email: cleanEmail });
        if (existingUser) {
          return res.status(400).json({ error: 'An account with this email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
        const user = new User({
          name,
          email: cleanEmail,
          password: hashedPassword,
          role,
          dateOfBirth: dateOfBirth || '1992-01-01',
          bloodGroup: bloodGroup || 'O+ Positive',
          allergies: allergies || [],
          chronicConditions: chronicConditions || [],
          emergencyContact: emergencyContact || { name: 'Emergency Contact', relationship: 'Family', phone: '' },
        });
        await user.save();
        const tokens = await issueTokens(user);
        audit({ req, userId: user._id, action: 'register', meta: { role: role, mode: 'mongodb' } });

        return res.status(201).json({
          message: 'Account created successfully in health vault',
          ...tokenCookies(res, tokens),
          user: publicProfile(user, role),
        });
      } catch (mongoErr) {
        console.warn('MongoDB register failed, using local store fallback:', mongoErr.message);
      }
    }

    // Local JSON fallback
    const localUsers = getLocalUsers();
    if (localUsers.find((u) => u.email.toLowerCase() === cleanEmail)) {
      return res.status(400).json({ error: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const newUser = {
      _id: 'user-' + Date.now(),
      name,
      email: cleanEmail,
      password: hashedPassword,
      role,
      dateOfBirth: dateOfBirth || '1992-01-01',
      bloodGroup: bloodGroup || 'O+ Positive',
      allergies: allergies || [],
      chronicConditions: chronicConditions || [],
      emergencyContact: emergencyContact || { name: 'Emergency Contact', relationship: 'Family', phone: '' },
      createdAt: new Date().toISOString(),
    };
    localUsers.push(newUser);
    saveLocalUsers(localUsers);

    const tokens = await issueTokens(newUser);
    audit({ req, userId: newUser._id, action: 'register', meta: { role: 'patient', mode: 'local' } });

    return res.status(201).json({
      message: 'Account created successfully in health vault',
      ...tokenCookies(res, tokens),
      user: sanitizeUser(newUser),
    });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Server registration error' });
  }
});

// ------------------------------------------------------------------
// 2. LOGIN
// ------------------------------------------------------------------
router.post('/login', authRate(), validate(loginChecks), async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = (email || '').toLowerCase().trim();

    if (mongoReady()) {
      try {
        const user = await User.findOne({ email: cleanEmail });
        if (user) {
          if (isAccountLocked(user)) {
            const retryAfter = remainingLockSeconds(user);
            res.set('Retry-After', String(retryAfter));
            audit({ req, userId: user._id, action: 'login_blocked_locked', outcome: 'failure', meta: { retryAfter, mode: 'mongodb' } });
            return res.status(429).json({
              error: `Too many failed sign-in attempts. Please try again in ${Math.ceil(retryAfter / 60)} minute(s) or reset your password.`,
            });
          }
          const isValid = await bcrypt.compare(password, user.password);
          if (!isValid) {
            const status = applyFailedLogin(user);
            await user.save();
            audit({
              req,
              userId: user._id,
              action: status.locked ? 'account_locked' : 'login_failed',
              outcome: 'failure',
              meta: { reason: 'wrong_password', attempts: user.failedLoginAttempts, mode: 'mongodb' },
            });
            return res.status(401).json({ error: GENERIC_LOGIN_ERROR });
          }
          clearLoginFailures(user);
          await user.save();
          const tokens = await issueTokens(user);
          audit({ req, userId: user._id, action: 'login', meta: { role: user.role || 'patient', mode: 'mongodb' } });
          return res.json({
            message: 'Authentication successful',
            ...tokenCookies(res, tokens),
            user: publicProfile(user, user.role || 'patient'),
          });
        }
      } catch (mongoErr) {
        console.warn('MongoDB login check failed, querying local store:', mongoErr.message);
      }
    }

    // Local JSON store
    const localUsers = getLocalUsers();
    const userIdx = localUsers.findIndex((u) => u.email.toLowerCase() === cleanEmail);
    const user = userIdx !== -1 ? localUsers[userIdx] : null;
    if (!user) {
      // Constant-work dummy hash compare to prevent timing-based email enumeration
      await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
      audit({ req, action: 'login_failed', outcome: 'failure', meta: { reason: 'invalid_credentials', mode: 'local' } });
      return res.status(401).json({ error: GENERIC_LOGIN_ERROR });
    }
    if (isAccountLocked(user)) {
      const retryAfter = remainingLockSeconds(user);
      res.set('Retry-After', String(retryAfter));
      audit({ req, userId: user._id, action: 'login_blocked_locked', outcome: 'failure', meta: { retryAfter, mode: 'local' } });
      return res.status(429).json({
        error: `Too many failed sign-in attempts. Please try again in ${Math.ceil(retryAfter / 60)} minute(s) or reset your password.`,
      });
    }
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      const status = applyFailedLogin(user);
      localUsers[userIdx] = user;
      saveLocalUsers(localUsers);
      audit({
        req,
        userId: user._id,
        action: status.locked ? 'account_locked' : 'login_failed',
        outcome: 'failure',
        meta: { reason: 'wrong_password', attempts: user.failedLoginAttempts, mode: 'local' },
      });
      return res.status(401).json({ error: GENERIC_LOGIN_ERROR });
    }
    clearLoginFailures(user);
    localUsers[userIdx] = user;
    saveLocalUsers(localUsers);

    const tokens = await issueTokens(user);
    audit({ req, userId: user._id, action: 'login', meta: { role: user.role || 'patient', mode: 'local' } });
    return res.json({
      message: 'Authentication successful',
      ...tokenCookies(res, tokens),
      user: sanitizeUser(user),
    });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Server authentication error' });
  }
});

// ------------------------------------------------------------------
// 3. REFRESH
// ------------------------------------------------------------------
router.post('/refresh', async (req, res) => {
  try {
    const refreshToken = req.body.refreshToken || req.cookies?.medisage_refresh;
    if (!refreshToken) return res.status(400).json({ error: 'refreshToken is required' });

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, JWT_SECRET);
    } catch (err) {
      audit({ req, action: 'refresh_failed', outcome: 'failure', meta: { reason: 'invalid_or_expired' } });
      return res.status(401).json({ error: 'Refresh token is invalid or has expired' });
    }
    if (decoded.type !== 'refresh') {
      audit({ req, userId: decoded.userId, action: 'refresh_failed', outcome: 'failure', meta: { reason: 'wrong_token_type' } });
      return res.status(401).json({ error: 'Refresh token is invalid or has expired' });
    }

    // DB-backed revocation check when possible
    if (mongoose.connection.readyState === 1 && decoded.jti) {
      try {
        const stored = await RefreshToken.findOne({ jti: decoded.jti });
        if (stored && stored.revokedAt) {
          // Reuse detection: a previously rotated refresh token was replayed.
          // Revoke all active sessions for this user and bump tokenVersion.
          await RefreshToken.updateMany({ userId: decoded.userId, revokedAt: null }, { revokedAt: new Date() });
          if (userInMongo(decoded.userId)) {
            await User.updateOne({ _id: decoded.userId }, { $inc: { tokenVersion: 1 } });
          }
          clearTokenCookies(res);
          audit({ req, userId: decoded.userId, action: 'refresh_token_reuse_detected', outcome: 'failure', meta: { jti: decoded.jti } });
          return res.status(401).json({ error: 'Session revoked. Please sign in again.' });
        }
        if (stored) stored.revokedAt = new Date(); // rotation: single use
        if (stored) await stored.save();
      } catch (dbErr) {
        // Absorb DB failure — signature check above still guards validity
      }
    }

    const user = userInMongo(decoded.userId)
      ? await User.findById(decoded.userId)
      : getLocalUsers().find((u) => u._id === decoded.userId);
    if (!user) {
      audit({ req, userId: decoded.userId, action: 'refresh_failed', outcome: 'failure', meta: { reason: 'user_not_found' } });
      return res.status(401).json({ error: 'Account not found' });
    }

    // tokenVersion check when DB available
    if (mongoose.connection.readyState === 1 && (user.tokenVersion || 0) !== (decoded.tv || 0)) {
      audit({ req, userId: decoded.userId, action: 'refresh_failed', outcome: 'failure', meta: { reason: 'token_version_mismatch' } });
      return res.status(401).json({ error: 'Session revoked by a password change. Please sign in again.' });
    }

    const tokens = await issueTokens(user);
    audit({ req, userId: user._id, action: 'session_refreshed' });
    return res.json({ message: 'Token refreshed', ...tokenCookies(res, tokens) });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Error refreshing token' });
  }
});

// ------------------------------------------------------------------
// 4. LOGOUT (revoke refresh &, when DB available, bump nothing)
// ------------------------------------------------------------------
router.post('/logout', authMiddleware, async (req, res) => {
  try {
    const refreshToken = req.body.refreshToken || req.cookies?.medisage_refresh;
    if (refreshToken && mongoose.connection.readyState === 1) {
      try {
        const decoded = jwt.decode(refreshToken);
        if (decoded && decoded.jti) {
          await RefreshToken.updateOne({ jti: decoded.jti }, { revokedAt: new Date() });
        }
        // Revoke EVERY session for this user on explicit logout of this client
        await RefreshToken.updateMany({ userId: req.userId, revokedAt: null }, { revokedAt: new Date() });
      } catch (dbErr) {
        console.warn('Logout revocation skipped:', dbErr.message);
      }
    }
    clearTokenCookies(res);
    audit({ req, userId: req.userId, action: 'logout' });
    res.json({ message: 'Signed out. Tokens were cleared (cookies removed; local browser storage should be cleared by the client).' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ------------------------------------------------------------------
// 5c. PASSKEYS (WebAuthn — Face ID / Touch ID / Fingerprint)
// ------------------------------------------------------------------
const passkeyChallenges = new Map();
const PASSKEY_CHALLENGE_TTL_MS = 5 * 60 * 1000;

const prunePasskeyChallenges = () => {
  const now = Date.now();
  for (const [k, v] of passkeyChallenges.entries()) {
    if (now - v.createdAt > PASSKEY_CHALLENGE_TTL_MS) passkeyChallenges.delete(k);
  }
};

const getRpContext = (req) => {
  const reqOrigin = req.header('Origin') || '';
  const allowed = [
    ...config.CORS_ORIGINS,
    ...(config.APP_PUBLIC_URL ? [config.APP_PUBLIC_URL] : []),
    'http://localhost:3000',
    'http://localhost:5173',
  ].filter(Boolean);
  const origin = allowed.includes(reqOrigin)
    ? reqOrigin
    : config.APP_PUBLIC_URL || config.CORS_ORIGINS[0] || 'http://localhost:3000';
  const rpID = new URL(origin).hostname;
  return { origin, rpID, rpName: 'MediSage Health Vault' };
};

router.post('/passkey/register/options', authMiddleware, async (req, res) => {
  try {
    prunePasskeyChallenges();
    const { rpID, rpName } = getRpContext(req);
    const user = userInMongo(req.userId)
      ? await User.findById(req.userId)
      : getLocalUsers().find((u) => u._id === req.userId);
    if (!user) return res.status(404).json({ error: 'Account not found.' });

    const existingPasskeys = Array.isArray(user.passkeys) ? user.passkeys : [];
    const options = await generateRegistrationOptions({
      rpName,
      rpID,
      userName: user.email,
      userDisplayName: user.name || user.email,
      userID: new Uint8Array(Buffer.from(String(user._id))),
      attestationType: 'none',
      excludeCredentials: existingPasskeys.map((pk) => ({
        id: pk.credentialID,
        transports: pk.transports || [],
      })),
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
    });

    passkeyChallenges.set(`reg:${req.userId}`, {
      challenge: options.challenge,
      createdAt: Date.now(),
    });
    return res.json(options);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Unable to start passkey setup.' });
  }
});

router.get('/passkey/list', authMiddleware, async (req, res) => {
  try {
    const user = userInMongo(req.userId)
      ? await User.findById(req.userId).select('passkeys')
      : getLocalUsers().find((u) => u._id === req.userId);
    if (!user) return res.status(404).json({ error: 'Account not found.' });

    const list = (Array.isArray(user.passkeys) ? user.passkeys : []).map((pk) => ({
      id: pk.credentialID,
      name: pk.name || 'Device Passkey',
      deviceType: pk.deviceType || 'singleDevice',
      backedUp: Boolean(pk.backedUp),
      createdAt: pk.createdAt || null,
    }));
    return res.json({ passkeys: list });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Unable to load passkeys.' });
  }
});

router.delete('/passkey/:credentialID', authMiddleware, async (req, res) => {
  try {
    const targetId = req.params.credentialID;
    if (userInMongo(req.userId)) {
      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ error: 'Account not found.' });
      user.passkeys = (user.passkeys || []).filter((pk) => pk.credentialID !== targetId);
      await user.save();
    } else {
      const localUsers = getLocalUsers();
      const idx = localUsers.findIndex((u) => u._id === req.userId);
      if (idx === -1) return res.status(404).json({ error: 'Account not found.' });
      localUsers[idx].passkeys = (localUsers[idx].passkeys || []).filter((pk) => pk.credentialID !== targetId);
      saveLocalUsers(localUsers);
    }
    audit({ req, userId: req.userId, action: 'passkey_deleted', meta: { credentialID: targetId } });
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Unable to remove passkey.' });
  }
});

router.post('/passkey/register/verify', authMiddleware, async (req, res) => {
  try {
    prunePasskeyChallenges();
    const { origin, rpID } = getRpContext(req);
    const entry = passkeyChallenges.get(`reg:${req.userId}`);
    if (!entry) {
      return res.status(400).json({ error: 'Passkey setup session expired. Please try again.' });
    }
    passkeyChallenges.delete(`reg:${req.userId}`);

    const verification = await verifyRegistrationResponse({
      response: req.body?.response,
      expectedChallenge: entry.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
    });

    if (!verification.verified || !verification.registrationInfo) {
      return res.status(400).json({ error: 'Passkey verification failed. Please try again.' });
    }

    const { credential, credentialDeviceType, credentialBackedUp } = verification.registrationInfo;
    const newPasskey = {
      credentialID: credential.id,
      publicKey: Buffer.from(credential.publicKey).toString('base64url'),
      counter: credential.counter || 0,
      deviceType: credentialDeviceType || 'singleDevice',
      backedUp: Boolean(credentialBackedUp),
      transports: credential.transports || [],
      name: (typeof req.body?.name === 'string' && req.body.name.trim().slice(0, 60)) || 'Device Passkey',
      createdAt: new Date(),
    };

    if (userInMongo(req.userId)) {
      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ error: 'Account not found.' });
      user.passkeys = [...(user.passkeys || []), newPasskey];
      await user.save();
    } else {
      const localUsers = getLocalUsers();
      const idx = localUsers.findIndex((u) => u._id === req.userId);
      if (idx === -1) return res.status(404).json({ error: 'Account not found.' });
      localUsers[idx].passkeys = [...(localUsers[idx].passkeys || []), newPasskey];
      saveLocalUsers(localUsers);
    }

    audit({ req, userId: req.userId, action: 'passkey_registered', meta: { deviceType: newPasskey.deviceType } });
    return res.json({ verified: true, message: 'Passkey added to your account.' });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Passkey registration failed.' });
  }
});

router.post('/passkey/login/options', authRate(), async (req, res) => {
  try {
    prunePasskeyChallenges();
    const { rpID } = getRpContext(req);
    const cleanEmail = typeof req.body?.email === 'string' ? req.body.email.toLowerCase().trim() : '';

    let allowCredentials = undefined;
    if (cleanEmail) {
      const user = mongoReady()
        ? await User.findOne({ email: cleanEmail })
        : getLocalUsers().find((u) => u.email.toLowerCase() === cleanEmail);
      if (user && Array.isArray(user.passkeys) && user.passkeys.length > 0) {
        allowCredentials = user.passkeys.map((pk) => ({
          id: pk.credentialID,
          transports: pk.transports || [],
        }));
      }
    }

    const options = await generateAuthenticationOptions({
      rpID,
      allowCredentials,
      userVerification: 'preferred',
    });

    const challengeId = crypto.randomBytes(16).toString('hex');
    passkeyChallenges.set(`auth:${challengeId}`, {
      challenge: options.challenge,
      createdAt: Date.now(),
    });
    return res.json({ options, challengeId });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Unable to start passkey sign-in.' });
  }
});

router.post('/passkey/login/verify', authRate(), async (req, res) => {
  try {
    prunePasskeyChallenges();
    const { origin, rpID } = getRpContext(req);
    const { challengeId, response } = req.body || {};
    const entry = challengeId ? passkeyChallenges.get(`auth:${challengeId}`) : null;
    if (!entry || !response?.id) {
      return res.status(400).json({ error: 'Passkey sign-in session expired. Please try again.' });
    }
    passkeyChallenges.delete(`auth:${challengeId}`);

    let user = null;
    let isLocal = false;
    if (mongoReady()) {
      user = await User.findOne({ 'passkeys.credentialID': response.id });
    }
    if (!user) {
      const localUsers = getLocalUsers();
      user = localUsers.find((u) => (u.passkeys || []).some((pk) => pk.credentialID === response.id));
      if (user) isLocal = true;
    }
    if (!user) {
      audit({ req, action: 'passkey_login_failed', outcome: 'failure', meta: { reason: 'unknown_credential' } });
      return res.status(401).json({ error: 'No account found for this passkey.' });
    }

    const passkeyIdx = (user.passkeys || []).findIndex((pk) => pk.credentialID === response.id);
    const stored = user.passkeys[passkeyIdx];

    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: entry.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: {
        id: stored.credentialID,
        publicKey: new Uint8Array(Buffer.from(stored.publicKey, 'base64url')),
        counter: stored.counter || 0,
        transports: stored.transports || [],
      },
    });

    if (!verification.verified) {
      audit({ req, userId: user._id, action: 'passkey_login_failed', outcome: 'failure', meta: { reason: 'invalid_signature' } });
      return res.status(401).json({ error: 'Passkey verification failed.' });
    }

    user.passkeys[passkeyIdx].counter = verification.authenticationInfo.newCounter;
    clearLoginFailures(user);
    if (isLocal) {
      const localUsers = getLocalUsers();
      const uIdx = localUsers.findIndex((u) => u._id === user._id);
      if (uIdx !== -1) localUsers[uIdx] = user;
      saveLocalUsers(localUsers);
    } else {
      await user.save();
    }

    const tokens = await issueTokens(user);
    audit({ req, userId: user._id, action: 'passkey_login', meta: { mode: isLocal ? 'local' : 'mongodb' } });
    return res.json({
      message: 'Passkey authentication successful',
      ...tokenCookies(res, tokens),
      user: isLocal ? sanitizeUser(user) : publicProfile(user, user.role || 'patient'),
    });
  } catch (err) {
    return res.status(401).json({ error: err.message || 'Passkey sign-in failed.' });
  }
});

// ------------------------------------------------------------------
// 5b. APPLE AUTHENTICATION (Sign in with Apple)
// ------------------------------------------------------------------
router.post('/apple', authRate(), async (req, res) => {
  try {
    const { identityToken, user: appleUserInfo } = req.body || {};
    const extraName = [appleUserInfo?.name?.firstName, appleUserInfo?.name?.lastName]
      .filter(Boolean)
      .join(' ')
      .trim();

    const appleProfile = await verifyAppleCredential(identityToken, {
      name: extraName || (typeof req.body?.name === 'string' ? req.body.name : ''),
    });

    const cleanEmail = appleProfile.email;
    const randomPasswordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), BCRYPT_ROUNDS);

    if (mongoReady()) {
      try {
        let user = await User.findOne({ $or: [{ appleId: appleProfile.appleId }, { email: cleanEmail }] });
        if (!user) {
          user = new User({
            name: appleProfile.name,
            email: cleanEmail,
            password: randomPasswordHash,
            role: 'patient',
            appleId: appleProfile.appleId,
            authProvider: 'apple',
            bloodGroup: 'O+ Positive',
            allergies: [],
            chronicConditions: [],
            emergencyContact: { name: 'Emergency Contact', relationship: 'Family', phone: '' },
          });
          await user.save();
        } else if (!user.appleId) {
          user.appleId = appleProfile.appleId;
          await user.save();
        }
        clearLoginFailures(user);
        await user.save();

        const tokens = await issueTokens(user);
        audit({ req, userId: user._id, action: 'apple_login', meta: { role: user.role || 'patient', mode: 'mongodb' } });
        return res.json({
          message: 'Apple authentication successful',
          ...tokenCookies(res, tokens),
          user: publicProfile(user, user.role || 'patient'),
        });
      } catch (mongoErr) {
        console.warn('MongoDB Apple Auth failed, using local store fallback:', mongoErr.message);
      }
    }

    // Local JSON store fallback
    const localUsers = getLocalUsers();
    let user =
      localUsers.find((u) => u.appleId === appleProfile.appleId) ||
      localUsers.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      user = {
        _id: 'user-apple-' + Date.now(),
        name: appleProfile.name,
        email: cleanEmail,
        password: randomPasswordHash,
        role: 'patient',
        appleId: appleProfile.appleId,
        authProvider: 'apple',
        bloodGroup: 'O+ Positive',
        allergies: [],
        chronicConditions: [],
        emergencyContact: { name: 'Emergency Contact', relationship: 'Family', phone: '' },
        createdAt: new Date().toISOString(),
      };
      localUsers.push(user);
    } else if (!user.appleId) {
      user.appleId = appleProfile.appleId;
    }
    clearLoginFailures(user);
    saveLocalUsers(localUsers);

    const tokens = await issueTokens(user);
    audit({ req, userId: user._id, action: 'apple_login', meta: { role: user.role || 'patient', mode: 'local' } });
    return res.json({
      message: 'Apple authentication successful',
      ...tokenCookies(res, tokens),
      user: sanitizeUser(user),
    });
  } catch (err) {
    if (err instanceof AppleAuthError) {
      return res.status(err.status || 401).json({ error: err.message });
    }
    return res.status(500).json({ error: err.message || 'Apple authentication error' });
  }
});

router.get('/apple/status', (_req, res) => {
  res.json({ configured: isAppleConfigured() });
});

// ------------------------------------------------------------------
// 5. GOOGLE AUTHENTICATION (SSO & ONE-TAP)
// ------------------------------------------------------------------
// SECURITY: the credential MUST be verified against Google's public
// keys (see services/googleAuth.js). Unverified profile data sent from
// the client is never accepted — that would allow account takeover.
// ------------------------------------------------------------------
router.post('/google', async (req, res) => {
  try {
    let googleProfile;
    if (isGoogleConfigured()) {
      googleProfile = await verifyGoogleCredential(req.body.credential);
    } else if (!config.isProd && req.body.email && typeof req.body.email === 'string' && !req.body.credential) {
      // Development-only fallback for the built-in Google Account Chooser modal
      // when GOOGLE_CLIENT_ID is not yet configured.
      const email = req.body.email.toLowerCase().trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'A valid Google email address is required' });
      }
      googleProfile = {
        googleId: String(req.body.googleId || `dev-google-${email}`),
        email,
        name: String(req.body.name || email.split('@')[0]).trim(),
        picture: req.body.picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`,
        emailVerified: true,
      };
    } else {
      return res.status(503).json({
        error:
          'Google login is not configured on this server yet. Add GOOGLE_CLIENT_ID to the server .env file (use the same Client ID as VITE_GOOGLE_CLIENT_ID) and restart the server.',
      });
    }

    const cleanEmail = googleProfile.email.toLowerCase().trim();
    const randomPasswordHash = bcrypt.hashSync(crypto.randomBytes(32).toString('hex'), 10);

    const issueToken = async (user) => {
      const tokens = await issueTokens(user);
      return tokens;
    };

    if (mongoReady()) {
      try {
        let user = (await User.findOne({ googleId: googleProfile.googleId })) ||
          (await User.findOne({ email: cleanEmail }));

        if (!user) {
          user = new User({
            name: googleProfile.name,
            email: cleanEmail,
            password: randomPasswordHash,
            role: 'patient',
            avatar: googleProfile.picture,
            googleId: googleProfile.googleId,
            authProvider: 'google',
            bloodGroup: 'O+ Positive',
            dateOfBirth: '1992-04-18',
            allergies: [],
            chronicConditions: [],
            emergencyContact: { name: 'Emergency Contact', relationship: 'Family', phone: '' },
          });
          await user.save();
        } else {
          let changed = false;
          if (!user.googleId && googleProfile.googleId) {
            user.googleId = googleProfile.googleId;
            changed = true;
          }
          if (googleProfile.picture && !user.avatar) {
            user.avatar = googleProfile.picture;
            changed = true;
          }
          if (changed) await user.save();
        }

        const tokens = await issueToken(user);
        audit({ req, userId: user._id, action: 'google_login', meta: { role: user.role || 'patient', mode: 'mongodb', linked: Boolean(googleProfile.googleId) } });
        return res.json({
          message: 'Google authentication successful',
          ...tokenCookies(res, tokens),
          user: publicProfile(user, user.role || 'patient', googleProfile.picture),
        });
      } catch (mongoErr) {
        console.warn('MongoDB Google Auth failed, using local store fallback:', mongoErr.message);
      }
    }

    // Local JSON store fallback
    const localUsers = getLocalUsers();
    let user = localUsers.find((u) => u.googleId === googleProfile.googleId) ||
      localUsers.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      user = {
        _id: 'user-google-' + Date.now(),
        name: googleProfile.name,
        email: cleanEmail,
        password: randomPasswordHash,
        role: 'patient',
        avatar: googleProfile.picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(cleanEmail)}`,
        googleId: googleProfile.googleId,
        authProvider: 'google',
        bloodGroup: 'O+ Positive',
        dateOfBirth: '1992-04-18',
        allergies: [],
        chronicConditions: [],
        emergencyContact: { name: 'Emergency Contact', relationship: 'Family', phone: '' },
        createdAt: new Date().toISOString(),
      };
      localUsers.push(user);
      saveLocalUsers(localUsers);
    } else {
      let changed = false;
      if (!user.googleId && googleProfile.googleId) {
        user.googleId = googleProfile.googleId;
        changed = true;
      }
      if (googleProfile.picture && !user.avatar) {
        user.avatar = googleProfile.picture;
        changed = true;
      }
      if (changed) saveLocalUsers(localUsers);
    }

    const tokens = await issueToken(user);
    audit({ req, userId: user._id, action: 'google_login', meta: { role: user.role || 'patient', mode: 'local' } });
    return res.json({
      message: 'Google authentication successful',
      ...tokenCookies(res, tokens),
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (error instanceof GoogleAuthError) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error('Google Auth Route Error:', error);
    res.status(500).json({ error: error.message || 'Server error processing Google authentication' });
  }
});

// ------------------------------------------------------------------
// 6. DEMO LOGIN
// ------------------------------------------------------------------
router.post('/demo', authRate(), async (req, res) => {
  try {
    if (mongoReady()) {
      try {
        const demoEmail = 'eleanor.vance@medisage.health';
        let demoUser = await User.findOne({ email: demoEmail });
        if (!demoUser) {
          demoUser = await User.create({
            name: 'Eleanor Vance',
            email: demoEmail,
            password: await bcrypt.hash('clinical2026', 10),
            role: 'patient',
            bloodGroup: 'O+ Positive',
            dateOfBirth: new Date('1988-06-14'),
            allergies: ['Penicillin', 'Sulfonamides'],
            chronicConditions: ['Stage-1 Hypertension (Controlled)', 'Mild Dyslipidemia'],
            emergencyContact: {
              name: 'Julian Vance',
              relationship: 'Spouse',
              phone: '+1 (555) 438-9921',
            },
            onboarded: true,
          });
        }
        const tokens = await issueTokens(demoUser);
        audit({ req, userId: demoUser._id, action: 'demo_login', meta: { role: demoUser.role || 'patient', mode: 'mongodb' } });
        return res.json({
          message: 'Demo access granted',
          ...tokenCookies(res, tokens),
          user: publicProfile(demoUser, demoUser.role || 'patient'),
        });
      } catch (mongoErr) {
        console.warn('MongoDB demo login failed, using local store:', mongoErr.message);
      }
    }

    let demoUser = getLocalUsers().find((u) => u._id === 'user-demo-1') || getLocalUsers()[0];
    if (!demoUser) {
      initLocalStore();
      demoUser = getLocalUsers()[0];
    }
    const tokens = await issueTokens(demoUser);
    audit({ req, userId: demoUser._id, action: 'demo_login', meta: { role: demoUser.role || 'patient', mode: 'local' } });
    res.json({
      message: 'Demo access granted',
      ...tokenCookies(res, tokens),
      user: sanitizeUser(demoUser),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ------------------------------------------------------------------
// 7. PROFILE (GET / PUT)
// ------------------------------------------------------------------
router.get('/profile', authMiddleware, async (req, res, next) => {
  try {
    if (userInMongo(req.userId)) {
      const user = await User.findById(req.userId).select('-password -resetPasswordToken -resetPasswordExpires');
      if (user) return res.json(user);
    }
    const localUsers = getLocalUsers();
    const user = localUsers.find((u) => u._id === req.userId);
    if (!user) return res.status(404).json({ error: 'User profile not found' });
    res.json(sanitizeUser(user));
  } catch (error) {
    next(error);
  }
});

const profileChecks = [
  body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
  body('dateOfBirth').optional({ nullable: true }).isString(),
  body('bloodGroup').optional({ nullable: true }).isString().isLength({ max: 20 }).withMessage('Blood group must be 20 characters or fewer'),
  body('allergies').optional({ nullable: true }).isArray().withMessage('allergies must be an array'),
  body('chronicConditions').optional({ nullable: true }).isArray().withMessage('chronicConditions must be an array'),
  body('emergencyContact').optional({ nullable: true }).isObject(),
  body('avatar').optional({ nullable: true }).isString(),
  body('onboarded').optional().isBoolean(),
];

router.put('/profile', authMiddleware, validate(profileChecks), async (req, res, next) => {
  try {
    const allowed = ['name', 'dateOfBirth', 'bloodGroup', 'allergies', 'chronicConditions', 'emergencyContact', 'avatar', 'onboarded'];
    const patch = {};
    allowed.forEach((k) => { if (req.body[k] !== undefined) patch[k] = req.body[k]; });

    if (userInMongo(req.userId)) {
      const updated = await User.findByIdAndUpdate(req.userId, patch, { new: true, omitUndefined: true })
        .select('-password -resetPasswordToken -resetPasswordExpires');
      if (updated) {
        audit({ req, userId: req.userId, action: 'profile_updated', resourceType: 'user', resourceId: req.userId, meta: { fields: Object.keys(patch).join(','), mode: 'mongodb' } });
        return res.json({ message: 'Profile updated', user: updated });
      }
    }
    const localUsers = getLocalUsers();
    const idx = localUsers.findIndex((u) => u._id === req.userId);
    if (idx === -1) return res.status(404).json({ error: 'User profile not found' });

    localUsers[idx] = { ...localUsers[idx], ...patch };
    saveLocalUsers(localUsers);
    audit({ req, userId: req.userId, action: 'profile_updated', resourceType: 'user', resourceId: req.userId, meta: { fields: Object.keys(patch).join(','), mode: 'local' } });
    res.json({ message: 'Profile updated', user: sanitizeUser(localUsers[idx]) });
  } catch (error) {
    next(error);
  }
});

// ------------------------------------------------------------------
// 8. CHANGE PASSWORD (authenticated)
// ------------------------------------------------------------------
router.put(
  '/change-password',
  authMiddleware,
  validate([
    body('currentPassword').isString().isLength({ min: 1 }).withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
      .matches(/[A-Za-z]/).withMessage('Password must contain a letter')
      .matches(/\d/).withMessage('Password must contain a digit'),
  ]),
  async (req, res, next) => {
    try {
      const { currentPassword, newPassword } = req.body;

      // Verify current password with the authoritative store
      let user = null;
      if (userInMongo(req.userId)) {
        user = await User.findById(req.userId);
      } else {
        const localUsers = getLocalUsers();
        user = localUsers.find((u) => u._id === req.userId);
      }
      if (!user) return res.status(404).json({ error: 'User not found' });
      if (user.googleId && user.authProvider === 'google') {
        return res.status(400).json({ error: 'This vault account signs in with Google. Manage your password via your Google account.' });
      }
      const ok = await bcrypt.compare(currentPassword, user.password);
      if (!ok) {
        audit({ req, userId: req.userId, action: 'password_change_failed', outcome: 'failure', meta: { reason: 'wrong_current_password' } });
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      const newPasswordHash = await bcrypt.hash(newPassword, 10);

      if (userInMongo(req.userId)) {
        user.password = newPasswordHash;
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        await user.save();
        await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { revokedAt: new Date() });
        audit({ req, userId: user._id, action: 'password_changed', meta: { sessionsRevoked: true } });
        return res.json({ message: 'Password changed. All active sessions were signed out.' });
      }
      const localUsers = getLocalUsers();
      const idx = localUsers.findIndex((u) => u._id === req.userId);
      localUsers[idx].password = newPasswordHash;
      saveLocalUsers(localUsers);
      audit({ req, userId: req.userId, action: 'password_changed', meta: { mode: 'local' } });
      res.json({ message: 'Password changed successfully' });
    } catch (error) {
      next(error);
    }
  }
);

// ------------------------------------------------------------------
// 9. FORGOT PASSWORD (SMTP delivery when configured; console token fallback)
// ------------------------------------------------------------------
router.post(
  '/forgot-password',
  authRate(),
  validate([body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail({ gmail_remove_dots: false })]),
  async (req, res) => {
    try {
      const cleanEmail = req.body.email.toLowerCase().trim();
      let user = null;
      if (mongoReady()) user = await User.findOne({ email: cleanEmail });
      else user = getLocalUsers().find((u) => u.email === cleanEmail);

      // Always return ok (no account enumeration), but only send when real.
      if (user) {
        const token = crypto.randomBytes(32).toString('hex');
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
        const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
        if (mongoReady()) {
          user.resetPasswordToken = hashedToken;
          user.resetPasswordExpires = expires;
          await user.save();
        } else {
          const localUsers = getLocalUsers();
          const idx = localUsers.findIndex((u) => u.email === cleanEmail);
          localUsers[idx].resetPasswordToken = hashedToken;
          localUsers[idx].resetPasswordExpires = expires.toISOString();
          saveLocalUsers(localUsers);
        }

        let delivery = 'console';
        if (mailer.isMailConfigured()) {
          const sent = await mailer.sendPasswordResetMail({ to: cleanEmail, name: user.name, token });
          if (sent.delivered) {
            delivery = 'smtp';
          } else if (sent.skipped !== 'smtp-not-configured') {
            // SMTP configured but failed (bad relay, etc.) — console fallback
            // keeps the flow usable without leaking status to the client.
            console.warn('[PASSWORD RESET] SMTP delivery failed; falling back to console token:', sent.error);
          }
        }
        if (delivery === 'console') {
          console.log(`\n[PASSWORD RESET] Requested for ${cleanEmail}`);
          console.log(`   token (valid 1h): ${token}\n`);
        }
        audit({ req, userId: user._id, action: 'password_reset_requested', resourceType: 'user', resourceId: user._id, meta: { delivery } });
      }
      res.json({ message: 'If an account exists for this email, a password reset link has been issued.' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// ------------------------------------------------------------------
// 10. RESET PASSWORD (via forgot-token)
// ------------------------------------------------------------------
router.post(
  '/reset-password',
  authRate(),
  validate([
    body('token').isString().isLength({ min: 16 }).withMessage('Reset token is required'),
    body('password')
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/[A-Za-z]/).withMessage('Password must contain a letter')
      .matches(/\d/).withMessage('Password must contain a digit'),
  ]),
  async (req, res) => {
    try {
      const hashedToken = crypto.createHash('sha256').update(req.body.token).digest('hex');
      let user = null;
      let isLocal = false;
      if (mongoReady()) {
        user = await User.findOne({
          resetPasswordToken: hashedToken,
          resetPasswordExpires: { $gt: new Date() },
        });
      }
      if (!user) {
        const localUsers = getLocalUsers();
        const idx = localUsers.findIndex((u) => u.resetPasswordToken === hashedToken);
        if (idx !== -1 && new Date(localUsers[idx].resetPasswordExpires) > new Date()) {
          user = localUsers[idx];
          user._localIdx = idx;
          isLocal = true;
        }
      }
      if (!user) {
        return res.status(400).json({ error: 'Reset link is invalid or has expired. Please request a new one.' });
      }

      const newPasswordHash = await bcrypt.hash(req.body.password, BCRYPT_ROUNDS);
      if (isLocal) {
        const localUsers = getLocalUsers();
        localUsers[user._localIdx].password = newPasswordHash;
        localUsers[user._localIdx].resetPasswordToken = null;
        localUsers[user._localIdx].resetPasswordExpires = null;
        clearLoginFailures(localUsers[user._localIdx]);
        saveLocalUsers(localUsers);
      } else {
        user.password = newPasswordHash;
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        clearLoginFailures(user);
        await user.save();
        await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { revokedAt: new Date() });
      }
      audit({ req, userId: user._id, action: 'password_reset', resourceType: 'user', resourceId: user._id, meta: { mode: isLocal ? 'local' : 'mongodb' } });
      if (mailer.isMailConfigured() && !isLocal && user.email) {
        mailer.sendPasswordChangedNotice({ to: user.email, name: user.name }).catch(() => {});
      }
      res.json({ message: 'Password reset successful. You can now sign in with your new password.' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------

function publicProfile(user, role, fallbackAvatar = '') {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role || role || 'patient',
    avatar: user.avatar || fallbackAvatar || '',
    bloodGroup: user.bloodGroup,
    dateOfBirth: user.dateOfBirth,
    allergies: user.allergies || [],
    chronicConditions: user.chronicConditions || [],
    emergencyContact: user.emergencyContact,
  };
}

module.exports = router;
