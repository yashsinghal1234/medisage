import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { VaultLayout } from '../components/VaultLayout';
import { PillBadge, PrimaryButton } from '../components/PillBadge';
import { aiService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const Insurance = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const res = await aiService.recommendInsurance({
        age: 37,
        chronicConditions: user?.chronicConditions,
        allergies: user?.allergies,
      });
      setData(res);
      if (res?.plans && res.plans.length > 0) {
        setSelectedPlan(res.plans[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <VaultLayout section="Clinical Vault" breadcrumb="Insurance Matcher" hideMobileTopbar>
      {/* ================= MOBILE INSURANCE VIEW (<= 768px) ================= */}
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
          COVERAGE MATCHING
        </div>
        <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '34px', fontWeight: 800, color: '#161616', margin: '0 0 14px', lineHeight: 1.05, letterSpacing: '-0.03em' }}>
          Insurance
        </h1>

        {data?.summary && (
          <div style={{ backgroundColor: '#e6dffd', borderRadius: '20px', padding: '16px', marginBottom: '16px', color: '#1b1724' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>AI Coverage Brief</div>
            <div style={{ fontSize: '13.5px', lineHeight: 1.5 }}>{data.summary}</div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {(data?.plans || data?.recommendations || []).map((plan, idx) => {
            const colors = ['#c2ecd4', '#c2defd', '#fbd2b3', '#ddd1f8'];
            return (
              <div
                key={plan.id || idx}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e6e0d5',
                  borderRadius: '20px',
                  padding: '16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', marginBottom: '8px' }}>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 800, color: '#161616' }}>{plan.name || plan.planName}</div>
                    <div style={{ fontSize: '12.5px', color: '#6e6a62' }}>{plan.provider || plan.insurer || 'Health Coverage'}</div>
                  </div>
                  {(plan.matchScore || plan.score) && (
                    <span style={{ backgroundColor: colors[idx % colors.length], color: '#161616', fontSize: '11.5px', fontWeight: 800, padding: '4px 10px', borderRadius: '999px', whiteSpace: 'nowrap' }}>
                      {plan.matchScore || plan.score}% match
                    </span>
                  )}
                </div>
                {(plan.premium || plan.monthlyPremium) && (
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#161616', marginBottom: '6px' }}>
                    {plan.premium || plan.monthlyPremium}
                  </div>
                )}
                {plan.reason && (
                  <div style={{ fontSize: '13px', color: '#4b4554', lineHeight: 1.45 }}>{plan.reason}</div>
                )}
              </div>
            );
          })}
          {!(data?.plans || data?.recommendations || []).length && (
            <div style={{ backgroundColor: '#faf7f1', border: '1px solid #e6e0d5', borderRadius: '18px', padding: '22px 16px', textAlign: 'center', fontSize: '13.5px', color: '#6e6a62' }}>
              Upload a clinical record to generate AI-matched insurance plans.
            </div>
          )}
        </div>
      </div>

      {/* ================= DESKTOP INSURANCE (> 768px) ================= */}
      <div className="desktop-only-view">
      <main className="container" style={{ paddingTop: '32px', paddingBottom: '56px' }}>
        {/* Header */}
        <div style={{ marginBottom: '35px' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', color: '#6e6a62', textTransform: 'uppercase' }}>COVERAGE &amp; BENEFITS</span>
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
            Insurance
          </h1>
          <p style={{ fontSize: '14.5px', color: '#6e6a62', marginTop: '6px' }}>
            Coverage plans matched to your active medications, conditions, and health profile.
          </p>
        </div>

        {/* SUMMARY CALLOUT */}
        {data?.summary && (
          <div
            className="card-rounded"
            style={{
              backgroundColor: '#e6dffd',
              borderRadius: '24px',
              padding: '26px 32px',
              marginBottom: '28px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-forest-ink)',
                  color: 'var(--color-cream-paper)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px',
                  flexShrink: 0,
                }}
              >
                <Sparkles size={16} />
              </div>
              <div>
                <span className="eyebrow-label" style={{ marginBottom: '4px' }}>
                  CLINICAL RATIONALE
                </span>
                <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--color-charcoal)', margin: 0 }}>
                  {data.summary}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 3 MATCHED PLANS GRID */}
        {loading ? (
          <div style={{ padding: '49px', textAlign: 'center', color: '#666' }}>
            Matching personalized health policies...
          </div>
        ) : (
          <div className="grid-3" style={{ marginBottom: '49px' }}>
            {data?.plans?.map((plan) => {
              const isSelected = selectedPlan?.id === plan.id;
              return (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan)}
                  className="card-rounded"
                  style={{
                    backgroundColor: isSelected ? 'var(--color-keylime-wash)' : 'var(--color-cream-paper)',
                    border: isSelected ? '2px solid var(--color-forest-ink)' : '1px solid var(--color-border-mist)',
                    borderRadius: 'var(--radius-cards)',
                    padding: '35px',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <PillBadge variant="sage" className="pill-badge-sm">
                        {plan.matchScore}% Clinical Match
                      </PillBadge>
                      <span style={{ fontSize: '11px', color: '#666', textTransform: 'uppercase' }}>
                        {plan.tier}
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
                      {plan.name}
                    </h3>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '21px' }}>
                      {plan.provider}
                    </div>

                    {/* Premium */}
                    <div
                      style={{
                        backgroundColor: 'var(--color-cream-paper)',
                        padding: '14px',
                        borderRadius: '10px',
                        marginBottom: '21px',
                        border: '1px solid var(--color-border-mist)',
                      }}
                    >
                      <div style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-forest-ink)' }}>
                        {plan.premium}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        Deductible: {plan.deductible} · Max: {plan.annualCoverage}
                      </div>
                    </div>

                    {/* Highlights */}
                    <div style={{ marginBottom: '21px' }}>
                      <span className="eyebrow-label" style={{ fontSize: '10px', marginBottom: '9px' }}>
                        KEY CLINICAL RIDERS
                      </span>
                      <ul style={{ paddingLeft: '18px', fontSize: '13px', color: '#444', lineHeight: 1.5 }}>
                        {plan.highlights.map((h, i) => (
                          <li key={i} style={{ marginBottom: '6px' }}>
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div style={{ paddingTop: '14px', borderTop: '1px solid var(--color-border-mist)' }}>
                    <p style={{ fontSize: '12px', color: 'var(--color-forest-ink)', fontStyle: 'italic', margin: 0 }}>
                      "{plan.recommendedFor}"
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* SELECTED PLAN ACTION BANNER */}
        {selectedPlan && (
          <div
            className="card-rounded"
            style={{
              backgroundColor: 'var(--color-slate-hush)',
              borderRadius: 'var(--radius-cards)',
              padding: '35px 42px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '21px',
            }}
          >
            <div>
              <span className="eyebrow-label" style={{ color: 'var(--color-forest-ink)' }}>
                SELECTED FOR APPLICATION
              </span>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '32px',
                  fontWeight: 300,
                  color: 'var(--color-forest-ink)',
                  margin: 0,
                }}
              >
                {selectedPlan.name} ({selectedPlan.premium})
              </h2>
              <p style={{ fontSize: '14px', color: '#444', marginTop: '4px' }}>
                Full OPD doctor consultation coverage, $0 generic medications, and pre-existing waiver ready.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '14px' }}>
              <PrimaryButton
                onClick={() => alert(`Your pre-approval application for ${selectedPlan.name} has been initiated!`)}
              >
                Request Pre-Approval
              </PrimaryButton>
            </div>
          </div>
        )}
      </main>
      </div>
    </VaultLayout>
  );
};
