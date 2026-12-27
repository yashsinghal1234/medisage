import React from 'react';
import { Github, Linkedin, Mail, ArrowUpRight, ShieldCheck, Sparkles, Code2 } from 'lucide-react';
import devPhoto from '../assets/founder.jpeg';

const DEVELOPER_PHOTO = devPhoto;

export const DeveloperCard = () => {
  return (
    <section id="developer" className="dev-wrap-sec">
      <div className="dev-layout">
        {/* Left: Binder-Clip Polaroid Poster */}
        <div className="dev-stage">
          <div className="dev-clip-wrap" aria-hidden="true">
            <svg viewBox="0 0 120 128" width="98" height="104" className="dev-clip-svg">
              <path
                d="M44 58 C34 26, 42 8, 60 8 C78 8, 86 26, 76 58"
                fill="none"
                stroke="#d9dce2"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <path
                d="M46 58 C37 28, 44 12, 60 12 C76 12, 83 28, 74 58"
                fill="none"
                stroke="#2a2d34"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M36 62 C26 38, 36 22, 60 22 C84 22, 94 38, 84 62"
                fill="none"
                stroke="#eef0f4"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              <path
                d="M38 62 C29 40, 38 25, 60 25 C82 25, 91 40, 82 62"
                fill="none"
                stroke="#1d1f24"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="clipBody" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2f323a" />
                  <stop offset="45%" stopColor="#121316" />
                  <stop offset="100%" stopColor="#050507" />
                </linearGradient>
                <linearGradient id="clipEdge" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5a606e" />
                  <stop offset="100%" stopColor="#0c0d10" />
                </linearGradient>
              </defs>
              <path d="M14 66 L106 66 L102 108 L18 108 Z" rx="4" fill="url(#clipBody)" />
              <rect x="14" y="64" width="92" height="11" rx="5.5" fill="url(#clipEdge)" />
              <rect x="18" y="102" width="84" height="7" rx="3.5" fill="#1d2026" />
              <rect x="20" y="75" width="80" height="2" fill="rgba(255,255,255,0.16)" />
            </svg>
          </div>

          <div className="dev-polaroid">
            <div className="dev-photo-box">
              <div className="dev-ms-mark" aria-hidden="true">
                <span className="dev-ms-m">Y</span>
                <span className="dev-ms-s">S</span>
              </div>

              <img
                src={DEVELOPER_PHOTO}
                alt="Yash Singhal — Sole Developer and Founder"
                className="dev-portrait"
              />

              <div className="dev-overlay">
                <div className="dev-overlay-title">
                  SOLE DEVELOPER<br />
                  &amp; FOUNDER
                </div>
                <div className="dev-name-bar">YASH SINGHAL</div>
              </div>
            </div>
          </div>

          <div className="dev-bottom-role">
            FOUNDER · FULL-STACK &amp; AI
          </div>
        </div>

        {/* Right: Editorial About & Links Column */}
        <div className="dev-info">
          <div className="dev-eyebrow">Meet the builder</div>
          <h2 className="dev-heading">Yash Singhal</h2>
          <div className="dev-role-badge">Sole Developer &amp; Founder · Open for Work</div>

          <p className="dev-para">
            I designed and built <strong>MediSage</strong> solo — end-to-end across UI, API,
            encrypted storage, and AI. Want something built or looking to hire? Reach out
            for <strong>freelance projects, collaborations, or full-time roles.</strong>
          </p>

          <div className="dev-work-block">
            <div className="dev-work-label">More work</div>
            <div className="dev-highlights">
              <a
                href="https://github.com/yashsinghal1234/medisage"
                target="_blank"
                rel="noreferrer"
                className="dev-hl-card"
              >
                <div className="dev-hl-icon"><Sparkles size={18} /></div>
                <div className="dev-hl-text">
                  <strong>MediSage</strong>
                  <p>AI health vault &amp; FHIR pass</p>
                </div>
              </a>
              <a
                href="https://github.com/yashsinghal1234?tab=repositories"
                target="_blank"
                rel="noreferrer"
                className="dev-hl-card"
              >
                <div className="dev-hl-icon"><Code2 size={18} /></div>
                <div className="dev-hl-text">
                  <strong>More Projects</strong>
                  <p>Explore GitHub repositories</p>
                </div>
              </a>
              <a
                href="mailto:singhalyash307@gmail.com?subject=Project%20or%20Hiring%20Inquiry"
                className="dev-hl-card"
              >
                <div className="dev-hl-icon"><ShieldCheck size={18} /></div>
                <div className="dev-hl-text">
                  <strong>Hire / Build</strong>
                  <p>Web apps, APIs &amp; AI tools</p>
                </div>
              </a>
            </div>
          </div>

          <div className="dev-cta-row">
            <a
              href="https://github.com/yashsinghal1234"
              target="_blank"
              rel="noreferrer"
              className="dev-btn-dark"
            >
              <Github size={16} />
              <span>GitHub</span>
              <ArrowUpRight size={15} />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="dev-btn-light"
            >
              <Linkedin size={16} />
              <span>LinkedIn</span>
            </a>
            <a
              href="mailto:singhalyash307@gmail.com?subject=Project%20or%20Hiring%20Inquiry"
              className="dev-btn-light"
            >
              <Mail size={16} />
              <span>Contact / Hire</span>
            </a>
          </div>
        </div>
      </div>

      <style>{`
        .dev-wrap-sec {
          max-width: 1120px;
          margin: 0 auto;
          padding: 96px 24px 12px;
          box-sizing: border-box;
        }
        .dev-layout {
          display: grid;
          grid-template-columns: 420px 1fr;
          gap: 56px;
          align-items: center;
        }
        .dev-stage {
          position: relative;
          width: 100%;
          background: linear-gradient(155deg, #1b36c9 0%, #2445df 55%, #1655d6 100%);
          border-radius: 34px;
          padding: 52px 34px 28px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          align-items: center;
          box-shadow: 0 28px 64px rgba(20, 46, 173, 0.25);
          font-family: 'Open Runde', var(--font-sans);
          overflow: visible;
        }
        .dev-clip-wrap {
          position: absolute;
          top: -8px;
          left: 34%;
          transform: translateX(-50%) rotate(-1.5deg);
          z-index: 6;
          filter: drop-shadow(0 12px 14px rgba(0, 0, 0, 0.36));
          pointer-events: none;
        }
        .dev-clip-svg { display: block; }
        .dev-polaroid {
          position: relative;
          z-index: 3;
          width: 100%;
          background: #f2ecdf;
          padding: 15px 15px 18px;
          box-sizing: border-box;
          transform: rotate(-1.4deg);
          box-shadow: 0 20px 44px rgba(8, 18, 72, 0.34);
          border: 1px solid rgba(255, 255, 255, 0.35);
        }
        .dev-photo-box {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 4.7;
          background: linear-gradient(180deg, #d4d6d8 0%, #c0c3c7 100%);
          overflow: hidden;
        }
        .dev-portrait {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top;
          filter: grayscale(100%) contrast(1.05);
          display: block;
        }
        .dev-ms-mark {
          position: absolute;
          top: 14px;
          right: 16px;
          z-index: 3;
          width: 54px;
          height: 56px;
          pointer-events: none;
        }
        .dev-ms-m,
        .dev-ms-s {
          position: absolute;
          font-family: 'Open Runde', var(--font-sans);
          font-size: 30px;
          font-weight: 900;
          line-height: 1;
          color: #1f3fe0;
        }
        .dev-ms-m { top: 0; left: 0; }
        .dev-ms-s { bottom: 0; right: 2px; }
        .dev-overlay {
          position: absolute;
          left: 12px;
          right: 12px;
          bottom: 14px;
          z-index: 4;
          text-align: left;
        }
        .dev-overlay-title {
          font-family: 'Open Runde', var(--font-sans);
          font-size: clamp(20px, 2.2vw, 26px);
          font-weight: 800;
          line-height: 0.96;
          letter-spacing: -0.03em;
          color: #f6f2e8;
          text-transform: uppercase;
          margin-bottom: 7px;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
        }
        .dev-name-bar {
          display: inline-block;
          background: #1f3fe0;
          color: #ffffff;
          font-size: 14px;
          font-weight: 800;
          letter-spacing: 0.02em;
          padding: 4px 12px;
          text-transform: uppercase;
        }
        .dev-bottom-role {
          margin-top: 18px;
          font-size: 17px;
          font-weight: 800;
          letter-spacing: -0.01em;
          color: #f4f6ff;
          text-transform: uppercase;
          text-align: center;
        }
        .dev-info {
          font-family: 'Open Runde', var(--font-sans);
          text-align: left;
        }
        .dev-eyebrow {
          font-family: 'Caveat', cursive;
          font-size: 26px;
          color: #1f3fe0;
          margin-bottom: 2px;
          line-height: 1.1;
        }
        .dev-heading {
          font-family: 'Open Runde', var(--font-sans) !important;
          font-size: clamp(32px, 4vw, 48px) !important;
          font-weight: 700 !important;
          letter-spacing: -0.04em !important;
          line-height: 1.05 !important;
          color: #070709 !important;
          text-align: left !important;
          margin: 0 0 12px !important;
        }
        .dev-role-badge {
          display: inline-flex;
          align-items: center;
          background: #e7f2fe;
          color: #1555c2;
          font-size: 13px;
          font-weight: 700;
          padding: 6px 14px;
          border-radius: 999px;
          margin-bottom: 20px;
        }
        .dev-para {
          font-family: 'Open Runde', var(--font-sans) !important;
          font-size: 16px;
          line-height: 1.62;
          color: #525663;
          margin: 0 0 14px;
          max-width: 540px;
        }
        .dev-para strong {
          color: #070709;
          font-weight: 600;
        }
        .dev-work-block {
          margin: 22px 0 24px;
        }
        .dev-work-label {
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #6b7280;
          margin-bottom: 10px;
        }
        .dev-highlights {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }
        .lp .dev-hl-card,
        .dev-hl-card {
          background: #f5f7fb;
          border: 1px solid #e6ecf5;
          border-radius: 18px;
          padding: 15px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 10px;
          text-decoration: none;
          white-space: normal;
          transition: transform 0.15s ease, border-color 0.15s ease;
        }
        .lp .dev-hl-card:hover,
        .dev-hl-card:hover {
          transform: translateY(-2px);
          border-color: #c6d7f5;
        }
        .dev-hl-icon {
          width: 36px;
          height: 36px;
          border-radius: 11px;
          background: #ffffff;
          color: #1f3fe0;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 2px 6px rgba(20, 46, 173, 0.08);
        }
        .dev-hl-text strong {
          display: block;
          font-size: 14px;
          font-weight: 700;
          color: #070709;
          line-height: 1.25;
        }
        .dev-hl-text p {
          display: block;
          font-size: 12px;
          color: #606470;
          line-height: 1.35;
          margin: 3px 0 0;
        }
        .dev-cta-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .lp .dev-btn-dark,
        .dev-btn-dark {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border-radius: 999px;
          padding: 11px 22px;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          background: #070709;
          color: #ffffff;
          transition: transform 0.15s ease;
        }
        .lp .dev-btn-light,
        .dev-btn-light {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border-radius: 999px;
          padding: 11px 20px;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          background: #ffffff;
          color: #070709;
          border: 1px solid #dce1ea;
          transition: transform 0.15s ease;
        }
        .lp .dev-btn-dark:hover,
        .lp .dev-btn-light:hover,
        .dev-btn-dark:hover,
        .dev-btn-light:hover {
          transform: translateY(-2px);
        }
        @media (max-width: 880px) {
          .dev-wrap-sec { padding: 72px 16px 8px; }
          .dev-layout { grid-template-columns: 1fr; gap: 36px; justify-items: center; }
          .dev-stage { max-width: 420px; padding: 48px 24px 26px; border-radius: 28px; }
          .dev-info { text-align: center; display: flex; flex-direction: column; align-items: center; }
          .dev-heading { text-align: center !important; }
          .dev-highlights { grid-template-columns: 1fr; width: 100%; max-width: 380px; text-align: left; }
          .dev-hl-card { flex-direction: row; align-items: center; }
          .dev-cta-row { justify-content: center; }
        }
      `}</style>
    </section>
  );
};

export default DeveloperCard;
