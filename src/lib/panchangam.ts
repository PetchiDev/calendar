import { CHENNAI, sunTimes } from './sun';
import { centuries, moonLongitude, norm, sunLongitude, sunriseMs } from './tithi';

const NAKSHATRA_SPAN = 360 / 27;

export const ayanamsa = (t: number) => 23.85319 + 1.39689 * t + 0.000308 * t * t;

export const siderealMoon = (ms: number) => {
  const t = centuries(ms);
  return norm(moonLongitude(t) - ayanamsa(t));
};

export const siderealSun = (ms: number) => {
  const t = centuries(ms);
  return norm(sunLongitude(t) - ayanamsa(t));
};

export const nakshatraIndexAt = (ms: number) => Math.floor(siderealMoon(ms) / NAKSHATRA_SPAN);

export const sunriseNakshatra = (iso: string) => nakshatraIndexAt(sunriseMs(iso));

export const sunsetMs = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d) - CHENNAI.tz * 3600000 + sunTimes(iso).sunset * 60000;
};

export const solarMonthIndex = (iso: string) => Math.floor(siderealSun(sunsetMs(iso)) / 30);
