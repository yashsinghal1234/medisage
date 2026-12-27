import React from 'react';
import { MoreVertical, ArrowUpRight, Search, Github, Linkedin, Mail } from 'lucide-react';

// Replace DEVELOPER_PHOTO with your imported portrait image when ready,
// e.g. import devPhoto from '../assets/yash.jpg';
const DEVELOPER_PHOTO = null;

export const DeveloperCard = () => {
  return (
    <section id="developer" className="dev-sec">
      <div className="dev-card">
        {/* Top Lime Poster Area */}
        <div className="dev-top">
          {/* Subtle geometric grid lines */}
          <svg className="dev-grid-svg" viewBox="0 0 420 420" preserveAspectRatio="none" aria-hidden="true">
            <g fill="none" stroke="rgba(255, 255, 255, 0.16)" strokeWidth="1">
              <path d="M52 0 V420 M168 0 V420 M312 0 V420 M388 0 V420" />
              <path d="M0 90 H420 M0 210 H420 M0 350 H420" />
              <path d="M0 140 L110 30 L110 210 L0 320" />
              <path d="M420 120 L312 228" />
            </g>
          </svg>

          {/* Decorative Curved Black Ribbon behind photo */}
          <svg className="dev-arc-top" viewBox="0 0 260 260" aria-hidden="true">
            <defs>
              <path id="devTopArc" d="M 18,220 A 118,118 0 0,1 215,32" />
            </defs>
            <path d="M 18,220 A 118,118 0 0,1 215,32" fill="none" stroke="#0b1630" strokeWidth="26" />
            <text fill="#bfe0ff" fontSize="13.5" fontWeight="800" letterSpacing="2.4" fontFamily="'Open Runde', sans-serif">
              <textPath href="#devTopArc" startOffset="8%">
                MEDISAGE · FOUNDER · BUILDER ·
              </textPath>
            </text>
          </svg>

          {/* Header Row */}
          <div className="dev-head">
            <div className="dev-id">
              <div className="dev-avatar">
                {DEVELOPER_PHOTO ? (
                  <img src={DEVELOPER_PHOTO} alt="Yash Singhal" />
                ) : (
                  <span>YS</span>
                )}
              </div>
              <div className="dev-id-text">
                <div className="dev-handle">yashsinghal1234</div>
                <div className="dev-role">Yash Singhal | Sole Developer &amp; Founder</div>
              </div>
            </div>
            <MoreVertical size={20} color="#ffffff" aria-hidden="true" />
          </div>

          {/* Action Row: Follow Pill + Floating Arrow Circle */}
          <div className="dev-actions">
            <a
              href="https://github.com/yashsinghal1234"
              target="_blank"
              rel="noreferrer"
              className="dev-follow"
            >
              Follow
            </a>
            <a
              href="https://github.com/yashsinghal1234/medisage"
              target="_blank"
              rel="noreferrer"
              className="dev-arrow"
              aria-label="Open MediSage GitHub"
            >
              <ArrowUpRight size={20} strokeWidth={2.4} />
            </a>
          </div>

          {/* Asymmetric Rounded Portrait Frame */}
          <div className="dev-photo-frame">
            {DEVELOPER_PHOTO ? (
              <img src={DEVELOPER_PHOTO} alt="Yash Singhal — Sole Developer & Founder" className="dev-photo-img" />
            ) : (
              <div className="dev-photo-placeholder">
                <div className="dev-monogram">YS</div>
                <div className="dev-photo-cap">Yash Singhal</div>
                <div className="dev-photo-sub">Sole Developer &amp; Founder</div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Dark Curved Bio Section */}
        <div className="dev-bottom">
          {/* Decorative Curved Lime Ribbon */}
          <svg className="dev-arc-bot" viewBox="0 0 240 240" aria-hidden="true">
            <defs>
              <path id="devBotArc" d="M 38,236 A 145,145 0 0,1 236,38" />
            </defs>
            <path d="M 38,236 A 145,145 0 0,1 236,38" fill="none" stroke="#3a95f0" strokeWidth="26" />
            <text fill="#0b1630" fontSize="11.5" fontWeight="800" letterSpacing="1.8" fontFamily="'Open Runde', sans-serif">
              <textPath href="#devBotArc" startOffset="6%">
                BUILT BY YASH SINGHAL · 2026
              </textPath>
            </text>
          </svg>

          {/* Neon Search Bar */}
          <div className="dev-search-row">
            <div className="dev-search">
              <span>Who built <strong>MediSage</strong>?</span>
              <Search size={18} color="#0b1630" strokeWidth={2.2} />
            </div>
            <MoreVertical size={20} color="#7fb8ff" aria-hidden="true" />
          </div>

          {/* Bold Display Headline */}
          <h3 className="dev-title">
            SOLE DEVELOPER<br />
            &amp; FOUNDER
          </h3>

          {/* Bio Paragraph */}
          <p className="dev-bio">
            Designed, engineered, and shipped end-to-end by <strong>Yash Singhal</strong> —
            from encrypted MongoDB storage and HL7 FHIR health passports to the Gemini AI
            clinical reader, mobile-first vault, and emergency ICE pass.
          </p>

          {/* Links Row */}
          <div className="dev-links">
            <a href="https://github.com/yashsinghal1234" target="_blank" rel="noreferrer">
              <Github size={16} />
              <span>GitHub</span>
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer">
              <Linkedin size={16} />
              <span>LinkedIn</span>
            </a>
            <a href="mailto:singhalyash307@gmail.com">
              <Mail size={16} />
              <span>Email</span>
            </a>
          </div>

          {/* Bottom Left Monogram Badge Tab */}
          <div className="dev-badge-tab" aria-hidden="true">
            <div className="dev-badge-circle">
              <span>MS</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .dev-sec { padding: 84px 20px 12px; display: flex; justify-content: center; }
        .dev-card { width: 100%; max-width: 440px; border-radius: 30px; overflow: hidden; background: #0b1630; box-shadow: 0 28px 70px rgba(8, 40, 124, 0.24); font-family: 'Open Runde', var(--font-sans); }
        .dev-top { position: relative; background: linear-gradient(155deg, #2b6cc4 0%, #5b9be6 56%, #9ac6f5 100%); padding: 22px 20px 0; overflow: hidden; }
        .dev-grid-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
        .dev-arc-top { position: absolute; top: -22px; right: -34px; width: 230px; height: 230px; pointer-events: none; opacity: 0.96; }
        .dev-head { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
        .dev-id { display: flex; align-items: center; gap: 11px; min-width: 0; }
        .dev-avatar { width: 46px; height: 46px; border-radius: 50%; background: #0b1630; color: #bfe0ff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px; flex-shrink: 0; overflow: hidden; border: 2px solid rgba(255, 255, 255, 0.75); }
        .dev-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .dev-id-text { min-width: 0; }
        .dev-handle { font-size: 16px; font-weight: 800; color: #ffffff; line-height: 1.15; letter-spacing: -0.02em; }
        .dev-role { font-size: 11.5px; font-weight: 600; color: rgba(255, 255, 255, 0.88); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .dev-actions { position: relative; z-index: 3; display: flex; align-items: center; justify-content: space-between; margin: 16px 0 -22px; }
        .dev-follow { display: inline-flex; align-items: center; justify-content: center; background: #0b1630; color: #e7f2fe; text-decoration: none; font-size: 14px; font-weight: 700; padding: 8px 26px; border-radius: 999px; box-shadow: 0 6px 16px rgba(8, 24, 68, 0.28); }
        .dev-arrow { width: 46px; height: 46px; border-radius: 50%; background: #0b1630; color: #ffffff; display: inline-flex; align-items: center; justify-content: center; text-decoration: none; box-shadow: 0 8px 20px rgba(8, 24, 68, 0.3); }
        .dev-photo-frame { position: relative; z-index: 2; width: 82%; margin: 10px auto 0; aspect-ratio: 4 / 4.2; background: repeating-linear-gradient(-45deg, #f4f8fd, #f4f8fd 18px, #e3eefb 18px, #e3eefb 36px); border-radius: 14px 92px 0 0; overflow: hidden; display: flex; align-items: center; justify-content: center; }
        .dev-photo-img { width: 100%; height: 100%; object-fit: cover; object-position: center top; filter: grayscale(100%) contrast(1.06); }
        .dev-photo-placeholder { text-align: center; padding: 24px 16px; }
        .dev-monogram { width: 112px; height: 112px; margin: 0 auto 12px; border-radius: 999px; background: #0b1630; color: #7fb8ff; display: flex; align-items: center; justify-content: center; font-size: 42px; font-weight: 800; letter-spacing: -0.04em; box-shadow: 0 14px 28px rgba(8, 40, 124, 0.22); }
        .dev-photo-cap { font-size: 18px; font-weight: 800; color: #0b1630; letter-spacing: -0.02em; }
        .dev-photo-sub { font-size: 12px; font-weight: 600; color: #3b5375; margin-top: 2px; }
        .dev-bottom { position: relative; background: #0b1630; background-image: radial-gradient(rgba(127, 184, 255, 0.14) 1px, transparent 1px); background-size: 18px 18px; padding: 26px 24px 0; border-top-left-radius: 38px; border-top-right-radius: 38px; margin-top: -18px; z-index: 4; color: #f2f7fd; overflow: hidden; }
        .dev-arc-bot { position: absolute; right: -26px; bottom: -26px; width: 190px; height: 190px; pointer-events: none; opacity: 0.92; }
        .dev-search-row { position: relative; z-index: 2; display: flex; align-items: center; gap: 10px; margin-bottom: 22px; }
        .dev-search { flex: 1; background: #cfe4fb; color: #0b1630; border-radius: 14px; padding: 11px 16px; display: flex; align-items: center; justify-content: space-between; font-size: 13.5px; font-style: italic; }
        .dev-title { position: relative; z-index: 2; font-family: 'Open Runde', var(--font-sans); font-size: 30px; font-weight: 900; line-height: 1.02; letter-spacing: -0.03em; color: #7fb8ff; margin: 0 0 12px; text-transform: uppercase; }
        .dev-bio { position: relative; z-index: 2; font-family: 'Open Runde', var(--font-sans); font-size: 13.5px; line-height: 1.55; color: rgba(231, 242, 254, 0.88); margin: 0 0 18px; max-width: 300px; }
        .dev-bio strong { color: #ffffff; font-weight: 700; }
        .dev-links { position: relative; z-index: 2; display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 22px; }
        .dev-links a { display: inline-flex; align-items: center; gap: 6px; padding: 7px 13px; border-radius: 999px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(127, 184, 255, 0.4); color: #ffffff; text-decoration: none; font-size: 12.5px; font-weight: 600; transition: background 0.15s ease, color 0.15s ease; }
        .dev-links a:hover { background: #7fb8ff; color: #0b1630; }
        .dev-badge-tab { position: relative; z-index: 2; width: 78px; height: 76px; background: #3a95f0; border-radius: 999px 999px 0 0; display: flex; align-items: center; justify-content: center; padding-top: 4px; box-sizing: border-box; }
        .dev-badge-circle { width: 54px; height: 54px; border-radius: 50%; background: #0b1630; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800; letter-spacing: -0.04em; border: 2px solid #0b1630; }
        @media (max-width: 480px) {
          .dev-sec { padding: 64px 14px 8px; }
          .dev-title { font-size: 26px; }
          .dev-photo-frame { width: 86%; border-radius: 12px 72px 0 0; }
        }
      `}</style>
    </section>
  );
};

export default DeveloperCard;
