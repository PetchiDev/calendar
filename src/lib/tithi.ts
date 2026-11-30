import bookWindows from '@/data/ekadasi-windows.json';
import { CHENNAI, sunTimes } from './sun';
import { MONTHS_SHORT_EN, WEEKDAYS_EN } from './tamil-date';

const RAD = Math.PI / 180;
const DAY_MS = 86400000;
const IST_MS = 5.5 * 3600000;
const DELTA_T_DAYS = 70 / 86400;
const SYNODIC_RATE = 12.1907;
const BOOK_WINDOWS = bookWindows as [number, number][];
const BOOK_TOLERANCE_MS = 4 * 60000;
const MINUTE_BIAS_MS = 15000;
const NAMES = ['Prathamai', 'Dvitiyai', 'Tritiyai', 'Chaturthi', 'Panchami', 'Shashti', 'Saptami', 'Ashtami', 'Navami', 'Dasami', 'Ekadasi', 'Dvadasi', 'Trayodasi', 'Chaturdasi'];

const MOON_TERMS: [number, number, number, number, number][] = [
  [0, 0, 1, 0, 6288774],
  [2, 0, -1, 0, 1274027],
  [2, 0, 0, 0, 658314],
  [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116],
  [0, 0, 0, 2, -114332],
  [2, 0, -2, 0, 58793],
  [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322],
  [2, -1, 0, 0, 45758],
  [0, 1, -1, 0, -40923],
  [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383],
  [2, 0, 0, -2, 15327],
  [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675],
  [0, 0, 3, 0, 10034],
  [4, 0, -2, 0, 8548],
  [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766],
  [1, 0, -1, 0, -5163],
  [1, 1, 0, 0, 4987],
  [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994],
  [4, 0, 0, 0, 3861],
  [2, 0, -3, 0, 3665],
  [0, 1, -2, 0, -2689],
  [2, 0, -1, 2, -2602],
  [2, -1, -2, 0, 2390],
  [1, 0, 1, 0, -2348],
  [2, -2, 0, 0, 2236],
  [0, 1, 2, 0, -2120],
  [0, 2, 0, 0, -2069],
  [2, -2, -1, 0, 2048],
  [2, 0, 1, -2, -1773],
  [2, 0, 0, 2, -1595],
  [4, -1, -1, 0, 1215],
  [0, 0, 2, 2, -1110],
  [3, 0, -1, 0, -892],
  [2, 1, 1, 0, -810],
  [4, -1, -2, 0, 759],
  [0, 2, -1, 0, -713],
  [2, 2, -1, 0, -700],
  [2, 1, -2, 0, 691],
  [2, -1, 0, -2, 596],
  [4, 0, 1, 0, 549],
  [0, 0, 4, 0, 537],
  [4, -1, 0, 0, 520],
  [1, 0, -2, 0, -487],
  [2, 1, 0, -2, -399],
  [0, 0, 2, -2, -381],
  [1, 1, 1, 0, 351],
  [3, 0, -2, 0, -340],
  [4, 0, -3, 0, 330],
  [2, -1, 2, 0, 327],
  [0, 2, 1, 0, -323],
  [1, 1, -1, 0, 299],
  [2, 0, 3, 0, 294],
];

export const norm = (deg: number) => ((deg % 360) + 360) % 360;

export const centuries = (ms: number) => (ms / DAY_MS + 2440587.5 + DELTA_T_DAYS - 2451545) / 36525;

export const moonLongitude = (t: number) => {
  const lp = 218.3164477 + 481267.88123421 * t - 0.0015786 * t * t + (t * t * t) / 538841 - (t * t * t * t) / 65194000;
  const d = 297.8501921 + 445267.1114034 * t - 0.0018819 * t * t + (t * t * t) / 545868 - (t * t * t * t) / 113065000;
  const m = 357.5291092 + 35999.0502909 * t - 0.0001536 * t * t + (t * t * t) / 24490000;
  const mp = 134.9633964 + 477198.8675055 * t + 0.0087414 * t * t + (t * t * t) / 69699 - (t * t * t * t) / 14712000;
  const f = 93.272095 + 483202.0175233 * t - 0.0036539 * t * t - (t * t * t) / 3526000 + (t * t * t * t) / 863310000;
  const e = 1 - 0.002516 * t - 0.0000074 * t * t;
  let sum = 3958 * Math.sin((119.75 + 131.849 * t) * RAD) + 1962 * Math.sin((lp - f) * RAD) + 318 * Math.sin((53.09 + 479264.29 * t) * RAD);
  for (const [cd, cm, cmp, cf, amp] of MOON_TERMS) {
    const fade = cm === 0 ? 1 : Math.abs(cm) === 1 ? e : e * e;
    sum += amp * fade * Math.sin((cd * d + cm * m + cmp * mp + cf * f) * RAD);
  }
  return lp + sum / 1000000;
};

export const sunLongitude = (t: number) => {
  const l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t;
  const m = (357.52911 + 35999.05029 * t - 0.0001537 * t * t) * RAD;
  const centre = (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(m) + (0.019993 - 0.000101 * t) * Math.sin(2 * m) + 0.000289 * Math.sin(3 * m);
  return l0 + centre - 0.00569;
};

export const elongation = (ms: number) => {
  const t = centuries(ms);
  return norm(moonLongitude(t) - sunLongitude(t));
};

const crossing = (target: number, near: number) => {
  let ms = near;
  for (let i = 0; i < 8; i += 1) {
    const gap = ((target - elongation(ms) + 540) % 360) - 180;
    ms += (gap / SYNODIC_RATE) * DAY_MS;
    if (Math.abs(gap) < 0.00002) break;
  }
  return ms;
};

export interface TithiSpan {
  index: number;
  start: number;
  end: number;
}

export const tithiAt = (ms: number): TithiSpan => {
  const index = Math.floor(elongation(ms) / 12);
  return { index, start: crossing(index * 12, ms), end: crossing((index + 1) * 12, ms) };
};

export const sunriseMs = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d) - CHENNAI.tz * 3600000 + sunTimes(iso).sunrise * 60000;
};

export const sunriseTithi = (iso: string) => tithiAt(sunriseMs(iso));

const minute = (ms: number) => Math.floor((ms - MINUTE_BIAS_MS) / 60000) * 60000;

export const dayTithi = (iso: string, sourceName: string): TithiSpan => {
  const atSunrise = sunriseTithi(iso);
  const named = [atSunrise, tithiAt(atSunrise.start - 60000), tithiAt(atSunrise.end + 60000)].find((span) => tithiName(span.index) === sourceName) ?? atSunrise;
  const book = BOOK_WINDOWS.find(([start, end]) => Math.abs(start - named.start) < BOOK_TOLERANCE_MS && Math.abs(end - named.end) < BOOK_TOLERANCE_MS);
  return book ? { index: named.index, start: book[0], end: book[1] } : { index: named.index, start: minute(named.start), end: minute(named.end) };
};

export const tithiName = (index: number) => {
  const i = ((index % 30) + 30) % 30;
  if (i === 14) return 'Pournami';
  if (i === 29) return 'Amavasai';
  return i < 15 ? `S ${NAMES[i]}` : `K ${NAMES[i - 15]}`;
};

export const istStamp = (ms: number) => {
  const date = new Date(ms + IST_MS);
  const h24 = date.getUTCHours();
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const weekday = WEEKDAYS_EN[(date.getUTCDay() + 6) % 7];
  return `${weekday} ${date.getUTCDate()} ${MONTHS_SHORT_EN[date.getUTCMonth()]} ${h12}:${String(date.getUTCMinutes()).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
};

export const tithiWindow = (span: TithiSpan) => `${istStamp(span.start)} → ${istStamp(span.end)}`;
