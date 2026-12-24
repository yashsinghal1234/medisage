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
      <main className="container" style={{ paddingTop: '32px', paddingBottom: '56px', maxWidth: '1240px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px', marginBottom: '35px' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', color: '#6e6a62', textTransform: 'uppercase' }}>HEALTH HISTORY</span>
            <h1
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '40px',
                fontWeight: 800,
                color: '#161616',
                margin: '2px 0 0',
                letterSpacing: '-0.03em',
                lineHeight: 1.08,
              }}
            >
              Timeline
            </h1>
            <p style={{ fontSize: '14.5px', color: '#6e6a62', marginTop: '6px' }}>
              A chronological view of your uploaded clinical records and biomarker milestones.
            </p>
          </div>

          <button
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
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 6px 18px rgba(21, 19, 25, 0.16)',
            }}
          >
            <Search size={14} />
            <span>Open Documents</span>
          </button>
        </div>

        {/* LONGITUDINAL BIOMARKER TRAJECTORY & VELOCITY FORECASTER */}
        <BiomarkerTrajectoryDashboard />

        {/* SPLIT-SCREEN PROVENANCE VIEWER MODAL */}
        <DocumentProvenanceViewer
          isOpen={provenanceOpen}
          onClose={() => setProvenanceOpen(false)}
        />

        {/* VITALS OVERVIEW TILES */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '18px',
            marginBottom: '42px',
          }}
        >
          <div
            className="card-rounded"
            style={{
              backgroundColor: 'var(--color-keylime-wash)',
              borderRadius: 'var(--radius-cards)',
              padding: '24px',
            }}
          >
            <span style={{ fontSize: '11px', color: 'var(--color-forest-ink)', fontWeight: 600, textTransform: 'uppercase' }}>
              RESTING BLOOD PRESSURE
            </span>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', fontWeight: 300, color: 'var(--color-forest-ink)', marginTop: '4px' }}>
              {latestBp?.value || '—'}
            </div>
            <span style={{ fontSize: '12px', color: '#0f3e17', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Check size={12} strokeWidth={2.5} />
              <span>{latestBp ? (latestBp.status || 'Recorded') : 'No BP readings yet'}</span>
            </span>
          </div>

          <div
            className="card-rounded"
            style={{
              backgroundColor: 'var(--color-mint-veil)',
              borderRadius: 'var(--radius-cards)',
              padding: '24px',
            }}
          >
            <span style={{ fontSize: '11px', color: 'var(--color-forest-ink)', fontWeight: 600, textTransform: 'uppercase' }}>
              FASTING GLYCEMIC (HbA1c)
            </span>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', fontWeight: 300, color: 'var(--color-forest-ink)', marginTop: '4px' }}>
              {latestHba1c?.value || '—'}
            </div>
            <span style={{ fontSize: '12px', color: latestHba1c ? '#b7791f' : '#556d58', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <AlertTriangle size={12} />
              <span>{latestHba1c ? (latestHba1c.status || 'Recorded') : 'No HbA1c readings yet'}</span>
            </span>
          </div>

          <div
            className="card-rounded"
            style={{
              backgroundColor: 'var(--color-slate-hush)',
              borderRadius: 'var(--radius-cards)',
              padding: '24px',
            }}
          >
            <span style={{ fontSize: '11px', color: 'var(--color-forest-ink)', fontWeight: 600, textTransform: 'uppercase' }}>
              KIDNEY FILTRATION (eGFR)
            </span>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', fontWeight: 300, color: 'var(--color-forest-ink)', marginTop: '4px' }}>
              {latestEgfr?.value || '—'}
            </div>
            <span style={{ fontSize: '12px', color: '#0f3e17', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Check size={12} strokeWidth={2.5} />
              <span>{latestEgfr ? (latestEgfr.status || 'Recorded') : 'No eGFR readings yet'}</span>
            </span>
          </div>
        </div>

        {/* TIMELINE LIST */}
        <div style={{ position: 'relative', paddingLeft: '28px' }}>
          {/* Vertical botanical stem line */}
          <div
            style={{
              position: 'absolute',
              left: '7px',
              top: '14px',
              bottom: '14px',
              width: '2px',
              backgroundColor: 'var(--color-sage-mist)',
            }}
          ></div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '35px' }}>
            {loading ? (
              <div style={{ padding: '32px', textAlign: 'center', color: '#556d58' }}>Loading clinical timeline...</div>
            ) : biomarkerMilestones.length === 0 ? (
              <div
                className="card-rounded"
                style={{
                  backgroundColor: 'var(--color-cream-paper)',
                  border: '1px dashed var(--color-border-mist)',
                  borderRadius: 'var(--radius-cards)',
                  padding: '36px',
                  textAlign: 'center',
                  color: '#556d58',
                }}
              >
                No clinical records uploaded yet. Deposit a lab report, prescription, or scan to build your chronological timeline.
              </div>
            ) : (
              biomarkerMilestones.map((item, index) => (
              <div key={index} style={{ position: 'relative' }}>
                {/* Stem Node Point */}
                <div
                  style={{
                    position: 'absolute',
                    left: '-28px',
                    top: '8px',
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-forest-ink)',
                    border: '3px solid var(--color-cream-paper)',
                  }}
                ></div>

                {/* Event Card */}
                <div
                  className="card-rounded"
                  style={{
                    backgroundColor: 'var(--color-cream-paper)',
                    border: '1px solid var(--color-border-mist)',
                    borderRadius: 'var(--radius-cards)',
                    padding: '28px 35px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>
                        {item.date}
                      </span>
                      <PillBadge variant={item.badgeVariant} className="pill-badge-sm">
                        {item.status}
                      </PillBadge>
                    </div>

                    <span style={{ fontSize: '12px', color: 'var(--color-forest-ink)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Stethoscope size={13} color="var(--color-forest-ink)" />
                      <span>{item.doctor}</span>
                    </span>
                  </div>

                  <h3
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '26px',
                      fontWeight: 300,
                      color: 'var(--color-forest-ink)',
                      marginBottom: '4px',
                    }}
                  >
                    {item.title}
                  </h3>
                  <div style={{ fontSize: '13px', color: '#666', marginBottom: '18px' }}>
                    {item.hospital}
                  </div>

                  {/* Biomarker Readings Pill Box */}
                  {item.readings.length > 0 && (
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${Math.min(item.readings.length, 3)}, 1fr)`,
                        gap: '11px',
                        backgroundColor: 'var(--color-keylime-wash)',
                        padding: '14px',
                        borderRadius: '10px',
                        marginBottom: '14px',
                      }}
                    >
                      {item.readings.map((r, ri) => (
                        <div key={ri}>
                          <span style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase' }}>
                            {r.label}
                          </span>
                          <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-forest-ink)' }}>
                            {r.val}
                          </div>
                          <span style={{ fontSize: '10px', color: '#444' }}>
                            {r.alert}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <p style={{ fontSize: '13px', lineHeight: 1.6, color: '#444', margin: 0 }}>
                    <strong>Clinical Note:</strong> {item.notes}
                  </p>
                </div>
              </div>
              ))
            )}
          </div>
        </div>
      </main>
      </div>
    </VaultLayout>
  );
};
