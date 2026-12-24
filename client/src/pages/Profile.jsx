import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check, LogOut, Fingerprint, UserCircle, ShieldAlert, Globe,
  Calendar, ShieldCheck, Sun, ArrowRight,
} from 'lucide-react';
import { startRegistration } from '@simplewebauthn/browser';
import { VaultLayout } from '../components/VaultLayout';
import { PillBadge, PrimaryButton } from '../components/PillBadge';
import { EmergencyModal } from '../components/EmergencyModal';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';

export const Profile = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [passkeyStatus, setPasskeyStatus] = useState('');
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const [editingMobileProfile, setEditingMobileProfile] = useState(false);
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
      {/* ================= MOBILE PROFILE VIEW (<= 768px) ================= */}
      <div
        className="mobile-app-view"
        style={{
          backgroundColor: '#f6f6f7',
          minHeight: '100vh',
          fontFamily: 'var(--font-sans)',
          color: '#18181b',
          paddingBottom: '28px',
        }}
      >
        {/* Clean Centered Header */}
        <div
          style={{
            backgroundColor: '#ffffff',
            padding: '18px 20px 16px',
            textAlign: 'center',
            fontSize: '18px',
            fontWeight: 700,
            color: '#111111',
            borderBottom: '1px solid #f0f0f2',
          }}
        >
          Profile
        </div>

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
            <button type="button" onClick={() => setEditingMobileProfile((v) => !v)} style={rowStyle(false)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <UserCircle size={20} color="#27272a" strokeWidth={1.7} />
                <span>Manage Profile</span>
              </span>
              <ArrowRight size={16} color="#52525b" />
            </button>

            <button type="button" onClick={handleAddPasskey} disabled={passkeyBusy} style={rowStyle(false)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <Fingerprint size={20} color="#27272a" strokeWidth={1.7} />
                <span>{passkeyBusy ? 'Setting up Passkey...' : 'Passkey & Security'}</span>
              </span>
              <ArrowRight size={16} color="#52525b" />
            </button>

            <button type="button" onClick={() => setShowEmergencyModal(true)} style={rowStyle(false)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <ShieldAlert size={20} color="#27272a" strokeWidth={1.7} />
                <span>Emergency ICE Card</span>
              </span>
              <ArrowRight size={16} color="#52525b" />
            </button>

            <div style={rowStyle(true)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <Globe size={20} color="#27272a" strokeWidth={1.7} />
                <span>Language</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#71717a' }}>
                English <ArrowRight size={16} color="#52525b" />
              </span>
            </div>
          </div>

          {/* Inline Mobile Edit Form (when Manage Profile tapped) */}
          {editingMobileProfile && (
            <form
              onSubmit={(e) => {
                handleSave(e);
                setEditingMobileProfile(false);
              }}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '18px',
                padding: '16px',
                marginBottom: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
              }}
            >
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Full name"
                className="input-botanical"
              />
              <input
                type="text"
                value={formData.bloodGroup}
                onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                placeholder="Blood group (e.g. O+ Positive)"
                className="input-botanical"
              />
              <input
                type="text"
                value={formData.allergies}
                onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                placeholder="Allergies (comma separated)"
                className="input-botanical"
              />
              <input
                type="text"
                value={formData.iceName}
                onChange={(e) => setFormData({ ...formData, iceName: e.target.value })}
                placeholder="Emergency contact name"
                className="input-botanical"
              />
              <input
                type="tel"
                value={formData.icePhone}
                onChange={(e) => setFormData({ ...formData, icePhone: e.target.value })}
                placeholder="Emergency contact phone"
                className="input-botanical"
              />
              <button
                type="submit"
                style={{
                  height: '44px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: '#161616',
                  color: '#ffffff',
                  fontSize: '14.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  marginTop: '4px',
                }}
              >
                Save Changes
              </button>
            </form>
          )}

          {/* Preferences Group */}
          <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#71717a', margin: '0 0 8px 4px' }}>
            Preferences
          </div>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '18px', overflow: 'hidden', marginBottom: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <button type="button" onClick={() => navigate('/timeline')} style={rowStyle(false)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <Calendar size={20} color="#27272a" strokeWidth={1.7} />
                <span>Timeline</span>
              </span>
              <ArrowRight size={16} color="#52525b" />
            </button>

            <button type="button" onClick={() => navigate('/insurance')} style={rowStyle(false)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <ShieldCheck size={20} color="#27272a" strokeWidth={1.7} />
                <span>Insurance Plans</span>
              </span>
              <ArrowRight size={16} color="#52525b" />
            </button>

            <div style={rowStyle(true)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <Sun size={20} color="#27272a" strokeWidth={1.7} />
                <span>Theme</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#71717a' }}>
                Light <ArrowRight size={16} color="#52525b" />
              </span>
            </div>
          </div>

          {/* Session / Log out Group */}
          <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#71717a', margin: '0 0 8px 4px' }}>
            Session
          </div>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '18px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <button type="button" onClick={handleLogout} style={{ ...rowStyle(true), color: '#dc2626', fontWeight: 600 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <LogOut size={20} color="#dc2626" strokeWidth={1.8} />
                <span>Log out</span>
              </span>
              <ArrowRight size={16} color="#dc2626" />
            </button>
          </div>
        </div>
      </div>

      {/* ================= DESKTOP PROFILE (> 768px) ================= */}
      <div className="desktop-only-view">
      <main className="container" style={{ paddingTop: '32px', paddingBottom: '56px', maxWidth: '840px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px', marginBottom: '28px' }}>
          <div>
            <span className="eyebrow-label">PATIENT IDENTIFICATION</span>
            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '44px',
                fontWeight: 300,
                color: 'var(--color-forest-ink)',
                margin: 0,
              }}
            >
              Medical Identity & Emergency Pass
            </h1>
            <p style={{ fontSize: '15px', color: '#555', marginTop: '6px' }}>
              Maintain verified blood type, critical allergy warnings, and emergency contact details.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setShowEmergencyModal(true)}
              className="btn-secondary-tint"
              style={{ padding: '11px 18px', fontSize: '13px' }}
            >
              Preview Emergency Card
            </button>
            <button
              type="button"
              onClick={handleAddPasskey}
              disabled={passkeyBusy}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '10px 18px',
                borderRadius: '999px',
                border: '1px solid #cce0d0',
                backgroundColor: '#eef5ef',
                color: '#0f3e17',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Fingerprint size={15} />
              <span>{passkeyBusy ? 'Setting up...' : 'Add Passkey'}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '10px 18px',
                borderRadius: '999px',
                border: '1px solid #f0c9c6',
                backgroundColor: '#fef2f2',
                color: '#991b1b',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <LogOut size={15} />
              <span>Log out</span>
            </button>
          </div>
        </div>

        {passkeyStatus && (
          <div
            style={{
              backgroundColor: passkeyStatus.startsWith('Passkey added') ? 'var(--color-keylime-wash)' : '#fef2f2',
              color: passkeyStatus.startsWith('Passkey added') ? 'var(--color-forest-ink)' : '#991b1b',
              padding: '12px 18px',
              borderRadius: '14px',
              marginBottom: '18px',
              fontSize: '13.5px',
              fontWeight: 500,
            }}
          >
            {passkeyStatus}
          </div>
        )}

        {savedNotice && (
          <div
            style={{
              backgroundColor: 'var(--color-keylime-wash)',
              color: 'var(--color-forest-ink)',
              padding: '14px 21px',
              borderRadius: 'var(--radius-cards)',
              marginBottom: '21px',
              fontSize: '14px',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Check size={18} strokeWidth={2.5} />
            <span>Patient profile & emergency medical credentials updated successfully!</span>
          </div>
        )}

        <form onSubmit={handleSave}>
          {/* PERSONAL VITALS */}
          <div
            className="card-rounded"
            style={{
              backgroundColor: 'var(--color-cream-paper)',
              border: '1px solid var(--color-border-mist)',
              borderRadius: 'var(--radius-cards)',
              padding: '35px',
              display: 'flex',
              flexDirection: 'column',
              gap: '21px',
              marginBottom: '28px',
            }}
          >
            <span className="eyebrow-label" style={{ margin: 0 }}>
              BASIC DEMOGRAPHICS
            </span>

            <div className="grid-2">
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-forest-ink)', display: 'block', marginBottom: '7px' }}>
                  FULL LEGAL NAME
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-botanical"
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-forest-ink)', display: 'block', marginBottom: '7px' }}>
                  EMAIL ADDRESS
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input-botanical"
                />
              </div>
            </div>

            <div className="grid-2">
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-forest-ink)', display: 'block', marginBottom: '7px' }}>
                  BLOOD GROUP TYPE
                </label>
                <select
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                  className="input-botanical"
                >
                  <option value="O+ Positive">O+ Positive (Most Common)</option>
                  <option value="O- Negative">O- Negative (Universal Donor)</option>
                  <option value="A+ Positive">A+ Positive</option>
                  <option value="A- Negative">A- Negative</option>
                  <option value="B+ Positive">B+ Positive</option>
                  <option value="B- Negative">B- Negative</option>
                  <option value="AB+ Positive">AB+ Positive (Universal Recipient)</option>
                  <option value="AB- Negative">AB- Negative</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-forest-ink)', display: 'block', marginBottom: '7px' }}>
                  DATE OF BIRTH
                </label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="input-botanical"
                />
              </div>
            </div>
          </div>

          {/* CRITICAL CLINICAL ALERTS */}
          <div
            className="card-rounded"
            style={{
              backgroundColor: 'var(--color-cream-paper)',
              border: '1px solid var(--color-border-mist)',
              borderRadius: 'var(--radius-cards)',
              padding: '35px',
              display: 'flex',
              flexDirection: 'column',
              gap: '21px',
              marginBottom: '28px',
            }}
          >
            <span className="eyebrow-label" style={{ margin: 0, color: '#c0392b' }}>
              CRITICAL MEDICAL WARNINGS
            </span>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-forest-ink)', display: 'block', marginBottom: '7px' }}>
                KNOWN DRUG & FOOD ALLERGIES (COMMA SEPARATED)
              </label>
              <input
                type="text"
                placeholder="e.g. Penicillin, Sulfonamides, Shellfish"
                value={formData.allergies}
                onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                className="input-botanical"
              />
              <span style={{ fontSize: '11px', color: '#666', marginTop: '4px', display: 'block' }}>
                Displayed prominently on your Emergency Health Pass for attending medical staff.
              </span>
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-forest-ink)', display: 'block', marginBottom: '7px' }}>
                CHRONIC HEALTH CONDITIONS (COMMA SEPARATED)
              </label>
              <input
                type="text"
                placeholder="e.g. Stage-1 Hypertension, Mild Dyslipidemia"
                value={formData.chronicConditions}
                onChange={(e) => setFormData({ ...formData, chronicConditions: e.target.value })}
                className="input-botanical"
              />
            </div>
          </div>

          {/* IN CASE OF EMERGENCY (I.C.E.) */}
          <div
            className="card-rounded"
            style={{
              backgroundColor: 'var(--color-keylime-wash)',
              borderRadius: 'var(--radius-cards)',
              padding: '35px',
              display: 'flex',
              flexDirection: 'column',
              gap: '21px',
              marginBottom: '35px',
            }}
          >
            <span className="eyebrow-label" style={{ margin: 0 }}>
              IN CASE OF EMERGENCY (I.C.E.) CONTACT
            </span>

            <div className="grid-3">
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-forest-ink)', display: 'block', marginBottom: '7px' }}>
                  PRIMARY CONTACT NAME
                </label>
                <input
                  type="text"
                  required
                  value={formData.iceName}
                  onChange={(e) => setFormData({ ...formData, iceName: e.target.value })}
                  className="input-botanical"
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-forest-ink)', display: 'block', marginBottom: '7px' }}>
                  RELATIONSHIP
                </label>
                <input
                  type="text"
                  required
                  value={formData.iceRelationship}
                  onChange={(e) => setFormData({ ...formData, iceRelationship: e.target.value })}
                  className="input-botanical"
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-forest-ink)', display: 'block', marginBottom: '7px' }}>
                  PHONE NUMBER
                </label>
                <input
                  type="tel"
                  required
                  value={formData.icePhone}
                  onChange={(e) => setFormData({ ...formData, icePhone: e.target.value })}
                  className="input-botanical"
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                borderRadius: '999px',
                border: '1px solid #f0c9c6',
                backgroundColor: '#fef2f2',
                color: '#991b1b',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <LogOut size={16} />
              <span>Log out</span>
            </button>

            <PrimaryButton type="submit">
              Save Medical Identity
            </PrimaryButton>
          </div>
        </form>
      </main>
      </div>

      <EmergencyModal
        user={user}
        isOpen={showEmergencyModal}
        onClose={() => setShowEmergencyModal(false)}
      />
    </VaultLayout>
  );
};
