import type { EventType, Lang } from './types';
import { dayOfMonth, monthOf, weekdayIndex, yearOf } from './date-utils';

export const WEEKDAYS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const WEEKDAYS_FULL_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const WEEKDAYS_TA = ['திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி', 'ஞாயிறு'];
export const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MONTHS_SHORT_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_TA = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];

const TITHI_TA: Record<string, string> = {
  Prathamai: 'பிரதமை',
  Dvitiyai: 'துவிதியை',
  Tritiyai: 'திருதியை',
  Chaturthi: 'சதுர்த்தி',
  Panchami: 'பஞ்சமி',
  Shashti: 'சஷ்டி',
  Saptami: 'சப்தமி',
  Ashtami: 'அஷ்டமி',
  Navami: 'நவமி',
  Dasami: 'தசமி',
  Ekadasi: 'ஏகாதசி',
  Dvadasi: 'துவாதசி',
  Trayodasi: 'திரயோதசி',
  Chaturdasi: 'சதுர்த்தசி',
  Pournami: 'பௌர்ணமி',
  Amavasai: 'அமாவாசை',
};

export const EVENT_TYPE_TA: Record<EventType, string> = {
  Brahmotsavam: 'பிரம்மோற்சவம்',
  Ekadasi: 'ஏகாதசி',
  'Garuda Sevai': 'கருட சேவை',
  'Vaikunta Ekadasi': 'வைகுண்ட ஏகாதசி',
  Teppotsavam: 'தெப்போற்சவம்',
  Rathotsavam: 'ரதோற்சவம்',
  Pavitrotsavam: 'பவித்ரோற்சவம்',
  Thirunakshatram: 'திருநட்சத்திரம்',
  Festival: 'திருவிழா',
  Other: 'பிற உற்சவங்கள்',
};

export const STATE_TA: Record<string, string> = {
  'Tamil Nadu': 'தமிழ்நாடு',
  Kerala: 'கேரளா',
  'Andhra Pradesh': 'ஆந்திரப் பிரதேசம்',
  Karnataka: 'கர்நாடகா',
  'North India': 'வட இந்தியா',
  Nepal: 'நேபாளம்',
};

const TAG_TA: Record<string, string> = {
  'Thai Velli': 'தை வெள்ளி',
  'Adi Velli': 'ஆடி வெள்ளி',
  'Purattasi Sani': 'புரட்டாசி சனி',
};

const VAHANAM_TA: [string, string][] = [
  ['Pedda Sesha', 'பெத்த சேஷ'],
  ['Chinna Sesha', 'சின்ன சேஷ'],
  ['Muthyapu Pandiri', 'முத்யப்பு பந்திரி'],
  ['Hamsa', 'ஹம்ச'],
  ['Simha', 'சிம்ம'],
  ['Kalpavruksha', 'கல்பவிருட்ச'],
  ['Sarvabhoopala', 'சர்வபூபால'],
  ['Mohini', 'மோகினி'],
  ['Garuda Seva', 'கருட சேவை'],
  ['Hanumantha', 'ஹனுமந்த'],
  ['Gaja', 'கஜ'],
  ['Surya Prabhai', 'சூரிய பிரபை'],
  ['Surya Prabha', 'சூரிய பிரபை'],
  ['Chandra Prabha', 'சந்திர பிரபை'],
  ['Aswa', 'அஸ்வ'],
  ['Vahanam', 'வாகனம்'],
];

const TITHI_INDEX: Record<string, number> = {
  Prathamai: 1,
  Dvitiyai: 2,
  Tritiyai: 3,
  Chaturthi: 4,
  Panchami: 5,
  Shashti: 6,
  Saptami: 7,
  Ashtami: 8,
  Navami: 9,
  Dasami: 10,
  Ekadasi: 11,
  Dvadasi: 12,
  Trayodasi: 13,
  Chaturdasi: 14,
};

export const moonPhaseOf = (tithi: string) => {
  if (tithi === 'Pournami') return 15;
  if (tithi === 'Amavasai') return 0;
  const [paksha, name] = tithi.split(' ');
  const n = TITHI_INDEX[name] ?? 0;
  return paksha === 'K' ? 15 + n : n;
};

export const tagLabel = (tag: string, lang: Lang) => (lang === 'ta' ? (TAG_TA[tag] ?? tag) : tag);

export const vahanamLabel = (value: string, lang: Lang) => {
  if (lang === 'en') return value;
  return VAHANAM_TA.reduce((text, [en, ta]) => text.replaceAll(en, ta), value);
};

export const tithiLabel = (tithi: string, lang: Lang) => {
  const [paksha, name] = tithi.includes(' ') ? tithi.split(' ') : ['', tithi];
  if (lang === 'ta') {
    const prefix = paksha === 'S' ? 'வளர்பிறை ' : paksha === 'K' ? 'தேய்பிறை ' : '';
    return `${prefix}${TITHI_TA[name] ?? name}`;
  }
  const prefix = paksha === 'S' ? 'Shukla ' : paksha === 'K' ? 'Krishna ' : '';
  return `${prefix}${name}`;
};

export const longDate = (iso: string, lang: Lang) => {
  const w = weekdayIndex(iso);
  const d = dayOfMonth(iso);
  const m = monthOf(iso);
  const y = yearOf(iso);
  return lang === 'ta'
    ? `${WEEKDAYS_TA[w]}, ${d} ${MONTHS_TA[m]} ${y}`
    : `${WEEKDAYS_FULL_EN[w]}, ${d} ${MONTHS_EN[m]} ${y}`;
};

export const shortDate = (iso: string, lang: Lang) => {
  const d = dayOfMonth(iso);
  const m = monthOf(iso);
  return lang === 'ta' ? `${d} ${MONTHS_TA[m]}` : `${d} ${MONTHS_SHORT_EN[m]}`;
};

const dayPart = (hour: number, part: string) => {
  if (part === 'AM') return hour === 12 || hour < 4 ? 'அதிகாலை' : 'காலை';
  if (hour === 12) return 'நண்பகல்';
  if (hour < 4) return 'பிற்பகல்';
  if (hour < 7) return 'மாலை';
  return 'இரவு';
};

export const localizeDateText = (text: string, lang: Lang) => {
  if (lang === 'en') return text;
  let out = text;
  MONTHS_SHORT_EN.forEach((m, i) => {
    out = out.replace(new RegExp(`\\b${m}\\b`, 'g'), MONTHS_TA[i]);
  });
  WEEKDAYS_EN.forEach((w, i) => {
    out = out.replace(new RegExp(`\\b${w}\\b`, 'g'), WEEKDAYS_TA[i]);
  });
  return out
    .replace(/(\d{1,2})(:\d{2})? (AM|PM)/g, (_, h: string, m: string | undefined, part: string) => `${dayPart(Number(h), part)} ${h}${m ?? ''}`)
    .replace(/\bFast\b/g, 'விரதம்')
    .replace(/\bParana\b/g, 'பாரணை');
};

export const scheduleLabel = (activity: string, lang: Lang) => {
  if (lang === 'en') return activity;
  if (activity === 'Parana') return 'பாரணை';
  if (activity === 'Ekadasi tithi') return 'ஏகாதசி திதி';
  return activity;
};
