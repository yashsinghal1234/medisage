import React from 'react';
import stethoscope from '../assets/stethoscope.jpg';
import padlock from '../assets/padlock.png';

export const StethoscopeArt = () => (
  <img className="lp-steth" src={stethoscope} width="774" height="1012" alt="" decoding="async" />
);

export const PadlockArt = () => (
  <div className="lp-lock-wrap">
    <img className="lp-lock" src={padlock} width="563" height="1024" alt="" decoding="async" />
    <div className="lp-india-badge" aria-label="India DPDP Privacy">
      <svg viewBox="0 0 100 112" width="100%" height="100%" role="img" aria-hidden="true">
        <path
          fill="#636675"
          d="M36 4 L47 2 L53 8 L58 10 L56 17 L61 23 L60 30 L68 35 L77 35 L86 30 L94 34 L97 42 L91 49 L85 48 L82 54 L78 52 L73 48 L67 49 L65 55 L60 62 L57 70 L53 80 L47 92 L43 102 L40 109 L36 104 L32 95 L29 85 L27 74 L24 64 L18 59 L12 58 L7 52 L9 44 L15 41 L18 35 L25 32 L28 24 L31 15 Z"
        />
        <text
          x="45"
          y="58"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="15"
          fontWeight="800"
          fontFamily="'Open Runde', system-ui, sans-serif"
          letterSpacing="-0.02em"
        >
          DPDP
        </text>
      </svg>
    </div>
  </div>
);
