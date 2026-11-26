export type ChakraTone = 'gold' | 'ink';

interface ChakraColors {
  rim: string;
  flame: string;
  spoke: string;
  hub: string;
  gem: string;
}

const TONES: Record<ChakraTone, ChakraColors> = {
  gold: { rim: '#d4af37', flame: '#f7a13c', spoke: '#f3dc8f', hub: '#a8832a', gem: '#c8102e' },
  ink: { rim: '#8a5a14', flame: '#c8641a', spoke: '#a8832a', hub: '#8a5a14', gem: '#c8102e' },
};

const BLADES = 16;
const STEP = 360 / BLADES;
const FLAME = 'M46.4 9.600C46.600 5.600 48.400 2.600 51.600 0.800C50.800 3.600 51.800 6.400 53.600 9.600Z';
const SPOKE = 'M50 36C53.200 28 53.200 19 50 11C46.800 19 46.800 28 50 36Z';
const PETAL = 'M50 46C52.600 43 52.600 41 50 38.500C47.400 41 47.400 43 50 46Z';

const ring = (count: number, step: number, offset: number, body: (angle: number) => string) =>
  Array.from({ length: count }, (_, i) => body(offset + i * step)).join('');

export const chakraSvg = (tone: ChakraTone) => {
  const c = TONES[tone];
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">`,
    ring(BLADES, STEP, 0, (a) => `<path d="${FLAME}" fill="${c.flame}" transform="rotate(${a} 50 50)"/>`),
    `<circle cx="50" cy="50" r="46" fill="none" stroke="${c.flame}" stroke-width="0.6" opacity="0.55"/>`,
    `<circle cx="50" cy="50" r="41" fill="none" stroke="${c.rim}" stroke-width="2.6"/>`,
    `<circle cx="50" cy="50" r="37" fill="none" stroke="${c.rim}" stroke-width="0.8" opacity="0.7"/>`,
    ring(8, 45, 0, (a) => `<path d="${SPOKE}" fill="${c.spoke}" stroke="${c.rim}" stroke-width="0.5" transform="rotate(${a} 50 50)"/>`),
    ring(8, 45, STEP, (a) => `<path d="M50 35V12" stroke="${c.rim}" stroke-width="1.3" stroke-linecap="round" transform="rotate(${a} 50 50)"/>`),
    `<circle cx="50" cy="50" r="14" fill="${c.hub}" stroke="${c.rim}" stroke-width="1.4"/>`,
    ring(8, 45, 0, (a) => `<path d="${PETAL}" fill="${c.spoke}" transform="rotate(${a} 50 50)"/>`),
    `<circle cx="50" cy="50" r="3.2" fill="${c.gem}"/>`,
    `</svg>`,
  ].join('');
};

const cache = new Map<ChakraTone, string>();

export const chakraDataUri = (tone: ChakraTone) => {
  if (!cache.has(tone)) cache.set(tone, `data:image/svg+xml,${encodeURIComponent(chakraSvg(tone))}`);
  return cache.get(tone)!;
};

export const installChakra = () => {
  const root = document.documentElement.style;
  root.setProperty('--chakra-gold', `url("${chakraDataUri('gold')}")`);
  root.setProperty('--chakra-ink', `url("${chakraDataUri('ink')}")`);
};
