import type { CSSProperties } from 'react';

/** Ovelha ilustrada de lado (mascote). `black` vira a ovelha negra. */
export function SheepArt({ black, className, style }: { black?: boolean; className?: string; style?: CSSProperties }) {
  const wool = black ? '#2B2B2E' : '#FFFFFF';
  const line = black ? '#111' : '#1F3B4D';
  const face = black ? '#111' : '#1F3B4D';
  return (
    <svg viewBox="0 0 120 90" className={className} style={style} aria-hidden="true">
      <g stroke={line} strokeWidth="2.2" strokeLinecap="round">
        <path d="M40 66v16M52 68v15M78 68v15M90 66v16" />
      </g>
      <g fill={wool} stroke={line} strokeWidth="2.2">
        <circle cx="46" cy="44" r="15" /><circle cx="62" cy="36" r="16" /><circle cx="79" cy="40" r="15" /><circle cx="92" cy="52" r="13" />
        <circle cx="80" cy="60" r="14" /><circle cx="60" cy="60" r="15" /><circle cx="42" cy="58" r="13" />
      </g>
      <g fill={wool}>
        <circle cx="62" cy="49" r="20" /><circle cx="75" cy="50" r="16" /><circle cx="50" cy="50" r="15" />
      </g>
      <ellipse cx="27" cy="47" rx="12" ry="15" fill={face} transform="rotate(-18 27 47)" />
      <ellipse cx="19" cy="36" rx="7" ry="3.6" fill={face} transform="rotate(-35 19 36)" />
      <circle cx="23" cy="45" r="2.4" fill="#fff" />
      <circle cx="23.6" cy="45.4" r="1.2" fill="#111" />
    </svg>
  );
}
