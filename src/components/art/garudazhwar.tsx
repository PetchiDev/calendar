import { useId, type SVGProps } from 'react';

type Point = [number, number];

const OUTLINE = '#4a1d0a';
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const f = (n: number) => n.toFixed(1);

const quad = (a: Point, c: Point, b: Point, t: number): Point => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];

const cubic = (a: Point, c1: Point, c2: Point, b: Point, t: number): Point => {
  const u = 1 - t;
  return [
    u ** 3 * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t ** 3 * b[0],
    u ** 3 * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t ** 3 * b[1],
  ];
};

const featherPath = (len: number, wid: number) =>
  `M0 0C${f(len * 0.25)} ${f(-wid)} ${f(len * 0.8)} ${f(-wid * 0.85)} ${f(len)} 0C${f(len * 0.8)} ${f(wid * 0.85)} ${f(len * 0.25)} ${f(wid)} 0 0Z`;

const ROOT: Point = [366, 334];

interface Layer {
  count: number;
  from: number;
  to: number;
  scale: number;
  width: number;
  fill: string;
}

const primaryLength = (u: number) => lerp(238, 152, u ** 0.8);

const Wing = ({ ids }: { ids: Record<string, string> }) => {
  const layers: Layer[] = [
    { count: 9, from: -64, to: 50, scale: 1, width: 54, fill: ids.featherGold },
    { count: 8, from: -59, to: 45, scale: 0.68, width: 46, fill: ids.featherRed },
    { count: 7, from: -54, to: 40, scale: 0.42, width: 38, fill: ids.featherGreen },
  ];
  return (
    <g className="art-wing" style={{ transformOrigin: `${ROOT[0]}px ${ROOT[1]}px` }}>
      {layers.map((layer) =>
        range(layer.count).map((i) => {
          const u = i / (layer.count - 1);
          const len = primaryLength(u) * layer.scale;
          const angle = lerp(layer.from, layer.to, u);
          return (
            <g key={`${layer.fill}-${i}`} transform={`translate(${ROOT[0]} ${ROOT[1]}) rotate(${f(angle)})`}>
              <path d={featherPath(len, layer.width / 2)} fill={`url(#${layer.fill})`} stroke={OUTLINE} strokeWidth="1.400" />
              <path d={`M6 0H${f(len * 0.9)}`} stroke={OUTLINE} strokeWidth="0.900" opacity="0.55" />
            </g>
          );
        }),
      )}
      <circle cx={ROOT[0] + 14} cy={ROOT[1] + 2} r="20" fill={`url(#${ids.gold})`} stroke={OUTLINE} strokeWidth="1.600" />
      <circle className="art-gem" cx={ROOT[0] + 14} cy={ROOT[1] + 2} r="8" fill={`url(#${ids.emerald})`} stroke={OUTLINE} strokeWidth="1" />
    </g>
  );
};

const Mirror = ({ children }: { children: React.ReactNode }) => (
  <>
    {children}
    <g transform="translate(600 0) scale(-1 1)">{children}</g>
  </>
);

interface GarudazhwarProps extends SVGProps<SVGSVGElement> {
  title?: string;
}

export const Garudazhwar = ({ title, ...props }: GarudazhwarProps) => {
  const uid = useId().replace(/:/g, '');
  const ids = {
    gold: `${uid}gold`,
    goldH: `${uid}goldh`,
    skin: `${uid}skin`,
    silk: `${uid}silk`,
    arch: `${uid}arch`,
    aura: `${uid}aura`,
    flame: `${uid}flame`,
    ruby: `${uid}ruby`,
    emerald: `${uid}emerald`,
    pearl: `${uid}pearl`,
    featherGold: `${uid}fg`,
    featherRed: `${uid}fr`,
    featherGreen: `${uid}fe`,
    pleat: `${uid}pleat`,
    dots: `${uid}dots`,
  };
  const gold = `url(#${ids.gold})`;
  const goldH = `url(#${ids.goldH})`;
  const skin = `url(#${ids.skin})`;
  const ruby = `url(#${ids.ruby})`;
  const emerald = `url(#${ids.emerald})`;
  const pearl = `url(#${ids.pearl})`;

  const archFlames = range(27).map((i) => {
    const theta = lerp(184, 356, i / 26) * (Math.PI / 180);
    const x = 300 + 248 * Math.cos(theta);
    const y = 430 + 392 * Math.sin(theta);
    const angle = (Math.atan2(Math.sin(theta) / 392, Math.cos(theta) / 248) * 180) / Math.PI;
    return { x, y, angle };
  });
  const legFlames = range(7).map((i) => 462 + i * 44);
  const coins = range(15).map((i) => quad([238, 328], [300, 434], [362, 328], (i + 0.5) / 15));
  const pearls = range(37).map((i) => quad([228, 332], [300, 528], [372, 332], i / 36));
  const garland = range(27).map((i) => cubic([258, 312], [204, 404], [212, 566], [300, 640], i / 26));
  const garlandTone = ['#fffdf5', '#fffdf5', '#c8102e', '#fffdf5', '#2e7d32'];
  const tiers: { d: string; edge: [Point, Point, Point] }[] = [
    { d: 'M256 186C254 160 262 150 300 148C338 150 346 160 344 186Q300 172 256 186Z', edge: [[256, 186], [300, 172], [344, 186]] },
    { d: 'M266 151C266 128 276 120 300 118C324 120 334 128 334 151Q300 142 266 151Z', edge: [[266, 151], [300, 142], [334, 151]] },
    { d: 'M276 121C276 100 284 94 300 92C316 94 324 100 324 121Q300 113 276 121Z', edge: [[276, 121], [300, 113], [324, 121]] },
    { d: 'M284 95C284 78 290 72 300 70C310 72 316 78 316 95Q300 88 284 95Z', edge: [[284, 95], [300, 88], [316, 95]] },
  ];
  const gems: { x: number; y: number; rx: number; ry: number; fill: string }[] = [
    { x: 300, y: 165, rx: 8, ry: 10, fill: ruby },
    { x: 276, y: 170, rx: 5, ry: 6, fill: emerald },
    { x: 324, y: 170, rx: 5, ry: 6, fill: emerald },
    { x: 300, y: 135, rx: 6.500, ry: 8, fill: emerald },
    { x: 282, y: 139, rx: 4, ry: 5, fill: ruby },
    { x: 318, y: 139, rx: 4, ry: 5, fill: ruby },
    { x: 300, y: 106, rx: 5.500, ry: 7, fill: ruby },
    { x: 300, y: 82, rx: 4.500, ry: 5.500, fill: emerald },
    { x: 272, y: 193, rx: 4, ry: 4, fill: ruby },
    { x: 300, y: 189, rx: 4.500, ry: 4.500, fill: emerald },
    { x: 328, y: 193, rx: 4, ry: 4, fill: ruby },
  ];

  return (
    <svg viewBox="0 0 600 800" {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })} {...props}>
      <defs>
        <pattern id={ids.dots} width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="14" cy="14" r="1.500" fill="#f3dc8f" opacity="0.4" />
          <circle cx="0" cy="0" r="1" fill="#f3dc8f" opacity="0.3" />
          <circle cx="28" cy="28" r="1" fill="#f3dc8f" opacity="0.3" />
        </pattern>
        <linearGradient id={ids.gold} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3b8" />
          <stop offset="0.45" stopColor="#e9bd45" />
          <stop offset="1" stopColor="#b0811f" />
        </linearGradient>
        <linearGradient id={ids.goldH} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a8791c" />
          <stop offset="0.3" stopColor="#f3dc8f" />
          <stop offset="0.5" stopColor="#fff6cf" />
          <stop offset="0.72" stopColor="#e2b33c" />
          <stop offset="1" stopColor="#a8791c" />
        </linearGradient>
        <radialGradient id={ids.skin} cx="0.42" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#f7d29a" />
          <stop offset="0.55" stopColor="#e0a55c" />
          <stop offset="1" stopColor="#b97730" />
        </radialGradient>
        <linearGradient id={ids.silk} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7d0a1b" />
          <stop offset="0.3" stopColor="#d2203a" />
          <stop offset="0.5" stopColor="#ea5266" />
          <stop offset="0.72" stopColor="#c8102e" />
          <stop offset="1" stopColor="#7d0a1b" />
        </linearGradient>
        <linearGradient id={ids.pleat} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c8641a" />
          <stop offset="0.5" stopColor="#ffd27a" />
          <stop offset="1" stopColor="#c8641a" />
        </linearGradient>
        <radialGradient id={ids.arch} cx="0.5" cy="0.42" r="0.7">
          <stop offset="0" stopColor="#a31f1f" />
          <stop offset="0.6" stopColor="#6b1212" />
          <stop offset="1" stopColor="#3b0a0a" />
        </radialGradient>
        <radialGradient id={ids.aura}>
          <stop offset="0" stopColor="#ffdf8a" stopOpacity="0.75" />
          <stop offset="0.5" stopColor="#ffb347" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={ids.flame} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e8751a" />
          <stop offset="1" stopColor="#ffe08a" />
        </linearGradient>
        <radialGradient id={ids.ruby} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffb0bb" />
          <stop offset="0.45" stopColor="#d21436" />
          <stop offset="1" stopColor="#6b0716" />
        </radialGradient>
        <radialGradient id={ids.emerald} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#b6f5bd" />
          <stop offset="0.45" stopColor="#2e8f37" />
          <stop offset="1" stopColor="#0f3d14" />
        </radialGradient>
        <radialGradient id={ids.pearl} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d9cdb0" />
        </radialGradient>
        <linearGradient id={ids.featherGold} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5f12" />
          <stop offset="0.5" stopColor="#dba935" />
          <stop offset="1" stopColor="#f6dc86" />
        </linearGradient>
        <linearGradient id={ids.featherRed} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6b0716" />
          <stop offset="0.55" stopColor="#c8102e" />
          <stop offset="0.84" stopColor="#e8751a" />
          <stop offset="1" stopColor="#f3dc8f" />
        </linearGradient>
        <linearGradient id={ids.featherGreen} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0f3d14" />
          <stop offset="0.55" stopColor="#2e7d32" />
          <stop offset="0.84" stopColor="#7fc86e" />
          <stop offset="1" stopColor="#f3dc8f" />
        </linearGradient>
      </defs>

      <circle className="art-aura" cx="300" cy="330" r="330" fill={`url(#${ids.aura})`} />

      <path d="M82 772V430A218 362 0 0 1 518 430V772Z" fill={`url(#${ids.arch})`} />
      <path d="M82 772V430A218 362 0 0 1 518 430V772Z" fill={`url(#${ids.dots})`} />
      {archFlames.map((flame) => (
        <path
          key={flame.angle}
          d="M-2 -11C10 -10 17 -6 30 -3C22 0 20 3 14 5C16 8 8 11 -2 11Z"
          transform={`translate(${f(flame.x)} ${f(flame.y)}) rotate(${f(flame.angle)})`}
          fill={`url(#${ids.flame})`}
          stroke={OUTLINE}
          strokeWidth="1.200"
        />
      ))}
      <Mirror>
        {legFlames.map((y) => (
          <path key={y} d="M-2 -11C10 -10 17 -6 30 -3C22 0 20 3 14 5C16 8 8 11 -2 11Z" transform={`translate(548 ${y})`} fill={`url(#${ids.flame})`} stroke={OUTLINE} strokeWidth="1.200" />
        ))}
      </Mirror>
      <path d="M52 772V430A248 392 0 0 1 548 430V772H518V430A218 362 0 0 0 82 430V772Z" fill={goldH} stroke={OUTLINE} strokeWidth="2" />
      <path d="M67 772V430A233 377 0 0 1 533 430V772" fill="none" stroke={OUTLINE} strokeWidth="1" strokeDasharray="2 9" strokeLinecap="round" opacity="0.7" />

      <Mirror>
        <Wing ids={ids} />
      </Mirror>

      <g style={{ filter: 'drop-shadow(0 4px 5px rgb(20 4 4 / 0.55))' }}>
      <path d="M150 760H450L466 786H134Z" fill={goldH} stroke={OUTLINE} strokeWidth="2" />
      <ellipse cx="300" cy="742" rx="152" ry="20" fill="#8f6a1c" stroke={OUTLINE} strokeWidth="2" />
      {range(11).map((i) => {
        const x = 300 + (i - 5) * 27;
        return <path key={x} d={`M${x - 15} 742C${x - 12} 758 ${x - 4} 768 ${x} 772C${x + 4} 768 ${x + 12} 758 ${x + 15} 742Z`} fill="#f2b3bd" stroke={OUTLINE} strokeWidth="1.300" />;
      })}
      <ellipse cx="300" cy="738" rx="146" ry="16" fill={gold} stroke={OUTLINE} strokeWidth="1.600" />

      <Mirror>
        <path d="M318 700H348V708C342 718 366 724 384 722C392 720 390 713 382 711C372 709 356 706 350 698Z" fill={skin} stroke={OUTLINE} strokeWidth="1.600" />
        <path d="M368 714V721M376 714V721M360 712V719" stroke={OUTLINE} strokeWidth="0.900" opacity="0.6" />
      </Mirror>

      <path d="M236 474H364C378 540 386 630 380 702H220C214 630 222 540 236 474Z" fill={`url(#${ids.silk})`} stroke={OUTLINE} strokeWidth="2" />
      <Mirror>
        <path d="M344 484C352 560 358 632 356 698M324 482C330 560 336 632 338 698M360 496C368 570 372 640 370 698" fill="none" stroke="#6b0716" strokeWidth="1.300" opacity="0.7" />
      </Mirror>
      <path d="M286 476H314L328 702H272Z" fill={`url(#${ids.pleat})`} stroke={OUTLINE} strokeWidth="1.600" />
      <path d="M293 478 286 700M300 478V700M307 478 314 700" stroke="#9a4a10" strokeWidth="1.100" opacity="0.8" />
      <path d="M220 684H380V702H220Z" fill={goldH} stroke={OUTLINE} strokeWidth="1.600" />
      {range(11).map((i) => (
        <path key={i} d={`M${228 + i * 14.400} 693l5 -5 5 5 -5 5Z`} fill="#c8102e" stroke={OUTLINE} strokeWidth="0.600" />
      ))}
      <Mirror>
        <rect x="316" y="692" width="36" height="9" rx="4.500" fill={gold} stroke={OUTLINE} strokeWidth="1.300" />
      </Mirror>

      <path d="M204 334C204 314 244 308 276 306H324C356 308 396 314 396 334C398 384 378 432 364 478H236C222 432 202 384 204 334Z" fill={skin} stroke={OUTLINE} strokeWidth="2" />
      <Mirror>
        <path d="M306 366Q326 380 352 364" fill="none" stroke="#9c5f22" strokeWidth="1.600" strokeLinecap="round" opacity="0.6" />
      </Mirror>
      <path d="M296 448Q300 454 304 448" fill="none" stroke="#9c5f22" strokeWidth="1.600" strokeLinecap="round" />

      <path d="M232 464Q300 476 368 464V487Q300 499 232 487Z" fill={gold} stroke={OUTLINE} strokeWidth="1.800" />
      {range(9).map((i) => (
        <circle key={i} cx={244 + i * 14} cy={497 - Math.abs(i - 4) * 1.300} r="3.200" fill={gold} stroke={OUTLINE} strokeWidth="0.800" />
      ))}
      <circle cx="300" cy="481" r="13" fill={gold} stroke={OUTLINE} strokeWidth="1.400" />
      <ellipse className="art-gem" cx="300" cy="481" rx="8" ry="7" fill={ruby} stroke={OUTLINE} strokeWidth="0.900" />
      <Mirror>
        <circle cx="338" cy="476" r="4.500" fill={emerald} stroke={OUTLINE} strokeWidth="0.800" />
      </Mirror>

      <path d="M352 318C342 382 292 432 250 470" fill="none" stroke={OUTLINE} strokeWidth="9" strokeLinecap="round" />
      <path d="M352 318C342 382 292 432 250 470" fill="none" stroke="#2e7d32" strokeWidth="6.400" strokeLinecap="round" />
      <path d="M352 318C342 382 292 432 250 470" fill="none" stroke="#b6f5bd" strokeWidth="6.400" strokeDasharray="1.500 7" opacity="0.75" />
      <path d="M344 312L356 302L364 316L352 324Z" fill="#2e7d32" stroke={OUTLINE} strokeWidth="1.300" />
      <circle cx="355" cy="311" r="1.600" fill="#ffdf8a" />
      <path d="M358 303l3 -7m-3 7 6 -4" stroke="#c8102e" strokeWidth="1.200" strokeLinecap="round" />

      {pearls.map(([x, y], i) => (
        <circle key={i} cx={f(x)} cy={f(y)} r="3.300" fill={pearl} stroke={OUTLINE} strokeWidth="0.600" />
      ))}
      <path d="M300 430C308 438 308 450 300 458C292 450 292 438 300 430Z" fill={gold} stroke={OUTLINE} strokeWidth="1.200" />
      <circle className="art-gem" cx="300" cy="445" r="4.200" fill={ruby} />
      {coins.map(([x, y], i) => (
        <g key={i}>
          <circle cx={f(x)} cy={f(y)} r="6.800" fill={gold} stroke={OUTLINE} strokeWidth="1" />
          <circle cx={f(x)} cy={f(y)} r="3.200" fill="none" stroke="#8a6412" strokeWidth="0.800" />
        </g>
      ))}

      <Mirror>
        {garland.map(([x, y], i) => (
          <g key={i}>
            <circle cx={f(600 - x)} cy={f(y)} r="9.500" fill={garlandTone[i % 5]} stroke={OUTLINE} strokeWidth="0.900" />
            <circle cx={f(600 - x - 2)} cy={f(y - 2)} r="3" fill="#ffffff" opacity="0.35" />
          </g>
        ))}
      </Mirror>
      <circle cx="300" cy="642" r="12" fill="#c8102e" stroke={OUTLINE} strokeWidth="1.100" />
      <path d="M294 652 290 676M300 654V680M306 652 310 676" stroke="#2e7d32" strokeWidth="3" strokeLinecap="round" />

      <Mirror>
        <path d="M386 334L410 436" stroke={OUTLINE} strokeWidth="50" strokeLinecap="round" />
        <path d="M410 436L328 406" stroke={OUTLINE} strokeWidth="40" strokeLinecap="round" />
        <path d="M386 334L410 436" stroke="#e0a55c" strokeWidth="46" strokeLinecap="round" />
        <path d="M410 436L328 406" stroke="#e0a55c" strokeWidth="36" strokeLinecap="round" />
        <path d="M380 340L399 424" stroke="#f7d29a" strokeWidth="9" strokeLinecap="round" opacity="0.32" />
        <path d="M400 426L338 403" stroke="#f7d29a" strokeWidth="7" strokeLinecap="round" opacity="0.32" />
        <path d="M371 392L423 379" stroke={OUTLINE} strokeWidth="15" strokeLinecap="round" />
        <path d="M371 392L423 379" stroke="#e9bd45" strokeWidth="11.500" strokeLinecap="round" />
        <path d="M397 386C392 372 396 362 403 356C408 364 409 374 403 384Z" fill={gold} stroke={OUTLINE} strokeWidth="1.300" />
        <circle className="art-gem" cx="400" cy="371" r="3.600" fill={emerald} />
        <path d="M348 426L357 400" stroke={OUTLINE} strokeWidth="10" strokeLinecap="round" />
        <path d="M348 426L357 400" stroke="#e9bd45" strokeWidth="7" strokeLinecap="round" />
        <path d="M337 422L346 396" stroke={OUTLINE} strokeWidth="8" strokeLinecap="round" />
        <path d="M337 422L346 396" stroke="#f3dc8f" strokeWidth="5" strokeLinecap="round" />
      </Mirror>

      <path d="M284 420C279 392 288 362 300 338C312 362 321 392 316 420C310 427 290 427 284 420Z" fill={skin} stroke={OUTLINE} strokeWidth="2" />
      <path d="M300 346V422" stroke={OUTLINE} strokeWidth="1.500" />
      <Mirror>
        <path d="M307 356C311 372 313 392 311 410M313 372C316 386 317 400 315 414" fill="none" stroke="#9c5f22" strokeWidth="1.100" opacity="0.7" />
        <path d="M300 392C306 386 310 390 309 398" fill="none" stroke={OUTLINE} strokeWidth="1.300" strokeLinecap="round" />
      </Mirror>

      <Mirror>
        <path d="M350 230C362 280 356 312 338 324L322 300L328 250Z" fill="#1c0f08" />
      </Mirror>
      <path d="M278 284H322V314C310 323 290 323 278 314Z" fill="#cf9148" stroke={OUTLINE} strokeWidth="1.800" />
      <path d="M262 316Q300 338 338 316" fill="none" stroke={OUTLINE} strokeWidth="13" strokeLinecap="round" />
      <path d="M262 316Q300 338 338 316" fill="none" stroke="#e9bd45" strokeWidth="9.500" strokeLinecap="round" />
      {range(5).map((i) => {
        const [x, y] = quad([262, 316], [300, 338], [338, 316], (i + 0.5) / 5);
        return <circle key={i} className="art-gem" cx={f(x)} cy={f(y)} r="3.400" fill={i % 2 ? emerald : ruby} stroke={OUTLINE} strokeWidth="0.600" />;
      })}

      <Mirror>
        <path d="M348 232C356 230 358 248 350 258L344 254Z" fill="#d79850" stroke={OUTLINE} strokeWidth="1.500" />
        <circle cx="354" cy="268" r="12.500" fill={gold} stroke={OUTLINE} strokeWidth="1.500" />
        <circle className="art-gem" cx="354" cy="268" r="5.500" fill={ruby} stroke={OUTLINE} strokeWidth="0.700" />
        <circle cx="354" cy="285" r="3.600" fill={pearl} stroke={OUTLINE} strokeWidth="0.700" />
      </Mirror>

      <path d="M256 226C256 196 276 184 300 184C324 184 344 196 344 226C344 262 326 288 300 294C274 288 256 262 256 226Z" fill={skin} stroke={OUTLINE} strokeWidth="2" />
      <Mirror>
        <path d="M304 222C314 211 332 212 342 222" fill="none" stroke="#1c0f08" strokeWidth="3.200" strokeLinecap="round" />
        <path d="M306 238C314 227 330 227 338 238C330 246 314 246 306 238Z" fill="#fffdf5" stroke={OUTLINE} strokeWidth="1" />
        <circle cx="321" cy="237.500" r="6.800" fill="#3a1a08" />
        <circle cx="321" cy="237.500" r="3" fill="#0a0503" />
        <circle cx="323" cy="235" r="1.600" fill="#ffffff" />
        <path d="M304 238C314 224 330 224 340 238L347 240" fill="none" stroke="#1c0f08" strokeWidth="2.400" strokeLinecap="round" />
        <path d="M303 281C312 276 322 281 330 276C334 273 336 270 334 267" fill="none" stroke="#1c0f08" strokeWidth="2" strokeLinecap="round" />
      </Mirror>

      <path d="M291 196V212A9 9 0 0 0 309 212V196" fill="none" stroke="#b9a57c" strokeWidth="6.200" strokeLinecap="round" />
      <path d="M291 196V212A9 9 0 0 0 309 212V196" fill="none" stroke="#fffdf5" strokeWidth="4.600" strokeLinecap="round" />
      <path d="M300 217V200" stroke="#c8102e" strokeWidth="3.400" strokeLinecap="round" />

      <path d="M295 228C293 244 288 256 290 263C293 269 297 266 300 277C303 266 307 269 310 263C312 256 307 244 305 228Z" fill="#ecb468" stroke={OUTLINE} strokeWidth="1.700" strokeLinejoin="round" />
      <path d="M300 231V264" stroke="#ffe7b4" strokeWidth="2.400" strokeLinecap="round" />
      <path d="M288 285Q300 294 312 285Q300 289 288 285Z" fill="#b5312a" stroke={OUTLINE} strokeWidth="1" />

      <Mirror>
        <path d="M350 196C368 186 374 204 364 222C356 214 350 208 348 200Z" fill={gold} stroke={OUTLINE} strokeWidth="1.500" />
      </Mirror>
      <path d="M250 186Q300 172 350 186V201Q300 188 250 201Z" fill={gold} stroke={OUTLINE} strokeWidth="1.800" />
      {tiers.map((tier) => (
        <g key={tier.d}>
          <path d={tier.d} fill={gold} stroke={OUTLINE} strokeWidth="1.800" />
          {range(9).map((i) => {
            const [x, y] = quad(tier.edge[0], tier.edge[1], tier.edge[2], (i + 0.5) / 9);
            return <circle key={i} cx={f(x)} cy={f(y - 3.500)} r="2.200" fill={pearl} stroke={OUTLINE} strokeWidth="0.500" />;
          })}
        </g>
      ))}
      <path d="M291 72C290 58 296 52 298 44L300 18L302 44C304 52 310 58 309 72Q300 67 291 72Z" fill={gold} stroke={OUTLINE} strokeWidth="1.600" />
      <circle cx="300" cy="15" r="4.500" fill={gold} stroke={OUTLINE} strokeWidth="1.200" />
      {gems.map((gem, i) => (
        <ellipse key={`${gem.x}-${gem.y}`} className="art-gem" style={{ animationDelay: `${(i % 5) * -0.55}s` }} cx={gem.x} cy={gem.y} rx={gem.rx} ry={gem.ry} fill={gem.fill} stroke={OUTLINE} strokeWidth="0.900" />
      ))}
      </g>
    </svg>
  );
};
