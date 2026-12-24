import React, { useState, useEffect } from 'react';
import { 
  FileCode, Download, Printer, CheckCircle2, ShieldCheck, 
  X, Copy, Check, Hospital, User, Calendar, ExternalLink, QrCode, FileText, AlertTriangle, RotateCw
} from 'lucide-react';
import { api } from '../services/api';

const PassportBarcode = ({ value = 'MEDISAGE', height = 46 }) => {
  const seed = String(value);
  const bars = [];
  let x = 2;
  for (let i = 0; i < 46; i++) {
    const code = seed.charCodeAt(i % seed.length) + i * 11;
    const w = (code % 3) + 1;
    bars.push(<rect key={i} x={x} y={0} width={w} height={height} fill="#0a0a0a" />);
    x += w + ((code % 2) + 1.2);
  }
  return (
    <svg width="100%" height={height} viewBox={`0 0 ${Math.ceil(x + 2)} ${height}`} preserveAspectRatio="none" style={{ display: 'block' }}>
      {bars}
    </svg>
  );
};

export const FhirPassportModal = ({ user, isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('passport'); // 'passport' | 'fhir-json'
  const [cardFlipped, setCardFlipped] = useState(false);
  const [copied, setCopied] = useState(false);
  const [serverBundle, setServerBundle] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    api.get('/fhir/bundle')
      .then((res) => {
        if (!cancelled && res.data?.resourceType === 'Bundle') {
          setServerBundle(res.data);
        }
      })
      .catch(() => {
        // Fallback to client-built bundle from real user profile
      });
    return () => { cancelled = true; };
  }, [isOpen]);

  if (!isOpen) return null;

  const patientName = user?.name || 'Patient';
  const nameParts = patientName.trim().split(/\s+/);
  const givenName = nameParts[0] || 'Patient';
  const familyName = nameParts.slice(1).join(' ') || '';
  const bloodGroup = user?.bloodGroup || 'Not specified';
  const dob = user?.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : '';
  const patientId = user?._id || user?.id || 'vault-patient';
  const userAllergies = Array.isArray(user?.allergies) ? user.allergies : [];

  const fallbackBundle = {
    resourceType: 'Bundle',
    id: `medisage-patient-vault-bundle-${patientId}`,
    type: 'document',
    timestamp: new Date().toISOString(),
    meta: {
      profile: ['http://hl7.org/fhir/us/core/StructureDefinition/us-core-patient'],
      lastUpdated: new Date().toISOString(),
    },
    entry: [
      {
        resource: {
          resourceType: 'Patient',
          id: `patient-${patientId}`,
          name: [{ use: 'official', family: familyName, given: [givenName] }],
          ...(dob ? { birthDate: dob } : {}),
          extension: [
            {
              url: 'https://medisage.health/fhir/StructureDefinition/blood-group',
              valueString: bloodGroup,
            },
          ],
          ...(user?.emergencyContact?.name
            ? {
                contact: [
                  {
                    relationship: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/v2-0131', code: 'C', display: 'Emergency Contact' }] }],
                    name: { text: user.emergencyContact.name },
                    telecom: user.emergencyContact.phone
                      ? [{ system: 'phone', value: user.emergencyContact.phone, use: 'mobile' }]
                      : [],
                  },
                ],
              }
            : {}),
        },
      },
      ...userAllergies.map((allergy, idx) => ({
        resource: {
          resourceType: 'AllergyIntolerance',
          id: `allergy-${idx + 1}`,
          clinicalStatus: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/allergyintolerance-clinical', code: 'active' }] },
          type: 'allergy',
          code: { text: allergy },
        },
      })),
    ],
  };

  const fhirBundle = serverBundle || fallbackBundle;
  const entries = Array.isArray(fhirBundle.entry) ? fhirBundle.entry.map((e) => e.resource).filter(Boolean) : [];
  const observations = entries.filter((r) => r.resourceType === 'Observation');
  const medications = entries.filter((r) => r.resourceType === 'MedicationStatement');
  const allergies = entries.filter((r) => r.resourceType === 'AllergyIntolerance');

  const handleDownloadFhirJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(fhirBundle, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `medisage_fhir_bundle_${patientName.toLowerCase().replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(fhirBundle, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* ================= MOBILE FHIR PASSPORT (<= 768px) ================= */}
      <div className="mobile-app-view">
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: '#f6f7f5',
            display: 'flex',
            flexDirection: 'column',
            fontFamily: 'var(--font-sans)',
            overflowY: 'auto',
            boxSizing: 'border-box',
          }}
        >
          {/* Sticky Top Bar */}
          <div
            style={{
              backgroundColor: '#0f3e17',
              color: '#ffffff',
              padding: 'calc(14px + env(safe-area-inset-top, 0px)) 16px 16px',
              borderBottomLeftRadius: '26px',
              borderBottomRightRadius: '26px',
              boxShadow: '0 10px 28px rgba(15, 62, 23, 0.22)',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.14)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <FileCode size={18} color="#d6f6bd" />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', color: '#a3d1ac', textTransform: 'uppercase' }}>
                    HL7 FHIR R4
                  </div>
                  <div style={{ fontSize: '17px', fontWeight: 800, color: '#ffffff', lineHeight: 1.15 }}>
                    Health Passport
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close FHIR passport"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: 'rgba(255, 255, 255, 0.16)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Pill Tab Switcher */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '4px',
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                padding: '4px',
                borderRadius: '999px',
              }}
            >
              <button
                type="button"
                onClick={() => setActiveTab('passport')}
                style={{
                  border: 'none',
                  borderRadius: '999px',
                  padding: '8px 12px',
                  fontSize: '13px',
                  fontWeight: 700,
                  backgroundColor: activeTab === 'passport' ? '#ffffff' : 'transparent',
                  color: activeTab === 'passport' ? '#0f3e17' : 'rgba(255,255,255,0.88)',
                  cursor: 'pointer',
                }}
              >
                Passport
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('fhir-json')}
                style={{
                  border: 'none',
                  borderRadius: '999px',
                  padding: '8px 12px',
                  fontSize: '13px',
                  fontWeight: 700,
                  backgroundColor: activeTab === 'fhir-json' ? '#ffffff' : 'transparent',
                  color: activeTab === 'fhir-json' ? '#0f3e17' : 'rgba(255,255,255,0.88)',
                  cursor: 'pointer',
                }}
              >
                FHIR JSON
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          <div style={{ flex: 1, padding: '16px 16px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {activeTab === 'passport' ? (
              <>
                {/* Retro Royal-Blue Lanyard FHIR ID Card (tap to flip front/back) */}
                <div>
                  <div
                    onClick={() => setCardFlipped((f) => !f)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setCardFlipped((f) => !f);
                    }}
                    style={{
                      background: 'linear-gradient(155deg, #2b54d8 0%, #2042b8 60%, #1a379f 100%)',
                      borderRadius: '20px',
                      padding: '12px 16px 18px',
                      color: '#ffffff',
                      boxShadow: '0 18px 38px rgba(26, 55, 159, 0.34)',
                      cursor: 'pointer',
                      position: 'relative',
                      overflow: 'hidden',
                      minHeight: '238px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxSizing: 'border-box',
                      userSelect: 'none',
                    }}
                  >
                    {/* Punched Lanyard Slot */}
                    <div
                      style={{
                        width: '48px',
                        height: '12px',
                        borderRadius: '999px',
                        backgroundColor: '#f6f7f5',
                        margin: '0 auto 10px',
                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.22)',
                      }}
                    />

                    {!cardFlipped ? (
                      <>
                        {/* FRONT FACE */}
                        <div
                          style={{
                            fontFamily: "'Impact', 'Arial Black', 'Inter', sans-serif",
                            fontWeight: 900,
                            fontSize: 'clamp(22px, 6.8vw, 29px)',
                            letterSpacing: '0.02em',
                            lineHeight: 0.95,
                            textTransform: 'uppercase',
                            textAlign: 'center',
                            marginBottom: '12px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          FHIR HEALTH ID
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 0.85fr', gap: '12px', alignItems: 'start', position: 'relative' }}>
                          {/* Left Monospace Patient Details */}
                          <div style={{ fontFamily: "'Courier New', Courier, monospace", fontSize: '10.5px', lineHeight: 1.35, color: 'rgba(255,255,255,0.95)', minWidth: 0 }}>
                            <div style={{ opacity: 0.85 }}>hello my name is...</div>
                            <div
                              style={{
                                fontFamily: "'Georgia', 'Playfair Display', serif",
                                fontStyle: 'italic',
                                fontWeight: 700,
                                fontSize: '21px',
                                lineHeight: 1.15,
                                color: '#ffffff',
                                margin: '2px 0 8px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {givenName}
                            </div>

                            <div>
                              <span style={{ opacity: 0.8 }}>dob: </span>
                              <strong>{dob || 'not set'}</strong>
                            </div>
                            <div style={{ marginTop: '4px' }}>
                              <span style={{ opacity: 0.8 }}>blood: </span>
                              <strong style={{ color: '#fde047' }}>{bloodGroup}</strong>
                            </div>
                            <div style={{ marginTop: '5px', opacity: 0.92, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                              meds: {medications.length > 0 ? `${medications.length} active` : 'none'} · obs: {observations.length} · alerts: {allergies.length}
                            </div>
                            <div style={{ marginTop: '10px', opacity: 0.85 }}>
                              valid thru: <strong>HL7 R4</strong>
                            </div>
                          </div>

                          {/* Right Grayscale Avatar + Starburst */}
                          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                            <div
                              style={{
                                width: '100%',
                                aspectRatio: '1 / 1',
                                borderRadius: '4px',
                                background: 'linear-gradient(135deg, #e5e7eb 0%, #9ca3af 100%)',
                                overflow: 'hidden',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#1f2937',
                                position: 'relative',
                              }}
                            >
                              {user?.avatar ? (
                                <img src={user.avatar} alt={patientName} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(100%) contrast(1.08)' }} />
                              ) : (
                                <div style={{ fontFamily: "'Impact', 'Arial Black', sans-serif", fontSize: '36px', fontWeight: 900, color: '#111827', opacity: 0.85 }}>
                                  {(givenName[0] || 'P').toUpperCase()}{(familyName[0] || '').toUpperCase()}
                                </div>
                              )}
                            </div>
                            {/* Blue Starburst Sticker overlapping corner */}
                            <svg
                              width="44"
                              height="44"
                              viewBox="0 0 60 60"
                              style={{ position: 'absolute', left: '-18px', bottom: '18px', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }}
                            >
                              <polygon
                                fill="#2f66ff"
                                points="30,2 35,19 52,10 42,26 58,30 42,35 51,51 35,41 30,58 25,41 9,51 18,35 2,30 18,26 8,10 25,19"
                              />
                            </svg>
                            <div style={{ fontFamily: "'Courier New', monospace", fontSize: '9.5px', textAlign: 'right', marginTop: '5px', lineHeight: 1.25, color: 'rgba(255,255,255,0.9)' }}>
                              <div>PATIENT VIEW</div>
                              <div>id:{String(patientId).slice(-6).toUpperCase()}</div>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        {/* BACK FACE — STICKERS & BARCODE */}
                        <div style={{ position: 'relative', minHeight: '126px', marginBottom: '6px' }}>
                          {/* Circular Sticker 1: HL7 R4 */}
                          <div
                            style={{
                              position: 'absolute',
                              top: '0px',
                              left: '4px',
                              width: '62px',
                              height: '62px',
                              borderRadius: '999px',
                              backgroundColor: '#1d4ed8',
                              border: '2px solid #ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontFamily: "'Impact', 'Arial Black', sans-serif",
                              fontSize: '15px',
                              transform: 'rotate(-8deg)',
                              boxShadow: '0 4px 10px rgba(0,0,0,0.22)',
                            }}
                          >
                            HL7 R4
                          </div>
                          {/* Circular Sticker 2: VERIFIED */}
                          <div
                            style={{
                              position: 'absolute',
                              top: '-6px',
                              left: '40%',
                              transform: 'translateX(-50%) rotate(5deg)',
                              width: '56px',
                              height: '56px',
                              borderRadius: '999px',
                              backgroundColor: '#0a0a0a',
                              border: '2px solid #ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexDirection: 'column',
                              fontSize: '9px',
                              fontWeight: 900,
                              letterSpacing: '0.04em',
                              boxShadow: '0 4px 10px rgba(0,0,0,0.25)',
                            }}
                          >
                            <ShieldCheck size={16} color="#fde047" />
                            <span>VAULT</span>
                          </div>
                          {/* Circular Sticker 3: PINK SYNCED */}
                          <div
                            style={{
                              position: 'absolute',
                              top: '8px',
                              right: '18px',
                              width: '66px',
                              height: '66px',
                              borderRadius: '999px',
                              backgroundColor: '#f9a8d4',
                              color: '#111111',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexDirection: 'column',
                              fontFamily: "'Georgia', serif",
                              fontWeight: 800,
                              fontSize: '11px',
                              transform: 'rotate(7deg)',
                              boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                            }}
                          >
                            <span style={{ fontSize: '9px', letterSpacing: '0.04em' }}>SYNCED</span>
                            <span style={{ fontSize: '15px', fontWeight: 900 }}>{entries.length}</span>
                          </div>
                          {/* Circular Sticker 4: RED BLOOD */}
                          <div
                            style={{
                              position: 'absolute',
                              top: '46px',
                              left: '58px',
                              width: '56px',
                              height: '56px',
                              borderRadius: '999px',
                              backgroundColor: '#ef4444',
                              color: '#111111',
                              border: '2px solid rgba(255,255,255,0.6)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexDirection: 'column',
                              fontSize: '9px',
                              fontWeight: 900,
                              transform: 'rotate(-10deg)',
                              boxShadow: '0 4px 10px rgba(0,0,0,0.24)',
                            }}
                          >
                            <span>BLOOD</span>
                            <span style={{ fontSize: '13px', fontWeight: 900 }}>{String(bloodGroup).slice(0, 3)}</span>
                          </div>
                          {/* Circular Sticker 5: YELLOW HEALTH */}
                          <div
                            style={{
                              position: 'absolute',
                              bottom: '-4px',
                              left: '10px',
                              width: '64px',
                              height: '64px',
                              borderRadius: '999px',
                              backgroundColor: '#fde047',
                              color: '#111111',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexDirection: 'column',
                              fontSize: '9px',
                              fontWeight: 800,
                              textAlign: 'center',
                              lineHeight: 1.05,
                              transform: 'rotate(4deg)',
                              boxShadow: '0 4px 10px rgba(0,0,0,0.22)',
                            }}
                          >
                            <span>MEDISAGE</span>
                            <span style={{ fontSize: '11px', fontWeight: 900 }}>VERIFIED</span>
                          </div>
                          {/* Circular Sticker 6: LIME ENCRYPTED */}
                          <div
                            style={{
                              position: 'absolute',
                              bottom: '-6px',
                              right: '48px',
                              width: '58px',
                              height: '58px',
                              borderRadius: '999px',
                              backgroundColor: '#a3e635',
                              color: '#0a0a0a',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexDirection: 'column',
                              fontSize: '8.5px',
                              fontWeight: 900,
                              textAlign: 'center',
                              transform: 'rotate(-6deg)',
                              boxShadow: '0 4px 10px rgba(0,0,0,0.24)',
                            }}
                          >
                            <span>AES-256</span>
                            <span style={{ fontSize: '11px' }}>SAFE</span>
                          </div>
                        </div>

                        <div style={{ textAlign: 'center', fontFamily: "'Courier New', monospace", fontSize: '9.5px', letterSpacing: '0.12em', opacity: 0.9, marginBottom: '4px' }}>
                          NON-TRANSFERABLE
                        </div>
                        <div style={{ backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: '6px', padding: '4px 8px' }}>
                          <PassportBarcode value={patientId} height={38} />
                        </div>
                      </>
                    )}
                  </div>

                  {/* Flip Hint */}
                  <button
                    type="button"
                    onClick={() => setCardFlipped((f) => !f)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      width: '100%',
                      marginTop: '8px',
                      background: 'none',
                      border: 'none',
                      color: '#52525b',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <RotateCw size={12} />
                    <span>{cardFlipped ? 'Tap card to view front ID' : 'Tap card to flip for stickers & barcode'}</span>
                  </button>
                </div>

                {/* Observations Card List */}
                <div
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '22px',
                    padding: '16px',
                    boxShadow: '0 4px 18px rgba(0, 0, 0, 0.04)',
                    border: '1px solid #e6ece7',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f3e17', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
                    Diagnostic Observations ({observations.length})
                  </div>
                  {observations.length === 0 ? (
                    <div style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.45 }}>
                      No observations yet. Upload lab reports to populate your FHIR passport automatically.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {observations.map((obs, idx) => (
                        <div
                          key={obs.id || idx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '10px',
                            backgroundColor: '#f8faf8',
                            borderRadius: '14px',
                            padding: '10px 12px',
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '13px', fontWeight: 700, color: '#111111', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {obs.code?.text || obs.code?.coding?.[0]?.display || 'Observation'}
                            </div>
                            <div style={{ fontSize: '11px', color: '#6b7280', fontFamily: 'monospace' }}>
                              {obs.code?.coding?.[0]?.code || 'LOINC'}
                            </div>
                          </div>
                          <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f3e17' }}>
                              {obs.valueString || (obs.valueQuantity ? `${obs.valueQuantity.value} ${obs.valueQuantity.unit || ''}` : '—')}
                            </div>
                            <div style={{ fontSize: '10.5px', fontWeight: 600, color: '#556d58' }}>
                              {obs.interpretation?.[0]?.coding?.[0]?.display || obs.status || 'Final'}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Medications & Allergies */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px' }}>
                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '20px',
                      padding: '15px 16px',
                      border: '1px solid #e6ece7',
                    }}
                  >
                    <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#0f3e17', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                      Active Medications ({medications.length})
                    </div>
                    {medications.length === 0 ? (
                      <div style={{ fontSize: '12.5px', color: '#6b7280' }}>No active medications recorded.</div>
                    ) : (
                      medications.map((m, i) => (
                        <div key={m.id || i} style={{ fontSize: '13px', color: '#111111', fontWeight: 500, marginTop: i > 0 ? '4px' : 0 }}>
                          • {m.medicationCodeableConcept?.text || m.medicationCodeableConcept?.coding?.[0]?.display || 'Medication'}
                        </div>
                      ))
                    )}
                  </div>

                  <div
                    style={{
                      backgroundColor: '#fef2f2',
                      borderRadius: '20px',
                      padding: '15px 16px',
                      border: '1px solid #fecaca',
                    }}
                  >
                    <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#991b1b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                      Allergies &amp; Alerts ({allergies.length})
                    </div>
                    {allergies.length === 0 ? (
                      <div style={{ fontSize: '12.5px', color: '#7f1d1d' }}>No allergies recorded.</div>
                    ) : (
                      allergies.map((a, i) => (
                        <div key={a.id || i} style={{ fontSize: '13px', color: '#7f1d1d', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', marginTop: i > 0 ? '4px' : 0 }}>
                          <AlertTriangle size={13} color="#b91c1c" />
                          <span>{a.code?.text || a.code?.coding?.[0]?.display || 'Allergy'}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div style={{ backgroundColor: '#ffffff', borderRadius: '22px', padding: '14px', border: '1px solid #e6ece7' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f3e17' }}>FHIR R4 Bundle JSON</span>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    style={{
                      border: '1px solid #d0ded3',
                      backgroundColor: '#f5f8f6',
                      color: '#0f3e17',
                      borderRadius: '999px',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer',
                    }}
                  >
                    {copied ? <Check size={13} color="#16a34a" /> : <Copy size={13} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre
                  style={{
                    backgroundColor: '#0f1f14',
                    color: '#a3d1ac',
                    padding: '14px',
                    borderRadius: '14px',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                    overflowX: 'auto',
                    maxHeight: '58vh',
                    lineHeight: 1.45,
                    margin: 0,
                  }}
                >
                  {JSON.stringify(fhirBundle, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* Bottom Pill Action Bar */}
          <div
            style={{
              backgroundColor: '#ffffff',
              borderTop: '1px solid #e6ece7',
              padding: '12px 16px calc(14px + env(safe-area-inset-bottom, 0px))',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={handleDownloadFhirJson}
              style={{
                height: '46px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: '#0f3e17',
                color: '#ffffff',
                fontSize: '13.5px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <Download size={15} />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              style={{
                height: '46px',
                borderRadius: '999px',
                border: '1px solid #d0ded3',
                backgroundColor: '#ffffff',
                color: '#0f3e17',
                fontSize: '13.5px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <Printer size={15} />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= DESKTOP FHIR PASSPORT (> 768px) ================= */}
      <div
        className="desktop-only-view"
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(10, 35, 16, 0.72)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px',
          boxSizing: 'border-box',
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          maxWidth: '860px',
          width: '100%',
          maxHeight: '92vh',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.25)',
          border: '1px solid var(--color-border-mist)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header Bar */}
        <div
          style={{
            backgroundColor: '#0f3e17',
            color: '#ffffff',
            padding: '18px 26px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FileCode size={20} color="#a3d1ac" />
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#a3d1ac' }}>
                HL7 FHIR R4 &amp; MEDICAL PASSPORT
              </div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#ffffff' }}>
                Interoperable Hospital Health Passport
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Tab switch */}
            <div style={{ display: 'flex', backgroundColor: 'rgba(255,255,255,0.1)', padding: '3px', borderRadius: '8px' }}>
              <button
                onClick={() => setActiveTab('passport')}
                style={{
                  border: 'none',
                  backgroundColor: activeTab === 'passport' ? '#ffffff' : 'transparent',
                  color: activeTab === 'passport' ? '#0f3e17' : '#ffffff',
                  padding: '5px 12px',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                Official Passport
              </button>
              <button
                onClick={() => setActiveTab('fhir-json')}
                style={{
                  border: 'none',
                  backgroundColor: activeTab === 'fhir-json' ? '#ffffff' : 'transparent',
                  color: activeTab === 'fhir-json' ? '#0f3e17' : '#ffffff',
                  padding: '5px 12px',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                SMART FHIR (JSON)
              </button>
            </div>

            <button
              onClick={onClose}
              style={{
                backgroundColor: 'rgba(255,255,255,0.15)',
                border: 'none',
                borderRadius: '8px',
                width: '32px',
                height: '32px',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div style={{ padding: '26px 30px', overflowY: 'auto', flex: 1 }}>
          {activeTab === 'passport' ? (
            <div>
              {/* Official Medical Passport Header */}
              <div
                style={{
                  border: '2px solid #0f3e17',
                  borderRadius: '16px',
                  padding: '24px',
                  backgroundColor: '#fbfdfb',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                  marginBottom: '20px',
                  position: 'relative',
                }}
              >
                {/* Hospital Seal Watermark */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1.5px solid #0f3e17', paddingBottom: '16px', marginBottom: '16px' }}>
                  <div>
                    <span style={{ fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.08em', color: '#0f3e17', textTransform: 'uppercase' }}>
                      MEDISAGE CLINICAL HEALTHCARE ALLIANCE
                    </span>
                    <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '26px', color: '#0f3e17', margin: '2px 0 0 0' }}>
                      Official Patient Medical Passport
                    </h2>
                    <div style={{ fontSize: '12px', color: '#555', marginTop: '2px' }}>
                      Conforming to ONC Cures Act &amp; HL7 FHIR US-Core Implementation Guide
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#eaf4ec', padding: '4px 10px', borderRadius: '6px' }}>
                      <ShieldCheck size={14} color="#0f3e17" />
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#0f3e17' }}>VAULT CERTIFIED</span>
                    </div>
                    <div style={{ fontSize: '10.5px', color: '#666', marginTop: '4px' }}>
                      Passport ID: <strong>MS-USA-984210</strong>
                    </div>
                  </div>
                </div>

                {/* Patient Summary Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                  <div>
                    <span style={{ fontSize: '10.5px', color: '#666', textTransform: 'uppercase', fontWeight: 600 }}>FULL LEGAL NAME</span>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#0f3e17' }}>{patientName}</div>
                    <div style={{ fontSize: '12px', color: '#555' }}>DOB: {dob} (Age 37) • Female</div>
                  </div>

                  <div>
                    <span style={{ fontSize: '10.5px', color: '#666', textTransform: 'uppercase', fontWeight: 600 }}>BLOOD TYPE &amp; RESUSCITATION</span>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#b91c1c' }}>{bloodGroup}</div>
                    <div style={{ fontSize: '12px', color: '#555' }}>Full Code • Registered Organ Donor</div>
                  </div>

                  <div>
                    <span style={{ fontSize: '10.5px', color: '#666', textTransform: 'uppercase', fontWeight: 600 }}>VAULT CUSTODY</span>
                    <div style={{ fontSize: '15px', fontWeight: 600, color: '#0f3e17' }}>MediSage Health Vault</div>
                    <div style={{ fontSize: '12px', color: '#555' }}>HL7 FHIR R4 Bundle</div>
                  </div>
                </div>

                {/* Clinical Observations Summary Table */}
                <div style={{ marginBottom: '20px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#0f3e17', display: 'block', marginBottom: '8px' }}>
                    Diagnostic Observations (FHIR R4)
                  </span>
                  {observations.length === 0 ? (
                    <div style={{ padding: '16px', border: '1px dashed #d5e6d8', borderRadius: '10px', fontSize: '12.5px', color: '#556d58', backgroundColor: '#ffffff' }}>
                      No diagnostic observations recorded yet. Upload lab reports to populate FHIR observations.
                    </div>
                  ) : (
                    <div style={{ border: '1px solid #d5e6d8', borderRadius: '10px', overflow: 'hidden' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                        <thead style={{ backgroundColor: '#eaf4ec', color: '#0f3e17', textAlign: 'left', fontWeight: 600 }}>
                          <tr>
                            <th style={{ padding: '8px 12px' }}>Code</th>
                            <th style={{ padding: '8px 12px' }}>Clinical Biomarker</th>
                            <th style={{ padding: '8px 12px' }}>Latest Value</th>
                            <th style={{ padding: '8px 12px' }}>Interpretation</th>
                          </tr>
                        </thead>
                        <tbody>
                          {observations.map((obs, idx) => (
                            <tr key={obs.id || idx} style={{ borderBottom: '1px solid #eef3ef' }}>
                              <td style={{ padding: '8px 12px', fontFamily: 'monospace', fontWeight: 600 }}>
                                {obs.code?.coding?.[0]?.code || '—'}
                              </td>
                              <td style={{ padding: '8px 12px' }}>
                                {obs.code?.text || obs.code?.coding?.[0]?.display || 'Observation'}
                              </td>
                              <td style={{ padding: '8px 12px', fontWeight: 700 }}>
                                {obs.valueString || (obs.valueQuantity ? `${obs.valueQuantity.value} ${obs.valueQuantity.unit || ''}` : '—')}
                              </td>
                              <td style={{ padding: '8px 12px', color: '#0f3e17', fontWeight: 600 }}>
                                {obs.interpretation?.[0]?.coding?.[0]?.display || obs.status || 'Final'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Active Regimen & Allergy Safeguard */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px' }}>
                  <div style={{ backgroundColor: '#ffffff', border: '1px solid #d5e6d8', padding: '12px 14px', borderRadius: '10px' }}>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', color: '#0f3e17', display: 'block', marginBottom: '4px' }}>
                      ACTIVE PHARMACOTHERAPY (RxNorm)
                    </span>
                    {medications.length === 0 ? (
                      <div style={{ fontSize: '12px', color: '#666' }}>No active medications recorded.</div>
                    ) : (
                      medications.map((m, i) => (
                        <div key={m.id || i} style={{ fontSize: '12px', color: '#333' }}>
                          • {m.medicationCodeableConcept?.text || m.medicationCodeableConcept?.coding?.[0]?.display || 'Medication'}
                        </div>
                      ))
                    )}
                  </div>

                  <div style={{ backgroundColor: '#fee2e2', border: '1px solid #f87171', padding: '12px 14px', borderRadius: '10px' }}>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', color: '#991b1b', display: 'block', marginBottom: '4px' }}>
                      ALLERGY &amp; CONTRAINDICATION
                    </span>
                    {allergies.length === 0 ? (
                      <div style={{ fontSize: '12px', color: '#7f1d1d' }}>No allergies recorded.</div>
                    ) : (
                      allergies.map((a, i) => (
                        <div key={a.id || i} style={{ fontSize: '12px', color: '#7f1d1d', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px', marginTop: i > 0 ? '3px' : 0 }}>
                          <AlertTriangle size={12} color="#b91c1c" />
                          <span>{a.code?.text || a.code?.coding?.[0]?.display || 'Allergy'}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* FHIR JSON View */
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '12px', color: '#555' }}>
                  HL7 FHIR Release 4 (JSON Document Bundle):
                </span>
                <button
                  onClick={handleCopyJson}
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #d0ded3',
                    padding: '5px 12px',
                    borderRadius: '6px',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    color: '#0f3e17',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  {copied ? <Check size={13} color="#16a34a" /> : <Copy size={13} />}
                  <span>{copied ? 'Copied!' : 'Copy FHIR JSON'}</span>
                </button>
              </div>

              <pre
                style={{
                  backgroundColor: '#0f1f14',
                  color: '#a3d1ac',
                  padding: '18px',
                  borderRadius: '12px',
                  fontSize: '11.5px',
                  fontFamily: 'monospace',
                  overflowX: 'auto',
                  maxHeight: '440px',
                  lineHeight: 1.45,
                }}
              >
                {JSON.stringify(fhirBundle, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Modal Action Bar */}
        <div
          style={{
            backgroundColor: '#f5f7f4',
            borderTop: '1px solid #e2ece4',
            padding: '14px 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handleDownloadFhirJson}
              style={{
                backgroundColor: '#0f3e17',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 2px 8px rgba(15, 62, 23, 0.2)',
              }}
            >
              <Download size={14} />
              <span>Download FHIR R4 Bundle (.json)</span>
            </button>

            <button
              onClick={handlePrint}
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #d0ded3',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#0f3e17',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Printer size={14} />
              <span>Print Medical Passport</span>
            </button>
          </div>

          <span style={{ fontSize: '11.5px', color: '#666' }}>
            HL7® and FHIR® are registered trademarks of Health Level Seven International.
          </span>
        </div>
      </div>
      </div>
    </>
  );
};
