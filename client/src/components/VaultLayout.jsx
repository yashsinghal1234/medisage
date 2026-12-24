import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Menu, X, Home, Folder, Sparkles, Clock, ShieldCheck } from 'lucide-react';
import { VaultSidebar } from './VaultSidebar';
import { Footer } from './Footer';
import { EmergencyModal } from './EmergencyModal';
import { FhirPassportModal } from './FhirPassportModal';
import { DocumentProvenanceViewer } from './DocumentProvenanceViewer';
import { ProfileSwitcher } from './ProfileSwitcher';
import { useAuth } from '../context/AuthContext';
import { documentService } from '../services/api';
import { getStoredLanguage, t } from '../utils/i18n';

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
  hideMobileTopbar = false,
}) => {
  const { user } = useAuth();
  const location = useLocation();
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showPassportModal, setShowPassportModal] = useState(false);
  const [showProvenanceModal, setShowProvenanceModal] = useState(false);
  const [showProfileSwitcher, setShowProfileSwitcher] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [counts, setCounts] = useState(externalCounts || {});
  const [lang, setLang] = useState(() => getStoredLanguage());

  useEffect(() => {
    const onLang = (e) => setLang(e.detail || getStoredLanguage());
    window.addEventListener('medisage:lang-change', onLang);
    return () => window.removeEventListener('medisage:lang-change', onLang);
  }, []);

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

  useEffect(() => {
    const openDrawer = () => setMobileDrawerOpen(true);
    window.addEventListener('medisage:open-mobile-menu', openDrawer);
    return () => window.removeEventListener('medisage:open-mobile-menu', openDrawer);
  }, []);

  const handleMobileSelectType = (type) => {
    if (onSelectType) onSelectType(type);
    setMobileDrawerOpen(false);
  };

  return (
    <div style={{ backgroundColor: '#f5f1e8', minHeight: '100dvh', display: 'flex' }}>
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

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileDrawerOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileDrawerOpen(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 62, 23, 0.45)',
            backdropFilter: 'blur(4px)',
            zIndex: 9998,
            display: 'flex',
          }}
        >
          <div style={{ position: 'relative', height: '100%', maxWidth: '84vw', overflowY: 'auto', backgroundColor: '#f3f6f2' }}>
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close navigation menu"
              style={{
                position: 'absolute',
                top: '14px',
                right: '12px',
                zIndex: 10,
                background: '#ffffff',
                border: '1px solid #d5e3d7',
                borderRadius: '8px',
                padding: '5px',
                color: '#0f3e17',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <X size={16} />
            </button>
            <VaultSidebar
              selectedType={selectedType}
              onSelectType={handleMobileSelectType}
              counts={counts}
              searchQuery={searchQuery}
              onSearchChange={onSearchChange}
              onOpenEmergencyModal={() => { setMobileDrawerOpen(false); setShowEmergencyModal(true); }}
              onOpenPassportModal={() => { setMobileDrawerOpen(false); setShowPassportModal(true); }}
              onOpenProvenanceModal={() => { setMobileDrawerOpen(false); setShowProvenanceModal(true); }}
              onOpenProfileSwitcher={() => { setMobileDrawerOpen(false); setShowProfileSwitcher(true); }}
            />
          </div>
        </div>
      )}

      <div
        className="vault-main-shell"
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#fbf8f2',
          borderTopLeftRadius: '24px',
          borderBottomLeftRadius: '24px',
          borderLeft: '1px solid #e9e2d6',
          boxShadow: '-6px 0 28px rgba(0, 0, 0, 0.03)',
          overflow: 'hidden',
        }}
      >
        {/* Top Breadcrumb Bar (with mobile menu button on < 960px) */}
        <div
          className={`vault-topbar ${hideMobileTopbar ? 'vault-topbar-hide-mobile' : ''}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            padding: '15px 32px',
            borderBottom: '1px solid #ece6db',
            backgroundColor: '#fbf8f2',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', color: '#6e6a62', minWidth: 0 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              style={{
                background: '#f3efe6',
                border: '1px solid #e4ddd0',
                borderRadius: '10px',
                padding: '6px 8px',
                color: '#161616',
                cursor: 'pointer',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '4px',
              }}
            >
              <Menu size={16} />
            </button>
            <Link to="/dashboard" style={{ color: '#6e6a62', textDecoration: 'none', fontWeight: 500, whiteSpace: 'nowrap' }}>
              {section}
            </Link>
            <ChevronRight size={14} style={{ flexShrink: 0, color: '#a39e93' }} />
            <span style={{ color: '#161616', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{breadcrumb}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {rightAction}
            <Link
              to="/upload"
              style={{
                backgroundColor: '#f6e472',
                color: '#161616',
                padding: '8px 16px',
                borderRadius: '999px',
                fontSize: '13px',
                fontWeight: 700,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
              }}
            >
              + Upload
            </Link>
          </div>
        </div>

        <div className="vault-content-wrap" style={{ flex: 1 }}>
          {children}
        </div>

        <div className="vault-footer-wrap">
          <Footer />
        </div>
      </div>

      {/* Mobile Floating Bottom Tab Bar (Today / Vault / Ask AI / Timeline / Insurance) */}
      <nav
        aria-label="Mobile Vault Navigation"
        className="mobile-bottom-dock"
        style={{
          position: 'fixed',
          bottom: '12px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 900,
          width: 'calc(100vw - 20px)',
          maxWidth: '420px',
          boxSizing: 'border-box',
          backgroundColor: 'rgba(255, 255, 255, 0.97)',
          backdropFilter: 'blur(14px)',
          border: '1px solid #e6e0d5',
          borderRadius: '999px',
          padding: '5px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.14)',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '2px',
        }}
      >
        {[
          { label: t(lang, 'today'), to: '/dashboard', icon: Home, active: location.pathname === '/dashboard' },
          { label: t(lang, 'vault'), to: '/scans', icon: Folder, active: location.pathname === '/scans' },
          { label: t(lang, 'askAi'), to: '/ai-insights', icon: Sparkles, active: location.pathname === '/ai-insights' },
          { label: t(lang, 'timeline'), to: '/timeline', icon: Clock, active: location.pathname === '/timeline' },
          { label: t(lang, 'insurance'), to: '/insurance', icon: ShieldCheck, active: location.pathname === '/insurance' },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              style={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                padding: '7px 4px',
                borderRadius: '999px',
                fontSize: '10.5px',
                fontWeight: tab.active ? 700 : 600,
                textDecoration: 'none',
                backgroundColor: tab.active ? '#161616' : 'transparent',
                color: tab.active ? '#ffffff' : '#4b4554',
                transition: 'all 0.18s ease',
                whiteSpace: 'nowrap',
              }}
            >
              <Icon size={16} strokeWidth={tab.active ? 2.2 : 1.9} />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      <EmergencyModal user={user} isOpen={showEmergencyModal} onClose={() => setShowEmergencyModal(false)} />
      <DocumentProvenanceViewer isOpen={showProvenanceModal} onClose={() => setShowProvenanceModal(false)} />
      <FhirPassportModal user={user} isOpen={showPassportModal} onClose={() => setShowPassportModal(false)} />
      <ProfileSwitcher isOpen={showProfileSwitcher} onClose={() => setShowProfileSwitcher(false)} />

      <style>{`
        .mobile-menu-btn { display: none; }
        .mobile-bottom-dock { display: none; }
        @media (max-width: 960px) {
          .vault-sidebar { display: none !important; }
          .mobile-drawer-backdrop .vault-sidebar { display: flex !important; width: 264px !important; }
          .mobile-menu-btn { display: inline-flex !important; }
          .vault-main-shell { border-radius: 0 !important; box-shadow: none !important; }
          .vault-topbar { padding: 12px 16px !important; }
        }
        @media (max-width: 768px) {
          .mobile-bottom-dock { display: flex !important; }
          .vault-footer-wrap { display: none !important; }
          .vault-topbar { display: none !important; }
          .vault-content-wrap { padding-bottom: 0; background-color: transparent; }
        }
      `}</style>
    </div>
  );
};
