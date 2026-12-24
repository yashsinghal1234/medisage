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
          <div style={{ marginBottom: '22px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', color: '#6e6a62', textTransform: 'uppercase', marginBottom: '3px' }}>
              COVERAGE MATCHING
            </div>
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
              Insurance
            </h1>
          </div>

          {/* Lavender AI Coverage Brief */}
          {data?.summary && (
            <div
              style={{
                backgroundColor: '#e6dffd',
                borderRadius: '22px',
                padding: '20px 24px',
                marginBottom: '24px',
                color: '#1b1724',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '14px',
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '12px',
                  backgroundColor: '#ffffff',
                  color: '#2b2438',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Sparkles size={17} />
              </div>
              <div>
                <div style={{ fontSize: '12.5px', fontWeight: 800, marginBottom: '4px' }}>AI Coverage Brief</div>
                <div style={{ fontSize: '14px', lineHeight: 1.55, color: '#2b2438' }}>{data.summary}</div>
              </div>
            </div>
          )}

          {/* Plan Cards Grid */}
          {loading ? (
            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e6e0d5', borderRadius: '20px', padding: '36px', textAlign: 'center', fontSize: '14px', color: '#6e6a62' }}>
              Matching personalized health policies...
            </div>
          ) : (data?.plans || data?.recommendations || []).length === 0 ? (
            <div style={{ backgroundColor: '#faf7f1', border: '1px solid #e6e0d5', borderRadius: '20px', padding: '36px 24px', textAlign: 'center', fontSize: '14px', color: '#6e6a62' }}>
              Upload a clinical record to generate AI-matched insurance plans.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px', marginBottom: '24px' }}>
              {(data?.plans || data?.recommendations || []).map((plan, idx) => {
                const colors = ['#c2ecd4', '#c2defd', '#fbd2b3', '#ddd1f8'];
                const isSelected = selectedPlan?.id === plan.id;
                return (
                  <div
                    key={plan.id || idx}
                    onClick={() => setSelectedPlan(plan)}
                    style={{
                      backgroundColor: '#ffffff',
                      border: isSelected ? '2px solid #161616' : '1px solid #e6e0d5',
                      borderRadius: '22px',
                      padding: '20px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'border-color 0.15s ease',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
                        <div>
                          <div style={{ fontSize: '17px', fontWeight: 800, color: '#161616', lineHeight: 1.2 }}>
                            {plan.name || plan.planName}
                          </div>
                          <div style={{ fontSize: '12.5px', color: '#6e6a62', marginTop: '2px' }}>
                            {plan.provider || plan.insurer || 'Health Coverage'}
                          </div>
                        </div>
                        {(plan.matchScore || plan.score) && (
                          <span
                            style={{
                              backgroundColor: colors[idx % colors.length],
                              color: '#161616',
                              fontSize: '11.5px',
                              fontWeight: 800,
                              padding: '4px 10px',
                              borderRadius: '999px',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {plan.matchScore || plan.score}% match
                          </span>
                        )}
                      </div>

                      {(plan.premium || plan.monthlyPremium) && (
                        <div
                          style={{
                            backgroundColor: '#faf7f1',
                            border: '1px solid #e6e0d5',
                            borderRadius: '14px',
                            padding: '12px 14px',
                            marginBottom: '14px',
                          }}
                        >
                          <div style={{ fontSize: '20px', fontWeight: 800, color: '#161616' }}>
                            {plan.premium || plan.monthlyPremium}
                          </div>
                          {(plan.deductible || plan.annualCoverage) && (
                            <div style={{ fontSize: '11.5px', color: '#6e6a62', marginTop: '2px' }}>
                              {plan.deductible ? `Deductible: ${plan.deductible}` : ''}
                              {plan.deductible && plan.annualCoverage ? ' · ' : ''}
                              {plan.annualCoverage ? `Max: ${plan.annualCoverage}` : ''}
                            </div>
                          )}
                        </div>
                      )}

                      {Array.isArray(plan.highlights) && plan.highlights.length > 0 && (
                        <ul style={{ paddingLeft: '16px', margin: '0 0 12px', fontSize: '13px', color: '#4b4554', lineHeight: 1.5 }}>
                          {plan.highlights.map((h, i) => (
                            <li key={i} style={{ marginBottom: '4px' }}>{h}</li>
                          ))}
                        </ul>
                      )}

                      {plan.reason && (
                        <div style={{ fontSize: '13px', color: '#4b4554', lineHeight: 1.5 }}>{plan.reason}</div>
                      )}
                    </div>

                    {plan.recommendedFor && (
                      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #ede8df', fontSize: '12px', color: '#6e6a62' }}>
                        {plan.recommendedFor}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Selected Plan Action Banner */}
          {selectedPlan && (
            <div
              style={{
                backgroundColor: '#151319',
                borderRadius: '24px',
                padding: '24px 28px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                color: '#ffffff',
              }}
            >
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em', color: '#a8a2b2', textTransform: 'uppercase', marginBottom: '4px' }}>
                  SELECTED FOR APPLICATION
                </div>
                <div style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em' }}>
                  {selectedPlan.name || selectedPlan.planName} ({selectedPlan.premium || selectedPlan.monthlyPremium})
                </div>
              </div>
              <button
                type="button"
                onClick={() => alert(`Your pre-approval application for ${selectedPlan.name || selectedPlan.planName} has been initiated!`)}
                style={{
                  backgroundColor: '#f6e472',
                  color: '#161616',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '12px 24px',
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                Request Pre-Approval
              </button>
            </div>
          )}
        </main>
      </div>
    </VaultLayout>
  );
};
