import React, { useState } from 'react';
import { Droplets, ShieldCheck, ArrowRight } from 'lucide-react';
import { authService } from '../services/api';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const FirstLoginSetupModal = ({ isOpen, user, onComplete }) => {
  const [name, setName] = useState(user?.name || '');
  const [bloodGroup, setBloodGroup] = useState(
    user?.bloodGroup && BLOOD_GROUPS.some((bg) => user.bloodGroup.startsWith(bg))
      ? BLOOD_GROUPS.find((bg) => user.bloodGroup.startsWith(bg))
      : 'O+'
  );
  const [dateOfBirth, setDateOfBirth] = useState(
    user?.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : ''
  );
  const [allergiesText, setAllergiesText] = useState(
    Array.isArray(user?.allergies) ? user.allergies.join(', ') : ''
  );
  const [emergencyPhone, setEmergencyPhone] = useState(
    user?.emergencyContact?.phone || ''
  );
  const [saving, setSaving] = useState(false);

  if (!isOpen || !user) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const allergies = allergiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const updates = {
        name: name.trim() || user.name || 'Patient',
        bloodGroup,
        ...(dateOfBirth ? { dateOfBirth } : {}),
        allergies,
        emergencyContact: {
          name: user.emergencyContact?.name || 'Emergency Contact',
          relationship: user.emergencyContact?.relationship || 'Family',
          phone: emergencyPhone.trim(),
        },
        onboarded: true,
      };

      const updated = await authService.updateProfile(updates);
      localStorage.setItem(`medisage_onboarded_${user._id || user.id}`, 'true');
      onComplete?.(updated || { ...user, ...updates });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(15, 23, 42, 0.58)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px',
        fontFamily: 'var(--font-sans)',
        boxSizing: 'border-box',
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: '#ffffff',
          borderRadius: '26px',
          padding: '24px 20px 22px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.22)',
          boxSizing: 'border-box',
          maxHeight: '92dvh',
          overflowY: 'auto',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '12px',
              backgroundColor: '#eaf4ec',
              color: '#0f3e17',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <ShieldCheck size={20} />
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f3e17', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              One-Time Setup
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111111', margin: 0, lineHeight: 1.15 }}>
              Complete your Health ID
            </h2>
          </div>
        </div>
        <p style={{ fontSize: '13px', color: '#6b7280', margin: '6px 0 18px', lineHeight: 1.45 }}>
          Add your basic medical details once so your ICE Pass, FHIR ID, and AI assistant stay accurate.
        </p>

        {/* Full Name */}
        <label style={{ display: 'block', marginBottom: '12px' }}>
          <span style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '5px' }}>
            Full Name *
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            style={{
              width: '100%',
              boxSizing: 'border-box',
              border: '1px solid #e5e7eb',
              borderRadius: '14px',
              padding: '11px 14px',
              fontSize: '14.5px',
              color: '#111111',
              outline: 'none',
            }}
          />
        </label>

        {/* Blood Group Pills */}
        <div style={{ marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
            <Droplets size={13} color="#dc2626" />
            <span>Blood Group *</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
            {BLOOD_GROUPS.map((bg) => (
              <button
                key={bg}
                type="button"
                onClick={() => setBloodGroup(bg)}
                style={{
                  border: bloodGroup === bg ? '1.5px solid #dc2626' : '1px solid #e5e7eb',
                  backgroundColor: bloodGroup === bg ? '#fef2f2' : '#ffffff',
                  color: bloodGroup === bg ? '#b91c1c' : '#374151',
                  borderRadius: '12px',
                  padding: '9px 0',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {bg}
              </button>
            ))}
          </div>
        </div>

        {/* Date of Birth */}
        <label style={{ display: 'block', marginBottom: '12px' }}>
          <span style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '5px' }}>
            Date of Birth
          </span>
          <input
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              border: '1px solid #e5e7eb',
              borderRadius: '14px',
              padding: '10px 14px',
              fontSize: '14px',
              color: '#111111',
              outline: 'none',
            }}
          />
        </label>

        {/* Allergies */}
        <label style={{ display: 'block', marginBottom: '12px' }}>
          <span style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '5px' }}>
            Allergies (optional)
          </span>
          <input
            type="text"
            value={allergiesText}
            onChange={(e) => setAllergiesText(e.target.value)}
            placeholder="e.g. Penicillin, Peanuts"
            style={{
              width: '100%',
              boxSizing: 'border-box',
              border: '1px solid #e5e7eb',
              borderRadius: '14px',
              padding: '11px 14px',
              fontSize: '14px',
              color: '#111111',
              outline: 'none',
            }}
          />
        </label>

        {/* Emergency Contact Phone */}
        <label style={{ display: 'block', marginBottom: '18px' }}>
          <span style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '5px' }}>
            Emergency Contact Phone (optional)
          </span>
          <input
            type="tel"
            value={emergencyPhone}
            onChange={(e) => setEmergencyPhone(e.target.value)}
            placeholder="+91 98765 43210"
            style={{
              width: '100%',
              boxSizing: 'border-box',
              border: '1px solid #e5e7eb',
              borderRadius: '14px',
              padding: '11px 14px',
              fontSize: '14px',
              color: '#111111',
              outline: 'none',
            }}
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          style={{
            width: '100%',
            height: '48px',
            borderRadius: '999px',
            border: 'none',
            backgroundColor: '#111111',
            color: '#ffffff',
            fontSize: '15px',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: saving ? 'wait' : 'pointer',
          }}
        >
          <span>{saving ? 'Saving...' : 'Save & Continue'}</span>
          {!saving && <ArrowRight size={16} />}
        </button>
      </form>
    </div>
  );
};
