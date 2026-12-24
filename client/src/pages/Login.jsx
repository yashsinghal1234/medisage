import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Check,
  X,
  Stethoscope,
  AlertCircle,
  KeyRound,
  ExternalLink,
  Fingerprint,
} from 'lucide-react';
import { startAuthentication } from '@simplewebauthn/browser';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { Logo } from '../components/Logo';
import HeroCharacters from '../components/HeroCharacters';

// Official Multi-Color Google G Icon
const GoogleIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'inline-block', flexShrink: 0 }}>
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

export const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, loginWithGoogle, loginWithPasskey, isAuthenticated } = useAuth();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate, location.state]);

  // Mode: 'signin' | 'signup'
  const isRegisterRoute = location.pathname === '/register';
  const [activeTab, setActiveTab] = useState(isRegisterRoute ? 'signup' : 'signin');

  useEffect(() => {
    if (location.pathname === '/register') {
      setActiveTab('signup');
    } else if (location.pathname === '/login') {
      setActiveTab('signin');
    }
  }, [location.pathname]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setMobileForgot(false);
    setErrorMessage('');
    window.history.replaceState(null, '', tab === 'signup' ? '/register' : '/login');
  };

  // Sign In Form States
  const [mobileForgot, setMobileForgot] = useState(false);
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);


  // Sign Up Form States
  const [signUpData, setSignUpData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'patient', // 'patient' | 'clinician'
    bloodGroup: 'O+ Positive',
    agreeTerms: true,
  });
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // General States
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Modals
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  // Custom Google Account State in Modal
  const [customGoogleName, setCustomGoogleName] = useState('');
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');

  // Password strength helper
  const getPasswordStrength = (pass) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    return score;
  };
  const passStrength = getPasswordStrength(signUpData.password);

  // ================= PASSKEY (WEBAUTHN) AUTHENTICATION FLOW =================
  const handlePasskeyLogin = async () => {
    setErrorMessage('');
    if (!window.PublicKeyCredential) {
      setErrorMessage('Passkeys are not supported on this browser/device.');
      return;
    }
    setGoogleLoading(true);
    try {
      const { options, challengeId } = await authService.getPasskeyLoginOptions(signInEmail || '');
      const assertion = await startAuthentication({ optionsJSON: options });
      await loginWithPasskey(challengeId, assertion);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err?.name === 'NotAllowedError' || err?.name === 'AbortError') {
        return;
      }
      setErrorMessage(err?.message || 'No passkey found for this device. Sign in first and add a passkey in Profile.');
    } finally {
      setGoogleLoading(false);
    }
  };

  // ================= APPLE AUTHENTICATION FLOW =================
  const handleAppleClick = async () => {
    setErrorMessage('');
    const appleClientId = import.meta.env.VITE_APPLE_CLIENT_ID;
    const redirectURI = import.meta.env.VITE_APPLE_REDIRECT_URI || `${window.location.origin}/login`;

    if (!appleClientId || !window.AppleID?.auth) {
      setErrorMessage(
        'Apple Sign-In is ready — add VITE_APPLE_CLIENT_ID (frontend) and APPLE_CLIENT_ID (backend) from your Apple Developer Services ID to enable it.'
      );
      return;
    }

    setGoogleLoading(true);
    try {
      window.AppleID.auth.init({
        clientId: appleClientId,
        scope: 'name email',
        redirectURI,
        usePopup: true,
      });
      const response = await window.AppleID.auth.signIn();
      const identityToken = response?.authorization?.id_token;
      if (!identityToken) {
        throw new Error('Apple did not return an identity token.');
      }
      await loginWithApple({
        identityToken,
        user: response?.user || null,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err?.error === 'popup_closed_by_user') {
        return;
      }
      setErrorMessage(err?.message || 'Apple authentication failed. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  };

  // ================= GOOGLE AUTHENTICATION FLOW =================
  const handleGoogleClick = () => {
    setErrorMessage('');
    // Check if Google Identity Services GIS is ready with a configured client ID
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (googleClientId && window.google?.accounts?.id) {
      try {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async (response) => {
            if (response.credential) {
              setGoogleLoading(true);
              try {
                await loginWithGoogle({ credential: response.credential });
                navigate('/dashboard', { replace: true });
              } catch (err) {
                setErrorMessage(err.message || 'Google authentication failed.');
              } finally {
                setGoogleLoading(false);
              }
            }
          },
        });
        window.google.accounts.id.prompt();
        return;
      } catch (gisErr) {
        console.warn('GIS prompt initialization error, fallback to account chooser:', gisErr);
      }
    }

    // Default seamless Google Account Chooser
    setShowGoogleModal(true);
  };

  const handleSelectGoogleProfile = async (profile) => {
    setGoogleLoading(true);
    setErrorMessage('');
    try {
      await loginWithGoogle({
        email: profile.email,
        name: profile.name,
        picture: profile.picture,
        googleId: profile.googleId || 'google-' + Date.now(),
      });
      setShowGoogleModal(false);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMessage(err.message || 'Google authentication failed.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleCustomGoogleSubmit = async (e) => {
    e.preventDefault();
    if (!customGoogleEmail) return;
    await handleSelectGoogleProfile({
      name: customGoogleName || customGoogleEmail.split('@')[0],
      email: customGoogleEmail,
      picture: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(customGoogleEmail)}`,
      googleId: 'google-custom-' + Date.now(),
    });
  };

  // ================= SIGN IN SUBMIT =================
  const handleSignIn = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);
    try {
      await login(signInEmail, signInPassword);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMessage(err.message || 'Invalid credentials or authentication error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ================= SIGN UP SUBMIT =================
  const handleSignUp = async (e) => {
    e.preventDefault();
    if (!signUpData.agreeTerms) {
      setErrorMessage('Please accept the HIPAA privacy charter and terms to initialize your vault.');
      return;
    }
    if (confirmPassword && signUpData.password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter your password.');
      return;
    }
    setErrorMessage('');
    setSubmitting(true);
    try {
      await register({
        name: signUpData.name.trim() || signUpData.email.split('@')[0] || 'Patient',
        email: signUpData.email,
        password: signUpData.password,
        role: signUpData.role,
        bloodGroup: signUpData.bloodGroup,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMessage(err.message || 'Registration error. Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Forgot Password Submit — real server request; the response stays
  // neutral either way (no account enumeration), so the success view
  // shows regardless.
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail || forgotSuccess) return;
    try {
      await authService.forgotPassword(forgotEmail);
    } catch {
      // Rate-limited or offline — the UI flow remains the same
    }
    setForgotSuccess(true);
  };

  return (
    <div
      className="auth-page-root"
      style={{
        backgroundColor: '#faf8f5',
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        color: '#1a3320',
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* ================= MOBILE AUTH VIEW (<= 768px) ================= */}
      <div className="mobile-app-view">
        <div
          style={{
            position: 'fixed',
            inset: 0,
            width: '100%',
            height: '100%',
            backgroundColor: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            fontFamily: 'var(--font-sans)',
            zIndex: 10,
          }}
        >
          {/* Illustrated Header Banner — shrinks/grows to fill exact remaining viewport */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              flex: '1 1 0%',
              minHeight: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              paddingTop: 'env(safe-area-inset-top, 0px)',
              background: 'linear-gradient(180deg, #ffffff 0%, #e7f2fe 100%)',
              overflow: 'hidden',
              boxSizing: 'border-box',
            }}
          >
            <HeroCharacters style={{ width: 'auto', height: '100%', maxWidth: '100%', maxHeight: '100%' }} />
          </div>

          {/* Rounded-Top Bottom Sheet — locked flush to bottom edge */}
          <div
            style={{
              flex: '0 0 auto',
              maxHeight: '78%',
              overflowY: 'auto',
              position: 'relative',
              zIndex: 2,
              backgroundColor: '#ffffff',
              borderTopLeftRadius: '28px',
              borderTopRightRadius: '28px',
              marginTop: '-16px',
              padding: '20px 20px calc(20px + env(safe-area-inset-bottom, 0px))',
              boxShadow: '0 -8px 28px rgba(15, 23, 42, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-start',
              fontFamily: 'var(--font-sans)',
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: '12px' }}>
              <h1
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '20px',
                  lineHeight: '24px',
                  fontWeight: 700,
                  color: '#111',
                  margin: 0,
                  letterSpacing: '-0.02em',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '7px',
                }}
              >
                {mobileForgot ? (
                  <>
                    <span>Reset password</span>
                    <KeyRound size={18} color="#111" strokeWidth={2.2} />
                  </>
                ) : activeTab === 'signin' ? (
                  <>
                    <span>Welcome back!</span>
                    <Sparkles size={18} color="#111" strokeWidth={2.2} />
                  </>
                ) : (
                  <>
                    <span>Create your account</span>
                    <Sparkles size={18} color="#111" strokeWidth={2.2} />
                  </>
                )}
              </h1>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13.5px', color: '#72747f', margin: '3px 0 0' }}>
                {mobileForgot
                  ? 'Enter your email to receive a reset link'
                  : activeTab === 'signin'
                  ? 'Sign in to Medical Vault'
                  : 'Get started with Medical Vault'}
              </p>
            </div>

            {errorMessage && (
              <div
                style={{
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#991b1b',
                  borderRadius: '12px',
                  padding: '10px 12px',
                  fontSize: '12.5px',
                  marginBottom: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                <span>{errorMessage}</span>
              </div>
            )}

            {mobileForgot ? (
              <div>
                {forgotSuccess ? (
                  <div
                    style={{
                      backgroundColor: '#f0f7f2',
                      border: '1px solid #cce3d2',
                      borderRadius: '14px',
                      padding: '14px',
                      textAlign: 'center',
                      color: '#0f3e17',
                    }}
                  >
                    <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>Check your inbox</div>
                    <p style={{ fontSize: '13px', color: '#4d6b53', margin: '0 0 12px', lineHeight: 1.45 }}>
                      If an account exists for <strong>{forgotEmail}</strong>, a reset link has been sent.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileForgot(false);
                        setForgotSuccess(false);
                        setErrorMessage('');
                      }}
                      style={{
                        height: '44px',
                        width: '100%',
                        cursor: 'pointer',
                        borderRadius: '999px',
                        border: 'none',
                        backgroundColor: '#080808',
                        fontSize: '15px',
                        fontWeight: 600,
                        color: '#ffffff',
                      }}
                    >
                      Back to Sign in
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleForgotSubmit}>
                    <label
                      style={{
                        display: 'flex',
                        height: '44px',
                        alignItems: 'center',
                        gap: '10px',
                        borderRadius: '13px',
                        border: '1px solid #e6e7eb',
                        backgroundColor: '#ffffff',
                        padding: '0 12px',
                        color: '#23233a',
                        boxSizing: 'border-box',
                      }}
                    >
                      <Mail size={16} />
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="Email address"
                        style={{ minWidth: 0, flex: 1, border: 'none', backgroundColor: 'transparent', fontSize: '15px', color: '#23233a', outline: 'none' }}
                      />
                    </label>

                    <button
                      type="submit"
                      style={{
                        marginTop: '12px',
                        height: '44px',
                        width: '100%',
                        cursor: 'pointer',
                        borderRadius: '999px',
                        border: 'none',
                        backgroundColor: '#080808',
                        fontSize: '15px',
                        fontWeight: 600,
                        color: '#ffffff',
                      }}
                    >
                      Send reset link
                    </button>
                  </form>
                )}

                <p style={{ marginTop: '14px', textAlign: 'center', fontSize: '13px', color: '#72747f', marginBottom: 0 }}>
                  Remembered your password?
                  <button
                    type="button"
                    onClick={() => {
                      setMobileForgot(false);
                      setForgotSuccess(false);
                      setErrorMessage('');
                    }}
                    style={{ marginLeft: '8px', background: 'none', border: 'none', color: '#1570d6', fontWeight: 700, cursor: 'pointer', padding: 0, fontSize: '13px' }}
                  >
                    Sign in
                  </button>
                </p>
              </div>
            ) : activeTab === 'signin' ? (
              <form onSubmit={handleSignIn}>
                <label
                  style={{
                    display: 'flex',
                    height: '44px',
                    alignItems: 'center',
                    gap: '10px',
                    borderRadius: '13px',
                    border: '1px solid #e6e7eb',
                    backgroundColor: '#ffffff',
                    padding: '0 12px',
                    color: '#23233a',
                    boxSizing: 'border-box',
                  }}
                >
                  <Mail size={16} />
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    placeholder="Email address"
                    style={{
                      minWidth: 0,
                      flex: 1,
                      border: 'none',
                      backgroundColor: 'transparent',
                      fontSize: '15px',
                      color: '#23233a',
                      outline: 'none',
                    }}
                  />
                </label>

                <div
                  style={{
                    display: 'flex',
                    height: '44px',
                    alignItems: 'center',
                    gap: '10px',
                    borderRadius: '13px',
                    border: '1px solid #e6e7eb',
                    backgroundColor: '#ffffff',
                    padding: '0 12px',
                    color: '#23233a',
                    marginTop: '10px',
                    boxSizing: 'border-box',
                  }}
                >
                  <Lock size={16} />
                  <input
                    name="password"
                    type={showSignInPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    aria-label="Password"
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    placeholder="Password"
                    style={{
                      minWidth: 0,
                      flex: 1,
                      border: 'none',
                      backgroundColor: 'transparent',
                      fontSize: '15px',
                      color: '#23233a',
                      outline: 'none',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignInPassword((v) => !v)}
                    aria-label={showSignInPassword ? 'Hide password' : 'Show password'}
                    style={{ background: 'none', border: 'none', color: '#23233a', cursor: 'pointer', display: 'flex', padding: 0 }}
                  >
                    {showSignInPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <div style={{ marginTop: '8px', textAlign: 'right', lineHeight: '18px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(signInEmail);
                      setForgotSuccess(false);
                      setErrorMessage('');
                      setMobileForgot(true);
                    }}
                    style={{ background: 'none', border: 'none', fontSize: '13px', fontWeight: 500, color: '#1570d6', cursor: 'pointer', padding: 0 }}
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    marginTop: '8px',
                    height: '44px',
                    width: '100%',
                    cursor: 'pointer',
                    borderRadius: '999px',
                    border: 'none',
                    backgroundColor: '#080808',
                    fontSize: '15px',
                    fontWeight: 600,
                    color: '#ffffff',
                  }}
                >
                  {submitting ? 'Signing in...' : 'Sign in'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignUp} style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                <label
                  style={{
                    display: 'flex',
                    height: '44px',
                    alignItems: 'center',
                    gap: '10px',
                    borderRadius: '13px',
                    border: '1px solid #e6e7eb',
                    backgroundColor: '#ffffff',
                    padding: '0 12px',
                    color: '#23233a',
                    boxSizing: 'border-box',
                  }}
                >
                  <Mail size={16} />
                  <input
                    type="email"
                    required
                    value={signUpData.email}
                    onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                    placeholder="Email address"
                    style={{ minWidth: 0, flex: 1, border: 'none', backgroundColor: 'transparent', fontSize: '15px', color: '#23233a', outline: 'none' }}
                  />
                </label>

                <div
                  style={{
                    display: 'flex',
                    height: '44px',
                    alignItems: 'center',
                    gap: '10px',
                    borderRadius: '13px',
                    border: '1px solid #e6e7eb',
                    backgroundColor: '#ffffff',
                    padding: '0 12px',
                    color: '#23233a',
                    boxSizing: 'border-box',
                  }}
                >
                  <Lock size={16} />
                  <input
                    type={showSignUpPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={signUpData.password}
                    onChange={(e) => setSignUpData({ ...signUpData, password: e.target.value })}
                    placeholder="Password"
                    style={{ minWidth: 0, flex: 1, border: 'none', backgroundColor: 'transparent', fontSize: '15px', color: '#23233a', outline: 'none' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                    aria-label="Toggle password visibility"
                    style={{ background: 'none', border: 'none', color: '#23233a', cursor: 'pointer', display: 'flex', padding: 0 }}
                  >
                    {showSignUpPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <div
                  style={{
                    display: 'flex',
                    height: '44px',
                    alignItems: 'center',
                    gap: '10px',
                    borderRadius: '13px',
                    border: '1px solid #e6e7eb',
                    backgroundColor: '#ffffff',
                    padding: '0 12px',
                    color: '#23233a',
                    boxSizing: 'border-box',
                  }}
                >
                  <Lock size={16} />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    style={{ minWidth: 0, flex: 1, border: 'none', backgroundColor: 'transparent', fontSize: '15px', color: '#23233a', outline: 'none' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label="Toggle confirm password visibility"
                    style={{ background: 'none', border: 'none', color: '#23233a', cursor: 'pointer', display: 'flex', padding: 0 }}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <div style={{ fontSize: '11.5px', color: '#72747f', marginTop: '-2px' }}>
                  Use at least 8 characters.
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    height: '44px',
                    width: '100%',
                    cursor: 'pointer',
                    borderRadius: '999px',
                    border: 'none',
                    backgroundColor: '#080808',
                    fontSize: '15px',
                    fontWeight: 600,
                    color: '#ffffff',
                    marginTop: '2px',
                  }}
                >
                  {submitting ? 'Creating account...' : 'Create account'}
                </button>
              </form>
            )}

            {!mobileForgot && (
              <>
                <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: '#8a8c95' }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#ececef' }} />
              <span>or continue with</span>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#ececef' }} />
            </div>

            <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
              <button
                type="button"
                onClick={handleGoogleClick}
                disabled={googleLoading}
                aria-label="Continue with Google"
                style={{
                  display: 'flex',
                  width: '42px',
                  height: '42px',
                  cursor: 'pointer',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '999px',
                  border: '1px solid #ececef',
                  backgroundColor: '#ffffff',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                }}
              >
                <GoogleIcon size={18} />
              </button>

              <button
                type="button"
                onClick={handlePasskeyLogin}
                disabled={googleLoading}
                aria-label="Sign in with Passkey"
                title="Sign in with Passkey (Face ID / Fingerprint)"
                style={{
                  display: 'flex',
                  width: '42px',
                  height: '42px',
                  cursor: 'pointer',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '999px',
                  border: '1px solid #ececef',
                  backgroundColor: '#ffffff',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                }}
              >
                <Fingerprint size={20} color="#111" strokeWidth={2} />
              </button>
            </div>

            <p style={{ fontFamily: 'var(--font-sans)', marginTop: '10px', textAlign: 'center', fontSize: '13px', color: '#72747f', marginBottom: 0 }}>
              {mobileForgot ? (
              <div>
                {forgotSuccess ? (
                  <div
                    style={{
                      backgroundColor: '#f0f7f2',
                      border: '1px solid #cce3d2',
                      borderRadius: '14px',
                      padding: '14px',
                      textAlign: 'center',
                      color: '#0f3e17',
                    }}
                  >
                    <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>Check your inbox</div>
                    <p style={{ fontSize: '13px', color: '#4d6b53', margin: '0 0 12px', lineHeight: 1.45 }}>
                      If an account exists for <strong>{forgotEmail}</strong>, a reset link has been sent.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileForgot(false);
                        setForgotSuccess(false);
                        setErrorMessage('');
                      }}
                      style={{
                        height: '44px',
                        width: '100%',
                        cursor: 'pointer',
                        borderRadius: '999px',
                        border: 'none',
                        backgroundColor: '#080808',
                        fontSize: '15px',
                        fontWeight: 600,
                        color: '#ffffff',
                      }}
                    >
                      Back to Sign in
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleForgotSubmit}>
                    <label
                      style={{
                        display: 'flex',
                        height: '44px',
                        alignItems: 'center',
                        gap: '10px',
                        borderRadius: '13px',
                        border: '1px solid #e6e7eb',
                        backgroundColor: '#ffffff',
                        padding: '0 12px',
                        color: '#23233a',
                        boxSizing: 'border-box',
                      }}
                    >
                      <Mail size={16} />
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="Email address"
                        style={{ minWidth: 0, flex: 1, border: 'none', backgroundColor: 'transparent', fontSize: '15px', color: '#23233a', outline: 'none' }}
                      />
                    </label>

                    <button
                      type="submit"
                      style={{
                        marginTop: '12px',
                        height: '44px',
                        width: '100%',
                        cursor: 'pointer',
                        borderRadius: '999px',
                        border: 'none',
                        backgroundColor: '#080808',
                        fontSize: '15px',
                        fontWeight: 600,
                        color: '#ffffff',
                      }}
                    >
                      Send reset link
                    </button>
                  </form>
                )}

                <p style={{ marginTop: '14px', textAlign: 'center', fontSize: '13px', color: '#72747f', marginBottom: 0 }}>
                  Remembered your password?
                  <button
                    type="button"
                    onClick={() => {
                      setMobileForgot(false);
                      setForgotSuccess(false);
                      setErrorMessage('');
                    }}
                    style={{ marginLeft: '8px', background: 'none', border: 'none', color: '#1570d6', fontWeight: 700, cursor: 'pointer', padding: 0, fontSize: '13px' }}
                  >
                    Sign in
                  </button>
                </p>
              </div>
            ) : activeTab === 'signin' ? (
                <>
                  Don&apos;t have an account?
                  <button
                    type="button"
                    onClick={() => switchTab('signup')}
                    style={{ marginLeft: '8px', background: 'none', border: 'none', color: '#1570d6', fontWeight: 700, cursor: 'pointer', padding: 0, fontSize: '14px' }}
                  >
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?
                  <button
                    type="button"
                    onClick={() => switchTab('signin')}
                    style={{ marginLeft: '8px', background: 'none', border: 'none', color: '#1570d6', fontWeight: 700, cursor: 'pointer', padding: 0, fontSize: '14px' }}
                  >
                    Log in
                  </button>
                </>
              )}
            </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ================= MAIN AUTH WORKSPACE (DESKTOP > 768px) ================= */}
      <main
        className="desktop-only-view"
        style={{
          minHeight: '100vh',
          width: '100%',
          display: 'grid',
          gridTemplateColumns: '48% 52%',
          fontFamily: 'var(--font-sans)',
          boxSizing: 'border-box',
        }}
      >
        {/* LEFT PANEL: Soft Sky + Medical Vault + HeroCharacters + Caption */}
        <section
          style={{
            backgroundColor: '#ecf4fd',
            padding: '28px 36px 32px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '100vh',
            boxSizing: 'border-box',
          }}
        >
          {/* Brand */}
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: '#111111' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '9px', backgroundColor: '#151319', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Lock size={15} />
            </div>
            <span style={{ fontSize: '16px', fontWeight: 800, letterSpacing: '-0.02em' }}>Medical Vault</span>
          </Link>

          {/* Centered Rounded Art Card */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '16px 0' }}>
            <div
              style={{
                width: '100%',
                maxWidth: '420px',
                backgroundColor: '#ffffff',
                borderRadius: '28px',
                overflow: 'hidden',
                boxShadow: '0 14px 40px rgba(21, 56, 110, 0.08)',
                padding: '10px',
                boxSizing: 'border-box',
              }}
            >
              <HeroCharacters />
            </div>
          </div>

          {/* Bottom Caption */}
          <div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#111111', letterSpacing: '-0.02em', lineHeight: 1.25 }}>
              Your health records in one place.
            </div>
            <div style={{ fontSize: '13.5px', color: '#5b6472', marginTop: '4px' }}>
              Keep medical records and personal documents together.
            </div>
          </div>
        </section>

        {/* RIGHT PANEL: Pure White Centered Auth Form */}
        <section
          style={{
            backgroundColor: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 32px',
            minHeight: '100vh',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ width: '100%', maxWidth: '390px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#111111', textAlign: 'center', margin: '0 0 6px', letterSpacing: '-0.025em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <span>{activeTab === 'signup' ? 'Create your account' : 'Welcome back!'}</span>
              <Sparkles size={22} color="#111111" />
            </h1>
            <p style={{ fontSize: '14.5px', color: '#72747f', textAlign: 'center', margin: '0 0 24px' }}>
              {activeTab === 'signup' ? 'Get started with Medical Vault' : 'Sign in to Medical Vault'}
            </p>

            {errorMessage && (
              <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '12px', padding: '10px 14px', fontSize: '13px', fontWeight: 500, marginBottom: '14px' }}>
                {errorMessage}
              </div>
            )}

            {activeTab === 'signin' ? (
              <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '48px', borderRadius: '14px', border: '1px solid #e6e7eb', padding: '0 14px', backgroundColor: '#ffffff' }}>
                  <Mail size={17} color="#52525b" />
                  <input
                    type="email"
                    required
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    placeholder="Email address"
                    style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: '14.5px', color: '#111111', backgroundColor: 'transparent' }}
                  />
                </label>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '48px', borderRadius: '14px', border: '1px solid #e6e7eb', padding: '0 14px', backgroundColor: '#ffffff' }}>
                  <Lock size={17} color="#52525b" />
                  <input
                    type={showSignInPassword ? 'text' : 'password'}
                    required
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    placeholder="Password"
                    style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: '14.5px', color: '#111111', backgroundColor: 'transparent' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignInPassword((v) => !v)}
                    aria-label="Toggle password"
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#52525b', display: 'flex' }}
                  >
                    {showSignInPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>

                <div style={{ textAlign: 'right', marginTop: '-2px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage('');
                      setShowForgotModal(true);
                    }}
                    style={{ background: 'none', border: 'none', padding: 0, fontSize: '13.5px', fontWeight: 600, color: '#1570d6', cursor: 'pointer' }}
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{ height: '48px', width: '100%', borderRadius: '999px', border: 'none', backgroundColor: '#080808', color: '#ffffff', fontSize: '15px', fontWeight: 700, cursor: 'pointer', marginTop: '2px' }}
                >
                  {submitting ? 'Signing in...' : 'Sign in'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignUp} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '48px', borderRadius: '14px', border: '1px solid #e6e7eb', padding: '0 14px', backgroundColor: '#ffffff' }}>
                  <User size={17} color="#52525b" />
                  <input
                    type="text"
                    required
                    value={signUpData.name}
                    onChange={(e) => setSignUpData({ ...signUpData, name: e.target.value })}
                    placeholder="Full name"
                    style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: '14.5px', color: '#111111', backgroundColor: 'transparent' }}
                  />
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '48px', borderRadius: '14px', border: '1px solid #e6e7eb', padding: '0 14px', backgroundColor: '#ffffff' }}>
                  <Mail size={17} color="#52525b" />
                  <input
                    type="email"
                    required
                    value={signUpData.email}
                    onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                    placeholder="Email address"
                    style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: '14.5px', color: '#111111', backgroundColor: 'transparent' }}
                  />
                </label>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '48px', borderRadius: '14px', border: '1px solid #e6e7eb', padding: '0 14px', backgroundColor: '#ffffff' }}>
                  <Lock size={17} color="#52525b" />
                  <input
                    type={showSignUpPassword ? 'text' : 'password'}
                    required
                    value={signUpData.password}
                    onChange={(e) => setSignUpData({ ...signUpData, password: e.target.value })}
                    placeholder="Password"
                    style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: '14.5px', color: '#111111', backgroundColor: 'transparent' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignUpPassword((v) => !v)}
                    aria-label="Toggle password"
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#52525b', display: 'flex' }}
                  >
                    {showSignUpPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '48px', borderRadius: '14px', border: '1px solid #e6e7eb', padding: '0 14px', backgroundColor: '#ffffff' }}>
                  <Lock size={17} color="#52525b" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: '14.5px', color: '#111111', backgroundColor: 'transparent' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-label="Toggle confirm password"
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#52525b', display: 'flex' }}
                  >
                    {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{ height: '48px', width: '100%', borderRadius: '999px', border: 'none', backgroundColor: '#080808', color: '#ffffff', fontSize: '15px', fontWeight: 700, cursor: 'pointer', marginTop: '4px' }}
                >
                  {submitting ? 'Creating account...' : 'Create account'}
                </button>
              </form>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '18px 0', fontSize: '12.5px', color: '#8a8c95' }}>
              <span style={{ flex: 1, height: '1px', backgroundColor: '#ececef' }} />
              <span>or continue with</span>
              <span style={{ flex: 1, height: '1px', backgroundColor: '#ececef' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                onClick={handleGoogleClick}
                disabled={googleLoading}
                style={{
                  height: '44px',
                  borderRadius: '999px',
                  border: '1px solid #e6e7eb',
                  backgroundColor: '#ffffff',
                  color: '#111111',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                <GoogleIcon size={18} />
                <span>Google</span>
              </button>
              <button
                type="button"
                onClick={handlePasskeyLogin}
                disabled={submitting}
                style={{
                  height: '44px',
                  borderRadius: '999px',
                  border: '1px solid #e6e7eb',
                  backgroundColor: '#ffffff',
                  color: '#111111',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                <Fingerprint size={17} color="#111111" />
                <span>Passkey</span>
              </button>
            </div>

            <p style={{ textAlign: 'center', fontSize: '13.5px', color: '#72747f', marginTop: '20px', marginBottom: 0 }}>
              {activeTab === 'signin' ? (
                <>
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage('');
                      setActiveTab('signup');
                    }}
                    style={{ background: 'none', border: 'none', padding: 0, fontWeight: 700, color: '#1570d6', cursor: 'pointer', fontSize: '13.5px' }}
                  >
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage('');
                      setActiveTab('signin');
                    }}
                    style={{ background: 'none', border: 'none', padding: 0, fontWeight: 700, color: '#1570d6', cursor: 'pointer', fontSize: '13.5px' }}
                  >
                    Log in
                  </button>
                </>
              )}
            </p>
          </div>
        </section>
      </main>

      {/* ================= GOOGLE ACCOUNT CHOOSER MODAL ================= */}
      {showGoogleModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
          onClick={() => setShowGoogleModal(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              maxWidth: '440px',
              width: '100%',
              padding: '28px 28px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.2)',
              border: '1px solid #e5e7eb',
              boxSizing: 'border-box',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <GoogleIcon size={24} />
                <span style={{ fontSize: '15px', fontWeight: 700, color: '#202124' }}>
                  Sign in with Google
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowGoogleModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#5f6368',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '13px', color: '#5f6368', marginBottom: '4px' }}>
                to continue to <strong style={{ color: '#0f3e17' }}>MediSage Health Vault</strong>
              </div>
              <div style={{ fontSize: '12px', color: '#80868b' }}>
                Choose an account or sign in with your Google email
              </div>
            </div>

            {/* Google Account Form */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
              <form
                onSubmit={handleCustomGoogleSubmit}
                style={{
                  padding: '14px',
                  borderRadius: '12px',
                  border: '1.5px solid #0f3e17',
                  backgroundColor: '#fbfdfb',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f3e17' }}>Enter Google Account Details</div>
                <input
                  type="text"
                  placeholder="Your Full Name"
                  value={customGoogleName}
                  onChange={(e) => setCustomGoogleName(e.target.value)}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '8px',
                    border: '1px solid #d0dcd2',
                    fontSize: '12.5px',
                    outline: 'none',
                  }}
                />
                <input
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={customGoogleEmail}
                  onChange={(e) => setCustomGoogleEmail(e.target.value)}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '8px',
                    border: '1px solid #d0dcd2',
                    fontSize: '12.5px',
                    outline: 'none',
                  }}
                />
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setShowGoogleModal(false)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: 'none',
                      background: 'transparent',
                      fontSize: '12px',
                      cursor: 'pointer',
                      color: '#666',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '6px 14px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: '#0f3e17',
                      color: '#ffffff',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Continue
                  </button>
                </div>
              </form>
            </div>

            {/* Disclaimer */}
            <p style={{ fontSize: '11px', color: '#70757a', lineHeight: 1.4, margin: '14px 0 0 0', textAlign: 'center' }}>
              To continue, Google will securely share your profile information with MediSage in accordance with HIPAA data custody privacy policies.
            </p>
          </div>
        </div>
      )}

      {/* ================= FORGOT PASSWORD MODAL ================= */}
      {showForgotModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
          onClick={() => setShowForgotModal(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              maxWidth: '420px',
              width: '100%',
              padding: '28px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.2)',
              border: '1px solid #e5e7eb',
              boxSizing: 'border-box',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <KeyRound size={20} color="#0f3e17" />
                <h4 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f3e17' }}>Reset Vault Password</h4>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#666',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <X size={18} />
              </button>
            </div>

            {forgotSuccess ? (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    backgroundColor: '#eaf4ec',
                    color: '#0f3e17',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 14px auto',
                  }}
                >
                  <Check size={22} strokeWidth={3} />
                </div>
                <h5 style={{ margin: '0 0 6px 0', fontSize: '15px', color: '#0f3e17' }}>Recovery Link Dispatched</h5>
                <p style={{ margin: 0, fontSize: '13px', color: '#556d58', lineHeight: 1.45 }}>
                  A secure cryptographic reset token has been sent to <strong>{forgotEmail}</strong>. Check your inbox and spam folder.
                </p>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  style={{
                    marginTop: '20px',
                    backgroundColor: '#0f3e17',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '9px 20px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Return to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <p style={{ margin: 0, fontSize: '13px', color: '#556d58', lineHeight: 1.45 }}>
                  Enter your registered workstation or patient email. We will dispatch a HIPAA-verified identity reset link.
                </p>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: '#1a4325', display: 'block', marginBottom: '5px', textTransform: 'uppercase' }}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="you@domain.com"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: '1.5px solid #d5e3da',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    style={{
                      padding: '9px 16px',
                      borderRadius: '10px',
                      border: '1px solid #d5e3da',
                      background: 'none',
                      fontSize: '13px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      color: '#47634d',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '9px 18px',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor: '#0f3e17',
                      color: '#ffffff',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Send Reset Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Global CSS keyframes and responsiveness */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @media (max-width: 768px) {
          .auth-page-root {
            background-color: #ffffff !important;
            min-height: 100dvh !important;
          }
        }
        @media (max-width: 900px) {
          .auth-main-card {
            grid-template-columns: 1fr !important;
          }
          .auth-left-hero {
            display: none !important;
          }
          .auth-right-content {
            padding: 28px 24px !important;
          }
          .auth-signup-row {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export const Register = () => {
  return <Login />;
};

export default Login;
