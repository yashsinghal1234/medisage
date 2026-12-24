import React from 'react';

/**
 * Animated Vault AI mascot (glowing violet ghost/spark silhouette).
 * States:
 *  - 'idle'     : gentle float + natural blink
 *  - 'typing'   : attentive lean toward the user
 *  - 'thinking' : bouncy tilt + pulsing violet glow + searching eyes
 *  - 'happy'    : quick joyful hop
 */
export const AiMascot = ({ size = 40, state = 'idle' }) => {
  const animClass =
    state === 'thinking'
      ? 'ai-mascot-thinking'
      : state === 'typing'
      ? 'ai-mascot-typing'
      : state === 'happy'
      ? 'ai-mascot-happy'
      : 'ai-mascot-idle';

  const uid = React.useId ? React.useId().replace(/:/g, '') : 'm1';

  return (
    <div
      className={`ai-mascot-wrap ${animClass}`}
      style={{
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <radialGradient id={`body-${uid}`} cx="58%" cy="48%" r="58%">
            <stop offset="0%" stopColor="#8352ff" />
            <stop offset="68%" stopColor="#6a3df5" />
            <stop offset="100%" stopColor="#ccb8ff" />
          </radialGradient>
          <filter id={`glow-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Soft outer aura */}
        <path
          d="M26 24 C48 12, 82 22, 84 52 C85 72, 74 88, 66 86 C58 84, 58 74, 52 75 C42 77, 32 90, 26 84 C20 78, 28 65, 22 61 C14 56, 6 58, 9 48 C12 39, 25 38, 27 33 C29 29, 17 28, 26 24 Z"
          fill="#9d7bff"
          opacity="0.45"
          filter={`url(#glow-${uid})`}
        />

        {/* Main violet body */}
        <path
          d="M26 24 C48 12, 82 22, 84 52 C85 72, 74 88, 66 86 C58 84, 58 74, 52 75 C42 77, 32 90, 26 84 C20 78, 28 65, 22 61 C14 56, 6 58, 9 48 C12 39, 25 38, 27 33 C29 29, 17 28, 26 24 Z"
          fill={`url(#body-${uid})`}
          stroke="#e5dbff"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Expressive pill eyes */}
        <g className="ai-mascot-eyes">
          <path
            d="M52 36 C54 42, 55 47, 54 53"
            stroke="#f7f4ff"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M68 38 C70 44, 71 49, 70 55"
            stroke="#f7f4ff"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
        </g>
      </svg>

      <style>{`
        .ai-mascot-idle {
          animation: aiMascotFloat 2.8s ease-in-out infinite;
        }
        .ai-mascot-idle .ai-mascot-eyes {
          transform-origin: 61px 45px;
          animation: aiMascotBlink 4.2s ease-in-out infinite;
        }
        .ai-mascot-typing {
          animation: aiMascotLean 1.2s ease-in-out infinite;
        }
        .ai-mascot-thinking {
          animation: aiMascotThink 0.85s ease-in-out infinite;
        }
        .ai-mascot-thinking .ai-mascot-eyes {
          transform-origin: 61px 45px;
          animation: aiMascotLook 1.1s ease-in-out infinite;
        }
        .ai-mascot-happy {
          animation: aiMascotHop 0.65s ease-out;
        }
        @keyframes aiMascotFloat {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-4px) rotate(3deg); }
        }
        @keyframes aiMascotBlink {
          0%, 46%, 54%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(0.14); }
        }
        @keyframes aiMascotLean {
          0%, 100% { transform: translateX(0) rotate(5deg) scale(1.03); }
          50% { transform: translateX(2px) rotate(8deg) scale(1.06); }
        }
        @keyframes aiMascotThink {
          0%, 100% { transform: translateY(0) rotate(-8deg) scale(1); }
          50% { transform: translateY(-6px) rotate(8deg) scale(1.08); }
        }
        @keyframes aiMascotLook {
          0%, 100% { transform: translateX(-2px); }
          50% { transform: translateX(3px); }
        }
        @keyframes aiMascotHop {
          0% { transform: translateY(0) scale(1); }
          35% { transform: translateY(-8px) scale(1.1) rotate(6deg); }
          65% { transform: translateY(1px) scale(0.96) rotate(-3deg); }
          100% { transform: translateY(0) scale(1) rotate(0); }
        }
      `}</style>
    </div>
  );
};

export default AiMascot;
