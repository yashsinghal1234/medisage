import React, { useState, useEffect } from 'react';
import { VaultLayout } from '../components/VaultLayout';
import { PillBadge } from '../components/PillBadge';
import { BiomarkerTrajectoryDashboard } from '../components/BiomarkerTrajectoryDashboard';
import { DocumentProvenanceViewer } from '../components/DocumentProvenanceViewer';
import { Search, Check, AlertTriangle, Stethoscope } from 'lucide-react';
import { documentService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const Timeline = () => {
  const { activeMemberId, isViewingDependent } = useAuth();
  const [documents, setDocuments] = useState(() => documentService.getCached());
  const [loading, setLoading] = useState(true);
  const [provenanceOpen, setProvenanceOpen] = useState(false);

  useEffect(() => {
    loadTimeline();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMemberId]);

  const loadTimeline = async () => {
    setLoading(true);
    try {
      const data = await documentService.getAll({
        member: isViewingDependent && activeMemberId ? activeMemberId : undefined,
      });
      const sorted = (data || []).sort(
        (a, b) => new Date(b.documentDate || b.uploadDate) - new Date(a.documentDate || a.uploadDate)
      );
      setDocuments(sorted);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const biomarkerMilestones = documents.map((doc) => {
    const rawDate = doc.documentDate || doc.uploadDate;
    const formattedDate = rawDate
      ? new Date(rawDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: '2-digit' })
      : 'Date not specified';
    const readings = Array.isArray(doc.metadata?.biomarkers)
      ? doc.metadata.biomarkers.map((b) => ({
          label: b.name || 'Biomarker',
          val: b.value || '—',
          alert: b.status || 'Recorded',
        }))
      : [];
    return {
      date: formattedDate,
      title: doc.title || 'Clinical Record',
      doctor: doc.metadata?.doctor || 'Attending Physician',
      hospital: doc.metadata?.hospital || 'Clinical Facility',
      status: doc.documentType ? doc.documentType.replace(/-/g, ' ') : 'Record',
      badgeVariant: doc.documentType === 'lab-report' ? 'sage' : doc.documentType === 'prescription' ? 'keylime' : 'mint',
      readings,
      notes: doc.metadata?.diagnosis || doc.description || 'No clinical summary recorded.',
    };
  });

  const findLatestBiomarker = (keywords) => {
    for (const doc of documents) {
      const list = doc.metadata?.biomarkers || [];
      for (const b of list) {
        const name = (b.name || '').toLowerCase();
        if (keywords.some((k) => name.includes(k))) return b;
      }
    }
    return null;
  };

  const latestBp = findLatestBiomarker(['blood pressure', 'bp', 'systolic']);
  const latestHba1c = findLatestBiomarker(['hba1c', 'a1c', 'hemoglobin a1c']);
  const latestEgfr = findLatestBiomarker(['egfr', 'gfr', 'filtration']);

  return (
    <VaultLayout section="Clinical Vault" breadcrumb="Clinical Timeline" hideMobileTopbar>
      {/* ================= MOBILE TIMELINE VIEW (<= 768px) ================= */}
      <div
        className="mobile-app-view"
        style={{
          backgroundColor: '#fbf8f2',
          minHeight: '100svh',
          padding: '20px 18px calc(86px + env(safe-area-inset-bottom, 0px))',
          color: '#161616',
          fontFamily: 'var(--font-sans)',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', color: '#6e6a62', textTransform: 'uppercase', marginBottom: '2px' }}>
          HEALTH HISTORY
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '34px', fontWeight: 800, color: '#161616', margin: 0, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
            Timeline
          </h1>
          <span style={{ backgroundColor: '#e6dffd', color: '#1b1724', borderRadius: '999px', padding: '6px 12px', fontSize: '12px', fontWeight: 700 }}>
            {biomarkerMilestones.length} {biomarkerMilestones.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        {/* Vital Snapshot Chips */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px', marginBottom: '18px' }}>
          {[
            { label: 'BP', val: latestBp?.value || '—', bg: '#e6dffd' },
            { label: 'HbA1c', val: latestHba1c?.value || '—', bg: '#d1f0df' },
            { label: 'eGFR', val: latestEgfr?.value || '—', bg: '#c2defd' },
          ].map((m) => (
            <div key={m.label} style={{ backgroundColor: m.bg, borderRadius: '16px', padding: '11px 10px', textAlign: 'center' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#4b4554', textTransform: 'uppercase' }}>{m.label}</div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#161616', marginTop: '2px' }}>{m.val}</div>
            </div>
          ))}
        </div>

        {biomarkerMilestones.length === 0 ? (
          <div style={{ backgroundColor: '#faf7f1', border: '1px solid #e6e0d5', borderRadius: '18px', padding: '24px 16px', textAlign: 'center', fontSize: '13.5px', color: '#6e6a62' }}>
            No timeline events yet. Upload a lab report, scan, or prescription to build your longitudinal record.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {biomarkerMilestones.map((ev, idx) => {
              const colors = ['#e6dffd', '#d1f0df', '#fbd2b3', '#c2defd'];
              return (
                <div
                  key={idx}
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e6e0d5',
                    borderRadius: '18px',
                    padding: '14px 15px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#6e6a62' }}>{ev.date}</span>
                    <span style={{ backgroundColor: colors[idx % colors.length], color: '#161616', fontSize: '11px', fontWeight: 700, padding: '3px 9px', borderRadius: '999px', textTransform: 'capitalize' }}>
                      {ev.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#161616', marginBottom: '3px' }}>{ev.title}</div>
                  <div style={{ fontSize: '12.5px', color: '#6e6a62', marginBottom: ev.readings?.length ? '8px' : 0 }}>
                    {ev.doctor} · {ev.hospital}
                  </div>
                  {ev.readings?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {ev.readings.slice(0, 3).map((r, ri) => (
                        <span key={ri} style={{ backgroundColor: '#faf7f1', border: '1px solid #e6e0d5', borderRadius: '10px', padding: '4px 8px', fontSize: '11.5px', fontWeight: 600, color: '#161616' }}>
                          {r.label}: {r.val}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================= DESKTOP TIMELINE (> 768px) ================= */}
      <div className="desktop-only-view">
        <main
          style={{
            padding: '28px 36px 56px',
            maxWidth: '1080px',
            margin: '0 auto',
            fontFamily: 'var(--font-sans)',
            color: '#161616',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '22px' }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', color: '#6e6a62', textTransform: 'uppercase', marginBottom: '3px' }}>
                HEALTH HISTORY
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <h1
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '40px',
                    fontWeight: 800,
                    color: '#161616',
                    margin: 0,
                    letterSpacing: '-0.03em',
                    lineHeight: 1.05,
                  }}
                >
                  Timeline
                </h1>
                <span style={{ backgroundColor: '#e6dffd', color: '#1b1724', borderRadius: '999px', padding: '6px 14px', fontSize: '12.5px', fontWeight: 700 }}>
                  {biomarkerMilestones.length} {biomarkerMilestones.length === 1 ? 'record' : 'records'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setProvenanceOpen(true)}
              style={{
                backgroundColor: '#151319',
                color: '#ffffff',
                border: 'none',
                padding: '11px 22px',
                borderRadius: '999px',
                fontSize: '13.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 6px 18px rgba(21, 19, 25, 0.16)',
                fontFamily: 'var(--font-sans)',
              }}
            >
              <Search size={14} />
              <span>Open Documents</span>
            </button>
          </div>

          {/* 3 Pastel Vital Snapshot Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '14px', marginBottom: '26px' }}>
            {[
              { label: 'BP', sub: 'Blood Pressure', val: latestBp?.value || '—', status: latestBp?.status || 'No readings yet', bg: '#e6dffd' },
              { label: 'HbA1c', sub: 'Fasting Glycemic', val: latestHba1c?.value || '—', status: latestHba1c?.status || 'No readings yet', bg: '#d1f0df' },
              { label: 'eGFR', sub: 'Kidney Filtration', val: latestEgfr?.value || '—', status: latestEgfr?.status || 'No readings yet', bg: '#c2defd' },
            ].map((m) => (
              <div
                key={m.label}
                style={{
                  backgroundColor: m.bg,
                  borderRadius: '22px',
                  padding: '20px 22px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#2b2438', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {m.label}
                  </span>
                  <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#4b4554' }}>{m.sub}</span>
                </div>
                <div style={{ fontSize: '30px', fontWeight: 800, color: '#161616', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
                  {m.val}
                </div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#4b4554', marginTop: '4px' }}>
                  {m.status}
                </div>
              </div>
            ))}
          </div>

          {/* Timeline Event Cards */}
          {loading ? (
            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e6e0d5', borderRadius: '20px', padding: '32px', textAlign: 'center', fontSize: '14px', color: '#6e6a62' }}>
              Loading timeline...
            </div>
          ) : biomarkerMilestones.length === 0 ? (
            <div style={{ backgroundColor: '#faf7f1', border: '1px solid #e6e0d5', borderRadius: '20px', padding: '36px 24px', textAlign: 'center', fontSize: '14px', color: '#6e6a62' }}>
              No timeline events yet. Upload a lab report, scan, or prescription to build your longitudinal record.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {biomarkerMilestones.map((ev, idx) => {
                const colors = ['#e6dffd', '#d1f0df', '#fbd2b3', '#c2defd'];
                return (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e6e0d5',
                      borderRadius: '20px',
                      padding: '20px 22px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#6e6a62' }}>{ev.date}</span>
                      <span
                        style={{
                          backgroundColor: colors[idx % colors.length],
                          color: '#161616',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          padding: '4px 12px',
                          borderRadius: '999px',
                          textTransform: 'capitalize',
                        }}
                      >
                        {ev.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#161616', letterSpacing: '-0.015em', marginBottom: '4px' }}>
                      {ev.title}
                    </div>
                    <div style={{ fontSize: '13.5px', color: '#6e6a62', marginBottom: ev.readings?.length || ev.notes ? '10px' : 0 }}>
                      {ev.doctor} · {ev.hospital}
                    </div>
                    {ev.readings?.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: ev.notes ? '10px' : 0 }}>
                        {ev.readings.map((r, ri) => (
                          <span
                            key={ri}
                            style={{
                              backgroundColor: '#faf7f1',
                              border: '1px solid #e6e0d5',
                              borderRadius: '12px',
                              padding: '5px 11px',
                              fontSize: '12.5px',
                              fontWeight: 600,
                              color: '#161616',
                            }}
                          >
                            {r.label}: {r.val}
                          </span>
                        ))}
                      </div>
                    )}
                    {ev.notes && ev.notes !== 'No clinical summary recorded.' && (
                      <div style={{ fontSize: '13.5px', color: '#4b4554', lineHeight: 1.5 }}>
                        {ev.notes}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* SPLIT-SCREEN PROVENANCE VIEWER MODAL */}
          <DocumentProvenanceViewer
            isOpen={provenanceOpen}
            onClose={() => setProvenanceOpen(false)}
          />
        </main>
      </div>
    </VaultLayout>
  );
};
