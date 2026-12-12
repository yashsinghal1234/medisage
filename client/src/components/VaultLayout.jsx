import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { VaultSidebar } from './VaultSidebar';
import { DashboardNavbar } from './DashboardNavbar';
import { Footer } from './Footer';
import { EmergencyModal } from './EmergencyModal';
import { FhirPassportModal } from './FhirPassportModal';
import { DocumentProvenanceViewer } from './DocumentProvenanceViewer';
import { ProfileSwitcher } from './ProfileSwitcher';
import { useAuth } from '../context/AuthContext';
import { documentService } from '../services/api';

export const VaultLayout = ({
  children,
  breadcrumb = 'General Records',
  section = 'Clinical Vault',
  selectedType = 'all',
  onSelectType,
  searchQuery = '',
  onSearchChange,
  counts: externalCounts,
  rightAction,
}) => {
  const { user } = useAuth();
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showPassportModal, setShowPassportModal] = useState(false);
  const [showProvenanceModal, setShowProvenanceModal] = useState(false);
  const [showProfileSwitcher, setShowProfileSwitcher] = useState(false);
  const [counts, setCounts] = useState(externalCounts || {});

  useEffect(() => {
    if (externalCounts) {
      setCounts(externalCounts);
      return;
    }
    let cancelled = false;
    documentService.getAll()
      .then((docs) => {
        if (cancelled || !Array.isArray(docs)) return;
        setCounts({
          all: docs.length,
          lab: docs.filter((d) => d.documentType === 'lab-report').length,
          rx: docs.filter((d) => d.documentType === 'prescription').length,
          scan: docs.filter((d) => d.documentType === 'scan').length,
          discharge: docs.filter((d) => d.documentType === 'discharge-summary').length,
        });
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [externalCounts]);

  return (
    <div style={{ backgroundColor: '#f3f6f2', minHeight: '100vh', display: 'flex' }}>
      <VaultSidebar
        selectedType={selectedType}
        onSelectType={onSelectType}
        counts={counts}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onOpenEmergencyModal={() => setShowEmergencyModal(true)}
        onOpenPassportModal={() => setShowPassportModal(true)}
        onOpenProvenanceModal={() => setShowProvenanceModal(true)}
        onOpenProfileSwitcher={() => setShowProfileSwitcher(true)}
      />

      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'var(--color-cream-paper)',
          borderTopLeftRadius: '20px',
          borderBottomLeftRadius: '20px',
          boxShadow: '-4px 0 24px rgba(15, 62, 23, 0.04)',
          overflow: 'hidden',
        }}
      >
        <div className="mobile-only-navbar">
          <DashboardNavbar
            onOpenEmergencyModal={() => setShowEmergencyModal(true)}
            onOpenPassportModal={() => setShowPassportModal(true)}
          />
        </div>

        {/* Top Breadcrumb Bar (matching reference screenshot) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            padding: '18px 34px',
            borderBottom: '1px solid #e6eee7',
            backgroundColor: '#fcfbf9',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', color: '#6b8270' }}>
            <Link to="/dashboard" style={{ color: '#6b8270', textDecoration: 'none', fontWeight: 500 }}>
              {section}
            </Link>
            <ChevronRight size={14} />
            <span style={{ color: '#0f3e17', fontWeight: 600 }}>{breadcrumb}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {rightAction}
            <Link
              to="/upload"
              style={{
                backgroundColor: '#0f3e17',
                color: '#ffffff',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              + Deposit Record
            </Link>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          {children}
        </div>

        <Footer />
      </div>

      <EmergencyModal user={user} isOpen={showEmergencyModal} onClose={() => setShowEmergencyModal(false)} />
      <DocumentProvenanceViewer isOpen={showProvenanceModal} onClose={() => setShowProvenanceModal(false)} />
      <FhirPassportModal user={user} isOpen={showPassportModal} onClose={() => setShowPassportModal(false)} />
      <ProfileSwitcher isOpen={showProfileSwitcher} onClose={() => setShowProfileSwitcher(false)} />

      <style>{`
        .mobile-only-navbar { display: none; }
        @media (max-width: 960px) {
          .vault-sidebar { display: none !important; }
          .mobile-only-navbar { display: block !important; }
        }
      `}</style>
    </div>
  );
};
