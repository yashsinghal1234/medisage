/**
 * Apple Authentication Service — Sign in with Apple
 * -------------------------------------------------------------
 * Cryptographically verifies Apple ID identity tokens (RS256 JWTs)
 * against Apple's official rotating JWKS keys at:
 *   https://appleid.apple.com/auth/keys
 *
 * Uses Node.js built-in `crypto.createPublicKey` + `jsonwebtoken`
 * so no extra npm dependencies are required.
 */

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config/env');

const APPLE_ISSUER = 'https://appleid.apple.com';
const APPLE_JWKS_URL = 'https://appleid.apple.com/auth/keys';
const JWKS_TTL_MS = 60 * 60 * 1000; // 1 hour cache

class AppleAuthError extends Error {
  constructor(message, status = 401) {
    super(message);
    this.name = 'AppleAuthError';
    this.status = status;
  }
}

let cachedKeys = null;
let cachedAt = 0;

function isAppleConfigured() {
  return Boolean(config.APPLE_CLIENT_ID);
}

async function getAppleJwks(forceRefresh = false) {
  if (!forceRefresh && cachedKeys && Date.now() - cachedAt < JWKS_TTL_MS) {
    return cachedKeys;
  }
  const res = await fetch(APPLE_JWKS_URL, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new AppleAuthError('Unable to reach Apple signing keys. Please try again.', 503);
  }
  const data = await res.json();
  if (!data || !Array.isArray(data.keys)) {
    throw new AppleAuthError('Invalid response from Apple signing keys.', 503);
  }
  cachedKeys = data.keys;
  cachedAt = Date.now();
  return cachedKeys;
}

/**
 * Verify an Apple identityToken issued by Sign in with Apple.
 * @param {string} identityToken - The JWT identity token from AppleID.auth.signIn().
 * @param {{ name?: string }} [extra] - Optional user name (Apple only sends this on first login).
 * @returns {Promise<{appleId: string, email: string, name: string, emailVerified: boolean}>}
 */
async function verifyAppleCredential(identityToken, extra = {}) {
  if (!isAppleConfigured()) {
    throw new AppleAuthError(
      'Apple Sign-In is not configured on this server. Set APPLE_CLIENT_ID (your Apple Services ID) in the server environment variables.',
      503
    );
  }

  if (!identityToken || typeof identityToken !== 'string') {
    throw new AppleAuthError('A valid Apple identity token is required.', 400);
  }

  const decodedHeader = jwt.decode(identityToken, { complete: true });
  const kid = decodedHeader?.header?.kid;
  if (!kid || decodedHeader?.header?.alg !== 'RS256') {
    throw new AppleAuthError('Apple identity verification failed (invalid token header).', 401);
  }

  let keys = await getAppleJwks(false);
  let jwk = keys.find((k) => k.kid === kid);
  if (!jwk) {
    // Key may have rotated — force one refresh
    keys = await getAppleJwks(true);
    jwk = keys.find((k) => k.kid === kid);
  }
  if (!jwk) {
    throw new AppleAuthError('Apple identity verification failed (unknown signing key).', 401);
  }

  let payload;
  try {
    const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    payload = jwt.verify(identityToken, publicKey, {
      algorithms: ['RS256'],
      issuer: APPLE_ISSUER,
      audience: config.APPLE_CLIENT_ID,
    });
  } catch (err) {
    const raw = String(err.message || '');
    if (/jwt expired/i.test(raw)) {
      throw new AppleAuthError('Your Apple session expired. Please sign in again.', 401);
    }
    if (/audience/i.test(raw)) {
      throw new AppleAuthError(
        'This Apple identity was issued for a different app. Verify APPLE_CLIENT_ID matches VITE_APPLE_CLIENT_ID.',
        401
      );
    }
    throw new AppleAuthError('Apple identity verification failed. Please try again.', 401);
  }

  if (!payload?.sub) {
    throw new AppleAuthError('Apple identity verification failed (missing subject).', 401);
  }

  const emailVerified = payload.email_verified === true || payload.email_verified === 'true';
  if (payload.email && payload.email_verified !== undefined && !emailVerified) {
    throw new AppleAuthError('Your Apple account email is not verified.', 403);
  }

  const email = (payload.email || `${payload.sub}@privaterelay.appleid.com`).toLowerCase().trim();
  const fallbackName = email.split('@')[0] || 'Apple User';
  const name = (typeof extra?.name === 'string' && extra.name.trim()) || fallbackName;

  return {
    appleId: String(payload.sub),
    email,
    name: name.slice(0, 80),
    emailVerified,
  };
}

module.exports = {
  AppleAuthError,
  isAppleConfigured,
  verifyAppleCredential,
};
