import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Clock,
  Box,
  Sparkles,
  ShieldCheck,
  Folder,
  FolderOpen,
  ChevronDown,
  ChevronRight,
  PanelLeft,
  LogOut,
  FileText,
  Activity,
  Pill,
  Eye,
} from 'lucide-react';
import { Logo } from './Logo';
import { ProfileSwitcher } from './ProfileSwitcher';
import { useAuth } from '../context/AuthContext';

export const VaultSidebar = ({
  selectedType = 'all',
  onSelectType,
  counts = {},
  onOpenEmergencyModal,
  onOpenPassportModal,
  onOpenProvenanceModal,
  collapsed = false,
  onToggleCollapse,
}) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [foldersOpen, setFoldersOpen] = useState(true);

  const navItems = [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, count: counts.all },
    { label: 'Timeline', to: '/timeline', icon: Clock },
    { label: 'My Scans (3D)', to: '/scans', icon: Box },
    { label: 'AI Insights', to: '/ai-insights', icon: Sparkles },
    { label: 'Insurance', to: '/insurance', icon: ShieldCheck },
  ];

  const folderItems = [
    { id: 'all', label: 'All Records', icon: FolderOpen, count: counts.all || 0 },
    { id: 'lab-report', label: 'Lab Reports', icon: Activity, count: counts.lab || 0 },
    { id: 'prescription', label: 'Prescriptions', icon: Pill, count: counts.rx || 0 },
    { id: 'scan', label: 'Radiology Scans', icon: Eye, count: counts.scan || 0 },
    { id: 'discharge-summary', label: 'Discharge Summaries', icon: FileText, count: counts.discharge || 0 },
  ];

  const toolTags = [
    { label: 'Deposit Record', color: '#16a34a', to: '/upload' },
    { label: '1-Click ICE Pass', color: '#dc2626', onClick: onOpenEmergencyModal },
    { label: 'FHIR Passport', color: '#0d9488', onClick: onOpenPassportModal },
    { label: 'Provenance Viewer', color: '#d97706', onClick: onOpenProvenanceModal },
    { label: 'Profile & Settings', color: '#475569', to: '/profile' },
    ...(user?.role === 'admin' ? [{ label: 'Admin Console', color: '#7c3aed', to: '/admin' }] : []),
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside
      className="vault-sidebar"
      style={{
        width: collapsed ? '74px' : '256px',
        flexShrink: 0,
        backgroundColor: '#f3f6f2',
        borderRight: '1px solid #e1ebe2',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: collapsed ? '18px 10px' : '20px 14px',
        minHeight: '100vh',
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflowY: 'auto',
        boxSizing: 'border-box',
        transition: 'width 0.2s ease',
      }}
    >
      <div>
        {/* Brand + Collapse */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            padding: '4px 6px 18px 6px',
          }}
        >
          {!collapsed && (
            <Link to="/dashboard" style={{ textDecoration: 'none' }}>
              <Logo size={28} />
            </Link>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{
              background: 'none',
              border: '1px solid transparent',
              borderRadius: '8px',
              padding: '6px',
              cursor: 'pointer',
              color: '#355e3e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PanelLeft size={17} />
          </button>
        </div>

        {/* VAULT NAVIGATION */}
        <div style={{ marginBottom: '20px' }}>
          {!collapsed && (
            <div style={{ fontSize: '11px', fontWeight: 600, color: '#6b8270', padding: '0 10px 6px', letterSpacing: '0.04em' }}>
              Vault
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  title={item.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: collapsed ? 'center' : 'space-between',
                    padding: '8px 10px',
                    borderRadius: '10px',
                    textDecoration: 'none',
                    fontSize: '13.5px',
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? '#0f3e17' : '#3d5442',
                    backgroundColor: isActive ? '#ffffff' : 'transparent',
                    boxShadow: isActive ? '0 1px 4px rgba(15, 62, 23, 0.08)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Icon size={16} color={isActive ? '#0f3e17' : '#5b7561'} />
                    {!collapsed && <span>{item.label}</span>}
                  </span>
                  {!collapsed && item.count !== undefined && (
                    <span style={{ fontSize: '11.5px', color: '#7a907f', fontWeight: 500 }}>{item.count}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* FOLDERS TREE */}
        {!collapsed && (
          <div style={{ marginBottom: '20px' }}>
            <button
              type="button"
              onClick={() => setFoldersOpen(!foldersOpen)}
              style={{
                width: '100%',
                background: 'none',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '4px 10px 6px',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: 600,
                color: '#6b8270',
                letterSpacing: '0.04em',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {foldersOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                <span>Clinical Folders</span>
              </span>
              <span>{counts.all || 0}</span>
            </button>

            {foldersOpen && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', paddingLeft: '6px' }}>
                {folderItems.map((f) => {
                  const Icon = f.icon;
                  const active = location.pathname === '/dashboard' && selectedType === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        if (onSelectType) onSelectType(f.id);
                        if (location.pathname !== '/dashboard') navigate('/dashboard');
                      }}
                      style={{
                        width: '100%',
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 10px',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: active ? 600 : 500,
                        color: active ? '#0f3e17' : '#475e4c',
                        backgroundColor: active ? '#ffffff' : 'transparent',
                        boxShadow: active ? '0 1px 4px rgba(15, 62, 23, 0.08)' : 'none',
                        textAlign: 'left',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                        <Icon size={15} color={active ? '#0f3e17' : '#65806a'} />
                        <span>{f.label}</span>
                      </span>
                      <span style={{ fontSize: '11.5px', color: '#7a907f' }}>{f.count}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAGS / CARE TOOLS */}
        {!collapsed && (
          <div>
            <div style={{ fontSize: '11px', fontWeight: 600, color: '#6b8270', padding: '0 10px 6px', letterSpacing: '0.04em' }}>
              Care Tools
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {toolTags.map((tag) => {
                const content = (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: tag.color,
                        flexShrink: 0,
                      }}
                    />
                    <span>{tag.label}</span>
                  </span>
                );
                const sharedStyle = {
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '7px 10px',
                  borderRadius: '9px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 500,
                  color: '#3d5442',
                  textDecoration: 'none',
                  textAlign: 'left',
                };
                return tag.to ? (
                  <Link key={tag.label} to={tag.to} style={sharedStyle}>
                    {content}
                  </Link>
                ) : (
                  <button key={tag.label} type="button" onClick={tag.onClick} style={sharedStyle}>
                    {content}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM PROFILE + LOGOUT */}
      {!collapsed && (
        <div style={{ borderTop: '1px solid #dce7dd', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <ProfileSwitcher />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 6px' }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0f3e17', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name || 'Patient'}
              </div>
              <div style={{ fontSize: '11px', color: '#6b8270', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.email || ''}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              style={{
                background: '#ffffff',
                border: '1px solid #d5e3d7',
                borderRadius: '8px',
                padding: '6px 8px',
                cursor: 'pointer',
                color: '#0f3e17',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
