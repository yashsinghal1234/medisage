import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, Activity, Pill, Eye, LayoutGrid, List, 
  Search, ShieldCheck, Download, Trash2, ArrowRight, Sparkles, ChevronRight, Stethoscope,
  X, ShieldAlert, ArrowUpRight, Check, Folder
} from 'lucide-react';
import { DashboardNavbar } from '../components/DashboardNavbar';
import { VaultSidebar } from '../components/VaultSidebar';
import { Footer } from '../components/Footer';
import { PillBadge, PrimaryButton } from '../components/PillBadge';
import { EmergencyModal } from '../components/EmergencyModal';
import { DocumentProvenanceViewer } from '../components/DocumentProvenanceViewer';
import { FhirPassportModal } from '../components/FhirPassportModal';
import { ProfileSwitcher } from '../components/ProfileSwitcher';
import { ClinicalSurveillanceReminders } from '../components/ClinicalSurveillanceReminders';
import { OnboardingModal } from '../components/OnboardingModal';
import { documentService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const Dashboard = () => {
  const { user, activeMemberId, isViewingDependent } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showProvenanceModal, setShowProvenanceModal] = useState(false);
  const [showPassportModal, setShowPassportModal] = useState(false);
  const [showProfileSwitcher, setShowProfileSwitcher] = useState(false);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [activeDocDetail, setActiveDocDetail] = useState(null);

  const filterTabs = [
    { id: 'all', label: 'All Records' },
    { id: 'prescription', label: 'Prescriptions' },
    { id: 'lab-report', label: 'Lab Reports' },
    { id: 'scan', label: 'Radiology Scans' },
    { id: 'discharge-summary', label: 'Discharge Summaries' },
  ];

  useEffect(() => {
    if (user) {
      const isAlreadyOnboarded =
        user.onboarded === true ||
        localStorage.getItem(`medisage_onboarded_${user._id}`) === 'true';
      if (!isAlreadyOnboarded) {
        setShowOnboardingModal(true);
      }
    }
  }, [user]);

  useEffect(() => {
    loadDocs();
  }, [selectedType, searchQuery, activeMemberId]);

  const loadDocs = async () => {
    setLoading(true);
    try {
      const data = await documentService.getAll({
        type: selectedType,
        search: searchQuery,
        // Server-side scoping while a dependent profile is being viewed
        member: isViewingDependent && activeMemberId ? activeMemberId : undefined,
      });
      setDocuments(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Remove this document from your botanical vault?')) {
      await documentService.delete(id);
      loadDocs();
      if (activeDocDetail?._id === id) setActiveDocDetail(null);
    }
  };

  // Stats calculation
  const totalDocs = documents.length;
  const rxCount = documents.filter((d) => d.documentType === 'prescription').length;
  const labCount = documents.filter((d) => d.documentType === 'lab-report').length;
  const scanCount = documents.filter((d) => d.documentType === 'scan').length;
  const dischargeCount = documents.filter((d) => d.documentType === 'discharge-summary').length;

  const formatBytes = (bytes) => {
    if (!bytes) return '0 KB';
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const folderCards = [
    { id: 'lab-report', label: 'Lab Reports', count: labCount, size: formatBytes(documents.filter((d) => d.documentType === 'lab-report').reduce((s, d) => s + (d.fileSize || 0), 0)), accent: '#0f3e17', wash: '#e7f2e9' },
    { id: 'prescription', label: 'Prescriptions', count: rxCount, size: formatBytes(documents.filter((d) => d.documentType === 'prescription').reduce((s, d) => s + (d.fileSize || 0), 0)), accent: '#1e5631', wash: '#ebf5ee' },
    { id: 'scan', label: 'Radiology Scans', count: scanCount, size: formatBytes(documents.filter((d) => d.documentType === 'scan').reduce((s, d) => s + (d.fileSize || 0), 0)), accent: '#2d6a38', wash: '#edf4f0' },
    { id: 'discharge-summary', label: 'Discharge Summaries', count: dischargeCount, size: formatBytes(documents.filter((d) => d.documentType === 'discharge-summary').reduce((s, d) => s + (d.fileSize || 0), 0)), accent: '#355e3e', wash: '#f1f5f2' },
  ];

  const activeCategoryLabel = filterTabs.find((t) => t.id === selectedType)?.label || 'All Records';

  return (
    <div style={{ backgroundColor: '#f3f6f2', minHeight: '100vh', display: 'flex' }}>
      <VaultSidebar
        selectedType={selectedType}
        onSelectType={setSelectedType}
        counts={{ all: totalDocs, lab: labCount, rx: rxCount, scan: scanCount, discharge: dischargeCount }}
        onOpenEmergencyModal={() => setShowEmergencyModal(true)}
        onOpenPassportModal={() => setShowPassportModal(true)}
        onOpenProvenanceModal={() => setShowProvenanceModal(true)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-cream-paper)', borderTopLeftRadius: '20px', borderBottomLeftRadius: '20px', boxShadow: '-4px 0 24px rgba(15, 62, 23, 0.04)', overflow: 'hidden' }}>
        <div className="mobile-only-navbar">
          <DashboardNavbar
            onOpenEmergencyModal={() => setShowEmergencyModal(true)}
            onOpenPassportModal={() => setShowPassportModal(true)}
          />
        </div>

      <main style={{ padding: '24px 34px 56px', maxWidth: '1320px', width: '100%', boxSizing: 'border-box' }}>
        {/* TOP BREADCRUMB + SEARCH + DEPOSIT BAR */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            paddingBottom: '18px',
            marginBottom: '22px',
            borderBottom: '1px solid #e6eee7',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#5b7561' }}>
            <Folder size={15} color="#0f3e17" />
            <span style={{ fontWeight: 500 }}>Vault</span>
            <ChevronRight size={14} />
            <span style={{ color: '#0f3e17', fontWeight: 600 }}>{activeCategoryLabel}</span>
            <span style={{ marginLeft: '8px', fontSize: '12px', color: '#7a907f' }}>• Welcome, {user?.name || 'Patient'}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ width: '250px', position: 'relative' }}>
              <Search size={14} color="#6b8270" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search records, doctors, labs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-botanical"
                style={{ padding: '8px 14px 8px 34px', fontSize: '13px', width: '100%', boxSizing: 'border-box', backgroundColor: '#ffffff' }}
              />
            </div>

            <PrimaryButton as={Link} href="/upload" style={{ padding: '9px 18px', fontSize: '13px' }}>
              + Deposit Record
            </PrimaryButton>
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
            marginBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '30px',
                fontWeight: 400,
                color: 'var(--color-forest-ink)',
                margin: 0,
              }}
            >
              Documents
            </h1>
            <div style={{ height: '20px', width: '1px', backgroundColor: '#dce6dd' }} />
            <div style={{ display: 'flex', backgroundColor: '#eef4ef', borderRadius: '10px', padding: '3px', gap: '2px' }}>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                style={{
                  backgroundColor: viewMode === 'table' ? '#ffffff' : 'transparent',
                  color: '#0f3e17',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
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
                  padding: '6px 12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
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

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setShowEmergencyModal(true)}
              style={{
                backgroundColor: '#fef2f2',
                color: '#991b1b',
                border: '1px solid #fecaca',
                padding: '7px 13px',
                borderRadius: '9px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <ShieldAlert size={14} />
              <span>ICE Pass</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPassportModal(true)}
              style={{
                backgroundColor: '#ffffff',
                color: '#0f3e17',
                border: '1px solid #d5e3d7',
                padding: '7px 13px',
                borderRadius: '9px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <FileText size={14} />
              <span>FHIR Passport</span>
            </button>
            <button
              type="button"
              onClick={() => setShowProvenanceModal(true)}
              style={{
                backgroundColor: '#eaf4ec',
                color: '#0f3e17',
                border: '1px solid #c8decb',
                padding: '7px 13px',
                borderRadius: '9px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Search size={14} />
              <span>Provenance</span>
            </button>
          </div>
        </div>

        {/* FOLDER CARDS ROW (Recent / Clinical Categories) */}
        <div style={{ marginBottom: '26px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#3d5442', marginBottom: '12px' }}>
            Folders <span style={{ color: '#7a907f', fontWeight: 500 }}>{folderCards.length}</span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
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
                    borderRadius: '16px',
                    padding: '18px 16px',
                    cursor: 'pointer',
                    textAlign: 'center',
                    boxShadow: isSelected ? '0 6px 18px rgba(15, 62, 23, 0.08)' : '0 2px 8px rgba(15, 62, 23, 0.03)',
                    transition: 'all 0.15s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: '84px',
                      borderRadius: '12px',
                      backgroundColor: folder.wash,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Folder size={40} fill={folder.accent} color={folder.accent} strokeWidth={1.5} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#0f3e17' }}>{folder.label}</div>
                    <div style={{ fontSize: '11.5px', color: '#7a907f', marginTop: '2px' }}>
                      {folder.count} {folder.count === 1 ? 'File' : 'Files'} • {folder.size}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* MAIN VAULT GRID & DETAILS SPLIT */}
        <div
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
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(15, 62, 23, 0.04)',
                }}
              >
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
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

      <style>{`
        .mobile-only-navbar { display: none; }
        @media (max-width: 960px) {
          .vault-sidebar { display: none !important; }
          .mobile-only-navbar { display: block !important; }
        }
      `}</style>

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

      <ProfileSwitcher
        isOpen={showProfileSwitcher}
        onClose={() => setShowProfileSwitcher(false)}
      />

      <OnboardingModal
        isOpen={showOnboardingModal}
        onClose={() => setShowOnboardingModal(false)}
        onComplete={() => setShowOnboardingModal(false)}
      />

      <Footer />
      </div>
    </div>
  );
};
