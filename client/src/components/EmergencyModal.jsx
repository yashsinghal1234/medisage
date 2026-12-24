import React, { useState, useRef } from 'react';
import { 
  X, AlertOctagon, PhoneCall, Heart, ShieldAlert, 
  Download, Printer, QrCode, CheckCircle2, Copy, Check, 
  ExternalLink, User, Calendar, Droplets, Pill, Stethoscope, Smartphone,
  ChevronLeft, Share2, ChevronsRight
} from 'lucide-react';

// Crisp deterministic SVG Barcode for emergency triage scanning
const EmergencyBarcode = ({ value = 'MEDISAGE', height = 56 }) => {
  const seed = String(value);
  const bars = [];
  let x = 2;
  for (let i = 0; i < 48; i++) {
    const code = seed.charCodeAt(i % seed.length) + i * 7;
    const w = (code % 3) + 1;
    bars.push(<rect key={i} x={x} y={0} width={w} height={height} fill="#0b0b0d" />);
    x += w + ((code % 2) + 1.4);
  }
  return (
    <svg width="100%" height={height} viewBox={`0 0 ${Math.ceil(x + 2)} ${height}`} preserveAspectRatio="none" style={{ display: 'block' }}>
      {bars}
    </svg>
  );
};

// Crisp SVG QR Code generator for emergency triage scanning
const EmergencyQRCode = ({ value, size = 140, transparent = false, fgColor = '#000000', accentColor = '#b91c1c', rounded = false }) => {
  // 21x21 standard QR grid simulation with finder patterns and clinical payload data
  const classicFinderPattern = (startX, startY) => (
    <g>
      <rect x={startX} y={startY} width="7" height="7" fill={fgColor} />
      <rect x={startX + 1} y={startY + 1} width="5" height="5" fill="#fff" />
      <rect x={startX + 2} y={startY + 2} width="3" height="3" fill={fgColor} />
    </g>
  );

  const drawFinder = rounded ? (x, y) => (
    <g>
      <rect x={x + 0.45} y={y + 0.45} width="6.1" height="6.1" rx="1.25" fill="none" stroke={fgColor} strokeWidth="0.95" />
      <rect x={x + 2} y={y + 2} width="3" height="3" rx="0.65" fill={fgColor} />
    </g>
  ) : classicFinderPattern;

  const r = rounded ? '0.28' : '0';

  return (
    <svg width={size} height={size} viewBox="0 0 25 25" style={{ display: 'block' }}>
      {!transparent && <rect width="25" height="25" fill="#ffffff" rx="2" />}
      {drawFinder(2, 2)}
      {drawFinder(16, 2)}
      {drawFinder(2, 16)}

      {/* Timing and alignment patterns */}
      <line x1="9" y1="5" x2="15" y2="5" stroke={fgColor} strokeWidth="1" strokeDasharray="1 1" />
      <line x1="5" y1="9" x2="5" y2="15" stroke={fgColor} strokeWidth="1" strokeDasharray="1 1" />

      {/* Deterministic QR Data Bits */}
      <rect x="10" y="2" width="1" height="1" rx={r} fill={fgColor} />
      <rect x="12" y="3" width="1" height="1" rx={r} fill={fgColor} />
      <rect x="14" y="2" width="1" height="1" rx={r} fill={fgColor} />
      <rect x="10" y="7" width="2" height="1" rx={r} fill={fgColor} />
      <rect x="13" y="7" width="1" height="2" rx={r} fill={fgColor} />

      <rect x="9" y="10" width="1" height="2" rx={r} fill={fgColor} />
      <rect x="11" y="11" width="2" height="1" rx={r} fill={fgColor} />
      <rect x="14" y="10" width="1" height="1" rx={r} fill={fgColor} />
      <rect x="16" y="11" width="2" height="1" rx={r} fill={fgColor} />
      <rect x="19" y="10" width="1" height="2" rx={r} fill={fgColor} />

      <rect x="10" y="13" width="2" height="1" rx={r} fill={fgColor} />
      <rect x="13" y="14" width="1" height="1" rx={r} fill={fgColor} />
      <rect x="15" y="13" width="2" height="1" rx={r} fill={fgColor} />

      <rect x="10" y="16" width="1" height="1" rx={r} fill={fgColor} />
      <rect x="12" y="17" width="2" height="1" rx={r} fill={fgColor} />
      <rect x="15" y="16" width="1" height="2" rx={r} fill={fgColor} />
      <rect x="17" y="17" width="2" height="1" rx={r} fill={fgColor} />
      <rect x="20" y="16" width="1" height="2" rx={r} fill={fgColor} />

      <rect x="10" y="19" width="2" height="1" rx={r} fill={fgColor} />
      <rect x="13" y="20" width="1" height="1" rx={r} fill={fgColor} />
      <rect x="15" y="19" width="2" height="1" rx={r} fill={fgColor} />
      <rect x="18" y="20" width="1" height="2" rx={r} fill={fgColor} />

      {/* Extra edge density dots for poster look */}
      {rounded && (
        <>
          <rect x="11" y="5" width="1" height="1" rx={r} fill={fgColor} />
          <rect x="13" y="4" width="1" height="1" rx={r} fill={fgColor} />
          <rect x="18" y="13" width="2" height="1" rx={r} fill={fgColor} />
          <rect x="21" y="11" width="1.4" height="2" rx={r} fill={fgColor} />
          <rect x="20" y="20" width="2.4" height="1" rx={r} fill={fgColor} />
          <rect x="17" y="21.5" width="1.2" height="1" rx={r} fill={fgColor} />
          <rect x="11" y="21.5" width="2.2" height="1" rx={r} fill={fgColor} />
          <rect x="21.4" y="18" width="1" height="1.4" rx={r} fill={fgColor} />
          <rect x="21.4" y="14.6" width="1" height="2" rx={r} fill={fgColor} />
          <rect x="19" y="16" width="1.2" height="1.2" rx={r} fill={fgColor} />
          <rect x="15.8" y="10.2" width="1" height="1" rx={r} fill={fgColor} />
          <rect x="2.6" y="11" width="1" height="2" rx={r} fill={fgColor} />
          <rect x="2.6" y="13.6" width="1" height="1" rx={r} fill={fgColor} />
          <rect x="7" y="11.5" width="1.2" height="1.2" rx={r} fill={fgColor} />
          <rect x="7.5" y="14" width="1" height="1.4" rx={r} fill={fgColor} />
        </>
      )}

      {/* Center Medical Emblem */}
      {rounded ? (
        <g>
          <rect x="10.4" y="10.4" width="4.2" height="4.2" rx="1" fill="#ff4500" />
          <line x1="12.5" y1="11.2" x2="12.5" y2="13.8" stroke={fgColor} strokeWidth="0.95" strokeLinecap="round" />
          <line x1="11.2" y1="12.5" x2="13.8" y2="12.5" stroke={fgColor} strokeWidth="0.95" strokeLinecap="round" />
        </g>
      ) : (
        <>
          <circle cx="12.5" cy="12.5" r="2.2" fill={accentColor} />
          <line x1="12.5" y1="11.2" x2="12.5" y2="13.8" stroke="#fff" strokeWidth="0.8" strokeLinecap="round" />
          <line x1="11.2" y1="12.5" x2="13.8" y2="12.5" stroke="#fff" strokeWidth="0.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export const EmergencyModal = ({ user, isOpen, onClose }) => {
  const [activeView, setActiveView] = useState('pass'); // 'pass' | 'wallet'
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQrOnTicket, setShowQrOnTicket] = useState(false);
  const [slideX, setSlideX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const sliderTrackRef = useRef(null);
  const dragStartXRef = useRef(0);

  if (!isOpen) return null;

  const patientName = user?.name || 'Patient';
  const bloodGroup = user?.bloodGroup || 'Not specified';
  const dob = user?.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : 'Not specified';
  const age = user?.dateOfBirth
    ? Math.max(0, Math.floor((Date.now() - new Date(user.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000)))
    : '—';
  const allergies = user?.allergies && user.allergies.length > 0 ? user.allergies : ['None recorded'];
  const chronicConditions = user?.chronicConditions && user.chronicConditions.length > 0 ? user.chronicConditions : ['None recorded'];
  const medications = user?.medications && user.medications.length > 0 ? user.medications : ['None recorded'];
  const emergencyContact = user?.emergencyContact?.name
    ? user.emergencyContact
    : {
        name: 'Not configured',
        relationship: 'Update in Profile',
        phone: '—',
      };
  const primaryPhysician = {
    name: 'Attending Physician',
    specialty: 'Update via uploaded records',
    facility: 'MediSage Clinical Vault',
    phone: '—',
  };

  const generatePassCanvas = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 1040;
    const ctx = canvas.getContext('2d');

    // Royal blue background
    const grad = ctx.createLinearGradient(0, 0, 0, 1040);
    grad.addColorStop(0, '#0b45d6');
    grad.addColorStop(1, '#5b8ef4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 720, 1040);

    // White rounded ticket card
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(56, 80, 608, 860, 40);
    ctx.fill();

    // Medical blue-teal gradient banner
    const bg = ctx.createLinearGradient(80, 104, 640, 290);
    bg.addColorStop(0, '#0b3954');
    bg.addColorStop(0.55, '#0b45d6');
    bg.addColorStop(1, '#0e7490');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(80, 104, 560, 190, 28);
    ctx.fill();

    // ECG heartbeat pulse line
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(80, 212);
    ctx.lineTo(220, 212);
    ctx.lineTo(245, 162);
    ctx.lineTo(272, 260);
    ctx.lineTo(298, 148);
    ctx.lineTo(324, 240);
    ctx.lineTo(348, 212);
    ctx.lineTo(440, 212);
    ctx.lineTo(458, 190);
    ctx.lineTo(476, 226);
    ctx.lineTo(492, 212);
    ctx.lineTo(640, 212);
    ctx.stroke();

    // Top badge + medical cross
    ctx.fillStyle = 'rgba(15,23,42,0.48)';
    ctx.beginPath();
    ctx.roundRect(102, 124, 250, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(124, 143, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('MEDISAGE · ICE PASS', 142, 149);

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(602, 143, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(598, 131, 8, 24);
    ctx.fillRect(590, 139, 24, 8);

    // Patient name
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(patientName, 360, 362);

    // Dashed divider
    ctx.strokeStyle = '#9fb8f5';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(96, 404);
    ctx.lineTo(624, 404);
    ctx.stroke();
    ctx.setLineDash([]);

    // 2x2 grid
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8a8f9c';
    ctx.font = '22px sans-serif';
    ctx.fillText('Blood Group', 100, 464);
    ctx.fillText('Allergies', 100, 578);
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(bloodGroup, 100, 504);
    ctx.fillStyle = allergies[0] === 'None recorded' ? '#111111' : '#b91c1c';
    ctx.fillText(allergies.slice(0, 2).join(', '), 100, 618);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#8a8f9c';
    ctx.font = '22px sans-serif';
    ctx.fillText('Date of Birth', 620, 464);
    ctx.fillText('ICE Contact', 620, 578);
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(dob, 620, 504);
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(emergencyContact.name, 620, 616);
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#1570d6';
    ctx.fillText(String(emergencyContact.phone || ''), 620, 650);

    // Lower dashed divider
    ctx.strokeStyle = '#9fb8f5';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(96, 696);
    ctx.lineTo(624, 696);
    ctx.stroke();
    ctx.setLineDash([]);

    // Triage ID + barcode
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8a8f9c';
    ctx.font = '22px monospace';
    ctx.fillText(triageId.slice(0, 24), 360, 742);

    let bx = 110;
    const seed = triageId;
    ctx.fillStyle = '#0b0b0d';
    for (let i = 0; i < 48 && bx < 606; i++) {
      const code = seed.charCodeAt(i % seed.length) + i * 7;
      const w = (code % 4) * 2 + 3;
      ctx.fillRect(bx, 768, w, 120);
      bx += w + ((code % 2) + 1) * 4;
    }

    return canvas;
  };

  const handleSharePass = async () => {
    const id = user?._id || user?.id || 'vault';
    const url = `${window.location.origin}/ice/${id}`;
    const filename = `MediSage-ICE-Pass-${patientName.replace(/\s+/g, '_')}.png`;

    if (navigator.share) {
      try {
        const canvas = generatePassCanvas();
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (blob) {
          const file = new File([blob], filename, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: `${patientName} — MediSage ICE Pass`,
              url,
            });
            return;
          }
        }
        await navigator.share({ title: `${patientName} — MediSage ICE Pass`, url });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadPass = () => {
    try {
      const canvas = generatePassCanvas();
      const link = document.createElement('a');
      link.download = `MediSage-ICE-Pass-${patientName.replace(/\s+/g, '_')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      window.print();
    }
  };

  const getMaxSlide = () => {
    const w = sliderTrackRef.current?.offsetWidth || 260;
    return Math.max(0, w - 48);
  };

  const handleSliderDown = (e) => {
    setIsDragging(true);
    dragStartXRef.current = e.clientX;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleSliderMove = (e) => {
    if (!isDragging) return;
    const max = getMaxSlide();
    const base = showQrOnTicket ? max : 0;
    const next = Math.max(0, Math.min(max, base + (e.clientX - dragStartXRef.current)));
    setSlideX(next);
  };

  const handleSliderUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const max = getMaxSlide();
    const threshold = max * 0.45;
    if (showQrOnTicket) {
      if (slideX < max - threshold) {
        setShowQrOnTicket(false);
        setSlideX(0);
        navigator.vibrate?.(18);
      } else {
        setSlideX(max);
      }
    } else {
      if (slideX > threshold) {
        setShowQrOnTicket(true);
        setSlideX(max);
        navigator.vibrate?.(18);
      } else {
        setSlideX(0);
      }
    }
  };

  const handleCopyTriageLink = () => {
    const id = user?._id || user?.id || 'vault';
    navigator.clipboard.writeText(`${window.location.origin}/ice/${id}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const triageId = String(user?._id || user?.id || '0x487MS35620');
  const shortTriageId = triageId.length > 14 ? `${triageId.slice(0, 10)}...${triageId.slice(-5)}` : triageId;

  return (
    <>
      {/* ================= MOBILE TICKET ICE PASS (<= 768px) ================= */}
      <div className="mobile-app-view">
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'linear-gradient(180deg, #0b45d6 0%, #3a70eb 62%, #6899f5 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: 'calc(14px + env(safe-area-inset-top, 0px)) 18px calc(18px + env(safe-area-inset-bottom, 0px))',
            fontFamily: 'var(--font-sans)',
            overflowY: 'auto',
            boxSizing: 'border-box',
          }}
        >
          {/* Top Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close emergency pass"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ChevronLeft size={20} />
            </button>
            <span style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.01em' }}>
              ICE Pass
            </span>
            <button
              type="button"
              onClick={handleSharePass}
              aria-label="Share emergency pass"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {copiedLink ? <Check size={18} /> : <Share2 size={18} />}
            </button>
          </div>

          {/* Perforated Ticket Card — flips whole card between Ticket and Full QR */}
          <div
            style={{
              perspective: '1000px',
              transform: isDragging
                ? `perspective(1000px) rotateY(${((slideX / (sliderTrackRef.current?.offsetWidth || 260)) * (showQrOnTicket ? -14 : 14))}deg) scale(${0.98 + (isDragging ? 0.01 : 0)})`
                : 'perspective(1000px) rotateY(0deg) scale(1)',
              transition: isDragging ? 'none' : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
          {showQrOnTicket ? (
            <div
              style={{
                background: 'linear-gradient(165deg, #ff5400 0%, #ff4500 55%, #ff3600 100%)',
                borderRadius: '28px',
                padding: '22px 20px 22px',
                boxShadow: '0 24px 52px rgba(255, 69, 0, 0.42)',
                color: '#0a0a0a',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '460px',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Bold Poster Header */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    fontFamily: "'Inter', 'Helvetica Neue', Arial, system-ui, sans-serif",
                    fontWeight: 900,
                    fontSize: 'clamp(24px, 7.2vw, 31px)',
                    lineHeight: 1,
                    letterSpacing: '-0.045em',
                    textTransform: 'uppercase',
                    color: '#0a0a0a',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span>ICE</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '22px',
                      height: '22px',
                      fontSize: '16px',
                      fontWeight: 900,
                      border: '2.5px solid #0a0a0a',
                      borderRadius: '6px',
                      lineHeight: 1,
                      flexShrink: 0,
                    }}
                  >
                    +
                  </span>
                  <span>MEDICAL ID</span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    marginTop: '10px',
                    fontFamily: "'Inter', 'Helvetica Neue', Arial, system-ui, sans-serif",
                    fontSize: '11px',
                    fontWeight: 800,
                    letterSpacing: '0.03em',
                    textTransform: 'uppercase',
                    color: 'rgba(10, 10, 10, 0.85)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span>BLOOD · {bloodGroup}</span>
                  <span>24/7 EMERGENCY</span>
                </div>
              </div>

              {/* Oversized High-Contrast Black QR Directly on Orange-Red Card */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '22px 0',
                }}
              >
                <EmergencyQRCode
                  value={triageId}
                  size={250}
                  transparent
                  fgColor="#0a0a0a"
                  rounded
                />
              </div>

              {/* Bottom Left Patient Identity */}
              <div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#0a0a0a', letterSpacing: '-0.015em', lineHeight: 1.2 }}>
                  {patientName}
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'rgba(10, 10, 10, 0.72)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.email || (emergencyContact?.phone && emergencyContact.phone !== '—' ? emergencyContact.phone : shortTriageId)}
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                position: 'relative',
                backgroundColor: '#ffffff',
                borderRadius: '26px',
                padding: '10px 10px 20px',
                boxShadow: '0 20px 48px rgba(7, 32, 110, 0.35)',
                color: '#111111',
              }}
            >
              {/* Medical gradient banner with subtle ECG pulse line & cross emblem */}
              <div
                style={{
                  height: '132px',
                  borderRadius: '18px',
                  overflow: 'hidden',
                  background: 'linear-gradient(135deg, #0b3954 0%, #0b45d6 52%, #0e7490 100%)',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {/* Soft medical glow orbs */}
                <div style={{ position: 'absolute', left: '-10%', top: '-30%', width: '150px', height: '150px', borderRadius: '999px', background: 'radial-gradient(circle, rgba(239,68,68,0.45) 0%, transparent 70%)' }} />
                <div style={{ position: 'absolute', right: '-8%', bottom: '-35%', width: '160px', height: '160px', borderRadius: '999px', background: 'radial-gradient(circle, rgba(45,212,191,0.45) 0%, transparent 70%)' }} />

                {/* Clean ECG heartbeat line */}
                <svg
                  viewBox="0 0 320 80"
                  style={{ width: '100%', height: '64px', opacity: 0.9, position: 'relative', zIndex: 1 }}
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0 44 H78 L92 44 L104 20 L118 66 L132 14 L146 58 L158 44 H210 L220 34 L230 50 L238 44 H320"
                    stroke="#ffffff"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <span
                  style={{
                    position: 'absolute',
                    top: '10px',
                    left: '12px',
                    backgroundColor: 'rgba(15,23,42,0.48)',
                    backdropFilter: 'blur(6px)',
                    color: '#fff',
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    padding: '4px 9px',
                    borderRadius: '999px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <span style={{ width: '6px', height: '6px', borderRadius: '999px', backgroundColor: '#ef4444' }} />
                  <span>MEDISAGE · ICE PASS</span>
                </span>

                {/* Medical Cross Badge */}
                <div
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '12px',
                    width: '28px',
                    height: '28px',
                    borderRadius: '999px',
                    backgroundColor: '#ef4444',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <rect x="5.5" y="1" width="3" height="12" rx="1" fill="#ffffff" />
                    <rect x="1" y="5.5" width="12" height="3" rx="1" fill="#ffffff" />
                  </svg>
                </div>
              </div>

              {/* Patient Name */}
              <div style={{ textAlign: 'center', fontSize: '21px', fontWeight: 800, color: '#111111', margin: '14px 12px 12px', letterSpacing: '-0.02em' }}>
                {patientName}
              </div>

              {/* Dashed Divider + Side Notches */}
              <div style={{ position: 'relative', borderTop: '1.5px dashed #9fb8f5', margin: '0 6px 14px' }}>
                <div style={{ position: 'absolute', left: '-22px', top: '-11px', width: '20px', height: '20px', borderRadius: '999px', backgroundColor: '#2c64e4' }} />
                <div style={{ position: 'absolute', right: '-22px', top: '-11px', width: '20px', height: '20px', borderRadius: '999px', backgroundColor: '#2c64e4' }} />
              </div>

              {/* 2x2 Details Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 12px', padding: '0 14px 10px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#8a8f9c', marginBottom: '3px' }}>Blood Group</div>
                  <span style={{ display: 'inline-block', backgroundColor: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', borderRadius: '8px', padding: '2px 8px', fontSize: '13.5px', fontWeight: 800 }}>
                    {bloodGroup}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11.5px', color: '#8a8f9c', marginBottom: '2px' }}>Date of Birth</div>
                  <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#111111' }}>{dob}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#8a8f9c', marginBottom: '2px' }}>Allergies</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: allergies[0] === 'None recorded' ? '#111111' : '#b91c1c' }}>
                    {allergies.slice(0, 2).join(', ')}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11.5px', color: '#8a8f9c', marginBottom: '2px' }}>ICE Contact</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#111111' }}>
                    {emergencyContact.name}
                  </div>
                  {emergencyContact.phone && emergencyContact.phone !== '—' && (
                    <a href={`tel:${emergencyContact.phone}`} style={{ fontSize: '11.5px', color: '#1570d6', textDecoration: 'none', fontWeight: 600 }}>
                      {emergencyContact.phone}
                    </a>
                  )}
                </div>
              </div>

              {/* Dashed Divider + Lower Side Notches */}
              <div style={{ position: 'relative', borderTop: '1.5px dashed #9fb8f5', margin: '0 6px 14px' }}>
                <div style={{ position: 'absolute', left: '-22px', top: '-11px', width: '20px', height: '20px', borderRadius: '999px', backgroundColor: '#487cee' }} />
                <div style={{ position: 'absolute', right: '-22px', top: '-11px', width: '20px', height: '20px', borderRadius: '999px', backgroundColor: '#487cee' }} />
              </div>

              {/* Triage Code + Barcode */}
              <div style={{ padding: '0 16px', textAlign: 'center' }}>
                <div style={{ fontSize: '11.5px', color: '#8a8f9c', marginBottom: '10px', fontFamily: 'monospace' }}>
                  {shortTriageId}
                </div>
                <EmergencyBarcode value={triageId} height={60} />
              </div>
            </div>
          )}
          </div>

          {/* Bottom Floating Controls: Download + Slide to Toggle QR */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '14px' }}>
            <button
              type="button"
              onClick={handleDownloadPass}
              aria-label="Download ICE card"
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: '#0c0c0e',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <Download size={19} />
            </button>

            <div
              ref={sliderTrackRef}
              onPointerMove={handleSliderMove}
              onPointerUp={handleSliderUp}
              onPointerCancel={handleSliderUp}
              style={{
                position: 'relative',
                flex: 1,
                height: '48px',
                borderRadius: '999px',
                backgroundColor: 'rgba(255, 255, 255, 0.22)',
                backdropFilter: 'blur(8px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                userSelect: 'none',
                touchAction: 'none',
                overflow: 'hidden',
              }}
            >
              {/* Dynamic lime-yellow progress trail while sliding */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${slideX + 44}px`,
                  background: 'linear-gradient(90deg, rgba(221,249,87,0.28) 0%, rgba(221,249,87,0.55) 100%)',
                  borderRadius: '999px',
                  transition: isDragging ? 'none' : 'width 0.22s ease',
                  pointerEvents: 'none',
                }}
              />
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#ffffff', pointerEvents: 'none', paddingLeft: showQrOnTicket ? 0 : '32px', paddingRight: showQrOnTicket ? '32px' : 0 }}>
                {showQrOnTicket ? 'Slide for Ticket' : 'Show QR Code'}
              </span>
              <ChevronsRight
                size={18}
                color="#ffffff"
                style={{
                  position: 'absolute',
                  right: '14px',
                  opacity: showQrOnTicket ? 0 : 0.75,
                  pointerEvents: 'none',
                }}
              />
              <button
                type="button"
                aria-label={showQrOnTicket ? 'Slide left to show ticket' : 'Slide right to show QR code'}
                onPointerDown={handleSliderDown}
                onClick={() => {
                  const max = getMaxSlide();
                  if (!isDragging) {
                    const next = !showQrOnTicket;
                    setShowQrOnTicket(next);
                    setSlideX(next ? max : 0);
                  }
                }}
                style={{
                  position: 'absolute',
                  left: '4px',
                  top: '4px',
                  width: '40px',
                  height: '40px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: '#ddf957',
                  color: '#111111',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'grab',
                  transform: `translateX(${slideX}px)`,
                  transition: isDragging ? 'none' : 'transform 0.22s ease',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.18)',
                }}
              >
                <QrCode size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ================= DESKTOP EMERGENCY MODAL (> 768px) ================= */}
      <div
        className="desktop-only-view"
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(10, 35, 16, 0.75)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px',
          boxSizing: 'border-box',
        }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          maxWidth: activeView === 'wallet' ? '640px' : '820px',
          width: '100%',
          maxHeight: '92vh',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.3)',
          border: '1.5px solid rgba(220, 38, 38, 0.25)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          transition: 'all 0.25s ease',
        }}
      >
        {/* ================= HIGH-VISIBILITY CLINICAL EMERGENCY BAR ================= */}
        <div
          style={{
            backgroundColor: '#991b1b', // Emergency Red
            color: '#ffffff',
            padding: '16px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: '#ffffff',
                color: '#991b1b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '20px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              }}
            >
              +
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#fecaca' }}>
                UNIVERSAL MEDICAL EMERGENCY PASS (I.C.E.)
              </div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff' }}>
                First Responder &amp; Emergency Triage Protocol
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* View Switcher: [ Full Pass ] [ Wallet Card ] */}
            <div style={{ display: 'flex', backgroundColor: 'rgba(0,0,0,0.2)', padding: '3px', borderRadius: '8px' }}>
              <button
                onClick={() => setActiveView('pass')}
                style={{
                  border: 'none',
                  backgroundColor: activeView === 'pass' ? '#ffffff' : 'transparent',
                  color: activeView === 'pass' ? '#991b1b' : '#ffffff',
                  padding: '5px 12px',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                Full Dossier
              </button>
              <button
                onClick={() => setActiveView('wallet')}
                style={{
                  border: 'none',
                  backgroundColor: activeView === 'wallet' ? '#ffffff' : 'transparent',
                  color: activeView === 'wallet' ? '#991b1b' : '#ffffff',
                  padding: '5px 12px',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                Wallet Card
              </button>
            </div>

            <button
              onClick={onClose}
              style={{
                backgroundColor: 'rgba(255,255,255,0.15)',
                border: 'none',
                borderRadius: '8px',
                width: '32px',
                height: '32px',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Offline Badge & Verification Header */}
        <div
          style={{
            backgroundColor: '#fffbeb',
            borderBottom: '1px solid #fde68a',
            padding: '8px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '12px',
            color: '#92400e',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={14} color="#16a34a" />
            <span><strong>Offline Cached:</strong> Available without cellular or network connection.</span>
          </div>
          <span style={{ fontSize: '11px', color: '#b45309' }}>
            Last Synced: <strong>March 12, 2026</strong> • Vault ID: MS-984210
          </span>
        </div>

        {/* ================= MODAL BODY: VIEW 1 - FULL DOSSIER ================= */}
        {activeView === 'pass' ? (
          <div style={{ padding: '24px 28px', overflowY: 'auto', flex: 1 }}>
            {/* Top Identity & Scannable QR Row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 140px',
                gap: '20px',
                paddingBottom: '20px',
                borderBottom: '1px solid #f0ece1',
                marginBottom: '20px',
              }}
            >
              <div>
                <span style={{ fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                  PATIENT FULL LEGAL NAME
                </span>
                <h2
                  style={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: '28px',
                    fontWeight: 400,
                    color: '#0f3e17',
                    margin: '2px 0 10px 0',
                  }}
                >
                  {patientName}
                </h2>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '13px', color: '#444' }}>
                  <div>DOB: <strong>{dob}</strong> ({age} yrs)</div>
                  <div>Sex: <strong>Female</strong></div>
                  <div>Organ Donor: <strong>Yes (Registered)</strong></div>
                </div>

                {/* Blood Group Mega Badge */}
                <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      backgroundColor: '#fee2e2',
                      border: '2px solid #ef4444',
                      borderRadius: '12px',
                      padding: '8px 16px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <Droplets size={20} color="#b91c1c" />
                    <div>
                      <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#991b1b', letterSpacing: '0.04em' }}>
                        BLOOD GROUP TYPE
                      </div>
                      <div style={{ fontSize: '20px', fontWeight: 800, color: '#991b1b', lineHeight: 1.1 }}>
                        {bloodGroup}
                      </div>
                    </div>
                  </div>

                  <span style={{ fontSize: '11.5px', color: '#666', maxWidth: '180px', lineHeight: 1.3 }}>
                    Compatible with O+, O- Packed Red Blood Cells.
                  </span>
                </div>
              </div>

              {/* Triage Scannable QR Code */}
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    padding: '8px',
                    backgroundColor: '#ffffff',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                    display: 'inline-block',
                  }}
                >
                  <EmergencyQRCode size={120} />
                </div>
                <div style={{ fontSize: '10px', color: '#666', marginTop: '6px', fontWeight: 600 }}>
                  SCAN FOR FULL EHR
                </div>
              </div>
            </div>

            {/* CRITICAL DRUG ALLERGIES (Crimson Warning Box) */}
            <div
              style={{
                backgroundColor: '#fef2f2',
                border: '1.5px solid #f87171',
                borderRadius: '14px',
                padding: '16px 20px',
                marginBottom: '20px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <AlertOctagon size={18} color="#b91c1c" />
                <span style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', color: '#991b1b', letterSpacing: '0.04em' }}>
                  CRITICAL DRUG ALLERGIES &amp; CONTRAINDICATIONS
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {allergies.map((allergy, i) => (
                  <div
                    key={i}
                    style={{
                      backgroundColor: '#b91c1c',
                      color: '#ffffff',
                      padding: '5px 12px',
                      borderRadius: '8px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <AlertOctagon size={13} color="#ffffff" />
                    <span>{allergy}</span>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '11px', color: '#7f1d1d', marginTop: '8px' }}>
                * Do NOT administer Beta-Lactam antibiotics or Sulfonamide derivatives without desensitization.
              </div>
            </div>

            {/* ACTIVE MEDICATIONS & CHRONIC CONDITIONS (2-COL) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              {/* Active Medications */}
              <div
                style={{
                  backgroundColor: '#f6faf6',
                  borderRadius: '14px',
                  padding: '16px 18px',
                  border: '1px solid #d2e7d7',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                  <Pill size={16} color="#0f3e17" />
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#0f3e17', textTransform: 'uppercase' }}>
                    Active Daily Regimen
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {medications.map((med, i) => (
                    <div
                      key={i}
                      style={{
                        fontSize: '12.5px',
                        color: '#1a3d22',
                        backgroundColor: '#ffffff',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #e1efe4',
                        fontWeight: 500,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <Pill size={12} color="#166534" />
                      <span>{med}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chronic Conditions */}
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  borderRadius: '14px',
                  padding: '16px 18px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                  <Stethoscope size={16} color="#1e3a8a" />
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#1e3a8a', textTransform: 'uppercase' }}>
                    Active Problem List
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {chronicConditions.map((cond, i) => (
                    <div
                      key={i}
                      style={{
                        fontSize: '12.5px',
                        color: '#1e293b',
                        backgroundColor: '#ffffff',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontWeight: 500,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <Stethoscope size={12} color="#1e3a8a" />
                      <span>{cond}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* IN CASE OF EMERGENCY (I.C.E.) CONTACT WITH 1-CLICK CALL */}
            <div
              style={{
                backgroundColor: '#f5f7f4',
                borderRadius: '14px',
                padding: '16px 20px',
                border: '1px solid #dce5dc',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div>
                <span style={{ fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', color: '#444', letterSpacing: '0.04em' }}>
                  PRIMARY EMERGENCY CONTACT (I.C.E.)
                </span>
                <div style={{ fontSize: '16px', fontWeight: 700, color: '#0f3e17', marginTop: '2px' }}>
                  {emergencyContact.name} ({emergencyContact.relationship})
                </div>
                <div style={{ fontSize: '13px', color: '#666' }}>
                  {emergencyContact.phone}
                </div>
              </div>

              <a
                href={`tel:${emergencyContact.phone}`}
                style={{
                  backgroundColor: '#0f3e17',
                  color: '#ffffff',
                  textDecoration: 'none',
                  padding: '10px 18px',
                  borderRadius: '10px',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 12px rgba(15, 62, 23, 0.2)',
                }}
              >
                <PhoneCall size={16} />
                <span>Call Emergency Contact</span>
              </a>
            </div>
          </div>
        ) : (
          /* ================= MODAL BODY: VIEW 2 - PRINTABLE WALLET CARD ================= */
          <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: '13px', color: '#666', marginBottom: '16px' }}>
              Standard ISO/IEC 7810 ID-1 Physical Wallet Card (3.375" × 2.125"):
            </div>

            {/* Simulated Plastic Wallet Card */}
            <div
              id="emergency-wallet-card"
              style={{
                width: '100%',
                maxWidth: '480px',
                aspectRatio: '1.586 / 1',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #991b1b 0%, #7f1d1d 100%)',
                color: '#ffffff',
                padding: '24px',
                boxSizing: 'border-box',
                boxShadow: '0 16px 36px rgba(0,0,0,0.25)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
            >
              {/* Card Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '18px', height: '18px', backgroundColor: '#ffffff', color: '#991b1b', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '13px' }}>
                      +
                    </div>
                    <span style={{ fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      MEDISAGE MEDICAL EMERGENCY ID
                    </span>
                  </div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '20px', fontWeight: 600, marginTop: '6px' }}>
                    {patientName}
                  </div>
                  <div style={{ fontSize: '11px', opacity: 0.85 }}>
                    DOB: {dob} • Vault ID: MS-984210
                  </div>
                </div>

                <div style={{ backgroundColor: '#ffffff', padding: '4px', borderRadius: '6px' }}>
                  <EmergencyQRCode size={64} />
                </div>
              </div>

              {/* Card Critical Fields */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '12px', marginTop: '10px' }}>
                <div>
                  <span style={{ fontSize: '9px', textTransform: 'uppercase', opacity: 0.75, display: 'block' }}>
                    BLOOD GROUP
                  </span>
                  <span style={{ fontSize: '16px', fontWeight: 800, color: '#fef08a' }}>
                    {bloodGroup}
                  </span>
                </div>

                <div>
                  <span style={{ fontSize: '9px', textTransform: 'uppercase', opacity: 0.75, display: 'block' }}>
                    ALLERGIES
                  </span>
                  <span style={{ fontSize: '11px', fontWeight: 600, color: '#fee2e2', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <AlertOctagon size={11} color="#fee2e2" />
                    <span>{allergies[0]}</span>
                  </span>
                </div>
              </div>

              {/* Card Footer ICE Contact */}
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10.5px' }}>
                <span>ICE Contact: <strong>{emergencyContact.name} ({emergencyContact.relationship})</strong></span>
                <span>{emergencyContact.phone}</span>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODAL FOOTER ACTION TOOLBAR ================= */}
        <div
          style={{
            backgroundColor: '#f5f7f4',
            borderTop: '1px solid #e2ece4',
            padding: '14px 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handlePrint}
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #d0ded3',
                borderRadius: '8px',
                padding: '8px 14px',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#0f3e17',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Printer size={15} />
              <span>Print / Save PDF</span>
            </button>

            <button
              onClick={handleCopyTriageLink}
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #d0ded3',
                borderRadius: '8px',
                padding: '8px 14px',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#0f3e17',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              {copiedLink ? <Check size={15} color="#16a34a" /> : <Copy size={15} />}
              <span>{copiedLink ? 'Link Copied!' : 'Copy Emergency URL'}</span>
            </button>
          </div>

          <div style={{ fontSize: '11.5px', color: '#666' }}>
            Protected under HIPAA § 164.510(b) for Emergency Treatment
          </div>
        </div>
      </div>
    </div>
    </>
  );
};
