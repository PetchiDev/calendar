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
      <g filter={grain ? `url(#${id})` : undefined} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 12V64A26 26 0 0 0 76 64V12" stroke="#c9b68e" strokeWidth="15.500" />
        <path data-draw="u" pathLength={1} d="M24 12V64A26 26 0 0 0 76 64V12" stroke="#fffdf5" strokeWidth="13" />
        <path d="M38 101Q50 93 62 101Q50 113 38 101Z" fill="#fffdf5" stroke="#c9b68e" strokeWidth="1.200" data-draw="base" />
        <path data-draw="line" pathLength={1} d="M50 78V28" stroke="#c8102e" strokeWidth="9" />
      </g>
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

export const Shanku = ({ title, ...props }: EmblemProps) => {
  const id = useId();
  return (
    <svg viewBox="0 0 100 120" {...a11y(title)} {...props}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#fff4e0" />
          <stop offset="1" stopColor="#e3cfa6" />
        </linearGradient>
      </defs>
      <path d="M43 19C45 10 48 5 50 2C52 5 55 10 57 19Z" fill="#d4af37" stroke="#7a5a14" strokeWidth="1.200" />
      <path
        d="M50 16C70 18 86 38 82 62C79 80 66 94 55 104C52 110 46 110 44 103C30 92 16 76 20 52C23 32 34 17 50 16Z"
        fill={`url(#${id})`}
        stroke="#a8832a"
        strokeWidth="1.800"
      />
      <g fill="none" stroke="#b79a5e" strokeWidth="1.600" strokeLinecap="round">
        <path d="M33 33C44 25 60 26 70 35" />
        <path d="M27 46C42 35 64 36 77 49" />
        <path d="M24 60C34 52 46 50 56 52" />
      </g>
      <path d="M57 52C70 56 72 76 58 90C52 80 51 62 57 52Z" fill="#f2c9a0" stroke="#a8832a" strokeWidth="1.400" />
      <path d="M47 107L50 118L53 107Z" fill="#d4af37" stroke="#7a5a14" strokeWidth="1" />
      <path d="M36 21C44 25 56 25 64 21" fill="none" stroke="#d4af37" strokeWidth="2.400" strokeLinecap="round" />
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
        <path d="M24 12V64A26 26 0 0 0 76 64V12" stroke="#fffdf5" strokeWidth="13" />
        <path d="M50 78V28" stroke="#c8102e" strokeWidth="9" />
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
