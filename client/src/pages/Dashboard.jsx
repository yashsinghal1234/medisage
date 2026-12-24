import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  FileText, Activity, Pill, Eye, LayoutGrid, List, 
  Search, ShieldCheck, Download, Trash2, ArrowRight, Sparkles, ChevronRight, Stethoscope,
  X, ShieldAlert, ArrowUpRight, Check, Folder, Lock, Plus, Calendar, CreditCard, FlaskConical
} from 'lucide-react';
import { VaultLayout } from '../components/VaultLayout';
import { PillBadge, PrimaryButton } from '../components/PillBadge';
import { EmergencyModal } from '../components/EmergencyModal';
import { DocumentProvenanceViewer } from '../components/DocumentProvenanceViewer';
import { FhirPassportModal } from '../components/FhirPassportModal';
import { ClinicalSurveillanceReminders } from '../components/ClinicalSurveillanceReminders';
import { documentService, auditService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const FolderIllustration = ({ primary = '#0f3e17', secondary = '#2d6a38', badgeText = '0 files' }) => (
  <div style={{ position: 'relative', width: '148px', height: '104px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <svg width="148" height="104" viewBox="0 0 148 104" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`fg-${primary.replace('#', '')}`} x1="14" y1="30" x2="134" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={secondary} />
          <stop offset="100%" stopColor={primary} />
        </linearGradient>
        <filter id="fshadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0f3e17" floodOpacity="0.16" />
        </filter>
      </defs>

      {/* Back Folder Shell & Tab */}
      <path
        d="M14 22C14 16.4772 18.4772 12 24 12H54C58.2 12 61.5 14.2 63.8 17.5L66.5 21H124C129.523 21 134 25.4772 134 31V82C134 87.5228 129.523 92 124 92H24C18.4772 92 14 87.5228 14 82V22Z"
        fill={primary}
        fillOpacity="0.82"
      />

      {/* Left Peeking Document */}
      <g transform="rotate(-7 48 44)">
        <rect x="26" y="16" width="52" height="58" rx="7" fill="#ffffff" stroke="#dbe7dd" strokeWidth="1.2" />
        <rect x="34" y="26" width="28" height="4" rx="2" fill="#cfe0d2" />
        <rect x="34" y="34" width="36" height="3" rx="1.5" fill="#e6efe8" />
        <rect x="34" y="41" width="24" height="3" rx="1.5" fill="#e6efe8" />
      </g>

      {/* Right Peeking Document */}
      <g transform="rotate(6 98 44)">
        <rect x="70" y="15" width="52" height="58" rx="7" fill="#ffffff" stroke="#dbe7dd" strokeWidth="1.2" />
        <rect x="78" y="25" width="26" height="4" rx="2" fill="#cfe0d2" />
        <rect x="78" y="33" width="34" height="3" rx="1.5" fill="#e6efe8" />
        <rect x="78" y="40" width="28" height="3" rx="1.5" fill="#e6efe8" />
      </g>

      {/* Front Folder Pocket */}
      <rect
        x="12"
        y="34"
        width="124"
        height="60"
        rx="14"
        fill={`url(#fg-${primary.replace('#', '')})`}
        filter="url(#fshadow)"
      />
      {/* Subtle Top Highlight Edge */}
      <path d="M26 35H122" stroke="rgba(255,255,255,0.32)" strokeWidth="1.2" strokeLinecap="round" />
    </svg>

    {/* Bottom-right pill badge */}
    <span
      style={{
        position: 'absolute',
        bottom: '16px',
        right: '20px',
        fontSize: '10px',
        fontWeight: 600,
        color: '#ffffff',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        backdropFilter: 'blur(4px)',
        border: '1px solid rgba(255, 255, 255, 0.25)',
        padding: '2px 8px',
        borderRadius: '999px',
        letterSpacing: '0.02em',
      }}
    >
      {badgeText}
    </span>
  </div>
);

export const Dashboard = () => {
  const { user, activeMemberId, isViewingDependent } = useAuth();
  const [searchParams] = useSearchParams();
  const [allDocuments, setAllDocuments] = useState(() => documentService.getCached());
  const [loading, setLoading] = useState(() => documentService.getCached().length === 0);
  const [selectedType, setSelectedType] = useState(() => searchParams.get('type') || 'all');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'
  const [recentActivity, setRecentActivity] = useState([]);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showProvenanceModal, setShowProvenanceModal] = useState(false);
  const [showPassportModal, setShowPassportModal] = useState(false);
  const [activeDocDetail, setActiveDocDetail] = useState(null);

  const filterTabs = [
    { id: 'all', label: 'All Records' },
    { id: 'prescription', label: 'Prescriptions' },
    { id: 'lab-report', label: 'Lab Reports' },
    { id: 'scan', label: 'Radiology Scans' },
    { id: 'discharge-summary', label: 'Discharge Summaries' },
  ];

  useEffect(() => {
    const urlType = searchParams.get('type');
    const urlQ = searchParams.get('q');
    if (urlType) setSelectedType(urlType);
    if (urlQ !== null) setSearchQuery(urlQ);
  }, [searchParams]);

  useEffect(() => {
    loadDocs();
  }, [activeMemberId]);

  useEffect(() => {
    let cancelled = false;
    if (typeof auditService?.getMyAudit === 'function') {
      auditService.getMyAudit({ limit: 6 })
        .then((res) => {
          if (cancelled) return;
          const entries = Array.isArray(res?.entries) ? res.entries : [];
          setRecentActivity(entries);
        })
        .catch(() => {});
    }
    return () => { cancelled = true; };
  }, []);

  const loadDocs = async () => {
    if (allDocuments.length === 0) setLoading(true);
    try {
      const data = await documentService.getAll({
        member: isViewingDependent && activeMemberId ? activeMemberId : undefined,
      });
      setAllDocuments(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const documents = allDocuments.filter((doc) => {
    if (selectedType !== 'all' && doc.documentType !== selectedType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hit =
        (doc.title || '').toLowerCase().includes(q) ||
        (doc.description || '').toLowerCase().includes(q) ||
        (doc.metadata?.doctor || '').toLowerCase().includes(q) ||
        (doc.metadata?.hospital || '').toLowerCase().includes(q) ||
        (doc.metadata?.diagnosis || '').toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Remove this document from your botanical vault?')) {
      await documentService.delete(id);
      loadDocs();
      if (activeDocDetail?._id === id) setActiveDocDetail(null);
    }
  };

  // Stats calculation across all vault documents so folder counts stay accurate
  const totalDocs = allDocuments.length;
  const rxCount = allDocuments.filter((d) => d.documentType === 'prescription').length;
  const labCount = allDocuments.filter((d) => d.documentType === 'lab-report').length;
  const scanCount = allDocuments.filter((d) => d.documentType === 'scan').length;
  const dischargeCount = allDocuments.filter((d) => d.documentType === 'discharge-summary').length;

  const formatBytes = (bytes) => {
    if (!bytes) return '0 KB';
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const folderCards = [
    { id: 'lab-report', label: 'Lab Reports', count: labCount, size: formatBytes(allDocuments.filter((d) => d.documentType === 'lab-report').reduce((s, d) => s + (d.fileSize || 0), 0)), primary: '#0f3e17', secondary: '#2f6f44', wash: '#eef5ef' },
    { id: 'prescription', label: 'Prescriptions', count: rxCount, size: formatBytes(allDocuments.filter((d) => d.documentType === 'prescription').reduce((s, d) => s + (d.fileSize || 0), 0)), primary: '#1e5631', secondary: '#45875a', wash: '#f1f6f1' },
    { id: 'scan', label: 'Radiology Scans', count: scanCount, size: formatBytes(allDocuments.filter((d) => d.documentType === 'scan').reduce((s, d) => s + (d.fileSize || 0), 0)), primary: '#115e59', secondary: '#2d8a84', wash: '#edf5f4' },
    { id: 'discharge-summary', label: 'Discharge Summaries', count: dischargeCount, size: formatBytes(allDocuments.filter((d) => d.documentType === 'discharge-summary').reduce((s, d) => s + (d.fileSize || 0), 0)), primary: '#7c5318', secondary: '#b37a2b', wash: '#f7f3eb' },
  ];

  const activeCategoryLabel = filterTabs.find((t) => t.id === selectedType)?.label || 'General Records';
  const userInitial = (user?.name || 'P').trim().charAt(0).toUpperCase();

  return (
    <VaultLayout
      section="Clinical Vault"
      breadcrumb={activeCategoryLabel}
      selectedType={selectedType}
      onSelectType={setSelectedType}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      counts={{ all: totalDocs, lab: labCount, rx: rxCount, scan: scanCount, discharge: dischargeCount }}
      hideMobileTopbar
    >
      {/* ================= MOBILE TODAY VIEW (<= 768px) ================= */}
      <div className="mobile-app-view">
        <div
          style={{
            backgroundColor: '#151319',
            minHeight: '100svh',
            display: 'flex',
            flexDirection: 'column',
            fontFamily: 'var(--font-sans)',
          }}
        >
          <div style={{ padding: '22px 20px 22px', color: '#ffffff' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', color: '#a8a2b2', textTransform: 'uppercase', marginBottom: '2px' }}>
                  MEDICAL VAULT
                </div>
                <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '38px', fontWeight: 800, color: '#ffffff', margin: 0, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
                  Today
                </h1>
              </div>

              <Link
                to="/profile"
                aria-label="Profile & Logout"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '999px',
                  backgroundColor: '#e6dffd',
                  color: '#1b1724',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  textDecoration: 'none',
                  marginTop: '6px',
                }}
              >
                {userInitial}
              </Link>
            </div>

            <div style={{ fontSize: '20px', fontWeight: 700, color: '#ffffff', margin: '0 0 3px', letterSpacing: '-0.01em' }}>
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {(user?.name || 'Patient').split(' ')[0]}.
            </div>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13.5px', color: '#a59faf', margin: '0 0 18px' }}>
              Your health records and what&apos;s next.
            </p>

            {/* Lavender AI Brief Card */}
            <div
              style={{
                backgroundColor: '#e6dffd',
                borderRadius: '24px',
                padding: '18px 18px 16px',
                color: '#1b1724',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                <div style={{ minWidth: 0 }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      backgroundColor: '#f6f3fe',
                      color: '#2b2438',
                      fontSize: '12px',
                      fontWeight: 700,
                      padding: '5px 12px',
                      borderRadius: '999px',
                      marginBottom: '12px',
                    }}
                  >
                    <Sparkles size={13} /> AI brief
                  </span>
                  <div style={{ fontSize: '22px', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em', marginBottom: '6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {allDocuments[0]?.title || 'Preventive care brief'}
                  </div>
                  <div style={{ fontSize: '13.5px', color: '#4f485c', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
                    <Calendar size={14} />
                    <span>
                      {allDocuments[0]?.createdAt
                        ? new Date(allDocuments[0].createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                        : `${totalDocs} record${totalDocs === 1 ? '' : 's'} synced`}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    width: '58px',
                    height: '58px',
                    borderRadius: '18px',
                    backgroundColor: '#d3c4fa',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    color: '#2f2544',
                    transform: 'rotate(8deg)',
                    marginTop: '6px',
                  }}
                >
                  <Calendar size={26} strokeWidth={1.9} />
                </div>
              </div>

              <Link
                to="/ai-insights"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: '18px',
                  fontSize: '14.5px',
                  fontWeight: 700,
                  color: '#1b1724',
                  textDecoration: 'none',
                }}
              >
                <span>Review your visit checklist</span>
                <ArrowRight size={17} strokeWidth={2.2} />
              </Link>
            </div>

            {/* Yellow + Dark Pill Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '16px' }}>
              <Link
                to="/upload"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '7px',
                  backgroundColor: '#f6e472',
                  color: '#161616',
                  borderRadius: '999px',
                  padding: '13px 16px',
                  fontSize: '14px',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                <Plus size={16} strokeWidth={2.5} />
                <span>Add a record</span>
              </Link>
              <Link
                to="/ai-insights"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '7px',
                  backgroundColor: '#2d2836',
                  color: '#ffffff',
                  border: '1px solid #3c3548',
                  borderRadius: '999px',
                  padding: '13px 16px',
                  fontSize: '14px',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                <Sparkles size={15} />
                <span>Ask AI</span>
              </Link>
            </div>
          </div>

          {/* Bottom Cream Sheet: Quick Passes + Recent Records */}
          <div
            style={{
              flex: 1,
              backgroundColor: '#fbf8f2',
              borderTopLeftRadius: '28px',
              borderTopRightRadius: '28px',
              padding: '20px 20px 28px',
            }}
          >
            {/* FHIR Passport & 1-Click ICE Pass Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
              <button
                type="button"
                onClick={() => setShowPassportModal(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #e6e0d5',
                  borderRadius: '16px',
                  padding: '11px 12px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '11px',
                    backgroundColor: '#d1f0df',
                    color: '#163d28',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <ShieldCheck size={18} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#161616', lineHeight: 1.2 }}>FHIR Passport</div>
                  <div style={{ fontSize: '11px', color: '#6e6a62', marginTop: '1px' }}>Export & share</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setShowEmergencyModal(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #f0d7d5',
                  borderRadius: '16px',
                  padding: '11px 12px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '11px',
                    backgroundColor: '#fde4e2',
                    color: '#991b1b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <ShieldAlert size={18} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#161616', lineHeight: 1.2 }}>1-Click ICE</div>
                  <div style={{ fontSize: '11px', color: '#6e6a62', marginTop: '1px' }}>Emergency card</div>
                </div>
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '20px', fontWeight: 700, color: '#161616', margin: 0, letterSpacing: '-0.02em' }}>
                Recent records
              </h2>
              <Link
                to="/scans"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '13.5px', fontWeight: 600, color: '#4b4554', textDecoration: 'none' }}
              >
                <span>View all</span>
                <ChevronRight size={15} />
              </Link>
            </div>

            {allDocuments.length === 0 ? (
              <div style={{ padding: '22px 16px', textAlign: 'center', backgroundColor: '#faf7f1', border: '1px solid #ece6dc', borderRadius: '16px' }}>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13.5px', color: '#6e6a62', margin: '0 0 12px' }}>
                  No clinical records uploaded yet.
                </p>
                <Link
                  to="/upload"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: '#161616',
                    color: '#ffffff',
                    borderRadius: '999px',
                    padding: '9px 16px',
                    fontSize: '13px',
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  <Plus size={14} /> Upload first record
                </Link>
              </div>
            ) : (
              <div>
                {allDocuments.slice(0, 5).map((doc, idx) => {
                  const typeStyle =
                    doc.documentType === 'lab-report'
                      ? { bg: '#d1f0df', color: '#163d28', label: 'Lab results', Icon: FlaskConical }
                      : doc.documentType === 'prescription'
                      ? { bg: '#d9ebfe', color: '#1d3c63', label: 'Prescriptions', Icon: Pill }
                      : doc.documentType === 'scan'
                      ? { bg: '#fde1cc', color: '#5c3317', label: 'Imaging', Icon: Eye }
                      : idx % 3 === 2
                      ? { bg: '#fde1cc', color: '#5c3317', label: 'Insurance', Icon: CreditCard }
                      : { bg: '#e7e0f7', color: '#2b2438', label: 'Visit notes', Icon: Calendar };
                  const Icon = typeStyle.Icon;
                  const dateLabel = doc.createdAt
                    ? new Date(doc.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    : 'Recent';
                  return (
                    <Link
                      key={doc._id}
                      to="/scans"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        padding: '13px 0',
                        borderBottom: idx < Math.min(allDocuments.length, 5) - 1 ? '1px solid #ede8df' : 'none',
                        textDecoration: 'none',
                        color: '#161616',
                      }}
                    >
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '14px',
                          backgroundColor: typeStyle.bg,
                          color: typeStyle.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={20} strokeWidth={1.9} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '15px', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#161616' }}>
                          {doc.title || 'Clinical Document'}
                        </div>
                        <div style={{ fontSize: '13px', color: '#6e6a62', marginTop: '2px' }}>
                          {dateLabel} · {typeStyle.label}
                        </div>
                      </div>
                      <ChevronRight size={17} color="#7d7870" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================= DESKTOP VAULT VIEW (> 768px) ================= */}
      <div className="desktop-only-view">
      <main className="vault-main-pad" style={{ maxWidth: '1180px', width: '100%', boxSizing: 'border-box', margin: '0 auto' }}>
        {/* TODAY · DESKTOP HEADER (exact mockup match) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', color: '#6e6a62', textTransform: 'uppercase', marginBottom: '2px' }}>
              MEDICAL VAULT
            </div>
            <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '40px', fontWeight: 800, color: '#161616', margin: 0, letterSpacing: '-0.03em', lineHeight: 1.05 }}>
              Today
            </h1>
          </div>
          <Link
            to="/upload"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              backgroundColor: '#f6e472',
              color: '#161616',
              borderRadius: '999px',
              padding: '10px 20px',
              fontSize: '13.5px',
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            }}
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>Add a record</span>
          </Link>
        </div>

        {/* FULL-WIDTH DARK GREETING BANNER (exact mockup match) */}
        <section
          style={{
            backgroundColor: '#151319',
            borderRadius: '26px',
            padding: '28px 32px',
            color: '#f5f1eb',
            marginBottom: '22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
            boxShadow: '0 14px 36px rgba(21, 19, 25, 0.14)',
          }}
        >
          <div>
            <div style={{ fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.14em', color: '#9e97a8', textTransform: 'uppercase', marginBottom: '8px' }}>
              YOUR HEALTH OVERVIEW
            </div>
            <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '34px', fontWeight: 800, color: '#ffffff', margin: '0 0 6px', letterSpacing: '-0.03em', lineHeight: 1.08 }}>
              Good morning, {(user?.name || 'Patient').trim().split(/\s+/)[0]}.
            </h2>
            <p style={{ fontSize: '14.5px', color: '#b5afc0', margin: 0 }}>
              Your health records and what&apos;s next.
            </p>
          </div>
          <Link
            to="/ai-insights"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              backgroundColor: '#2a2433',
              color: '#f5f1eb',
              borderRadius: '999px',
              padding: '11px 22px',
              fontSize: '14px',
              fontWeight: 600,
              textDecoration: 'none',
              border: '1px solid #3c3448',
              whiteSpace: 'nowrap',
            }}
          >
            <Sparkles size={15} />
            <span>Ask AI</span>
          </Link>
        </section>

        {/* 2-COLUMN ROW: RECENT RECORDS (LEFT) + LAVENDER AI BRIEF (RIGHT) */}
        <section style={{ display: 'grid', gridTemplateColumns: '1.45fr 0.95fr', gap: '20px', marginBottom: '26px', alignItems: 'stretch' }}>
          {/* Recent Records Card */}
          <div
            style={{
              backgroundColor: '#fcfaf6',
              border: '1px solid #eae4d9',
              borderRadius: '26px',
              padding: '22px 24px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#161616', margin: 0 }}>Recent records</h3>
              <Link to="/scans" style={{ fontSize: '13px', fontWeight: 600, color: '#544a69', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                <span>View all</span>
                <ChevronRight size={14} />
              </Link>
            </div>
            {allDocuments.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '28px 16px', textAlign: 'center', color: '#6e6a62', fontSize: '13.5px' }}>
                <p style={{ margin: '0 0 12px' }}>No clinical records uploaded yet.</p>
                <Link to="/upload" style={{ backgroundColor: '#151319', color: '#fff', borderRadius: '999px', padding: '9px 18px', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>
                  + Upload first record
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {allDocuments.slice(0, 4).map((doc, i) => {
                  const bg = i % 3 === 0 ? '#e6dffd' : i % 3 === 1 ? '#d9f0df' : '#fde2c7';
                  const Icon = doc.documentType === 'lab-report' ? FlaskConical : doc.documentType === 'prescription' ? Calendar : CreditCard;
                  return (
                    <button
                      key={doc._id || i}
                      type="button"
                      onClick={() => setShowProvenanceModal(true)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        backgroundColor: '#faf7f1',
                        border: '1px solid #ede7db',
                        borderRadius: '16px',
                        padding: '12px 14px',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Icon size={18} color="#161616" />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#161616', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {doc.title}
                          </div>
                          <div style={{ fontSize: '12.5px', color: '#6e6a62' }}>
                            {doc.documentType}
                          </div>
                        </div>
                      </div>
                      <ChevronRight size={16} color="#8a857c" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Lavender AI Brief Card */}
          <div
            style={{
              backgroundColor: '#e6dffd',
              borderRadius: '26px',
              padding: '22px 24px',
              color: '#1b1724',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '26px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#f5f2fe', borderRadius: '999px', padding: '5px 12px', fontSize: '11.5px', fontWeight: 700, color: '#2b2438' }}>
                  <Sparkles size={12} />
                  <span>AI brief</span>
                </span>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: '#d9cef9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Calendar size={18} color="#2b2438" />
                </div>
              </div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: '#1b1724', letterSpacing: '-0.025em', lineHeight: 1.15, marginBottom: '8px' }}>
                Preventive care brief
              </div>
              <div style={{ fontSize: '14px', color: '#544a69', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={14} />
                <span>{totalDocs} {totalDocs === 1 ? 'record' : 'records'} synced</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowProvenanceModal(true)}
              style={{
                marginTop: '24px',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#f6f3fe',
                border: '1px solid #dbd1f6',
                borderRadius: '14px',
                padding: '13px 16px',
                fontSize: '13.5px',
                fontWeight: 700,
                color: '#1b1724',
                cursor: 'pointer',
              }}
            >
              <span>Review your visit checklist</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </section>

        {/* FOLDERS SECTION (matching reference 3D folder cards) */}
        <div style={{ marginBottom: '30px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '22px', fontWeight: 800, color: '#161616', margin: 0, letterSpacing: '-0.02em' }}>
              Folders
            </h2>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setShowEmergencyModal(true)}
                style={{
                  backgroundColor: '#fef2f2',
                  color: '#991b1b',
                  border: '1px solid #fecaca',
                  padding: '6px 14px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <ShieldAlert size={13} />
                <span>ICE Pass</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPassportModal(true)}
                style={{
                  backgroundColor: '#ffffff',
                  color: '#161616',
                  border: '1px solid #e6e0d5',
                  padding: '6px 14px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <FileText size={13} />
                <span>FHIR Health ID</span>
              </button>
              <button
                type="button"
                onClick={() => setShowProvenanceModal(true)}
                style={{
                  backgroundColor: '#e6dffd',
                  color: '#2b2438',
                  border: 'none',
                  padding: '6px 14px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <Search size={13} />
                <span>Provenance</span>
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '14px',
            }}
          >
            {folderCards.map((folder) => {
              const isSelected = selectedType === folder.id;
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => setSelectedType(isSelected ? 'all' : folder.id)}
                  style={{
                    backgroundColor: '#ffffff',
                    border: isSelected ? '1.5px solid #0f3e17' : '1px solid #e3ece4',
                    borderRadius: '18px',
                    padding: '16px 14px 18px',
                    cursor: 'pointer',
                    textAlign: 'center',
                    boxShadow: isSelected ? '0 8px 22px rgba(15, 62, 23, 0.1)' : '0 2px 10px rgba(15, 62, 23, 0.03)',
                    transition: 'all 0.15s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      padding: '14px 8px',
                      borderRadius: '14px',
                      backgroundColor: folder.wash,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FolderIllustration
                      primary={folder.primary}
                      secondary={folder.secondary}
                      badgeText={`${folder.count} ${folder.count === 1 ? 'file' : 'files'}`}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f3e17' }}>{folder.label}</div>
                    <div style={{ fontSize: '12px', color: '#7a907f', marginTop: '2px' }}>
                      {folder.count} {folder.count === 1 ? 'file' : 'files'} • {folder.size}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RECENT ACTIVITY FEED (matching reference Recent Activity rows) */}
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '22px', fontWeight: 400, color: 'var(--color-forest-ink)', margin: '0 0 12px 0' }}>
            Recent Activity
          </h2>
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #e3ece4', borderRadius: '16px', overflow: 'hidden' }}>
            {recentActivity.length === 0 && documents.length === 0 ? (
              <div style={{ padding: '20px 22px', fontSize: '13.5px', color: '#6b8270' }}>
                No recent activity yet — deposit your first clinical record to start tracking vault events.
              </div>
            ) : (
              (recentActivity.length > 0
                ? recentActivity.slice(0, 4).map((act, idx) => ({
                    id: act._id || idx,
                    actor: user?.name || 'You',
                    verb: String(act.action || 'vault_event').replace(/_/g, ' '),
                    target: act.resourceType || 'vault',
                    time: act.timestamp ? new Date(act.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Recent',
                    color: idx % 2 === 0 ? '#0f3e17' : '#2d6a38',
                  }))
                : documents.slice(0, 4).map((d, idx) => ({
                    id: d._id,
                    actor: user?.name || 'You',
                    verb: 'archived',
                    target: d.title,
                    time: new Date(d.documentDate || d.uploadDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                    color: idx % 2 === 0 ? '#0f3e17' : '#2d6a38',
                  }))
              ).map((item, i, arr) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    padding: '13px 18px',
                    borderBottom: i < arr.length - 1 ? '1px solid #eef3ef' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: item.color,
                        color: '#ffffff',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {userInitial}
                    </div>
                    <div style={{ fontSize: '13.5px', color: '#475e4c', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <strong style={{ color: '#0f3e17' }}>{item.actor}</strong> {item.verb}{' '}
                      <strong style={{ color: '#0f3e17' }}>{item.target}</strong>
                    </div>
                  </div>
                  <span style={{ fontSize: '12px', color: '#7a907f', flexShrink: 0 }}>{item.time}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* DOCUMENTS HEADER + LIST / GRID TOGGLE */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            marginBottom: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '24px',
                fontWeight: 400,
                color: 'var(--color-forest-ink)',
                margin: 0,
              }}
            >
              Documents
            </h2>
            <div style={{ height: '18px', width: '1px', backgroundColor: '#dce6dd' }} />
            <div style={{ display: 'flex', backgroundColor: '#eef4ef', borderRadius: '10px', padding: '3px', gap: '2px' }}>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                style={{
                  backgroundColor: viewMode === 'table' ? '#ffffff' : 'transparent',
                  color: '#0f3e17',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '5px 11px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '12.5px',
                  fontWeight: viewMode === 'table' ? 600 : 500,
                  boxShadow: viewMode === 'table' ? '0 1px 3px rgba(15, 62, 23, 0.1)' : 'none',
                }}
              >
                <List size={14} />
                <span>List View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                style={{
                  backgroundColor: viewMode === 'grid' ? '#ffffff' : 'transparent',
                  color: '#0f3e17',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '5px 11px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '12.5px',
                  fontWeight: viewMode === 'grid' ? 600 : 500,
                  boxShadow: viewMode === 'grid' ? '0 1px 3px rgba(15, 62, 23, 0.1)' : 'none',
                }}
              >
                <LayoutGrid size={14} />
                <span>Grid</span>
              </button>
            </div>
          </div>

          <div style={{ width: '240px', position: 'relative' }}>
            <Search size={14} color="#6b8270" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Filter records..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-botanical"
              style={{ padding: '7px 12px 7px 34px', fontSize: '13px', width: '100%', boxSizing: 'border-box', backgroundColor: '#ffffff' }}
            />
          </div>
        </div>

        {/* MAIN VAULT GRID & DETAILS SPLIT */}
        <div
          className="dashboard-split-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: activeDocDetail ? '1.25fr 1fr' : '1fr',
            gap: '24px',
            alignItems: 'start',
          }}
        >
          {/* Document Content */}
          <div>
            {loading ? (
              <div style={{ padding: '48px', textAlign: 'center', color: '#666' }}>
                <span className="eyebrow-label">LOADING CLINICAL VAULT...</span>
              </div>
            ) : documents.length === 0 ? (
              <div
                className="card-rounded"
                style={{
                  backgroundColor: 'var(--color-keylime-wash)',
                  padding: '42px',
                  textAlign: 'center',
                }}
              >
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', fontWeight: 300, color: 'var(--color-forest-ink)' }}>
                  No medical records found
                </h3>
                <p style={{ fontSize: '14px', color: '#555', marginTop: '7px', marginBottom: '21px' }}>
                  Upload your first prescription, lab report, or diagnostic imaging file to begin.
                </p>
                <PrimaryButton as={Link} href="/upload">
                  Deposit Record
                </PrimaryButton>
              </div>
            ) : viewMode === 'grid' ? (
              /* ================= 1. VISUAL CARDS GRID (LOW TEXT, HIGH SIGNAL) ================= */
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: activeDocDetail ? '1fr' : 'repeat(auto-fill, minmax(340px, 1fr))',
                  gap: '16px',
                }}
              >
                {documents.map((doc) => {
                  const isSelected = activeDocDetail?._id === doc._id;
                  const isLab = doc.documentType === 'lab-report';
                  const isRx = doc.documentType === 'prescription';
                  const isScan = doc.documentType === 'scan';

                  return (
                    <div
                      key={doc._id}
                      onClick={() => setActiveDocDetail(doc)}
                      style={{
                        backgroundColor: isSelected ? '#f2f8f4' : '#ffffff',
                        border: isSelected ? '2px solid #0f3e17' : '1px solid #dce8df',
                        borderRadius: '16px',
                        padding: '18px 20px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: '0 2px 8px rgba(15, 62, 23, 0.04)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) e.currentTarget.style.borderColor = '#0f3e17';
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) e.currentTarget.style.borderColor = '#dce8df';
                      }}
                    >
                      <div>
                        {/* Card Header Row */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div
                              style={{
                                width: '30px',
                                height: '30px',
                                borderRadius: '8px',
                                backgroundColor: isLab ? '#e0f2fe' : isRx ? '#dcfce7' : isScan ? '#f3e8ff' : '#eaf4ec',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {isLab ? <Activity size={15} color="#0369a1" /> : isRx ? <Pill size={15} color="#15803d" /> : isScan ? <Eye size={15} color="#7e22ce" /> : <FileText size={15} color="#0f3e17" />}
                            </div>

                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                color: isLab ? '#0369a1' : isRx ? '#15803d' : isScan ? '#7e22ce' : '#0f3e17',
                                letterSpacing: '0.04em',
                              }}
                            >
                              {doc.documentType.replace('-', ' ')}
                            </span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '11.5px', color: '#777' }}>
                              {new Date(doc.documentDate || doc.uploadDate).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>

                            <button
                              onClick={(e) => handleDelete(doc._id, e)}
                              title="Delete Record"
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#aaa',
                                fontSize: '14px',
                                cursor: 'pointer',
                                padding: '2px 4px',
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        {/* Document Title */}
                        <h4
                          style={{
                            fontFamily: "'Playfair Display', Georgia, serif",
                            fontSize: '18px',
                            fontWeight: 600,
                            color: '#0f3e17',
                            margin: '0 0 6px 0',
                            lineHeight: 1.25,
                          }}
                        >
                          {doc.title}
                        </h4>

                        {/* Clinician line */}
                        <div style={{ fontSize: '12px', color: '#666', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <Stethoscope size={13} color="#2d6a38" />
                          <span>{doc.metadata?.doctor || 'Attending Physician'} • {doc.metadata?.hospital || 'Clinical Diagnostic Center'}</span>
                        </div>

                        {/* VISUAL HIGHLIGHTS: Key Biomarker Pills or Medication Badges (NO WALL OF TEXT!) */}
                        {doc.metadata?.biomarkers && doc.metadata.biomarkers.length > 0 ? (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
                            {doc.metadata.biomarkers.slice(0, 3).map((b, i) => {
                              const isBad = b.status === 'elevated' || b.status === 'borderline' || b.status === 'high';
                              return (
                                <div
                                  key={i}
                                  style={{
                                    backgroundColor: isBad ? '#fef3c7' : '#eaf4ec',
                                    border: isBad ? '1px solid #fde68a' : '1px solid #d5e6d8',
                                    borderRadius: '6px',
                                    padding: '3px 8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    fontSize: '11px',
                                    color: isBad ? '#92400e' : '#0f3e17',
                                    fontWeight: 600,
                                  }}
                                >
                                  <span>{b.name}:</span>
                                  <strong>{b.value}</strong>
                                  <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.9 }}>
                                    {isBad ? <ArrowUpRight size={11} strokeWidth={2.5} /> : <Check size={11} strokeWidth={2.5} />}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        ) : doc.metadata?.medications && doc.metadata.medications.length > 0 ? (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
                            {doc.metadata.medications.slice(0, 2).map((m, i) => (
                              <div
                                key={i}
                                style={{
                                  backgroundColor: '#f0fdf4',
                                  border: '1px solid #bbf7d0',
                                  borderRadius: '6px',
                                  padding: '3px 8px',
                                  fontSize: '11.5px',
                                  color: '#166534',
                                  fontWeight: 600,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                }}
                              >
                                <Pill size={11} />
                                <span>{m}</span>
                              </div>
                            ))}
                          </div>
                        ) : doc.metadata?.diagnosis ? (
                          <div
                            style={{
                              backgroundColor: '#f6faf7',
                              border: '1px solid #dce8df',
                              borderRadius: '6px',
                              padding: '4px 8px',
                              fontSize: '11.5px',
                              color: '#0f3e17',
                              marginBottom: '14px',
                            }}
                          >
                            Dx: {doc.metadata.diagnosis}
                          </div>
                        ) : null}
                      </div>

                      {/* Card Action Footer */}
                      <div
                        style={{
                          borderTop: '1px solid #edf2ee',
                          paddingTop: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowProvenanceModal(true);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#0f3e17',
                            fontSize: '11.5px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '2px',
                          }}
                        >
                          <Eye size={13} />
                          <span>Provenance</span>
                        </button>

                        <div
                          style={{
                            fontSize: '12px',
                            color: '#0f3e17',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '2px',
                          }}
                        >
                          <span>Inspect</span>
                          <ChevronRight size={13} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* ================= 2. COMPACT CLINICAL REGISTRY TABLE ================= */
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #dce8df',
                  borderRadius: '16px',
                  overflowX: 'auto',
                  boxShadow: '0 2px 8px rgba(15, 62, 23, 0.04)',
                }}
              >
                <table style={{ width: '100%', minWidth: '620px', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead style={{ backgroundColor: '#f6faf7', borderBottom: '1px solid #dce8df', color: '#0f3e17', textAlign: 'left', fontWeight: 600 }}>
                    <tr>
                      <th style={{ padding: '12px 16px' }}>Category</th>
                      <th style={{ padding: '12px 16px' }}>Record Title &amp; Facility</th>
                      <th style={{ padding: '12px 16px' }}>Date</th>
                      <th style={{ padding: '12px 16px' }}>Clinical Indicators</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.map((doc) => {
                      const isSelected = activeDocDetail?._id === doc._id;
                      const isLab = doc.documentType === 'lab-report';
                      const isRx = doc.documentType === 'prescription';
                      return (
                        <tr
                          key={doc._id}
                          onClick={() => setActiveDocDetail(doc)}
                          style={{
                            borderBottom: '1px solid #eef3ef',
                            backgroundColor: isSelected ? '#f2f8f4' : 'transparent',
                            cursor: 'pointer',
                            transition: 'background-color 0.15s',
                          }}
                          onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.backgroundColor = '#fafcfa'; }}
                          onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent'; }}
                        >
                          <td style={{ padding: '12px 16px' }}>
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                padding: '3px 8px',
                                borderRadius: '4px',
                                backgroundColor: isLab ? '#e0f2fe' : isRx ? '#dcfce7' : '#eaf4ec',
                                color: isLab ? '#0369a1' : isRx ? '#15803d' : '#0f3e17',
                              }}
                            >
                              {doc.documentType.replace('-', ' ')}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ fontWeight: 600, color: '#0f3e17' }}>{doc.title}</div>
                            <div style={{ fontSize: '11.5px', color: '#666' }}>{doc.metadata?.hospital || 'Clinical Facility'}</div>
                          </td>
                          <td style={{ padding: '12px 16px', color: '#555' }}>
                            {new Date(doc.documentDate || doc.uploadDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            {doc.metadata?.biomarkers ? (
                              <span style={{ fontSize: '12px', color: '#0f3e17', fontWeight: 600 }}>
                                {doc.metadata.biomarkers.map(b => `${b.name} ${b.value}`).slice(0, 2).join(' • ')}
                              </span>
                            ) : doc.metadata?.medications ? (
                              <span style={{ fontSize: '12px', color: '#166534', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <Pill size={11} />
                                <span>{doc.metadata.medications.slice(0, 2).join(', ')}</span>
                              </span>
                            ) : (
                              <span style={{ fontSize: '12px', color: '#666' }}>Verified</span>
                            )}
                          </td>
                          <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowProvenanceModal(true);
                              }}
                              style={{ background: 'none', border: 'none', color: '#0f3e17', fontSize: '12px', fontWeight: 600, cursor: 'pointer', marginRight: '10px' }}
                            >
                              Provenance
                            </button>
                            <button
                              onClick={(e) => handleDelete(doc._id, e)}
                              style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer' }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ================= 3. ENHANCED VISUAL DIAGNOSTIC SLIP (PREVIEW DRAWER) ================= */}
          {activeDocDetail && (
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                border: '1.5px solid #0f3e17',
                boxShadow: '0 8px 30px rgba(15, 62, 23, 0.08)',
                padding: '24px',
                position: 'sticky',
                top: '90px',
              }}
            >
              {/* Slip Header Banner */}
              <div
                style={{
                  borderBottom: '1.5px solid #0f3e17',
                  paddingBottom: '14px',
                  marginBottom: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                }}
              >
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#eaf4ec', padding: '3px 8px', borderRadius: '4px', marginBottom: '4px' }}>
                    <ShieldCheck size={12} color="#0f3e17" />
                    <span style={{ fontSize: '10.5px', fontWeight: 800, color: '#0f3e17', textTransform: 'uppercase' }}>
                      AUTHENTICATED VAULT DOSSIER
                    </span>
                  </div>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '20px', color: '#0f3e17', margin: '2px 0 0 0' }}>
                    {activeDocDetail.title}
                  </h3>
                  <div style={{ fontSize: '11.5px', color: '#666' }}>
                    {activeDocDetail.metadata?.hospital || 'Clinical Diagnostic Center'}
                  </div>
                </div>

                <button
                  onClick={() => setActiveDocDetail(null)}
                  style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  title="Close panel"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Clinician Metadata Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', backgroundColor: '#f6faf7', padding: '12px 14px', borderRadius: '10px', marginBottom: '18px' }}>
                <div>
                  <span style={{ fontSize: '10px', color: '#777', textTransform: 'uppercase', fontWeight: 600 }}>ATTENDING DOCTOR</span>
                  <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0f3e17' }}>
                    {activeDocDetail.metadata?.doctor || 'Attending Physician'}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '10px', color: '#777', textTransform: 'uppercase', fontWeight: 600 }}>DOCUMENT DATE</span>
                  <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0f3e17' }}>
                    {activeDocDetail.documentDate || 'March 2026'}
                  </div>
                </div>
              </div>

              {/* VISUAL BIOMARKER RANGE METERS (Instead of plain text table!) */}
              {activeDocDetail.metadata?.biomarkers && activeDocDetail.metadata.biomarkers.length > 0 && (
                <div style={{ marginBottom: '18px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#0f3e17', display: 'block', marginBottom: '8px' }}>
                    EXTRACTED BIOMARKER REFERENCE GAUGES
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {activeDocDetail.metadata.biomarkers.map((b, i) => {
                      const isElevated = b.status === 'elevated' || b.status === 'borderline' || b.status === 'high';
                      return (
                        <div
                          key={i}
                          style={{
                            backgroundColor: '#fbfdfb',
                            border: '1px solid #dce8df',
                            borderRadius: '8px',
                            padding: '10px 12px',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#333' }}>{b.name}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <strong style={{ fontSize: '13px', color: isElevated ? '#92400e' : '#166534' }}>{b.value}</strong>
                              <span
                                style={{
                                  fontSize: '9.5px',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  backgroundColor: isElevated ? '#fef3c7' : '#dcfce7',
                                  color: isElevated ? '#92400e' : '#166534',
                                  fontWeight: 700,
                                  textTransform: 'uppercase',
                                }}
                              >
                                {b.status}
                              </span>
                            </div>
                          </div>

                          {/* Visual Gradient Reference Range Bar */}
                          <div style={{ width: '100%', height: '6px', backgroundColor: '#e5e7eb', borderRadius: '999px', position: 'relative', overflow: 'hidden' }}>
                            <div
                              style={{
                                position: 'absolute',
                                left: 0,
                                top: 0,
                                bottom: 0,
                                width: isElevated ? '78%' : '45%',
                                backgroundColor: isElevated ? '#f59e0b' : '#22c55e',
                                borderRadius: '999px',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Medications Tag Cloud */}
              {activeDocDetail.metadata?.medications && activeDocDetail.metadata.medications.length > 0 && (
                <div style={{ marginBottom: '18px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#0f3e17', display: 'block', marginBottom: '6px' }}>
                    ACTIVE REGIMEN
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {activeDocDetail.metadata.medications.map((m, i) => (
                      <span
                        key={i}
                        style={{
                          backgroundColor: '#f0fdf4',
                          border: '1px solid #bbf7d0',
                          color: '#166534',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          padding: '4px 8px',
                          borderRadius: '6px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <Pill size={11} />
                        <span>{m}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
                <button
                  onClick={() => setShowProvenanceModal(true)}
                  style={{
                    backgroundColor: '#0f3e17',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <Eye size={14} />
                  <span>Inspect Optical Provenance</span>
                </button>

                <Link
                  to="/ai-insights"
                  style={{
                    backgroundColor: '#eaf4ec',
                    color: '#0f3e17',
                    textAlign: 'center',
                    borderRadius: '8px',
                    padding: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <Sparkles size={14} />
                  <span>AI Trajectory Forecaster</span>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* AUTOMATED PREVENTIVE SURVEILLANCE & RETEST SCHEDULE */}
        <div style={{ marginTop: '36px' }}>
          <ClinicalSurveillanceReminders />
        </div>
      </main>
      </div>

      <EmergencyModal
        user={user}
        isOpen={showEmergencyModal}
        onClose={() => setShowEmergencyModal(false)}
      />

      <DocumentProvenanceViewer
        isOpen={showProvenanceModal}
        onClose={() => setShowProvenanceModal(false)}
      />

      <FhirPassportModal
        user={user}
        isOpen={showPassportModal}
        onClose={() => setShowPassportModal(false)}
      />

      <style>{`
        @media (max-width: 960px) {
          .dashboard-split-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </VaultLayout>
  );
};
