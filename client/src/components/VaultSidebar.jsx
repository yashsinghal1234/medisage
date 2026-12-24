import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  MessageSquare,
  Clock,
  Box,
  ShieldCheck,
  Folder,
  FolderOpen,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Search,
  Plus,
  LogOut,
  FileText,
  ShieldAlert,
  User,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const VaultSidebar = ({
  selectedType = 'all',
  onSelectType,
  counts = {},
  searchQuery = '',
  onSearchChange,
  onOpenEmergencyModal,
  onOpenPassportModal,
  onOpenProvenanceModal,
  onOpenProfileSwitcher,
}) => {
  const { user, familyMembers = [], logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [vaultOpen, setVaultOpen] = useState(true);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const searchInputRef = useRef(null);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const initials = (user?.name || 'MV')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('');

  const topNavItems = [
    { label: 'Today', to: '/dashboard', icon: Home },
    { label: 'Vault', to: '/scans', icon: Box, count: counts.all },
    { label: 'Ask AI', to: '/ai-insights', icon: MessageSquare },
    { label: 'Timeline', to: '/timeline', icon: Clock },
    { label: 'Insurance', to: '/insurance', icon: ShieldCheck },
  ];

  const folderItems = [
    { id: 'lab-report', label: 'Lab results', color: '#e5c938', count: counts.lab || 0 },
    { id: 'prescription', label: 'Prescriptions', color: '#68a6e8', count: counts.rx || 0 },
    { id: 'scan', label: 'Imaging', color: '#e89d6b', count: counts.scan || 0 },
    { id: 'discharge-summary', label: 'Visit notes', color: '#a58be8', count: counts.discharge || 0 },
  ];

  const handleSearchInput = (val) => {
    setLocalSearch(val);
    if (onSearchChange) onSearchChange(val);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== '/dashboard') {
      navigate(`/dashboard${localSearch.trim() ? `?q=${encodeURIComponent(localSearch.trim())}` : ''}`);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside
      className="vault-sidebar"
      style={{
        width: '264px',
        flexShrink: 0,
        backgroundColor: '#f5f1e8',
        borderRight: 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px 14px',
        minHeight: '100vh',
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflowY: 'auto',
        boxSizing: 'border-box',
      }}
    >
      <div>
        {/* Workspace Switcher Header (like reference top-left card) */}
        <button
          type="button"
          onClick={onOpenProfileSwitcher}
          style={{
            width: '100%',
            background: 'none',
            border: '1px solid transparent',
            borderRadius: '12px',
            padding: '6px 8px',
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '11px',
                backgroundColor: '#151319',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#161616', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.name || 'MediSage Vault'}
              </div>
              <div style={{ fontSize: '11.5px', color: '#6e6a62' }}>
                {familyMembers.length + 1} {familyMembers.length === 0 ? 'member' : 'members'}
              </div>
            </div>
          </div>
          <ChevronsUpDown size={15} color="#6b8270" />
        </button>

        {/* Search Input with ⌘K pill */}
        <form onSubmit={handleSearchSubmit} style={{ position: 'relative', marginBottom: '16px' }}>
          <Search size={14} color="#6b8270" style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            ref={searchInputRef}
            type="text"
            value={localSearch}
            onChange={(e) => handleSearchInput(e.target.value)}
            placeholder="Search"
            style={{
              width: '100%',
              boxSizing: 'border-box',
              backgroundColor: '#faf7f1',
              border: '1px solid #e5dfd3',
              borderRadius: '999px',
              padding: '8px 44px 8px 32px',
              fontSize: '13px',
              color: '#161616',
              outline: 'none',
              boxShadow: 'none',
            }}
          />
          <span
            style={{
              position: 'absolute',
              right: '8px',
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: '10.5px',
              fontWeight: 600,
              color: '#6b8270',
              backgroundColor: '#f1f5f1',
              border: '1px solid #dde8df',
              borderRadius: '5px',
              padding: '1px 5px',
            }}
          >
            ⌘K
          </span>
        </form>

        {/* Top Navigation */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '20px' }}>
          {topNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  borderRadius: '999px',
                  textDecoration: 'none',
                  fontSize: '13.5px',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? '#ffffff' : '#3a3731',
                  backgroundColor: isActive ? '#151319' : 'transparent',
                  boxShadow: isActive ? '0 4px 12px rgba(21, 19, 25, 0.16)' : 'none',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Icon size={16} color={isActive ? '#ffffff' : '#6e6a62'} />
                  <span>{item.label}</span>
                </span>
                {item.count !== undefined && item.count > 0 && (
                  <span style={{ fontSize: '11px', color: isActive ? 'rgba(255,255,255,0.78)' : '#7a756b', fontWeight: 600 }}>{item.count}</span>
                )}
              </Link>
            );
          })}
        </div>

        {/* CLINICAL VAULT TREE (exact indented tree style from reference) */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px 8px' }}>
            <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#6e6a62', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Your Folders
            </span>
            <Link to="/upload" title="Deposit New Record" style={{ color: '#5b7561', display: 'flex', alignItems: 'center' }}>
              <Plus size={15} />
            </Link>
          </div>

          {/* Parent Node */}
          <button
            type="button"
            onClick={() => {
              setVaultOpen(!vaultOpen);
              if (onSelectType) onSelectType('all');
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
              fontSize: '13.5px',
              fontWeight: 600,
              color: '#0f3e17',
              backgroundColor: location.pathname === '/dashboard' && selectedType === 'all' ? '#ffffff' : 'transparent',
              boxShadow: location.pathname === '/dashboard' && selectedType === 'all' ? '0 1px 4px rgba(15, 62, 23, 0.08)' : 'none',
              textAlign: 'left',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {vaultOpen ? <ChevronDown size={14} color="#6b8270" /> : <ChevronRight size={14} color="#6b8270" />}
              <FolderOpen size={15} color="#0f3e17" />
              <span>General Records</span>
            </span>
            <span style={{ fontSize: '11.5px', color: '#7a907f', fontWeight: 500 }}>{counts.all ?? ''}</span>
          </button>

          {/* Indented Tree Children */}
          {vaultOpen && (
            <div style={{ marginLeft: '17px', paddingLeft: '12px', borderLeft: '1px solid #d5e2d7', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {folderItems.map((f) => {
                const active = location.pathname === '/dashboard' && selectedType === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      if (onSelectType) onSelectType(f.id);
                      if (location.pathname !== '/dashboard') navigate(`/dashboard?type=${f.id}`);
                    }}
                    style={{
                      width: '100%',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '7px 10px',
                      borderRadius: '9px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: active ? 600 : 500,
                      color: active ? '#0f3e17' : '#475e4c',
                      backgroundColor: active ? '#ffffff' : 'transparent',
                      boxShadow: active ? '0 1px 4px rgba(15, 62, 23, 0.08)' : 'none',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Folder size={14} fill={f.color} color={f.color} />
                      <span>{f.label}</span>
                    </span>
                    <span style={{ fontSize: '11.5px', color: '#7a907f' }}>{f.count}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Secondary Tree Roots */}
          <div style={{ marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <button
              type="button"
              onClick={onOpenPassportModal}
              style={{
                width: '100%',
                background: 'none',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 10px',
                borderRadius: '9px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 500,
                color: '#475e4c',
                textAlign: 'left',
              }}
            >
              <ChevronRight size={14} color="#7a907f" />
              <FileText size={14} color="#0d9488" />
              <span>FHIR Passport</span>
            </button>
            <button
              type="button"
              onClick={onOpenEmergencyModal}
              style={{
                width: '100%',
                background: 'none',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 10px',
                borderRadius: '9px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 500,
                color: '#475e4c',
                textAlign: 'left',
              }}
            >
              <ChevronRight size={14} color="#7a907f" />
              <ShieldAlert size={14} color="#dc2626" />
              <span>1-Click ICE Pass</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Profile + Admin + Logout */}
      <div style={{ borderTop: '1px solid #dce7dd', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <Link
          to="/profile"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            padding: '7px 10px',
            borderRadius: '9px',
            textDecoration: 'none',
            fontSize: '13px',
            fontWeight: location.pathname === '/profile' ? 600 : 500,
            color: '#0f3e17',
            backgroundColor: location.pathname === '/profile' ? '#ffffff' : 'transparent',
          }}
        >
          <User size={15} color="#355e3e" />
          <span>Profile &amp; Custody</span>
        </Link>
        {user?.role === 'admin' && (
          <Link
            to="/admin"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              padding: '7px 10px',
              borderRadius: '9px',
              textDecoration: 'none',
              fontSize: '13px',
              fontWeight: location.pathname === '/admin' ? 600 : 500,
              color: '#0f3e17',
              backgroundColor: location.pathname === '/admin' ? '#ffffff' : 'transparent',
            }}
          >
            <Lock size={15} color="#7c3aed" />
            <span>Admin Console</span>
          </Link>
        )}
        <button
          type="button"
          onClick={handleLogout}
          style={{
            width: '100%',
            background: 'none',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            padding: '7px 10px',
            borderRadius: '9px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 500,
            color: '#6b8270',
            textAlign: 'left',
          }}
        >
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
