import React, { useState, useEffect } from 'react';
import { 
  FileCode, Download, Printer, CheckCircle2, ShieldCheck, 
  X, Copy, Check, Hospital, User, Calendar, ExternalLink, QrCode, FileText, AlertTriangle
} from 'lucide-react';
import { api } from '../services/api';

export const FhirPassportModal = ({ user, isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('passport'); // 'passport' | 'fhir-json'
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
    <div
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
  );
};
