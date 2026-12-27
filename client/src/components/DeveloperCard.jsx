import React from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';

// Replace DEVELOPER_PHOTO with your imported portrait image when ready,
// e.g. import devPhoto from '../assets/yash.jpg';
const DEVELOPER_PHOTO = null;

export const DeveloperCard = () => {
  return (
    <section id="developer" className="dev-wrap-sec">
      <div className="dev-stage">
        {/* Realistic Black Metal Binder Clip */}
        <div className="dev-clip-wrap" aria-hidden="true">
          <svg viewBox="0 0 120 128" width="104" height="110" className="dev-clip-svg">
            {/* Wire Handles */}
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
            {/* Glossy Black Clip Body */}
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
            <path
              d="M14 66 L106 66 L102 108 L18 108 Z"
              rx="4"
              fill="url(#clipBody)"
            />
            <rect x="14" y="64" width="92" height="11" rx="5.5" fill="url(#clipEdge)" />
            <rect x="18" y="102" width="84" height="7" rx="3.5" fill="#1d2026" />
            <rect x="20" y="75" width="80" height="2" fill="rgba(255,255,255,0.16)" />
          </svg>
        </div>

        {/* Tilted Cream Paper Polaroid Frame */}
        <div className="dev-polaroid">
          <div className="dev-photo-box">
            {/* Stacked M / S Mark in top-right */}
            <div className="dev-ms-mark" aria-hidden="true">
              <span className="dev-ms-m">M</span>
              <span className="dev-ms-s">S</span>
            </div>

            {DEVELOPER_PHOTO ? (
              <img
                src={DEVELOPER_PHOTO}
                alt="Yash Singhal — Sole Developer and Founder"
                className="dev-portrait"
              />
            ) : (
              <div className="dev-placeholder">
                <div className="dev-avatar-ring">YS</div>
              </div>
            )}

            {/* Bottom-Left Overlay Title + Solid Blue Name Tag */}
            <div className="dev-overlay">
              <div className="dev-overlay-title">
                SOLE DEVELOPER<br />
                &amp; FOUNDER
              </div>
              <div className="dev-name-bar">YASH SINGHAL</div>
            </div>
          </div>
        </div>

        {/* Bottom Caption on Blue Stage */}
        <div className="dev-bottom-role">
          FOUNDER · FULL-STACK &amp; AI
        </div>

        <div className="dev-social-pills">
          <a href="https://github.com/yashsinghal1234" target="_blank" rel="noreferrer">
            <Github size={15} />
            <span>GitHub</span>
          </a>
          <a href="https://linkedin.com" target="_blank" rel="noreferrer">
            <Linkedin size={15} />
            <span>LinkedIn</span>
          </a>
          <a href="mailto:singhalyash307@gmail.com">
            <Mail size={15} />
            <span>Email</span>
          </a>
        </div>
      </div>

      <style>{`
        .dev-wrap-sec {
          padding: 84px 20px 12px;
          display: flex;
          justify-content: center;
        }
        .dev-stage {
          position: relative;
          width: 100%;
          max-width: 480px;
          background: linear-gradient(155deg, #1b36c9 0%, #2445df 55%, #1655d6 100%);
          border-radius: 34px;
          padding: 58px 42px 34px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          align-items: center;
          box-shadow: 0 28px 64px rgba(20, 46, 173, 0.28);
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
        .dev-clip-svg {
          display: block;
        }
        .dev-polaroid {
          position: relative;
          z-index: 3;
          width: 100%;
          background: #f2ecdf;
          padding: 18px 18px 22px;
          box-sizing: border-box;
          transform: rotate(-1.4deg);
          box-shadow: 0 20px 44px rgba(8, 18, 72, 0.34);
          border: 1px solid rgba(255, 255, 255, 0.35);
        }
        .dev-photo-box {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 4.8;
          background: linear-gradient(180deg, #d4d6d8 0%, #c0c3c7 100%);
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .dev-portrait {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top;
          filter: grayscale(100%) contrast(1.05);
          display: block;
        }
        .dev-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding-bottom: 58px;
          box-sizing: border-box;
        }
        .dev-avatar-ring {
          width: 126px;
          height: 126px;
          border-radius: 50%;
          background: rgba(17, 24, 39, 0.14);
          border: 3px solid rgba(255, 255, 255, 0.72);
          color: #1f3fe0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 46px;
          font-weight: 800;
          letter-spacing: -0.04em;
        }
        .dev-ms-mark {
          position: absolute;
          top: 16px;
          right: 18px;
          z-index: 3;
          width: 60px;
          height: 62px;
          pointer-events: none;
        }
        .dev-ms-m,
        .dev-ms-s {
          position: absolute;
          font-family: 'Open Runde', var(--font-sans);
          font-size: 32px;
          font-weight: 900;
          line-height: 1;
          color: #1f3fe0;
        }
        .dev-ms-m { top: 0; left: 0; }
        .dev-ms-s { bottom: 0; right: 2px; }
        .dev-overlay {
          position: absolute;
          left: 14px;
          right: 14px;
          bottom: 16px;
          z-index: 4;
          text-align: left;
        }
        .dev-overlay-title {
          font-family: 'Open Runde', var(--font-sans);
          font-size: clamp(22px, 5vw, 30px);
          font-weight: 800;
          line-height: 0.96;
          letter-spacing: -0.03em;
          color: #f6f2e8;
          text-transform: uppercase;
          margin-bottom: 8px;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);
        }
        .dev-name-bar {
          display: inline-block;
          background: #1f3fe0;
          color: #ffffff;
          font-size: 15px;
          font-weight: 800;
          letter-spacing: 0.02em;
          padding: 5px 14px;
          text-transform: uppercase;
        }
        .dev-bottom-role {
          margin-top: 22px;
          font-size: 20px;
          font-weight: 800;
          letter-spacing: -0.01em;
          color: #f4f6ff;
          text-transform: uppercase;
          text-align: center;
        }
        .dev-social-pills {
          margin-top: 14px;
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 8px;
        }
        .dev-social-pills a {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.14);
          border: 1px solid rgba(255, 255, 255, 0.28);
          color: #ffffff;
          text-decoration: none;
          font-size: 12.5px;
          font-weight: 600;
          padding: 7px 14px;
          border-radius: 999px;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .dev-social-pills a:hover {
          background: #ffffff;
          color: #1f3fe0;
        }
        @media (max-width: 480px) {
          .dev-wrap-sec { padding: 64px 16px 8px; }
          .dev-stage { padding: 54px 24px 28px; border-radius: 28px; }
          .dev-polaroid { padding: 14px 14px 18px; }
          .dev-bottom-role { font-size: 17px; }
        }
      `}</style>
    </section>
  );
};

export default DeveloperCard;
