const RAD = Math.PI / 180;

export interface Place {
  lat: number;
  lng: number;
  tz: number;
}

export const CHENNAI: Place = { lat: 13.0827, lng: 80.2707, tz: 5.5 };

const RAHU = [8, 2, 7, 5, 6, 4, 3];
const YAMA = [5, 4, 3, 2, 1, 7, 6];
const KULIGAI = [7, 6, 5, 4, 3, 2, 1];

const solar = (dayOfYear: number, utcHour: number, place: Place) => {
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (utcHour - 12) / 24);
  const equation = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const declination =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const lat = place.lat * RAD;
  const hourAngle = Math.acos(Math.cos(90.833 * RAD) / (Math.cos(lat) * Math.cos(declination)) - Math.tan(lat) * Math.tan(declination)) / RAD;
  return {
    rise: 720 - 4 * (place.lng + hourAngle) - equation + place.tz * 60,
    set: 720 - 4 * (place.lng - hourAngle) - equation + place.tz * 60,
  };
};

export const sunTimes = (iso: string, place: Place = CHENNAI) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dayOfYear = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000) + 1;
  return { sunrise: solar(dayOfYear, 0.6, place).rise, sunset: solar(dayOfYear, 12.4, place).set };
};

export const dayWindows = (iso: string, place: Place = CHENNAI) => {
  const [y, m, d] = iso.split('-').map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const { sunrise, sunset } = sunTimes(iso, place);
  const part = (sunset - sunrise) / 8;
  const span = (n: number): [number, number] => [sunrise + (n - 1) * part, sunrise + n * part];
  return { sunrise, sunset, rahu: span(RAHU[weekday]), yama: span(YAMA[weekday]), kuligai: span(KULIGAI[weekday]) };
};

export const clock = (minutes: number) => {
  const total = Math.round(minutes);
  const h24 = Math.floor(total / 60) % 24;
  const mm = String(total % 60).padStart(2, '0');
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mm} ${h24 < 12 ? 'AM' : 'PM'}`;
};

export const clockRange = ([from, to]: [number, number]) => `${clock(from)} – ${clock(to)}`;
