import React, { useId } from 'react';

// Coordinates follow a 740 x 730 grid, so the art scales with the screen width.
const blobs = [
  { id: 'green', cx: 52, cy: 255, r: 102, core: '#9fe36c', edge: '#d6f6bd' },
  { id: 'pink', cx: 304, cy: 160, r: 60, core: '#ff62ae', edge: '#ffb3d6' },
  { id: 'red', cx: 603, cy: 245, r: 114, core: '#ff6a55', edge: '#ffc4b8' },
  { id: 'blue', cx: 73, cy: 552, r: 150, core: '#6db1fb', edge: '#c3e0ff' },
  { id: 'yellow', cx: 596, cy: 561, r: 143, core: '#ffbb33', edge: '#ffe7ae' },
  { id: 'orange', cx: 334, cy: 651, r: 50, core: '#ff914d', edge: '#ffcfa8' },
];

const eye = (cx, cy, r) => (
  <circle cx={cx} cy={cy} r={r} fill="#fff" opacity={0.85} stroke="none" />
);
const pupil = (cx, cy, r) => (
  <circle cx={cx} cy={cy} r={r} fill="#0a0a0a" />
);

export default function HeroCharacters({ style }) {
  const uid = useId().replace(/:/g, '');
  const softId = `${uid}-soft`;
  return (
    <svg
      viewBox="0 65 740 675"
      preserveAspectRatio="xMidYMid meet"
      style={{ display: 'block', width: '100%', height: 'auto', maxHeight: '100%', flexShrink: 0, ...style }}
      aria-hidden="true"
    >
      <defs>
        {blobs.map((b) => (
          <radialGradient key={b.id} id={`${uid}-${b.id}`} cx="0.62" cy="0.68" r="0.7">
            <stop offset="0.1" stopColor={b.core} />
            <stop offset="1" stopColor={b.edge} />
          </radialGradient>
        ))}
        <filter id={softId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>

      {blobs.map((b) => (
        <circle key={b.id} cx={b.cx} cy={b.cy} r={b.r} fill={`url(#${uid}-${b.id})`} filter={`url(#${softId})`} />
      ))}

      {/* thin looping lines */}
      <g fill="none" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round">
        <path d="M-5 325 C70 330 190 315 202 275 C207 258 195 248 180 244" />
        <path d="M222 255 C255 215 290 195 315 198 C335 205 318 248 298 246 C280 240 305 200 355 175 C420 140 500 152 548 168" />
        <path d="M712 195 C728 198 736 208 745 214 M718 503 C728 508 736 515 745 528" />
      </g>

      {/* green */}
      <g fill="none" stroke="#0a0a0a" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-5 222 C30 205 50 180 66 142 C80 165 100 178 130 172" strokeWidth="16" />
        {eye(76, 219, 31)}
        <path d="M64 217 Q84 200 101 218" strokeWidth="11" />
        <path d="M62 274 Q88 290 107 262" strokeWidth="13" />
      </g>

      {/* pink */}
      <path d="M299 135 L296 154 M333 139 L330 158" stroke="#0a0a0a" strokeWidth="15" strokeLinecap="round" />

      {/* red */}
      {eye(544, 196, 26)}
      {eye(585, 204, 26)}
      {pupil(540, 192, 13)}
      {pupil(579, 201, 13)}
      <path d="M546 236 Q570 244 596 243 C595 283 544 280 546 236Z" fill="#0a0a0a" />
      <path d="M555 241 Q570 246 586 245" stroke="#fff" strokeWidth="6" fill="none" />
      <path
        d="M555 135 C585 155 620 160 645 158 C680 150 672 118 650 125 C630 135 640 170 710 190"
        fill="none"
        stroke="#0a0a0a"
        strokeWidth="15"
        strokeLinecap="round"
      />

      {/* blue */}
      {eye(112, 500, 36)}
      {eye(166, 489, 35)}
      {pupil(121, 496, 17)}
      {pupil(174, 488, 17)}
      <g fill="none" stroke="#0a0a0a" strokeLinecap="round">
        <path d="M-10 470 Q65 430 143 414" strokeWidth="23" />
        <path d="M60 462 Q88 480 118 457" strokeWidth="12" />
        <path d="M80 568 Q108 592 141 560" strokeWidth="18" />
      </g>

      {/* yellow */}
      {eye(533, 497, 38)}
      {eye(592, 516, 36)}
      {pupil(522, 501, 19)}
      {pupil(585, 515, 19)}
      <path d="M592 514 L608 505 L603 522Z" fill="#fff" />
      <g fill="none" stroke="#0a0a0a" strokeLinecap="round">
        <path d="M517 456 Q545 436 569 465" strokeWidth="11" />
        <path d="M571 403 C590 455 650 488 718 500" strokeWidth="21" />
        <path d="M561 575 Q580 608 617 594" strokeWidth="18" />
        <path d="M664 604 Q700 595 711 562" strokeWidth="18" />
      </g>

      {/* orange, with glasses */}
      <g fill="none" stroke="#0a0a0a" strokeWidth="5" strokeLinecap="round">
        <ellipse cx="338" cy="632" rx="14" ry="18" />
        <ellipse cx="367" cy="624" rx="14" ry="18" />
        <path d="M281 639 Q300 632 318 614" strokeWidth="7" />
        <path d="M291 702 q10 -6 18 0 M292 713 q10 -5 18 1 M364 696 q9 -7 16 -2 M365 706 h14 M367 714 q8 -3 14 1" strokeWidth="3" />
      </g>
      {pupil(342, 634, 6)}
      {pupil(364, 628, 6)}
      <ellipse cx="343" cy="666" rx="5" ry="7" fill="#0a0a0a" />

      {/* speech bubble */}
      <path d="M273 376 L293 395 M309 351 L318 374" stroke="#0a0a0a" strokeWidth="12" strokeLinecap="round" />
      <path d="M254 355 l12 -5 l5 14 q-12 8 -17 -9Z" fill="#ff7b86" />
      <g transform="rotate(-11 374 437)">
        <rect x="279" y="399" width="190" height="78" rx="38" fill="#0a0a0a" />
        <path d="M405 470 L422 492 L435 468Z" fill="#0a0a0a" />
        <text x="374" y="449" textAnchor="middle" fill="#fff" fontSize="35" fontWeight="700">
          Hello~
        </text>
      </g>
    </svg>
  );
}
