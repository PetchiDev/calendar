import { useId, type ReactNode, type SVGProps } from 'react';

type Point = [number, number];

const W = 680;
const CX = W / 2;
const f = (n: number) => n.toFixed(1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const seeded = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
};

const cubic = (a: Point, c1: Point, c2: Point, b: Point, t: number): Point => {
  const u = 1 - t;
  return [
    u ** 3 * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t ** 3 * b[0],
    u ** 3 * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t ** 3 * b[1],
  ];
};

const quad = (a: Point, c: Point, b: Point, t: number): Point => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];

const ARM_PATH = 'M300 300C276 232 236 176 192 150C160 131 136 114 108 118Q86 122 78 150';

const armPoint = (s: number): Point => {
  if (s < 0.59) return cubic([300, 300], [276, 232], [236, 176], [192, 150], s / 0.59);
  if (s < 0.88) return cubic([192, 150], [160, 131], [136, 114], [108, 118], (s - 0.59) / 0.29);
  return quad([108, 118], [86, 122], [78, 150], (s - 0.88) / 0.12);
};

const flightLength = (s: number) => (s < 0.74 ? 248 + 88 * Math.sin((Math.PI / 2) * (s / 0.74)) : lerp(336, 204, ((s - 0.74) / 0.26) ** 1.25));
const flightAngle = (s: number) => (s < 0.6 ? lerp(93, 103, s / 0.6) : lerp(103, 110, (s - 0.6) / 0.4));

interface FeatherSpec {
  x: number;
  y: number;
  angle: number;
  length: number;
  half: number;
}

interface RowSpec {
  kind: 'flight' | 'covert' | 'small';
  count: number;
  from: number;
  to: number;
  length: (s: number) => number;
  half: number;
  shift: number;
  seed: number;
}

const ROWS: RowSpec[] = [
  { kind: 'flight', count: 27, from: 0.03, to: 1, length: flightLength, half: 21, shift: 0, seed: 11 },
  { kind: 'covert', count: 25, from: 0.03, to: 1, length: (s) => flightLength(s) * 0.47, half: 18, shift: 2, seed: 23 },
  { kind: 'covert', count: 23, from: 0.04, to: 0.99, length: (s) => flightLength(s) * 0.29, half: 16, shift: 0, seed: 37 },
  { kind: 'small', count: 25, from: 0.03, to: 1, length: () => 52, half: 15, shift: -4, seed: 51 },
  { kind: 'small', count: 27, from: 0.02, to: 1, length: () => 34, half: 12, shift: -9, seed: 67 },
];

const buildRow = (row: RowSpec): FeatherSpec[] => {
  const random = seeded(row.seed);
  return range(row.count)
    .map((i) => {
      const s = lerp(row.to, row.from, i / (row.count - 1));
      const [px, py] = armPoint(s);
      const angle = flightAngle(s) + (random() - 0.5) * 3.4;
      const rad = (angle * Math.PI) / 180;
      return {
        x: px + Math.cos(rad) * row.shift,
        y: py + Math.sin(rad) * row.shift,
        angle,
        length: row.length(s) * (0.96 + random() * 0.08),
        half: row.half * (0.94 + random() * 0.12),
      };
    });
};

const WING_ROWS = ROWS.map((row) => ({ kind: row.kind, feathers: buildRow(row) }));

const BARBS = range(10)
  .map((i) => {
    const x = 10 + i * 8.6;
    const reach = 3.2 + 5.2 * Math.sin((Math.PI * (x + 6)) / 112);
    return `M${f(x)} 0L${f(x + 7)} ${f(-reach)}M${f(x)} 0L${f(x + 7)} ${f(reach * 1.08)}`;
  })
  .join('');

const garlandSide = (random: () => number) =>
  range(40).flatMap((i) => {
    const t = i / 39;
    const [x, y] = cubic([306, 278], [262, 366], [274, 522], [CX, 616], t);
    const tone = i % 9 < 5 ? 'white' : i % 9 === 6 ? 'green' : 'red';
    return [-5.5, 5.5].map((offset, row) => ({
      x: x + offset * (0.55 + 0.45 * (1 - t)) + (random() - 0.5) * 2.4,
      y: y + (row ? 3.6 : 0) + (random() - 0.5) * 2.4,
      r: 6.4 + random() * 1.5,
      tone,
    }));
  });

const GARLAND = garlandSide(seeded(91));

const Mirror = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <g transform={`translate(${W} 0) scale(-1 1)`}>{children}</g>
  </>
);

interface GarudazhwarProps extends SVGProps<SVGSVGElement> {
  title?: string;
}

export const Garudazhwar = ({ title, ...props }: GarudazhwarProps) => {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${uid}${name}`;
  const url = (name: string) => `url(#${uid}${name})`;

  const wing = (
    <g>
      {WING_ROWS.map((row, index) => {
        const place = (feather: FeatherSpec) => `translate(${f(feather.x)} ${f(feather.y)}) rotate(${f(feather.angle)}) scale(${(feather.length / 100).toFixed(3)} ${(feather.half / 10).toFixed(3)})`;
        return (
          <g key={index}>
            {index > 0 ? (
              <g transform="translate(0 6)" opacity="0.42">
                {row.feathers.map((feather, i) => (
                  <use key={i} href={`#${id('shade')}`} transform={place(feather)} />
                ))}
              </g>
            ) : null}
            {row.feathers.map((feather, i) => (
              <use key={i} href={`#${id(row.kind)}`} transform={place(feather)} />
            ))}
          </g>
        );
      })}
      <path d={ARM_PATH} fill="none" stroke={url('edge')} strokeWidth="6" strokeLinecap="round" />
      <path d={ARM_PATH} fill="none" stroke="#fff2c2" strokeWidth="2" strokeLinecap="round" opacity="0.45" filter={url('blur2')} transform="translate(-1 -2)" />
    </g>
  );

  return (
    <svg viewBox={`0 0 ${W} 820`} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} {...props}>
      <defs>
        <radialGradient id={id('aura')} cx="0.5" cy="0.4" r="0.5">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.9" />
          <stop offset="0.3" stopColor="#ffd27a" stopOpacity="0.5" />
          <stop offset="0.62" stopColor="#ff9d3a" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ff9d3a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('depth')} cx="0.5" cy="0.45" r="0.5">
          <stop offset="0" stopColor="#1a0503" stopOpacity="0.62" />
          <stop offset="0.7" stopColor="#1a0503" stopOpacity="0.3" />
          <stop offset="1" stopColor="#1a0503" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('halo')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.55" stopColor="#ffe9a8" stopOpacity="0" />
          <stop offset="0.86" stopColor="#ffd97a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('flightFill')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5a140b" />
          <stop offset="0.3" stopColor="#9c2a14" />
          <stop offset="0.62" stopColor="#c9521d" />
          <stop offset="0.86" stopColor="#e9a23c" />
          <stop offset="1" stopColor="#fbe3a0" />
        </linearGradient>
        <linearGradient id={id('covertFill')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4e1009" />
          <stop offset="0.45" stopColor="#a32d15" />
          <stop offset="0.8" stopColor="#d97a2a" />
          <stop offset="1" stopColor="#f8d27c" />
        </linearGradient>
        <linearGradient id={id('smallFill')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6a160c" />
          <stop offset="0.55" stopColor="#b8431a" />
          <stop offset="0.9" stopColor="#efb955" />
          <stop offset="1" stopColor="#fde9ae" />
        </linearGradient>
        <linearGradient id={id('edge')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6d27a" />
          <stop offset="0.5" stopColor="#c47a26" />
          <stop offset="1" stopColor="#6a1f0e" />
        </linearGradient>
        <path id={id('shade')} d="M0 0C12 -8 58 -10.500 86 -6.500C95 -4.500 100 -1.500 100 0C100 2 95 5.500 86 7.500C58 11.500 14 9 0 0Z" fill="#150302" />
        <g id={id('flight')}>
          <path d="M0 0C14 -7 60 -9.500 88 -5.500C95 -4 99 -1.500 100 0C99 2 95 5 88 7C60 11 16 8 0 0Z" fill={url('flightFill')} />
          <path d="M0 0C14 -7 60 -9.500 88 -5.500C95 -4 99 -1.500 100 0Z" fill="#fff0c8" opacity="0.13" />
          <path d="M0 0C16 8 60 11 88 7C95 5 99 2 100 0Z" fill="#2a0804" opacity="0.2" />
          <path d={BARBS} stroke="#2a0804" strokeWidth="0.700" opacity="0.26" vectorEffect="non-scaling-stroke" fill="none" />
          <path d="M0 -0.550L97 -0.180L97 0.280L0 0.650Z" fill="#ffe7b0" opacity="0.85" />
        </g>
        <g id={id('covert')}>
          <path d="M0 0C12 -8 58 -10 86 -6C95 -4.500 100 -1.500 100 0C100 1.500 95 5 86 7C58 11 14 8.500 0 0Z" fill={url('covertFill')} />
          <path d="M0 0C12 -8 58 -10 86 -6C95 -4.500 100 -1.500 100 0Z" fill="#fff0c8" opacity="0.12" />
          <path d="M0 0C14 8.500 58 11 86 7C95 5 100 1.500 100 0Z" fill="#2a0804" opacity="0.22" />
          <path d={BARBS} stroke="#2a0804" strokeWidth="0.600" opacity="0.2" vectorEffect="non-scaling-stroke" fill="none" />
          <path d="M0 -0.600L95 -0.200L95 0.300L0 0.700Z" fill="#ffe7b0" opacity="0.75" />
        </g>
        <g id={id('small')}>
          <path d="M0 0C8 -8.500 52 -10.500 80 -7C93 -5 100 -2 100 0C100 2 93 5.500 80 7.500C52 11 10 9 0 0Z" fill={url('smallFill')} />
          <path d="M0 0C10 9 52 11 80 7.500C93 5.500 100 2 100 0Z" fill="#2a0804" opacity="0.2" />
          <path d="M0 -0.700L90 -0.200L90 0.400L0 0.800Z" fill="#ffe7b0" opacity="0.6" />
        </g>
        <linearGradient id={id('skin')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4cb8e" />
          <stop offset="0.5" stopColor="#dfa35d" />
          <stop offset="1" stopColor="#b5753a" />
        </linearGradient>
        <linearGradient id={id('limb')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9a5a26" />
          <stop offset="0.28" stopColor="#eab874" />
          <stop offset="0.62" stopColor="#dc9f58" />
          <stop offset="1" stopColor="#9c5c28" />
        </linearGradient>
        <linearGradient id={id('forearm')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0c485" />
          <stop offset="0.55" stopColor="#d89a54" />
          <stop offset="1" stopColor="#8e5122" />
        </linearGradient>
        <radialGradient id={id('face')} cx="0.44" cy="0.34" r="0.75">
          <stop offset="0" stopColor="#fde2b4" />
          <stop offset="0.55" stopColor="#ecb571" />
          <stop offset="1" stopColor="#b47438" />
        </radialGradient>
        <linearGradient id={id('hands')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b9773a" />
          <stop offset="0.3" stopColor="#f3c688" />
          <stop offset="0.5" stopColor="#c98b4b" />
          <stop offset="0.7" stopColor="#f0c080" />
          <stop offset="1" stopColor="#ab6a30" />
        </linearGradient>
        <linearGradient id={id('goldH')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5e3f0a" />
          <stop offset="0.2" stopColor="#d4a537" />
          <stop offset="0.4" stopColor="#fff2b6" />
          <stop offset="0.58" stopColor="#e6b84a" />
          <stop offset="0.82" stopColor="#a87a22" />
          <stop offset="1" stopColor="#553808" />
        </linearGradient>
        <linearGradient id={id('goldV')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3c0" />
          <stop offset="0.3" stopColor="#f0cb5e" />
          <stop offset="0.65" stopColor="#c59429" />
          <stop offset="1" stopColor="#77510f" />
        </linearGradient>
        <linearGradient id={id('silk')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4d0710" />
          <stop offset="0.18" stopColor="#a3111f" />
          <stop offset="0.38" stopColor="#da2b3d" />
          <stop offset="0.52" stopColor="#b3162a" />
          <stop offset="0.7" stopColor="#c81f33" />
          <stop offset="0.88" stopColor="#860d1a" />
          <stop offset="1" stopColor="#43060d" />
        </linearGradient>
        <linearGradient id={id('pleat')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8d0f1c" />
          <stop offset="0.5" stopColor="#e23a4b" />
          <stop offset="1" stopColor="#8d0f1c" />
        </linearGradient>
        <radialGradient id={id('ruby')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffc2b8" />
          <stop offset="0.4" stopColor="#de2238" />
          <stop offset="1" stopColor="#5e0612" />
        </radialGradient>
        <radialGradient id={id('emerald')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#c8f8d4" />
          <stop offset="0.4" stopColor="#1f9d55" />
          <stop offset="1" stopColor="#093f20" />
        </radialGradient>
        <radialGradient id={id('pearl')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#f1e6cf" />
          <stop offset="1" stopColor="#a8946c" />
        </radialGradient>
        <radialGradient id={id('white')} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#f4e8cc" />
          <stop offset="1" stopColor="#b9a67c" />
        </radialGradient>
        <radialGradient id={id('red')} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#ff9e90" />
          <stop offset="0.5" stopColor="#cf1f2f" />
          <stop offset="1" stopColor="#6a0a12" />
        </radialGradient>
        <radialGradient id={id('green')} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#c6f09e" />
          <stop offset="0.5" stopColor="#4c9838" />
          <stop offset="1" stopColor="#1f4c18" />
        </radialGradient>
        <linearGradient id={id('petal')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe6ec" />
          <stop offset="0.55" stopColor="#f3a0b4" />
          <stop offset="1" stopColor="#bf5576" />
        </linearGradient>
        <filter id={id('blur2')} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <filter id={id('blur4')} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4.500" />
        </filter>
        <filter id={id('blur8')} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id={id('lift')} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.500" floodColor="#1a0503" floodOpacity="0.55" />
        </filter>
        <clipPath id={id('torsoClip')}>
          <path d="M320 262C306 271 286 275 266 284C268 312 272 334 277 352C281 384 286 410 290 436C288 446 284 456 282 468H398C396 456 392 446 390 436C394 410 399 384 403 352C408 334 412 312 414 284C394 275 374 271 360 262Z" />
        </clipPath>
        <clipPath id={id('faceClip')}>
          <path d="M301 180C299 152 318 138 340 138C362 138 381 152 379 180C379 208 371 232 359 246C351 257 329 257 321 246C309 232 301 208 301 180Z" />
        </clipPath>
        <clipPath id={id('dhotiClip')}>
          <path d="M276 462C256 530 254 628 272 708C296 716 384 716 408 708C426 628 424 530 404 462Z" />
        </clipPath>
      </defs>

      <ellipse cx={CX} cy="400" rx="330" ry="390" fill={url('depth')} />
      <ellipse cx={CX} cy="330" rx="330" ry="360" fill={url('aura')} />
      <circle cx={CX} cy="178" r="104" fill={url('halo')} />
      <circle cx={CX} cy="178" r="92" fill="none" stroke="#ffe9a8" strokeWidth="1.600" opacity="0.6" />

      <g>
        <Mirror>{wing}</Mirror>

        <ellipse cx={CX} cy="800" rx="150" ry="12" fill="#120302" opacity="0.6" filter={url('blur4')} />
        <ellipse cx={CX} cy="792" rx="112" ry="13" fill={url('goldH')} />
        {range(8).map((i) => {
          const x = CX - 98 + i * 28;
          return <path key={`back-${i}`} d={`M${x - 16} 748C${x - 16} 768 ${x - 6} 782 ${x} 788C${x + 6} 782 ${x + 16} 768 ${x + 16} 748Z`} fill="#b24a6c" />;
        })}
        {range(9).map((i) => {
          const x = CX - 112 + i * 28;
          return (
            <g key={`petal-${i}`}>
              <path d={`M${x - 17} 746C${x - 17} 770 ${x - 6} 788 ${x} 794C${x + 6} 788 ${x + 17} 770 ${x + 17} 746Z`} fill={url('petal')} />
              <path d={`M${x} 752V786`} stroke="#b24a6c" strokeWidth="1" opacity="0.5" />
            </g>
          );
        })}
        <ellipse cx={CX} cy="744" rx="130" ry="19" fill={url('goldH')} />
        <ellipse cx={CX} cy="740" rx="122" ry="14" fill={url('goldV')} />
        <ellipse cx={CX} cy="742" rx="86" ry="8" fill="#2a0804" opacity="0.4" filter={url('blur4')} />

        <Mirror>
          <path d="M296 704C288 716 284 730 291 736C304 741 322 740 329 733C332 722 328 711 323 704Z" fill={url('skin')} />
          <path d="M291 734C300 730 318 730 329 733" fill="none" stroke="#7c4418" strokeWidth="1.200" opacity="0.6" />
          <path d="M292 708C302 713 316 713 326 708" fill="none" stroke={url('goldH')} strokeWidth="6" strokeLinecap="round" />
        </Mirror>

        <path d="M276 462C256 530 254 628 272 708C296 716 384 716 408 708C426 628 424 530 404 462Z" fill={url('silk')} />
        <g clipPath={url('dhotiClip')}>
          <g fill="none" stroke="#2c0408" strokeLinecap="round" opacity="0.78" filter={url('blur4')}>
            <path d="M292 470C280 540 280 630 292 706" strokeWidth="10" />
            <path d="M388 470C400 540 400 630 388 706" strokeWidth="10" />
            <path d="M312 478C304 550 302 640 306 706" strokeWidth="7" />
            <path d="M368 478C376 550 378 640 374 706" strokeWidth="7" />
            <path d="M262 500C258 580 262 650 272 706" strokeWidth="14" />
            <path d="M418 500C422 580 418 650 408 706" strokeWidth="14" />
          </g>
          <g fill="none" stroke="#ff9aa2" strokeLinecap="round" opacity="0.62" filter={url('blur2')}>
            <path d="M302 474C292 550 292 640 300 704" strokeWidth="3.500" />
            <path d="M380 474C390 550 390 640 382 704" strokeWidth="3" />
            <path d="M283 490C274 560 276 640 284 700" strokeWidth="2.500" />
          </g>
          <path d="M326 468L310 712H370L354 468Z" fill={url('pleat')} />
          <g fill="none" stroke="#5a0810" strokeWidth="1.400" opacity="0.7">
            <path d="M331 470L320 712" />
            <path d="M336 470L330 712" />
            <path d="M344 470L350 712" />
            <path d="M349 470L360 712" />
          </g>
          <path d="M336 468L334 712H346L344 468Z" fill={url('goldV')} />
          <path d="M270 688C296 698 384 698 410 688L411 712C384 720 296 720 269 712Z" fill={url('goldH')} />
          <g fill="#7a0d1a">
            {range(15).map((i) => (
              <path key={i} d={`M${282 + i * 8.3} 703l4 -4.500l4 4.500l-4 4.500z`} />
            ))}
          </g>
          <path d="M270 688C296 698 384 698 410 688" fill="none" stroke="#fff2b6" strokeWidth="1.200" opacity="0.8" />
        </g>

        <path d="M298 170C289 204 290 246 298 276C306 284 318 280 322 268L358 268C362 280 374 284 382 276C390 246 391 204 382 170Z" fill="#140a05" />
        <g fill="none" stroke="#5a3a22" strokeWidth="1.400" opacity="0.6">
          <path d="M292 220C290 240 294 256 300 266" />
          <path d="M388 220C390 240 386 256 380 266" />
          <path d="M298 228C297 244 300 258 306 268" />
          <path d="M382 228C383 244 380 258 374 268" />
        </g>

        <path d="M320 262C306 271 286 275 266 284C268 312 272 334 277 352C281 384 286 410 290 436C288 446 284 456 282 468H398C396 456 392 446 390 436C394 410 399 384 403 352C408 334 412 312 414 284C394 275 374 271 360 262Z" fill={url('skin')} />
        <g clipPath={url('torsoClip')}>
          <g filter={url('blur8')}>
            <path d="M262 300C268 360 276 420 284 470" fill="none" stroke="#5c2d0c" strokeWidth="26" opacity="0.6" />
            <path d="M418 300C412 360 404 420 396 470" fill="none" stroke="#5c2d0c" strokeWidth="26" opacity="0.6" />
            <ellipse cx="306" cy="306" rx="26" ry="18" fill="#fff0cc" opacity="0.55" />
            <ellipse cx="376" cy="306" rx="24" ry="17" fill="#fff0cc" opacity="0.4" />
            <ellipse cx={CX} cy="420" rx="26" ry="20" fill="#fff0cc" opacity="0.3" />
          </g>
          <g fill="none" stroke="#6a3410" strokeLinecap="round" filter={url('blur2')}>
            <path d="M286 334C300 352 326 354 338 342" strokeWidth="5" opacity="0.5" />
            <path d="M394 334C380 352 354 354 342 342" strokeWidth="5" opacity="0.5" />
            <path d="M340 292V440" strokeWidth="3" opacity="0.35" />
            <path d="M300 276C314 282 328 284 338 284" strokeWidth="2.400" opacity="0.4" />
            <path d="M380 276C366 282 352 284 342 284" strokeWidth="2.400" opacity="0.4" />
            <path d="M316 404C326 408 354 408 364 404" strokeWidth="2.400" opacity="0.3" />
          </g>
          <ellipse cx={CX} cy="432" rx="3.400" ry="4.600" fill="#6a3410" opacity="0.75" />
          <ellipse cx={CX} cy="352" rx="40" ry="58" fill="#3a1806" opacity="0.5" filter={url('blur8')} />
        </g>

        <path d="M396 286C372 330 330 396 292 438" fill="none" stroke="#f6ead0" strokeWidth="3.400" strokeLinecap="round" />
        <path d="M396 286C372 330 330 396 292 438" fill="none" stroke="#b9a47c" strokeWidth="1" strokeDasharray="1.500 3" />

        <path d="M270 444C296 454 384 454 410 444L410 468C384 478 296 478 270 468Z" fill={url('goldH')} filter={url('lift')} />
        <path d="M270 449C296 459 384 459 410 449" fill="none" stroke="#fff2b6" strokeWidth="1.200" opacity="0.85" />
        <path d="M270 464C296 474 384 474 410 464" fill="none" stroke="#5e3f0a" strokeWidth="1.200" opacity="0.7" />
        {[286, 300, 314, 366, 380, 394].map((x) => (
          <circle key={x} cx={x} cy={456 + Math.abs(x - CX) * 0.02 + 3} r="3.400" fill={x % 28 === 6 ? url('emerald') : url('ruby')} />
        ))}
        <Mirror>
          <path d="M288 472C296 498 322 500 332 476" fill="none" stroke={url('goldV')} strokeWidth="2.600" />
          <circle cx="310" cy="493" r="3.600" fill={url('pearl')} />
          <path d="M276 470C278 492 286 506 296 514" fill="none" stroke={url('goldV')} strokeWidth="2.200" />
        </Mirror>
        <circle cx={CX} cy="460" r="17" fill={url('goldV')} filter={url('lift')} />
        <circle cx={CX} cy="460" r="13.500" fill="none" stroke="#6b4a0e" strokeWidth="1" />
        <circle cx={CX} cy="460" r="8.500" fill={url('ruby')} />
        <path d={`M${CX - 5} 477L${CX} 498L${CX + 5} 477Z`} fill={url('goldV')} />
        <circle cx={CX} cy="501" r="3.800" fill={url('emerald')} />

        <path d="M316 270C327 281 353 281 364 270" fill="none" stroke={url('goldH')} strokeWidth="8" strokeLinecap="round" filter={url('lift')} />
        {[322, 331, 349, 358].map((x) => (
          <circle key={x} cx={x} cy={277 - Math.abs(x - CX) * 0.14} r="2.200" fill={url('pearl')} />
        ))}
        <circle cx={CX} cy="279" r="4" fill={url('ruby')} />
        <path d="M296 278C312 310 368 310 384 278" fill="none" stroke={url('goldV')} strokeWidth="5" filter={url('lift')} />
        {range(13).map((i) => {
          const [x, y] = cubic([296, 278], [312, 310], [368, 310], [384, 278], (i + 0.5) / 13);
          return <circle key={i} cx={f(x)} cy={f(y)} r="3.400" fill={i % 2 ? url('goldV') : url('pearl')} />;
        })}
        <path d="M284 286C294 356 318 404 340 416C362 404 386 356 396 286" fill="none" stroke={url('goldV')} strokeWidth="3.600" filter={url('lift')} />
        {range(11).map((i) => {
          const [x, y] = cubic([284, 286], [294, 356], [318, 404], [340, 416], (i + 0.5) / 11);
          return (
            <g key={i}>
              <circle cx={f(x)} cy={f(y)} r="4.400" fill={url('goldV')} />
              <circle cx={f(W - x)} cy={f(y)} r="4.400" fill={url('goldV')} />
            </g>
          );
        })}

        <g filter={url('lift')}>
          {GARLAND.map((flower, i) => (
            <g key={i}>
              <circle cx={f(flower.x)} cy={f(flower.y)} r={f(flower.r)} fill={url(flower.tone)} />
              <circle cx={f(W - flower.x)} cy={f(flower.y)} r={f(flower.r)} fill={url(flower.tone)} />
            </g>
          ))}
          <path d={`M${CX - 9} 618C${CX - 9} 632 ${CX - 4} 648 ${CX} 656C${CX + 4} 648 ${CX + 9} 632 ${CX + 9} 618Z`} fill={url('red')} />
          <circle cx={CX} cy="616" r="10" fill={url('goldV')} />
          <circle cx={CX} cy="616" r="5" fill={url('emerald')} />
        </g>

        <Mirror>
          <path d="M264 274C248 274 240 284 242 300C240 340 237 380 235 414C237 430 262 432 265 420C270 382 280 344 285 304C286 286 278 275 264 274Z" fill={url('limb')} />
          <ellipse cx="254" cy="298" rx="11" ry="15" fill="#fff0cc" opacity="0.4" filter={url('blur4')} />
          <path d="M238 331C250 341 270 342 282 336" fill="none" stroke={url('goldH')} strokeWidth="9" strokeLinecap="round" filter={url('lift')} />
          <path d="M238 327.500C250 337.500 270 338.500 282 332.500" fill="none" stroke="#fff2b6" strokeWidth="1.100" opacity="0.8" />
          <path d="M260 309C268 318 268 327 260 334C252 327 252 318 260 309Z" fill={url('goldV')} />
          <circle cx="260" cy="323" r="4" fill={url('ruby')} />
          <path d="M242 404C266 392 296 378 319 365L329 383C306 400 280 418 258 432C246 438 233 428 235 414C236 409 238 406 242 404Z" fill={url('forearm')} filter={url('lift')} />
          <path d="M307.500 370L319.700 390.500" fill="none" stroke={url('goldV')} strokeWidth="7.500" strokeLinecap="round" />
          <path d="M300.600 375.200L311.800 394" fill="none" stroke={url('goldV')} strokeWidth="4" strokeLinecap="round" />
          <path d="M310 369L322 389.500" fill="none" stroke="#fff2b6" strokeWidth="1" opacity="0.8" />
        </Mirror>

        <path d="M316 390C310 368 313 345 322 328C329 315 335 302 340 288C345 302 351 315 358 328C367 345 370 368 364 390Z" fill={url('hands')} filter={url('lift')} />
        <g fill="none" stroke="#7a4216" strokeLinecap="round" opacity="0.55">
          <path d="M340 292V388" strokeWidth="1.600" />
          <path d="M334 306C329 322 325 338 323 356" strokeWidth="1" />
          <path d="M346 306C351 322 355 338 357 356" strokeWidth="1" />
          <path d="M329 318C324 332 320 346 319 362" strokeWidth="0.900" />
          <path d="M351 318C356 332 360 346 361 362" strokeWidth="0.900" />
        </g>
        <Mirror>
          <path d="M340 338C332 340 327 350 330 361C333 368 340 366 340 358Z" fill="#e6b06a" />
          <path d="M340 338C332 340 327 350 330 361" fill="none" stroke="#7a4216" strokeWidth="0.900" opacity="0.6" />
        </Mirror>

        <path d="M323 242C323 256 321 264 313 272C330 280 350 280 367 272C359 264 357 256 357 242Z" fill={url('skin')} />
        <ellipse cx={CX} cy="263" rx="22" ry="8" fill="#4a2208" opacity="0.55" filter={url('blur4')} />

        <Mirror>
          <ellipse cx="299" cy="198" rx="5.500" ry="11" fill="#d39a58" />
          <circle cx="297" cy="222" r="9.500" fill={url('goldV')} filter={url('lift')} />
          <circle cx="297" cy="222" r="4.400" fill={url('ruby')} />
          <circle cx="297" cy="236" r="3.200" fill={url('pearl')} />
        </Mirror>

        <path d="M301 180C299 152 318 138 340 138C362 138 381 152 379 180C379 208 371 232 359 246C351 257 329 257 321 246C309 232 301 208 301 180Z" fill={url('face')} />
        <g clipPath={url('faceClip')}>
          <g filter={url('blur4')}>
            <ellipse cx="303" cy="208" rx="9" ry="36" fill="#6a3410" opacity="0.5" />
            <ellipse cx="378" cy="208" rx="10" ry="36" fill="#6a3410" opacity="0.6" />
            <ellipse cx="322" cy="187" rx="14" ry="6" fill="#6a3410" opacity="0.35" />
            <ellipse cx="358" cy="187" rx="14" ry="6" fill="#6a3410" opacity="0.4" />
            <ellipse cx={CX} cy="255" rx="26" ry="7" fill="#6a3410" opacity="0.4" />
            <ellipse cx="320" cy="214" rx="9" ry="7" fill="#fff0cc" opacity="0.45" />
            <ellipse cx="333" cy="160" rx="18" ry="9" fill="#fff0cc" opacity="0.5" />
          </g>
        </g>
        <Mirror>
          <path d="M307 184C315 175 329 175 336 181C328 178.500 316 179.500 307 184Z" fill="#24100a" />
          <path d="M311 190C317 185.500 328 185.500 334 190" fill="none" stroke="#8a4f1e" strokeWidth="0.900" opacity="0.6" />
          <path d="M311 195C316 189.500 328 189.500 334 195C328 199 316 199 311 195Z" fill="#fbf3e2" />
          <circle cx="322.800" cy="194.300" r="4" fill="#4a240c" />
          <circle cx="322.800" cy="194.300" r="1.900" fill="#0c0502" />
          <circle cx="321.500" cy="193" r="1" fill="#ffffff" />
          <path d="M310 195C316 188.500 328 188.500 335 195" fill="none" stroke="#1c0c06" strokeWidth="1.700" strokeLinecap="round" />
          <path d="M313 197.500C318 200.500 327 200.500 332 197.500" fill="none" stroke="#7a4216" strokeWidth="0.700" opacity="0.6" />
        </Mirror>
        <path d="M335.500 188C333.500 202 330 212 327.500 219C327 226 333 229.500 340 231C347 229.500 353 226 352.500 219C350 212 346.500 202 344.500 188Z" fill="#f2c080" />
        <path d="M327.500 219C327 226 333 229.500 340 231C347 229.500 353 226 352.500 219C349 224 345 225 340 225C335 225 331 224 327.500 219Z" fill="#a86428" opacity="0.55" />
        <path d="M334 222C337 228 343 228 346 222C345.500 231 342 236.500 340 238C338 236.500 334.500 231 334 222Z" fill="#dfa23e" />
        <path d="M338.500 224C339.500 229 340 233 340 236" fill="none" stroke="#fff1c4" strokeWidth="1" opacity="0.7" />
        <ellipse cx="332" cy="224.500" rx="2" ry="1.300" fill="#5a2a0c" opacity="0.6" />
        <ellipse cx="348" cy="224.500" rx="2" ry="1.300" fill="#5a2a0c" opacity="0.6" />
        <path d="M340 190V221" fill="none" stroke="#fff5da" strokeWidth="3" strokeLinecap="round" opacity="0.55" filter={url('blur2')} />
        <path d="M346.500 198C349.500 208 351.500 215 352.500 220" fill="none" stroke="#8a4f1e" strokeWidth="1.600" opacity="0.4" filter={url('blur2')} />
        <Mirror>
          <path d="M338 239.500C331 236 322 239.500 313 232C316 243 329 245.500 339 243Z" fill="#1a0c06" />
        </Mirror>
        <path d="M331 248C336 250.500 344 250.500 349 248C345 254 335 254 331 248Z" fill="#a23c2a" />
        <path d="M333 248.800C337 250 343 250 347 248.800" fill="none" stroke="#f2a08a" strokeWidth="0.800" opacity="0.7" />

        <path d="M331 152V168A9 9 0 0 0 349 168V152" fill="none" stroke="#fffdf5" strokeWidth="3.600" strokeLinecap="round" />
        <path d="M340 174V155" fill="none" stroke="#c8102e" strokeWidth="2.800" strokeLinecap="round" />

        <g filter={url('lift')}>
          <path d="M300 130C298 112 306 100 312 98H368C374 100 382 112 380 130Z" fill={url('goldH')} />
          <path d="M312 98C310 82 318 72 322 70H358C362 72 370 82 368 98Z" fill={url('goldH')} />
          <path d="M322 70C321 58 327 50 330 48H350C353 50 359 58 358 70Z" fill={url('goldH')} />
          <path d="M331 48C331 40 336 34 340 22C344 34 349 40 349 48Z" fill={url('goldV')} />
          <circle cx={CX} cy="19" r="4.600" fill={url('goldV')} />
          <rect x="294" y="128" width="92" height="20" rx="7" fill={url('goldH')} />
          <Mirror>
            <path d="M294 132C282 134 276 146 282 156C286 162 294 160 296 152Z" fill={url('goldV')} />
            <circle cx="288" cy="146" r="3" fill={url('emerald')} />
          </Mirror>
        </g>
        <g fill="none" strokeLinecap="round">
          <path d="M302 126H378" stroke="#5e3f0a" strokeWidth="1.200" opacity="0.7" />
          <path d="M313 96H367" stroke="#5e3f0a" strokeWidth="1.200" opacity="0.7" />
          <path d="M323 68H357" stroke="#5e3f0a" strokeWidth="1.200" opacity="0.7" />
          <path d="M304 104C312 100 320 99 328 99" stroke="#fff7d6" strokeWidth="2" opacity="0.7" filter={url('blur2')} />
          <path d="M316 76C320 73 326 72 332 72" stroke="#fff7d6" strokeWidth="2" opacity="0.7" filter={url('blur2')} />
          <path d="M298 133H382" stroke="#fff7d6" strokeWidth="1.200" opacity="0.8" />
        </g>
        <ellipse cx={CX} cy="113" rx="8" ry="10" fill={url('ruby')} />
        <ellipse cx="318" cy="114" rx="4.600" ry="6" fill={url('emerald')} />
        <ellipse cx="362" cy="114" rx="4.600" ry="6" fill={url('emerald')} />
        <ellipse cx={CX} cy="84" rx="6" ry="7.500" fill={url('emerald')} />
        <circle cx={CX} cy="59" r="4.400" fill={url('ruby')} />
        {range(9).map((i) => (
          <circle key={i} cx={304 + i * 9} cy="138" r="3" fill={i === 4 ? url('ruby') : url('pearl')} />
        ))}
      </g>
    </svg>
  );
};
