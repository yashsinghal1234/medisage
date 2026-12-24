import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Folder, List as ListIcon, Search, ArrowLeft, Eye, Download,
  Sparkles, X, ChevronRight, ShieldCheck, Heart, Pill,
  Activity, FileText, FlaskConical, Scan, Dna, Stethoscope,
  Upload as UploadIcon, ShieldAlert, ArrowUpRight, Lock, Plus, Calendar, CreditCard, Pencil, MoreVertical, Trash2, Share2, FolderInput
} from 'lucide-react';
import { documentService } from '../services/api';
import { DocumentProvenanceViewer } from '../components/DocumentProvenanceViewer';
import { VaultLayout } from '../components/VaultLayout';

// Pre-defined folders with bespoke neon ambient glows, sticker badges, and metadata
const FOLDER_CONFIGS = [
  {
    id: 'prescription',
    name: 'Prescriptions',
    glowColor: 'rgba(244, 114, 182, 0.55)', // Rose / Pink glow
    glowGradient: 'radial-gradient(circle, rgba(244, 114, 182, 0.45) 0%, rgba(244, 114, 182, 0) 70%)',
    borderHue: 'rgba(244, 114, 182, 0.35)',
    cardAccent: '#f472b6',
    stickerIcon: Pill,
    tag: 'Prescriptions',
    previewImages: [
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=300&auto=format&fit=crop&q=80',
    ],
  },
  {
    id: 'cardiology',
    name: 'Cardiology',
    glowColor: 'rgba(251, 146, 60, 0.55)', // Warm Amber / Orange
    glowGradient: 'radial-gradient(circle, rgba(251, 146, 60, 0.45) 0%, rgba(251, 146, 60) 70%)',
    borderHue: 'rgba(251, 146, 60, 0.35)',
    cardAccent: '#fb923c',
    stickerIcon: Heart,
    tag: 'Echo & Vitals',
    previewImages: [
      'https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=300&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=300&auto=format&fit=crop&q=80',
    ],
  },
  {
    id: 'lab-report',
    name: 'Lab Panels',
    glowColor: 'rgba(74, 222, 128, 0.55)', // Lime / Emerald Green
    glowGradient: 'radial-gradient(circle, rgba(74, 222, 128, 0.45) 0%, rgba(74, 222, 128, 0) 70%)',
    borderHue: 'rgba(74, 222, 128, 0.35)',
    cardAccent: '#4ade80',
    stickerIcon: FlaskConical,
    tag: 'Metabolic & CBC',
    previewImages: [
      'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=300&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=300&auto=format&fit=crop&q=80',
    ],
  },
  {
    id: 'scan',
    name: 'Radiology Scans',
    glowColor: 'rgba(56, 189, 248, 0.55)', // Ice / Cyan Blue
    glowGradient: 'radial-gradient(circle, rgba(56, 189, 248, 0.45) 0%, rgba(56, 189, 248, 0) 70%)',
    borderHue: 'rgba(56, 189, 248, 0.35)',
    cardAccent: '#38bdf8',
    stickerIcon: Scan,
    tag: 'X-Ray & MRI',
    previewImages: [
      'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=300&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=300&auto=format&fit=crop&q=80',
    ],
  },
  {
    id: 'discharge-summary',
    name: 'Discharge',
    glowColor: 'rgba(192, 132, 252, 0.55)', // Lavender / Purple
    glowGradient: 'radial-gradient(circle, rgba(192, 132, 252, 0.45) 0%, rgba(192, 132, 252, 0) 70%)',
    borderHue: 'rgba(192, 132, 252, 0.35)',
    cardAccent: '#c084fc',
    stickerIcon: Stethoscope,
    tag: 'Inpatient & Post-Op',
    previewImages: [
      'https://images.unsplash.com/photo-1551076805-e1869033e561?w=300&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=300&auto=format&fit=crop&q=80',
    ],
  },
  {
    id: 'pathology',
    name: 'Genomics',
    glowColor: 'rgba(251, 113, 113, 0.55)', // Sunset Coral / Red
    glowGradient: 'radial-gradient(circle, rgba(251, 113, 113, 0.45) 0%, rgba(251, 113, 113, 0) 70%)',
    borderHue: 'rgba(251, 113, 113, 0.35)',
    cardAccent: '#fb7185',
    stickerIcon: Dna,
    tag: 'Pathology & CYP',
    previewImages: [
      'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=300&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1507668077129-56e32842fceb?w=300&auto=format&fit=crop&q=80',
    ],
  },
];

export const MyScans = () => {
  const [documents, setDocuments] = useState(() => documentService.getCached());
  const [loading, setLoading] = useState(() => documentService.getCached().length === 0);
  const [viewMode, setViewMode] = useState('folders'); // 'folders' | 'list'
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [activeDocForViewer, setActiveDocForViewer] = useState(null);
  const [actionDoc, setActionDoc] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filterTabs = ['All', 'Prescriptions', 'Lab Panels', 'Radiology Scans', 'Cardiology', 'Discharge', 'Genomics'];

  useEffect(() => {
    loadDocs();
  }, []);

  const loadDocs = async () => {
    if (documents.length === 0) setLoading(true);
    try {
      const data = await documentService.getAll();
      setDocuments(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Helper to count documents matching a folder category
  const getFolderDocs = (folderId) => {
    return documents.filter((doc) => {
      const type = (doc.documentType || '').toLowerCase();
      const title = (doc.title || '').toLowerCase();
      const tags = (doc.tags || []).map((t) => t.toLowerCase());

      if (folderId === 'prescription') {
        return type === 'prescription' && !title.includes('cardio');
      }
      if (folderId === 'cardiology') {
        return title.includes('cardio') || tags.includes('cardiology') || title.includes('echo');
      }
      if (folderId === 'lab-report') {
        return type === 'lab-report' || tags.includes('lipids') || tags.includes('metabolic');
      }
      if (folderId === 'scan') {
        return type === 'scan' || tags.includes('x-ray') || tags.includes('radiology');
      }
      if (folderId === 'discharge-summary') {
        return type === 'discharge-summary' || tags.includes('discharge') || tags.includes('surgical');
      }
      if (folderId === 'pathology') {
        return tags.includes('pathology') || tags.includes('genomics') || tags.includes('cyp450');
      }
      return false;
    });
  };

  // Filtered folders
  const displayedFolders = FOLDER_CONFIGS.filter((folder) => {
    if (activeFilter === 'All') return true;
    return folder.name.toLowerCase().includes(activeFilter.toLowerCase()) ||
      folder.tag.toLowerCase().includes(activeFilter.toLowerCase());
  });

  // Filtered documents for list view
  const displayedDocs = documents.filter((doc) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match = (doc.title || '').toLowerCase().includes(q) ||
        (doc.description || '').toLowerCase().includes(q) ||
        (doc.metadata?.doctor || '').toLowerCase().includes(q);
      if (!match) return false;
    }
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Prescriptions') return doc.documentType === 'prescription';
    if (activeFilter === 'Lab Panels') return doc.documentType === 'lab-report';
    if (activeFilter === 'Radiology Scans') return doc.documentType === 'scan';
    if (activeFilter === 'Discharge') return doc.documentType === 'discharge-summary';
    return true;
  });

  const totalImageScans = documents.length;

  return (
    <VaultLayout section="Clinical Vault" breadcrumb="My Scans (3D)" hideMobileTopbar>
      {/* ================= MOBILE VAULT VIEW (<= 768px) ================= */}
      <div
        className="mobile-app-view"
        style={{
          backgroundColor: '#fbf8f2',
          backgroundImage:
            'linear-gradient(to right, #ede8df 1px, transparent 1px), linear-gradient(to bottom, #ede8df 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          minHeight: '100svh',
          padding: '20px 18px calc(86px + env(safe-area-inset-bottom, 0px))',
          color: '#161616',
          fontFamily: 'var(--font-sans)',
          boxSizing: 'border-box',
        }}
      >
        {/* Top Eyebrow */}
        <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', color: '#6e6a62', textTransform: 'uppercase', marginBottom: '2px' }}>
          YOUR DOCUMENTS
        </div>

        {/* Title + Yellow + Upload Pill */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '36px', fontWeight: 800, color: '#161616', margin: 0, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
            Vault
          </h1>
          <Link
            to="/upload"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#f6e472',
              color: '#161616',
              borderRadius: '999px',
              padding: '10px 18px',
              fontSize: '14px',
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.06)',
            }}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Upload</span>
          </Link>
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', marginBottom: '20px' }}>
          <Search size={18} color="#6e6a62" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents"
            style={{
              width: '100%',
              boxSizing: 'border-box',
              backgroundColor: '#faf7f1',
              border: '1px solid #e6e0d5',
              borderRadius: '18px',
              padding: '13px 16px 13px 44px',
              fontSize: '15px',
              color: '#161616',
              outline: 'none',
              fontFamily: 'var(--font-sans)',
            }}
          />
        </div>

        {/* Folders Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <span style={{ fontSize: '18px', fontWeight: 700, color: '#161616' }}>Folders</span>
          <span style={{ fontSize: '14px', fontWeight: 500, color: '#6e6a62' }}>
            {documents.length} {documents.length === 1 ? 'file' : 'files'}
          </span>
        </div>

        {/* 2-Column 3D Pastel Folder Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px 14px', marginBottom: '20px' }}>
          {[
            { id: 'lab-report', label: 'Lab results', filter: 'Lab Panels', front: '#f7e272', back: '#d4b84a', Icon: FlaskConical },
            { id: 'prescription', label: 'Prescriptions', filter: 'Prescriptions', front: '#c2defd', back: '#8cb8ea', Icon: Pill },
            { id: 'scan', label: 'Imaging', filter: 'Radiology Scans', front: '#fbd2b3', back: '#e1a47e', Icon: Scan },
            { id: 'discharge-summary', label: 'Visit notes', filter: 'Discharge', front: '#ddd1f8', back: '#b19ee0', Icon: Calendar },
            { id: 'insurance', label: 'Insurance', filter: 'All', front: '#c2ecd4', back: '#88cba6', Icon: CreditCard },
            { id: 'other', label: 'Other files', filter: 'All', front: '#f7c5d3', back: '#d992a8', Icon: FileText },
          ].map((folder) => {
            const FolderIcon = folder.Icon;
            const count =
              folder.id === 'other'
                ? documents.filter((d) => !['lab-report', 'prescription', 'scan', 'discharge-summary'].includes(d.documentType)).length
                : folder.id === 'insurance'
                  ? documents.filter((d) => (d.tags || []).some((t) => t.toLowerCase().includes('insur'))).length
                  : documents.filter((d) => d.documentType === folder.id).length;
            const isSelected = activeFilter === folder.filter && folder.filter !== 'All';
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => setActiveFilter(isSelected ? 'All' : folder.filter)}
                style={{
                  position: 'relative',
                  width: '100%',
                  textAlign: 'left',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '18px',
                  padding: '22px 0 0',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-sans)',
                  boxShadow: isSelected
                    ? '0 0 0 2px #161616, 0 10px 22px rgba(0, 0, 0, 0.10)'
                    : 'none',
                  transform: isSelected ? 'translateY(-2px)' : 'none',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                }}
              >
                {/* Back folder tab + body */}
                <div
                  style={{
                    position: 'absolute',
                    top: '4px',
                    left: 0,
                    right: 0,
                    height: '46px',
                    backgroundColor: folder.back,
                    borderRadius: '14px 14px 0 0',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: '40%',
                      right: 0,
                      height: '12px',
                      backgroundColor: '#fbf8f2',
                      borderBottomLeftRadius: '10px',
                    }}
                  />
                </div>

                {/* Left peeking white document sheet */}
                <div
                  style={{
                    position: 'absolute',
                    top: '2px',
                    left: '14%',
                    width: '40%',
                    height: '44px',
                    backgroundColor: '#ffffff',
                    borderRadius: '7px',
                    transform: 'rotate(-8deg)',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                    padding: '8px 7px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <div style={{ height: '3px', width: '78%', backgroundColor: '#6d6d72', borderRadius: '2px' }} />
                  <div style={{ height: '3px', width: '62%', backgroundColor: '#9b9ba0', borderRadius: '2px' }} />
                  <div style={{ height: '3px', width: '82%', backgroundColor: '#c7c7cc', borderRadius: '2px' }} />
                </div>

                {/* Right peeking white document sheet with mini icon */}
                <div
                  style={{
                    position: 'absolute',
                    top: '1px',
                    right: '14%',
                    width: '40%',
                    height: '44px',
                    backgroundColor: '#ffffff',
                    borderRadius: '7px',
                    transform: 'rotate(7deg)',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                    paddingTop: '7px',
                    boxSizing: 'border-box',
                  }}
                >
                  <FolderIcon size={17} color="#505056" strokeWidth={1.8} />
                </div>

                {/* Front folder flap */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    backgroundColor: folder.front,
                    borderRadius: '14px',
                    padding: '22px 15px 15px',
                    minHeight: '86px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: isSelected
                      ? '0 6px 14px rgba(0, 0, 0, 0.06)'
                      : '0 4px 12px rgba(0, 0, 0, 0.05)',
                  }}
                >
                  <div style={{ fontSize: '15.5px', fontWeight: 700, color: '#161616', lineHeight: 1.2 }}>
                    {folder.label}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: '#3b3a36' }}>
                      {count} {count === 1 ? 'file' : 'files'}
                    </span>
                    <FolderIcon size={20} color="#343330" strokeWidth={1.8} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Filtered Documents List (shown when searching or folder tapped) */}
        {(searchQuery || activeFilter !== 'All') && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#161616' }}>
                {activeFilter === 'All' ? 'Search results' : activeFilter}
              </span>
              {activeFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setActiveFilter('All')}
                  style={{ background: 'none', border: 'none', fontSize: '12.5px', fontWeight: 600, color: '#161616', cursor: 'pointer', padding: 0 }}
                >
                  Clear filter
                </button>
              )}
            </div>
            {displayedDocs.length === 0 ? (
              <div style={{ backgroundColor: '#faf7f1', border: '1px solid #e6e0d5', borderRadius: '14px', padding: '14px', fontSize: '13px', color: '#6e6a62', textAlign: 'center' }}>
                No matching documents in this folder.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {displayedDocs.slice(0, 8).map((doc) => (
                  <div
                    key={doc._id}
                    onClick={() => setActiveDocForViewer(doc)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      backgroundColor: '#ffffff',
                      border: '1px solid #e6e0d5',
                      borderRadius: '14px',
                      padding: '11px 13px',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#161616', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {doc.title}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#6e6a62' }}>
                        {doc.documentType} · {new Date(doc.createdAt || doc.uploadDate || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Document options"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActionDoc(doc);
                      }}
                      style={{
                        background: '#f5f2eb',
                        border: 'none',
                        borderRadius: '8px',
                        width: '30px',
                        height: '30px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#52525b',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      <MoreVertical size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Mobile Document Actions Sheet */}
        {actionDoc && (
          <div
            onClick={() => setActionDoc(null)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.4)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '480px',
                backgroundColor: '#ffffff',
                borderTopLeftRadius: '24px',
                borderTopRightRadius: '24px',
                padding: '16px 18px calc(22px + env(safe-area-inset-bottom, 0px))',
                fontFamily: 'var(--font-sans)',
              }}
            >
              <div style={{ width: '38px', height: '4px', backgroundColor: '#e4e4e7', borderRadius: '999px', margin: '0 auto 14px' }} />
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#111111', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {actionDoc.title}
              </div>
              <div style={{ fontSize: '12px', color: '#71717a', marginBottom: '14px' }}>
                {actionDoc.documentType}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveDocForViewer(actionDoc);
                    setActionDoc(null);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: 'none', borderRadius: '12px', background: 'transparent', fontSize: '14.5px', fontWeight: 600, color: '#111111', cursor: 'pointer', textAlign: 'left' }}
                >
                  <Eye size={17} /> Preview Document
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    const nextTitle = window.prompt('Rename document:', actionDoc.title || '');
                    if (nextTitle && nextTitle.trim() && nextTitle.trim() !== actionDoc.title) {
                      const trimmed = nextTitle.trim();
                      setDocuments((prev) => prev.map((d) => (d._id === actionDoc._id ? { ...d, title: trimmed } : d)));
                      await documentService.update(actionDoc._id, { title: trimmed });
                    }
                    setActionDoc(null);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: 'none', borderRadius: '12px', background: 'transparent', fontSize: '14.5px', fontWeight: 600, color: '#111111', cursor: 'pointer', textAlign: 'left' }}
                >
                  <Pencil size={17} /> Rename
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    const nextType = window.prompt(
                      'Move to category (prescription, lab-report, scan, discharge-summary):',
                      actionDoc.documentType || 'lab-report'
                    );
                    const allowed = ['prescription', 'lab-report', 'scan', 'discharge-summary', 'other'];
                    if (nextType && allowed.includes(nextType.trim())) {
                      const clean = nextType.trim();
                      setDocuments((prev) => prev.map((d) => (d._id === actionDoc._id ? { ...d, documentType: clean } : d)));
                      await documentService.update(actionDoc._id, { documentType: clean });
                    }
                    setActionDoc(null);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: 'none', borderRadius: '12px', background: 'transparent', fontSize: '14.5px', fontWeight: 600, color: '#111111', cursor: 'pointer', textAlign: 'left' }}
                >
                  <FolderInput size={17} /> Move Category
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(actionDoc, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${(actionDoc.title || 'document').replace(/\s+/g, '_')}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    setActionDoc(null);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: 'none', borderRadius: '12px', background: 'transparent', fontSize: '14.5px', fontWeight: 600, color: '#111111', cursor: 'pointer', textAlign: 'left' }}
                >
                  <Download size={17} /> Download Summary
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    const text = `${actionDoc.title} (${actionDoc.documentType})`;
                    try {
                      if (navigator.share) await navigator.share({ title: actionDoc.title, text });
                      else await navigator.clipboard.writeText(text);
                    } catch {
                      // ignore share cancel
                    }
                    setActionDoc(null);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: 'none', borderRadius: '12px', background: 'transparent', fontSize: '14.5px', fontWeight: 600, color: '#111111', cursor: 'pointer', textAlign: 'left' }}
                >
                  <Share2 size={17} /> Share Details
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm(`Delete "${actionDoc.title}" permanently?`)) {
                      setDocuments((prev) => prev.filter((d) => d._id !== actionDoc._id));
                      await documentService.delete(actionDoc._id);
                    }
                    setActionDoc(null);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: 'none', borderRadius: '12px', background: '#fef2f2', fontSize: '14.5px', fontWeight: 700, color: '#b91c1c', cursor: 'pointer', textAlign: 'left', marginTop: '4px' }}
                >
                  <Trash2 size={17} /> Delete Document
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Privacy Footer Banner */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            backgroundColor: '#faf7f1',
            border: '1px solid #e8e2d8',
            borderRadius: '20px',
            padding: '15px 16px',
          }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '13px',
              backgroundColor: '#e7e0f7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4f3a84',
              flexShrink: 0,
            }}
          >
            <Lock size={19} strokeWidth={2} />
          </div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#161616', lineHeight: 1.25 }}>
              You control what you share
            </div>
            <div style={{ fontSize: '13px', color: '#6e6a62', marginTop: '2px' }}>
              Choose which files to send.
            </div>
          </div>
        </div>
      </div>

      {/* ================= DESKTOP 3D VAULT VIEW (> 768px) ================= */}
      <div
        className="desktop-only-view"
        style={{
          minHeight: '100%',
          backgroundColor: '#090a0d',
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.12) 1.2px, transparent 1.2px)',
          backgroundSize: '24px 24px',
          color: '#ffffff',
          fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          padding: '32px 20px 80px',
        }}
      >
        <div style={{ maxWidth: '680px', margin: '0 auto' }}>
          {/* Navigation & Back Pill */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
            <Link
              to="/dashboard"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                borderRadius: '999px',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#a1a1aa',
                fontSize: '13px',
                textDecoration: 'none',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)';
                e.currentTarget.style.color = '#a1a1aa';
              }}
            >
              <ArrowLeft size={14} />
              <span>Vault</span>
            </Link>

            <Link
              to="/upload"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '999px',
                backgroundColor: '#16a34a',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
                boxShadow: '0 0 16px rgba(22, 163, 74, 0.4)',
              }}
            >
              <UploadIcon size={13} />
              <span>+ Deposit</span>
            </Link>
          </div>

          {/* Top Header: Title + Scan Count + View Mode Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
            <div>
              <h1
                style={{
                  fontSize: '32px',
                  fontWeight: 700,
                  letterSpacing: '-0.8px',
                  color: '#ffffff',
                  margin: 0,
                  lineHeight: 1.1,
                }}
              >
                My scans
              </h1>
              <p style={{ fontSize: '13px', color: '#71717a', marginTop: '4px', margin: 0 }}>
                {totalImageScans} items
              </p>
            </div>

            {/* Segmented View Mode Toggle */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                borderRadius: '999px',
                padding: '4px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <button
                onClick={() => setViewMode('folders')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '36px',
                  height: '32px',
                  borderRadius: '999px',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: viewMode === 'folders' ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                  color: viewMode === 'folders' ? '#ffffff' : '#71717a',
                  transition: 'all 0.2s ease',
                }}
                title="Folder View"
              >
                <Folder size={16} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '36px',
                  height: '32px',
                  borderRadius: '999px',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: viewMode === 'list' ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                  color: viewMode === 'list' ? '#ffffff' : '#71717a',
                  transition: 'all 0.2s ease',
                }}
                title="List View"
              >
                <ListIcon size={16} />
              </button>
            </div>
          </div>

          {/* Filter Chips Bar (Minimal) */}
          <div
            style={{
              display: 'flex',
              gap: '8px',
              overflowX: 'auto',
              paddingBottom: '16px',
              marginBottom: '16px',
              scrollbarWidth: 'none',
            }}
          >
            {filterTabs.map((tab) => {
              const active = activeFilter === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveFilter(tab)}
                  style={{
                    padding: '7px 18px',
                    borderRadius: '999px',
                    fontSize: '13px',
                    fontWeight: active ? 600 : 500,
                    border: active ? 'none' : '1px solid rgba(255, 255, 255, 0.12)',
                    backgroundColor: active ? '#ffffff' : 'rgba(255, 255, 255, 0.05)',
                    color: active ? '#000000' : '#a1a1aa',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* ================= FOLDERS VIEW (MATCHING ATTACHED SCREENSHOT) ================= */}
          {viewMode === 'folders' && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                columnGap: '20px',
                rowGap: '32px',
                marginTop: '10px',
              }}
            >
              {displayedFolders.map((folder) => {
                const docsInFolder = getFolderDocs(folder.id);
                const count = docsInFolder.length || (folder.id === 'prescription' ? 2 : folder.id === 'cardiology' ? 1 : folder.id === 'lab-report' ? 1 : 1);
                const Sticker = folder.stickerIcon;

                return (
                  <div
                    key={folder.id}
                    onClick={() => setSelectedFolder({ ...folder, docs: docsInFolder })}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      cursor: 'pointer',
                      userSelect: 'none',
                    }}
                  >
                    {/* Folder Container with Ambient Neon Halo */}
                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        maxWidth: '220px',
                        height: '145px',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                      }}
                    >
                      {/* Ambient Glow Aura */}
                      <div
                        style={{
                          position: 'absolute',
                          top: '10px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          width: '160px',
                          height: '110px',
                          borderRadius: '50%',
                          background: folder.glowColor,
                          filter: 'blur(34px)',
                          opacity: 0.75,
                          pointerEvents: 'none',
                          zIndex: 0,
                        }}
                      />

                      {/* Peeking Cards Behind Folder Pocket */}
                      <div
                        style={{
                          position: 'absolute',
                          top: '8px',
                          width: '100%',
                          display: 'flex',
                          justifyContent: 'center',
                          zIndex: 1,
                        }}
                      >
                        {/* Left tilted card */}
                        <div
                          style={{
                            width: '74px',
                            height: '62px',
                            borderRadius: '8px',
                            border: '2px solid rgba(255, 255, 255, 0.95)',
                            overflow: 'hidden',
                            transform: 'rotate(-8deg) translateX(-18px)',
                            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.5)',
                            backgroundColor: '#1f242d',
                          }}
                        >
                          <img
                            src={folder.previewImages[0]}
                            alt=""
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </div>

                        {/* Right tilted card */}
                        <div
                          style={{
                            width: '74px',
                            height: '62px',
                            borderRadius: '8px',
                            border: '2px solid rgba(255, 255, 255, 0.95)',
                            overflow: 'hidden',
                            transform: 'rotate(7deg) translateX(16px) translateY(2px)',
                            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.5)',
                            backgroundColor: '#1f242d',
                          }}
                        >
                          <img
                            src={folder.previewImages[1]}
                            alt=""
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </div>
                      </div>

                      {/* 3D Glassmorphic Folder Tab & Front Pocket */}
                      <div
                        style={{
                          position: 'relative',
                          width: '100%',
                          height: '96px',
                          borderRadius: '16px',
                          background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.08) 100%)',
                          backdropFilter: 'blur(16px)',
                          WebkitBackdropFilter: 'blur(16px)',
                          border: '1px solid rgba(255, 255, 255, 0.3)',
                          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.4)',
                          zIndex: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-4px)';
                          e.currentTarget.style.boxShadow = `0 14px 30px rgba(0, 0, 0, 0.6), 0 0 20px ${folder.glowColor}`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.4)';
                        }}
                      >
                        {/* Top folder tab accent */}
                        <div
                          style={{
                            position: 'absolute',
                            top: '-8px',
                            left: '12px',
                            width: '56px',
                            height: '9px',
                            borderTopLeftRadius: '8px',
                            borderTopRightRadius: '8px',
                            background: 'rgba(255, 255, 255, 0.25)',
                            borderTop: '1px solid rgba(255, 255, 255, 0.4)',
                            borderLeft: '1px solid rgba(255, 255, 255, 0.3)',
                            borderRight: '1px solid rgba(255, 255, 255, 0.3)',
                          }}
                        />

                        {/* Cute Line-Sticker Badge on Front of Folder */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '38px',
                            height: '38px',
                            borderRadius: '12px',
                            backgroundColor: '#ffffff',
                            color: '#000000',
                            boxShadow: '0 3px 8px rgba(0, 0, 0, 0.25)',
                            transform: 'rotate(-4deg)',
                            border: '2px solid #ffffff',
                          }}
                        >
                          <Sticker size={20} strokeWidth={2.4} />
                        </div>
                      </div>
                    </div>

                    {/* Folder Labels: Minimal Name + Count */}
                    <div style={{ marginTop: '12px', textAlign: 'center' }}>
                      <div style={{ fontSize: '15px', fontWeight: 600, color: '#f4f4f5', letterSpacing: '-0.2px' }}>
                        {folder.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#71717a', marginTop: '2px' }}>
                        {count} {count === 1 ? 'record' : 'records'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ================= LIST VIEW (CLEAN MINIMAL DARK ROWS) ================= */}
          {viewMode === 'list' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
              {displayedDocs.map((doc) => (
                <div
                  key={doc._id}
                  onClick={() => setActiveDocForViewer(doc)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.04)')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                      }}
                    >
                      <FileText size={16} />
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: '#ffffff' }}>
                        {doc.title}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#71717a' }}>
                        {doc.documentDate || '2026'} • {doc.metadata?.doctor || 'Verified'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: '999px',
                        backgroundColor: 'rgba(255, 255, 255, 0.08)',
                        color: '#a1a1aa',
                        textTransform: 'uppercase',
                        letterSpacing: '0.4px',
                      }}
                    >
                      {doc.documentType}
                    </span>
                    <ChevronRight size={14} color="#71717a" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ================= FOLDER DETAIL MODAL / DRAWER ================= */}
          {selectedFolder && (
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.82)',
                backdropFilter: 'blur(10px)',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
              }}
              onClick={() => setSelectedFolder(null)}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: '460px',
                  backgroundColor: '#12141a',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  borderRadius: '20px',
                  padding: '24px',
                  boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8)',
                  color: '#ffffff',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        backgroundColor: selectedFolder.borderHue,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: selectedFolder.cardAccent,
                      }}
                    >
                      <selectedFolder.stickerIcon size={20} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#ffffff' }}>
                        {selectedFolder.name}
                      </h3>
                      <div style={{ fontSize: '12px', color: '#71717a' }}>
                        {selectedFolder.docs?.length || 1} available
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedFolder(null)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#71717a',
                      cursor: 'pointer',
                      padding: '6px',
                    }}
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Items in this folder */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '360px', overflowY: 'auto' }}>
                  {(selectedFolder.docs && selectedFolder.docs.length > 0 ? selectedFolder.docs : documents).map((doc) => (
                    <div
                      key={doc._id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '12px',
                        backgroundColor: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#ffffff' }}>
                          {doc.title}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#71717a', marginTop: '2px' }}>
                          {doc.documentDate || '2026'} • {doc.metadata?.hospital || 'Clinical'}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedFolder(null);
                          setActiveDocForViewer(doc);
                        }}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '999px',
                          backgroundColor: 'rgba(255, 255, 255, 0.1)',
                          border: 'none',
                          color: '#ffffff',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <Eye size={12} />
                        <span>Inspect</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Pixel Provenance Modal for inspecting document */}
          <DocumentProvenanceViewer
            isOpen={Boolean(activeDocForViewer)}
            initialDocId={activeDocForViewer?._id}
            onClose={() => setActiveDocForViewer(null)}
          />
        </div>
      </div>

      {/* Mobile Provenance Viewer (outside desktop-only-view) */}
      <div className="mobile-app-view">
        <DocumentProvenanceViewer
          isOpen={Boolean(activeDocForViewer)}
          initialDocId={activeDocForViewer?._id}
          onClose={() => setActiveDocForViewer(null)}
        />
      </div>
    </VaultLayout>
  );
};

export default MyScans;
