import React, { useState } from 'react';
import { X, Calendar, ChevronDown } from 'lucide-react';
import { authService } from '../services/api';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const ALLERGY_TAGS = [
  { label: 'Penicillin', color: '#3b82f6' },
  { label: 'Sulfa', color: '#22c55e' },
  { label: 'Peanuts', color: '#a855f7' },
  { label: 'Latex', color: '#f59e0b' },
  { label: 'Dust', color: '#0ea5e9' },
  { label: 'Dairy', color: '#ec4899' },
  { label: 'Seafood', color: '#06b6d4' },
  { label: 'Pollen', color: '#16a34a' },
  { label: 'None', color: '#9ca3af' },
];

export const FirstLoginSetupModal = ({ isOpen, user, onComplete }) => {
  const [profileMode, setProfileMode] = useState('personal'); // 'personal' | 'family'
  const [name, setName] = useState(user?.name || '');
  const [bloodGroup, setBloodGroup] = useState(() => {
    if (!user?.bloodGroup) return 'O+';
    return BLOOD_GROUPS.find((bg) => user.bloodGroup.startsWith(bg)) || 'O+';
  });
  const [dateOfBirth, setDateOfBirth] = useState(
    user?.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : ''
  );
  const [iceAlerts, setIceAlerts] = useState(true);
  const [selectedAllergies, setSelectedAllergies] = useState(
    Array.isArray(user?.allergies) ? user.allergies : []
  );
  const [emergencyPhone, setEmergencyPhone] = useState(
    user?.emergencyContact?.phone || ''
  );
  const [saving, setSaving] = useState(false);

  if (!isOpen || !user) return null;

  const toggleAllergy = (label) => {
    if (label === 'None') {
      setSelectedAllergies([]);
      return;
    }
    setSelectedAllergies((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  };

  const handleClear = () => {
    setName('');
    setDateOfBirth('');
    setSelectedAllergies([]);
    setEmergencyPhone('');
    setBloodGroup('O+');
    setIceAlerts(true);
  };

  const handleClose = () => {
    const uid = user._id || user.id;
    if (uid) localStorage.setItem(`medisage_onboarded_${uid}`, 'true');
    onComplete?.(user);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updates = {
        name: name.trim() || user.name || 'Patient',
        bloodGroup,
        ...(dateOfBirth ? { dateOfBirth } : {}),
        allergies: selectedAllergies,
        emergencyContact: {
          name: user.emergencyContact?.name || 'Emergency Contact',
          relationship: profileMode === 'family' ? 'Caregiver' : 'Family',
          phone: emergencyPhone.trim(),
        },
        onboarded: true,
      };
      const updated = await authService.updateProfile(updates);
      const uid = user._id || user.id;
      if (uid) localStorage.setItem(`medisage_onboarded_${uid}`, 'true');
      onComplete?.(updated || { ...user, ...updates });
    } finally {
      setSaving(false);
    }
  };

  const softInput = {
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: '#f4f4f5',
    border: 'none',
    borderRadius: '14px',
    padding: '13px 15px',
    fontSize: '15px',
    color: '#111111',
    outline: 'none',
    fontFamily: 'var(--font-sans)',
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: '#f3f3f4',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0',
        fontFamily: 'var(--font-sans)',
        boxSizing: 'border-box',
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: '100%',
          maxWidth: '440px',
          height: '100dvh',
          maxHeight: '100dvh',
          backgroundColor: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        {/* Top Centered Header + X Button */}
        <div
          style={{
            position: 'relative',
            padding: 'calc(18px + env(safe-area-inset-top, 0px)) 20px 12px',
            textAlign: 'center',
            flexShrink: 0,
          }}
        >
          <h2 style={{ fontSize: '19px', fontWeight: 700, color: '#111111', margin: 0, letterSpacing: '-0.015em' }}>
            Health Profile
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Skip setup"
            style={{
              position: 'absolute',
              right: '18px',
              top: 'calc(14px + env(safe-area-inset-top, 0px))',
              width: '34px',
              height: '34px',
              borderRadius: '999px',
              border: 'none',
              backgroundColor: '#f4f4f5',
              color: '#111111',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '6px 20px 24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Segmented Pill Toggle */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                display: 'inline-grid',
                gridTemplateColumns: '1fr 1fr',
                backgroundColor: '#ebebee',
                padding: '4px',
                borderRadius: '999px',
                minWidth: '216px',
              }}
            >
              {[
                { id: 'personal', label: 'Personal' },
                { id: 'family', label: 'Caregiver' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProfileMode(opt.id)}
                  style={{
                    border: 'none',
                    borderRadius: '999px',
                    padding: '8px 18px',
                    fontSize: '13.5px',
                    fontWeight: 600,
                    backgroundColor: profileMode === opt.id ? '#ffffff' : 'transparent',
                    color: profileMode === opt.id ? '#111111' : '#52525b',
                    boxShadow: profileMode === opt.id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                    cursor: 'pointer',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 500, color: '#6b7280', marginBottom: '7px' }}>
              Name
            </div>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              style={{ ...softInput, marginBottom: '10px' }}
            />
            {/* Emergency Contact Row (dropdown-styled clean row) */}
            <div style={{ position: 'relative' }}>
              <input
                type="tel"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                placeholder="Emergency phone (optional)"
                style={{ ...softInput, paddingRight: '38px' }}
              />
              <ChevronDown size={17} color="#71717a" style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            </div>
          </div>

          {/* Date of Birth */}
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 500, color: '#6b7280', marginBottom: '7px' }}>
              Date of birth
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                style={{ ...softInput, paddingRight: '42px' }}
              />
              <Calendar size={17} color="#71717a" style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            </div>
          </div>

          {/* ICE Toggle Switch Row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 0' }}>
            <span style={{ fontSize: '14.5px', fontWeight: 500, color: '#52525b' }}>
              Enable 1-Click ICE Pass
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={iceAlerts}
              onClick={() => setIceAlerts((v) => !v)}
              style={{
                width: '50px',
                height: '30px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: iceAlerts ? '#18181b' : '#e4e4e7',
                padding: '3px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: iceAlerts ? 'flex-end' : 'flex-start',
                transition: 'background-color 0.2s',
              }}
            >
              <span
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '999px',
                  backgroundColor: '#ffffff',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
                }}
              />
            </button>
          </div>

          {/* Allergies Colored-Dot Pill Tags */}
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 500, color: '#6b7280', marginBottom: '9px' }}>
              Allergies
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {ALLERGY_TAGS.map((tag) => {
                const active = tag.label === 'None'
                  ? selectedAllergies.length === 0
                  : selectedAllergies.includes(tag.label);
                return (
                  <button
                    key={tag.label}
                    type="button"
                    onClick={() => toggleAllergy(tag.label)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      border: active ? '1.5px solid #18181b' : '1px solid transparent',
                      backgroundColor: active ? '#ffffff' : '#f4f4f5',
                      color: '#3f3f46',
                      borderRadius: '999px',
                      padding: '7px 13px',
                      fontSize: '13px',
                      fontWeight: active ? 600 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {tag.label !== 'None' && (
                      <span style={{ width: '6px', height: '6px', borderRadius: '999px', backgroundColor: tag.color, flexShrink: 0 }} />
                    )}
                    <span>{tag.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Blood Group Pill Selector */}
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 500, color: '#6b7280', marginBottom: '9px' }}>
              Blood group
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {BLOOD_GROUPS.map((bg) => {
                const active = bloodGroup === bg;
                return (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => setBloodGroup(bg)}
                    style={{
                      border: active ? '1.5px solid #18181b' : '1px solid #e4e4e7',
                      backgroundColor: active ? '#f4f4f5' : '#ffffff',
                      color: '#18181b',
                      borderRadius: '999px',
                      padding: '7px 16px',
                      fontSize: '13.5px',
                      fontWeight: active ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {bg}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Clear / Save Pill Buttons */}
        <div
          style={{
            borderTop: '1px solid #f0f0f2',
            padding: '14px 20px calc(18px + env(safe-area-inset-bottom, 0px))',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            backgroundColor: '#ffffff',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={handleClear}
            style={{
              height: '48px',
              borderRadius: '999px',
              border: '1px solid #e4e4e7',
              backgroundColor: '#ffffff',
              color: '#111111',
              fontSize: '15px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Clear
          </button>
          <button
            type="submit"
            disabled={saving}
            style={{
              height: '48px',
              borderRadius: '999px',
              border: 'none',
              backgroundColor: '#18181b',
              color: '#ffffff',
              fontSize: '15px',
              fontWeight: 600,
              cursor: saving ? 'wait' : 'pointer',
              opacity: saving ? 0.75 : 1,
            }}
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
};
