import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check, LogOut, Fingerprint, UserCircle, ShieldAlert, Globe,
  Calendar, ShieldCheck, Sun, ArrowRight, ArrowLeft, Mail, Phone, AtSign, MessageCircle, Plus, Trash2,
} from 'lucide-react';
import { startRegistration } from '@simplewebauthn/browser';
import { VaultLayout } from '../components/VaultLayout';
import { PillBadge, PrimaryButton } from '../components/PillBadge';
import { EmergencyModal } from '../components/EmergencyModal';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { applyLanguage, getStoredLanguage, t } from '../utils/i18n';

export const Profile = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [passkeyStatus, setPasskeyStatus] = useState('');
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const [passkeys, setPasskeys] = useState([]);
  const [passkeysLoading, setPasskeysLoading] = useState(false);
  const [mobileSection, setMobileSection] = useState(null); // null | 'profile' | 'security' | 'language' | 'contact'
  const [language, setLanguage] = useState(() => getStoredLanguage());
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bloodGroup: user?.bloodGroup || 'O+ Positive',
    dateOfBirth: user?.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : '',
    allergies: (user?.allergies || []).join(', '),
    chronicConditions: (user?.chronicConditions || []).join(', '),
    iceName: user?.emergencyContact?.name || '',
    iceRelationship: user?.emergencyContact?.relationship || '',
    icePhone: user?.emergencyContact?.phone || '',
  });

  const handleSave = (e) => {
    e.preventDefault();
    const updated = {
      name: formData.name,
      email: formData.email,
      bloodGroup: formData.bloodGroup,
      dateOfBirth: formData.dateOfBirth,
      allergies: formData.allergies.split(',').map((a) => a.trim()).filter(Boolean),
      chronicConditions: formData.chronicConditions.split(',').map((c) => c.trim()).filter(Boolean),
      emergencyContact: {
        name: formData.iceName,
        relationship: formData.iceRelationship,
        phone: formData.icePhone,
      },
    };
    updateProfile(updated);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const loadPasskeys = async () => {
    setPasskeysLoading(true);
    try {
      const list = await authService.listPasskeys();
      setPasskeys(list);
    } catch {
      // ignore fetch error
    } finally {
      setPasskeysLoading(false);
    }
  };

  useEffect(() => {
    if (mobileSection === 'security') {
      loadPasskeys();
    }
  }, [mobileSection]);

  const handleDeletePasskey = async (id) => {
    try {
      await authService.deletePasskey(id);
      setPasskeys((prev) => prev.filter((pk) => pk.id !== id));
      setPasskeyStatus('Passkey removed.');
    } catch (err) {
      setPasskeyStatus(err?.response?.data?.error || 'Could not remove passkey.');
    }
  };

  const handleAddPasskey = async () => {
    setPasskeyStatus('');
    if (!window.PublicKeyCredential) {
      setPasskeyStatus('Passkeys are not supported on this browser.');
      return;
    }
    setPasskeyBusy(true);
    try {
      const options = await authService.getPasskeyRegisterOptions();
      const attestation = await startRegistration({ optionsJSON: options });
      await authService.verifyPasskeyRegister(attestation, navigator.platform || 'Device Passkey');
      setPasskeyStatus('Passkey added! You can now sign in with Face ID or Fingerprint.');
      await loadPasskeys();
    } catch (err) {
      if (err?.name !== 'NotAllowedError' && err?.name !== 'AbortError') {
        setPasskeyStatus(err?.response?.data?.error || err?.message || 'Could not add passkey.');
      }
    } finally {
      setPasskeyBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  const userInitial = (user?.name || 'P').trim().charAt(0).toUpperCase();

  const rowStyle = (isLast = false) => ({
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    padding: '15px 16px',
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: isLast ? 'none' : '1px solid #f0f0f2',
    color: '#18181b',
    fontSize: '15px',
    fontWeight: 500,
    cursor: 'pointer',
    textAlign: 'left',
    fontFamily: 'var(--font-sans)',
  });

  return (
    <VaultLayout section="Clinical Vault" breadcrumb="Profile & Custody" hideMobileTopbar>
      {/* ================= UNIFIED PROFILE VIEW (MOBILE & DESKTOP) ================= */}
      <div className="unified-profile-shell">
      {/* ================= MOBILE PROFILE VIEW (<= 768px) ================= */}
      <div
        className="unified-profile-view"
        style={{
          backgroundColor: '#fbf8f2',
          minHeight: '100svh',
          fontFamily: 'var(--font-sans)',
          color: '#18181b',
          paddingBottom: 'calc(96px + env(safe-area-inset-bottom, 0px))',
        }}
      >
        {/* Centered Header (with Back button on sub-pages) */}
        <div
          style={{
            backgroundColor: 'transparent',
            padding: '20px 16px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            borderBottom: '1px solid #ece6dc',
          }}
        >
          {mobileSection && (
            <button
              type="button"
              onClick={() => setMobileSection(null)}
              aria-label="Back to Profile"
              style={{
                position: 'absolute',
                left: '14px',
                background: 'none',
                border: 'none',
                color: '#111111',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                padding: '4px',
              }}
            >
              <ArrowLeft size={19} />
            </button>
          )}
          <span style={{ fontSize: '18px', fontWeight: 700, color: '#111111' }}>
            {mobileSection === 'profile'
              ? 'Manage Profile'
              : mobileSection === 'security'
              ? 'Passkey & Security'
              : mobileSection === 'language'
              ? 'Language'
              : mobileSection === 'contact'
              ? 'Contact Team'
              : 'Profile'}
          </span>
        </div>

        {/* Dedicated Sub-Pages */}
        {mobileSection === 'profile' ? (
          <div style={{ padding: '16px' }}>
            <form
              onSubmit={(e) => {
                handleSave(e);
                setMobileSection(null);
              }}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '18px',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
              }}
            >
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#52525b' }}>
                Full name
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-botanical"
                  style={{ marginTop: '5px' }}
                />
              </label>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#52525b' }}>
                Blood group
                <input
                  type="text"
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                  placeholder="O+ Positive"
                  className="input-botanical"
                  style={{ marginTop: '5px' }}
                />
              </label>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#52525b' }}>
                Date of birth
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="input-botanical"
                  style={{ marginTop: '5px' }}
                />
              </label>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#52525b' }}>
                Allergies (comma separated)
                <input
                  type="text"
                  value={formData.allergies}
                  onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                  placeholder="Penicillin, Shellfish"
                  className="input-botanical"
                  style={{ marginTop: '5px' }}
                />
              </label>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#52525b' }}>
                Chronic conditions
                <input
                  type="text"
                  value={formData.chronicConditions}
                  onChange={(e) => setFormData({ ...formData, chronicConditions: e.target.value })}
                  placeholder="Hypertension"
                  className="input-botanical"
                  style={{ marginTop: '5px' }}
                />
              </label>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#52525b' }}>
                Emergency contact name
                <input
                  type="text"
                  value={formData.iceName}
                  onChange={(e) => setFormData({ ...formData, iceName: e.target.value })}
                  className="input-botanical"
                  style={{ marginTop: '5px' }}
                />
              </label>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#52525b' }}>
                Emergency contact phone
                <input
                  type="tel"
                  value={formData.icePhone}
                  onChange={(e) => setFormData({ ...formData, icePhone: e.target.value })}
                  className="input-botanical"
                  style={{ marginTop: '5px' }}
                />
              </label>
              <button
                type="submit"
                style={{
                  height: '46px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: '#161616',
                  color: '#ffffff',
                  fontSize: '15px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  marginTop: '6px',
                }}
              >
                Save Changes
              </button>
            </form>
          </div>
        ) : mobileSection === 'security' ? (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ backgroundColor: '#ffffff', borderRadius: '18px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '14px', backgroundColor: '#e6dffd', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Fingerprint size={22} color="#2b2438" />
                </div>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#111111' }}>Passkeys</div>
                  <div style={{ fontSize: '13px', color: '#71717a' }}>
                    {passkeys.length > 0
                      ? `${passkeys.length} passkey${passkeys.length === 1 ? '' : 's'} active`
                      : user?.passkeyCount
                      ? `${user.passkeyCount} passkey(s) active`
                      : 'No passkeys added yet'}
                  </div>
                </div>
              </div>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13.5px', color: '#52525b', lineHeight: 1.5, margin: '0 0 16px' }}>
                Sign in instantly using Face ID, Touch ID, or your device fingerprint without typing a password.
              </p>

              {/* Active Passkeys List */}
              {passkeysLoading ? (
                <div style={{ fontSize: '13px', color: '#71717a', marginBottom: '12px' }}>Loading passkeys...</div>
              ) : passkeys.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
                  {passkeys.map((pk) => (
                    <div
                      key={pk.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        backgroundColor: '#f7f7f8',
                        border: '1px solid #e7e7ea',
                        borderRadius: '14px',
                        padding: '11px 12px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <Fingerprint size={18} color="#2b2438" style={{ flexShrink: 0 }} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#111111', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {pk.name}
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#71717a', marginTop: '1px' }}>
                            {pk.backedUp ? 'Synced' : 'This device'}
                            {pk.createdAt
                              ? ` · Added ${new Date(pk.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                              : ''}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeletePasskey(pk.id)}
                        aria-label={`Remove ${pk.name}`}
                        style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', padding: '6px', display: 'flex', flexShrink: 0 }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={handleAddPasskey}
                disabled={passkeyBusy}
                style={{
                  width: '100%',
                  height: '46px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: '#161616',
                  color: '#ffffff',
                  fontSize: '15px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {passkeyBusy ? 'Setting up Passkey...' : 'Add Passkey on This Device'}
              </button>
              {passkeyStatus && (
                <div style={{ marginTop: '12px', fontSize: '13px', fontWeight: 500, color: passkeyStatus.startsWith('Passkey added') ? '#0f3e17' : '#991b1b' }}>
                  {passkeyStatus}
                </div>
              )}
            </div>
          </div>
        ) : mobileSection === 'language' ? (
          <div style={{ padding: '16px' }}>
            <div style={{ backgroundColor: '#ffffff', borderRadius: '18px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
              {['English', 'Hindi', 'Spanish', 'French'].map((lang, idx, arr) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    setLanguage(lang);
                    applyLanguage(lang);
                  }}
                  style={rowStyle(idx === arr.length - 1)}
                >
                  <span>{lang}</span>
                  {language === lang && <Check size={18} color="#161616" strokeWidth={2.5} />}
                </button>
              ))}
            </div>
          </div>
        ) : mobileSection === 'contact' ? (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { name: 'Yash Singhal', initials: 'YS', role: 'Full Stack & Lead', bio: 'Building MediSage Vault, security & cloud architecture.', stat1: 'Team 9', stat2: 'Lead', stat3: 'Web' },
              { name: 'Saurav Singh', initials: 'SS', role: 'Backend & API', bio: 'API engineering, integrations & database reliability.', stat1: 'Team 9', stat2: 'API', stat3: 'Cloud' },
              { name: 'Saumya Singhal', initials: 'SS', role: 'UI / UX & QA', bio: 'Designing clean healthcare workflows & user testing.', stat1: 'Team 9', stat2: 'UI/UX', stat3: 'QA' },
              { name: 'Sparsh Singhal', initials: 'SS', role: 'Frontend & Docs', bio: 'Frontend polish, accessibility & clinical reporting.', stat1: 'Team 9', stat2: 'UI', stat3: 'Docs' },
            ].map((member) => (
              <div
                key={member.name}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '26px',
                  overflow: 'hidden',
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
                  border: '1px solid #f0f0f2',
                  textAlign: 'center',
                }}
              >
                {/* Soft sky-blue cloud banner */}
                <div
                  style={{
                    position: 'relative',
                    height: '92px',
                    background: 'radial-gradient(circle at 28% 58%, #ffffff 0%, #eaf3fb 34%, #cfe2f2 100%)',
                    margin: '10px 10px 0',
                    borderRadius: '18px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: '20px',
                      left: '16%',
                      width: '90px',
                      height: '44px',
                      borderRadius: '999px',
                      backgroundColor: 'rgba(255,255,255,0.65)',
                      filter: 'blur(6px)',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '14px',
                      right: '18%',
                      width: '100px',
                      height: '50px',
                      borderRadius: '999px',
                      backgroundColor: 'rgba(255,255,255,0.58)',
                      filter: 'blur(7px)',
                    }}
                  />
                  <a
                    href="mailto:support@medisage.health"
                    aria-label={`Contact ${member.name}`}
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      width: '32px',
                      height: '32px',
                      borderRadius: '999px',
                      backgroundColor: 'rgba(255,255,255,0.9)',
                      color: '#111111',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                      textDecoration: 'none',
                    }}
                  >
                    <Plus size={16} strokeWidth={2.2} />
                  </a>
                </div>

                {/* Overlapping gradient-ring avatar */}
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '-34px', position: 'relative', zIndex: 2 }}>
                  <div
                    style={{
                      width: '68px',
                      height: '68px',
                      borderRadius: '999px',
                      padding: '2.5px',
                      background: 'conic-gradient(#6db1fb, #ff62ae, #ffbb33, #9fe36c, #6db1fb)',
                      boxShadow: '0 4px 14px rgba(0,0,0,0.08)',
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '999px',
                        backgroundColor: '#f8fafc',
                        border: '2.5px solid #ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        fontWeight: 700,
                        color: '#18181b',
                        boxSizing: 'border-box',
                      }}
                    >
                      {member.initials}
                    </div>
                  </div>
                </div>

                {/* Name & bio */}
                <div style={{ padding: '12px 20px 14px' }}>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: '#111111', letterSpacing: '-0.02em' }}>
                    {member.name}
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#71717a', lineHeight: 1.45, marginTop: '4px' }}>
                    {member.bio}
                  </div>
                </div>

                {/* 3-Column info pill */}
                <div
                  style={{
                    margin: '0 14px 12px',
                    backgroundColor: '#f7f7f8',
                    borderRadius: '16px',
                    padding: '12px 8px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    border: '1px solid #f0f0f2',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#111111' }}>{member.stat1}</div>
                    <div style={{ fontSize: '11px', color: '#71717a', marginTop: '1px' }}>Squad</div>
                  </div>
                  <div style={{ borderLeft: '1px solid #e5e5e7', borderRight: '1px solid #e5e5e7' }}>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#111111' }}>{member.stat2}</div>
                    <div style={{ fontSize: '11px', color: '#71717a', marginTop: '1px' }}>Focus</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#111111' }}>{member.stat3}</div>
                    <div style={{ fontSize: '11px', color: '#71717a', marginTop: '1px' }}>Track</div>
                  </div>
                </div>

                {/* Bottom icon row */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    borderTop: '1px solid #f0f0f2',
                    padding: '11px 0',
                  }}
                >
                  <a href="mailto:support@medisage.health" aria-label="Email" style={{ color: '#27272a', display: 'inline-flex', justifyContent: 'center' }}>
                    <Mail size={18} strokeWidth={1.8} />
                  </a>
                  <a href="https://medisage-delta.vercel.app" target="_blank" rel="noreferrer" aria-label="Website" style={{ color: '#27272a', display: 'inline-flex', justifyContent: 'center', borderLeft: '1px solid #f0f0f2', borderRight: '1px solid #f0f0f2' }}>
                    <AtSign size={18} strokeWidth={1.8} />
                  </a>
                  <a href="tel:+910000000000" aria-label="Phone" style={{ color: '#27272a', display: 'inline-flex', justifyContent: 'center' }}>
                    <Phone size={18} strokeWidth={1.8} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
        <div style={{ padding: '16px 16px 0' }}>
          {/* User Identity Card */}
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '18px',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              marginBottom: '20px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name || 'Profile'}
                style={{ width: '58px', height: '58px', borderRadius: '999px', objectFit: 'cover', flexShrink: 0 }}
              />
            ) : (
              <div
                style={{
                  width: '58px',
                  height: '58px',
                  borderRadius: '999px',
                  backgroundColor: '#e6dffd',
                  color: '#1b1724',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '22px',
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {userInitial}
              </div>
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '17px', fontWeight: 700, color: '#111111', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name || 'Patient'}
              </div>
              <div style={{ fontSize: '13.5px', color: '#71717a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '2px' }}>
                {user?.email || ''}
              </div>
            </div>
          </div>

          {passkeyStatus && (
            <div
              style={{
                backgroundColor: passkeyStatus.startsWith('Passkey added') ? '#eef5ef' : '#fef2f2',
                color: passkeyStatus.startsWith('Passkey added') ? '#0f3e17' : '#991b1b',
                padding: '11px 14px',
                borderRadius: '14px',
                marginBottom: '14px',
                fontSize: '13px',
                fontWeight: 500,
              }}
            >
              {passkeyStatus}
            </div>
          )}

          {savedNotice && (
            <div
              style={{
                backgroundColor: '#eef5ef',
                color: '#0f3e17',
                padding: '11px 14px',
                borderRadius: '14px',
                marginBottom: '14px',
                fontSize: '13px',
                fontWeight: 500,
              }}
            >
              Profile updated successfully!
            </div>
          )}

          {/* Account Group */}
          <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#71717a', margin: '0 0 8px 4px' }}>
            Account
          </div>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '18px', overflow: 'hidden', marginBottom: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <button type="button" onClick={() => setMobileSection('profile')} style={rowStyle(false)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <UserCircle size={20} color="#27272a" strokeWidth={1.7} />
                <span>{t(language, 'manageProfile')}</span>
              </span>
              <ArrowRight size={16} color="#52525b" />
            </button>

            <button type="button" onClick={() => setMobileSection('security')} style={rowStyle(false)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <Fingerprint size={20} color="#27272a" strokeWidth={1.7} />
                <span>{t(language, 'passkeySecurity')}</span>
              </span>
              <ArrowRight size={16} color="#52525b" />
            </button>

            <button type="button" onClick={() => setShowEmergencyModal(true)} style={rowStyle(false)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <ShieldAlert size={20} color="#27272a" strokeWidth={1.7} />
                <span>{t(language, 'emergencyIce')}</span>
              </span>
              <ArrowRight size={16} color="#52525b" />
            </button>

            <button type="button" onClick={() => setMobileSection('language')} style={rowStyle(true)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <Globe size={20} color="#27272a" strokeWidth={1.7} />
                <span>{t(language, 'language')}</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#71717a' }}>
                {language} <ArrowRight size={16} color="#52525b" />
              </span>
            </button>
          </div>

          {/* Preferences Group */}
          <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#71717a', margin: '0 0 8px 4px' }}>
            Preferences
          </div>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '18px', overflow: 'hidden', marginBottom: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <button type="button" onClick={() => navigate('/timeline')} style={rowStyle(false)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <Calendar size={20} color="#27272a" strokeWidth={1.7} />
                <span>{t(language, 'timeline')}</span>
              </span>
              <ArrowRight size={16} color="#52525b" />
            </button>

            <button type="button" onClick={() => navigate('/insurance')} style={rowStyle(false)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <ShieldCheck size={20} color="#27272a" strokeWidth={1.7} />
                <span>{t(language, 'insurancePlans')}</span>
              </span>
              <ArrowRight size={16} color="#52525b" />
            </button>

            <button type="button" onClick={() => setMobileSection('contact')} style={rowStyle(true)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <MessageCircle size={20} color="#27272a" strokeWidth={1.7} />
                <span>{t(language, 'contactTeam')}</span>
              </span>
              <ArrowRight size={16} color="#52525b" />
            </button>
          </div>

          {/* Session / Log out Group */}
          <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#71717a', margin: '0 0 8px 4px' }}>
            {t(language, 'session')}
          </div>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '18px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <button type="button" onClick={handleLogout} style={{ ...rowStyle(true), color: '#dc2626', fontWeight: 600 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <LogOut size={20} color="#dc2626" strokeWidth={1.8} />
                <span>{t(language, 'logout')}</span>
              </span>
              <ArrowRight size={16} color="#dc2626" />
            </button>
          </div>
        </div>
        )}
      </div>


      </div>
      <style>{`
        .unified-profile-shell {
          background-color: #fbf8f2;
          min-height: 100svh;
          display: flex;
          justify-content: center;
        }
        .unified-profile-view {
          width: 100%;
          max-width: 620px;
          padding-top: 8px;
          box-sizing: border-box;
        }
        @media (max-width: 768px) {
          .unified-profile-view {
            max-width: none;
            padding-top: 0;
          }
        }
      `}</style>

      <EmergencyModal
        user={user}
        isOpen={showEmergencyModal}
        onClose={() => setShowEmergencyModal(false)}
      />
    </VaultLayout>
  );
};
