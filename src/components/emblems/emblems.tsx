import { useId, type CSSProperties, type SVGProps } from 'react';
import { chakraDataUri, type ChakraTone } from '@/lib/chakra';

type EmblemProps = SVGProps<SVGSVGElement> & { title?: string };

const a11y = (title?: string) => (title ? { role: 'img' as const, 'aria-label': title } : { 'aria-hidden': true as const });

interface ThirumanProps extends EmblemProps {
  grain?: boolean;
}

export const Thiruman = ({ title, grain, ...props }: ThirumanProps) => {
  const id = useId();
  return (
    <svg viewBox="0 0 100 120" {...a11y(title)} {...props}>
      {grain ? (
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="7" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.6 0.44" result="speck" />
          <feComposite in="SourceGraphic" in2="speck" operator="out" />
        </filter>
      ) : null}
      <g filter={grain ? `url(#${id})` : undefined} strokeLinejoin="round">
        <path data-draw="u" d="M14 20H86L74 90Q50 82 26 90Z" fill="#fffdf5" stroke="#fffdf5" strokeWidth="4" />
        <circle data-draw="base" cx="50" cy="108" r="8" fill="#fffdf5" />
      </g>
      <path data-draw="line" d="M50 8C51 26 56.500 46 56.500 60C56.500 68 53.500 72.500 50 72.500C46.500 72.500 43.500 68 43.500 60C43.500 46 49 26 50 8Z" fill="#e0364c" />
    </svg>
  );
};

export const ThirumanMark = ({ size = 16, pulse, title }: { size?: number; pulse?: boolean; title?: string }) => (
  <span
    className={`inline-grid shrink-0 place-items-center rounded-full bg-maroon ring-1 ring-gold ${pulse ? 'thiruman-pulse' : ''}`}
    style={{ width: `var(--mark, ${size}px)`, height: `var(--mark, ${size}px)` }}
    {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}
  >
    <Thiruman style={{ height: `calc(var(--mark, ${size}px) * 0.7)`, width: 'auto' }} />
  </span>
);

const INK = '#4a1c08';

const Tassel = ({ x }: { x: number }) => (
  <g fill="none" stroke="#e3c15a" strokeWidth="2.200" strokeLinecap="round">
    <ellipse cx={x} cy="58" rx="6.500" ry="10" strokeWidth="2.600" />
    <ellipse cx={x} cy="70.500" rx="4.200" ry="2.600" fill="#d4af37" />
    {[-6, -2, 2, 6].map((dx) => (
      <g key={dx}>
        <path d={`M${x + dx * 0.4} 73C${x + dx * 0.7} 84 ${x + dx} 92 ${x + dx * 1.15} 100`} />
        <circle cx={x + dx * 1.2} cy="103" r="2.600" fill="#fff3c4" stroke="none" />
      </g>
    ))}
  </g>
);

const EmblemFill = ({ id }: { id: string }) => (
  <defs>
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#fffdf5" />
      <stop offset="0.55" stopColor="#fbeecb" />
      <stop offset="1" stopColor="#e9cd8a" />
    </linearGradient>
  </defs>
);

export const Shanku = ({ title, ...props }: EmblemProps) => {
  const id = useId();
  const fill = `url(#${id})`;
  return (
    <svg viewBox="0 0 120 132" {...a11y(title)} {...props}>
      <EmblemFill id={id} />
      <Tassel x={12} />
      <Tassel x={108} />
      <g fill={fill} stroke={INK} strokeWidth="2.600" strokeLinejoin="round" strokeLinecap="round">
        <path d="M60 3C65 8.500 66 14 60 19C54 14 55 8.500 60 3Z" fill="#f3dc8f" />
        <path d="M49 28C49 20.500 71 20.500 71 28Z" />
        <rect x="45" y="27.500" width="30" height="6" rx="3" fill="#f3dc8f" />
        <path d="M24 56C24 39 42 33.500 60 33.500C78 33.500 96 39 96 56Z" />
        <path d="M24 64C24 85 37 105 51 124.500C53 128 56 128 58 124C74 105 96 89 96 64Z" />
        <rect x="18" y="54" width="84" height="10" rx="4" fill="#f3dc8f" />
        <rect x="18" y="55" width="7" height="8" rx="2" fill="#d4af37" strokeWidth="1.800" />
        <rect x="95" y="55" width="7" height="8" rx="2" fill="#d4af37" strokeWidth="1.800" />
      </g>
      <g fill="none" stroke={INK} strokeLinecap="round">
        <path d="M80 74C72 65 55 67 51 79C48 89 57 97 65 93C72 90 72 80 65 78C60 77 57.500 81.500 60 85" strokeWidth="5" />
        <path d="M39 99C45 102 52 102 58 99" strokeWidth="2.200" />
        <path d="M43.500 107.500C48.500 110 53 110 57.500 107" strokeWidth="2.200" />
        <path d="M48 115.500C51 117.500 54 117 56.500 115" strokeWidth="2.200" />
        <path d="M34 44C42 39.500 52 38 60 38" strokeWidth="1.600" opacity="0.55" />
      </g>
    </svg>
  );
};

interface ChakraEmblemProps extends EmblemProps {
  spin?: boolean;
}

export const ChakraEmblem = ({ title, spin, ...props }: ChakraEmblemProps) => {
  const id = useId();
  const fill = `url(#${id})`;
  const crown = [-52, -27, 0, 27, 52];
  return (
    <svg viewBox="0 0 120 132" {...a11y(title)} {...props}>
      <EmblemFill id={id} />
      <Tassel x={12} />
      <Tassel x={108} />
      <g fill={fill} stroke={INK} strokeWidth="2.600" strokeLinejoin="round" strokeLinecap="round">
        {crown.map((angle) => (
          <path key={angle} transform={`rotate(${angle} 60 25)`} d={`M60 ${angle === 0 ? 2 : 6}C65.500 10 65.500 18 60 24C54.500 18 54.500 10 60 ${angle === 0 ? 2 : 6}Z`} fill="#f3dc8f" />
        ))}
        <rect x="50" y="22" width="20" height="5.500" rx="2.500" />
        <rect x="46" y="27" width="28" height="6" rx="3" fill="#f3dc8f" />
        <rect x="18" y="62" width="8" height="8" rx="2" fill="#d4af37" strokeWidth="1.800" />
        <rect x="94" y="62" width="8" height="8" rx="2" fill="#d4af37" strokeWidth="1.800" />
        <rect x="54" y="100" width="12" height="5.500" rx="2" fill="#f3dc8f" />
        <ellipse cx="60" cy="116.500" rx="6.500" ry="9.500" />
        <circle cx="60" cy="66" r="34.500" />
        <circle cx="60" cy="66" r="27" fill="#3b0a0a" strokeWidth="2.200" />
      </g>
      <g className={spin ? 'emblem-wheel' : undefined}>
        {Array.from({ length: 20 }, (_, i) => {
          const a = (i * Math.PI) / 10;
          return <circle key={i} cx={(60 + Math.cos(a) * 23.500).toFixed(2)} cy={(66 + Math.sin(a) * 23.500).toFixed(2)} r="1.700" fill="#f3dc8f" />;
        })}
        <circle cx="60" cy="66" r="19" fill={fill} stroke={INK} strokeWidth="2.200" />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 22.5} 60 66)`} d="M60 49.500C62.400 53 62.400 58 60 61.500C57.600 58 57.600 53 60 49.500Z" fill={INK} />
        ))}
        <circle cx="60" cy="66" r="4.600" fill="#f3dc8f" stroke={INK} strokeWidth="1.800" />
      </g>
    </svg>
  );
};

interface ChakraProps {
  tone?: ChakraTone;
  spin?: 'slow' | 'fast' | false;
  className?: string;
  style?: CSSProperties;
  title?: string;
}

export const Chakra = ({ tone = 'gold', spin = false, className, style, title }: ChakraProps) => (
  <span
    className={`chakra-disc ${spin === 'fast' ? 'chakra-disc--fast' : spin ? 'chakra-disc--spin' : ''} ${className ?? ''}`}
    style={{ backgroundImage: `url("${chakraDataUri(tone)}")`, ...style }}
    {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}
  />
);

interface LampProps extends EmblemProps {
  lit?: boolean;
}

export const Kuthuvilakku = ({ title, lit = true, ...props }: LampProps) => {
  const id = useId();
  const flames = [
    { x: 14, y: 80, s: 0.8 },
    { x: 76, y: 80, s: 0.8 },
    { x: 45, y: 88, s: 1 },
  ];
  return (
    <svg viewBox="0 0 90 220" {...a11y(title)} {...props}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6b4d10" />
          <stop offset="0.3" stopColor="#d4af37" />
          <stop offset="0.5" stopColor="#f8e9a8" />
          <stop offset="0.72" stopColor="#c79a2b" />
          <stop offset="1" stopColor="#6b4d10" />
        </linearGradient>
        <radialGradient id={`${id}g`}>
          <stop offset="0" stopColor="#ffdf8a" stopOpacity="0.9" />
          <stop offset="0.45" stopColor="#ffb347" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g data-lamp="flames" style={{ opacity: lit ? 1 : 0 }}>
        <circle className="art-aura" cx="45" cy="62" r="44" fill={`url(#${id}g)`} />
      </g>
      <g fill={`url(#${id}b)`} stroke="#5a3f0c" strokeWidth="1.200">
        <path d="M45 30C52 38 52 48 45 53C38 48 38 38 45 30Z" />
        <path d="M41 84V58C41 51 49 51 49 58V84Z" />
        <path d="M10 84C10 97 26 103 45 103C64 103 80 97 80 84Z" />
        <ellipse cx="45" cy="84" rx="35" ry="7" fill="#7a5a14" />
        <rect x="40" y="102" width="10" height="80" />
        <ellipse cx="45" cy="116" rx="13" ry="5.500" />
        <ellipse cx="45" cy="142" rx="10" ry="5" />
        <ellipse cx="45" cy="166" rx="14" ry="6" />
        <path d="M14 206C22 192 34 188 38 178H52C56 188 68 192 76 206Z" />
        <ellipse cx="45" cy="207" rx="34" ry="8" />
      </g>
      <g data-lamp="flames" style={{ opacity: lit ? 1 : 0 }}>
        {flames.map((f, i) => (
          <g key={f.x} transform={`translate(${f.x} ${f.y}) scale(${f.s})`}>
            <g className={`flame ${i % 2 ? 'flame--b' : ''}`}>
              <path d="M0 0C7 -8 5 -19 0 -28C-5 -19 -7 -8 0 0Z" fill="#ff9d2e" />
              <path d="M0 -2C3.500 -7 2.600 -14 0 -19C-2.600 -14 -3.500 -7 0 -2Z" fill="#fff3b8" />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
};

export const GopuramCrest = ({ title, ...props }: EmblemProps) => {
  const id = useId();
  const finials = [112, 131, 150, 169, 188];
  const tiers = [
    { y: 60, from: 14, to: 286, n: 13 },
    { y: 48, from: 38, to: 262, n: 11 },
    { y: 36, from: 60, to: 240, n: 9 },
    { y: 24, from: 80, to: 220, n: 7 },
  ];
  return (
    <svg viewBox="0 -12 300 82" {...a11y(title)} {...props}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a2a1a" />
          <stop offset="1" stopColor="#4a1210" />
        </linearGradient>
      </defs>
      <path
        d="M0 70V58H25V46H48V34H69V22H88V12Q150 -3 212 12V22H231V34H252V46H275V58H300V70Z"
        fill={`url(#${id})`}
        stroke="#d4af37"
        strokeWidth="1.400"
        strokeLinejoin="round"
      />
      {tiers.map((tier) =>
        Array.from({ length: tier.n }, (_, i) => {
          const x = tier.from + ((i + 0.5) * (tier.to - tier.from)) / tier.n;
          return Math.abs(x - 150) < 22 ? null : <rect key={`${tier.y}-${i}`} x={x - 2.200} y={tier.y} width="4.400" height="7" rx="2" fill="#d4af37" opacity="0.7" />;
        }),
      )}
      {finials.map((x) => (
        <path key={x} d={`M${x - 3} 6.500C${x - 4.500} 2 ${x - 1.500} 0 ${x - 0.700} -2.500L${x} -9L${x + 0.700} -2.500C${x + 1.500} 0 ${x + 4.500} 2 ${x + 3} 6.500Z`} fill="#f3dc8f" stroke="#7a5a14" strokeWidth="0.700" />
      ))}
      <g transform="translate(138 26) scale(0.24)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="50" cy="58" r="66" fill="#3b0a0a" stroke="#d4af37" strokeWidth="5" />
        <path d="M14 20H86L74 90Q50 82 26 90Z" fill="#fffdf5" stroke="#fffdf5" strokeWidth="4" />
        <circle cx="50" cy="108" r="8" fill="#fffdf5" />
        <path d="M50 8C51 26 56.500 46 56.500 60C56.500 68 53.500 72.500 50 72.500C46.500 72.500 43.500 68 43.500 60C43.500 46 49 26 50 8Z" fill="#e0364c" />
      </g>
    </svg>
  );
};

export const Lotus = ({ title, ...props }: EmblemProps) => (
  <svg viewBox="0 0 64 40" {...a11y(title)} {...props}>
    <g stroke="#a8832a" strokeWidth="1" strokeLinejoin="round">
      <path d="M32 36C16 36 6 28 2 16C14 16 24 22 32 36Z" fill="#f0a9b6" />
      <path d="M32 36C48 36 58 28 62 16C50 16 40 22 32 36Z" fill="#f0a9b6" />
      <path d="M32 36C20 30 14 18 16 5C26 10 32 22 32 36Z" fill="#f7c3cc" />
      <path d="M32 36C44 30 50 18 48 5C38 10 32 22 32 36Z" fill="#f7c3cc" />
      <path d="M32 36C25 26 25 12 32 2C39 12 39 26 32 36Z" fill="#fde3e7" />
    </g>
  </svg>
);

export const Thiruvadi = ({ title, ...props }: EmblemProps) => {
  const toes = [
    [0, 0, 3.400],
    [5.200, 1.600, 2.700],
    [9.400, 4, 2.400],
    [12.800, 7, 2.100],
    [15.400, 10.600, 1.800],
  ];
  const foot = (flip: boolean) => (
    <g transform={flip ? 'translate(64 0) scale(-1 1)' : undefined}>
      <path d="M21 56C13 52 11 38 14 26C16 18 26 17 28 26C31 38 30 52 21 56Z" />
      {toes.map(([x, y, r]) => (
        <circle key={x} cx={27 - x} cy={11 + y} r={r} />
      ))}
    </g>
  );
  return (
    <svg viewBox="0 0 64 64" {...a11y(title)} {...props}>
      <g fill="#f3dc8f" stroke="#7a5a14" strokeWidth="1">
        {foot(false)}
        {foot(true)}
      </g>
    </svg>
  );
};

export const GarudazhwarIcon = ({ title, ...props }: EmblemProps) => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round" {...a11y(title)} {...props}>
    <path d="M24 2.500 20.500 11h7Z" />
    <path d="M19 13h10" />
    <circle cx="24" cy="18.500" r="4.600" />
    <path d="M18.500 26C10 17 5 22 3 33C8 29 12 29.500 17 32" />
    <path d="M29.500 26C38 17 43 22 45 33C40 29 36 29.500 31 32" />
    <path d="M18.500 26.500C19 24 29 24 29.500 26.500L28 37H20Z" />
    <path d="M22 32.500 24 27l2 5.500Z" fill="currentColor" stroke="none" />
    <path d="M20 37 19 45.500H29L28 37" />
  </svg>
);

export const BellIcon = ({ title, ...props }: EmblemProps) => (
  <svg viewBox="0 0 24 28" {...a11y(title)} {...props}>
    <path d="M12 2v3" stroke="#d4af37" strokeWidth="1.600" strokeLinecap="round" />
    <path d="M5 20C6.500 16 6 9 12 5C18 9 17.500 16 19 20Z" fill="#d4af37" stroke="#7a5a14" strokeWidth="1" strokeLinejoin="round" />
    <path d="M4 20.500H20" stroke="#7a5a14" strokeWidth="1.800" strokeLinecap="round" />
    <circle cx="12" cy="23.500" r="2.200" fill="#f3dc8f" stroke="#7a5a14" strokeWidth="0.800" />
  </svg>
);

interface MoonProps {
  phase: number;
  size?: number;
  title?: string;
}

export const MoonPhase = ({ phase, size = 12, title }: MoonProps) => {
  const p = ((phase % 30) + 30) % 30;
  const waxing = p <= 15;
  const lit = waxing ? p / 15 : (30 - p) / 15;
  const rx = Math.abs(1 - 2 * lit) * 9;
  const outer = waxing ? 1 : 0;
  const inner = lit > 0.5 ? outer : 1 - outer;
  const shape = lit >= 0.999 ? 'M12 3A9 9 0 1 1 12 21A9 9 0 1 1 12 3Z' : lit <= 0.001 ? '' : `M12 3A9 9 0 0 ${outer} 12 21A${rx.toFixed(2)} 9 0 0 ${inner} 12 3Z`;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...a11y(title)}>
      <circle cx="12" cy="12" r="9" fill="#3b0a0a" stroke="#a8832a" strokeWidth="1.400" />
      {shape ? <path d={shape} fill="#f3dc8f" /> : null}
    </svg>
  );
};
