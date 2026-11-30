export type Lang = 'en' | 'ta';
export type ViewMode = 'month' | 'week' | 'tamil';

export type EventType =
  | 'Brahmotsavam'
  | 'Ekadasi'
  | 'Garuda Sevai'
  | 'Vaikunta Ekadasi'
  | 'Teppotsavam'
  | 'Rathotsavam'
  | 'Pavitrotsavam'
  | 'Thirunakshatram'
  | 'Festival'
  | 'Other';

export type IndexEvent = [id: string, templeId: string | null, type: EventType, titleEn: string, titleTa: string, major: number];

export interface DayEntry {
  d: string;
  m: string;
  tm: string;
  tmt: string;
  td: number;
  n: string;
  nt: string;
  t: string;
  u: number;
  ek: number;
  pa: string;
  po: number;
  am: number;
  tv: number;
  tn: number;
  mj: number;
  tp: number;
  tags: string[];
  e: IndexEvent[];
  c?: number;
}

export interface MonthMeta {
  month_id: string;
  name_en: string;
  name_ta: string;
  start: string;
  end: string;
  days: number;
  varusham_en: string;
  varusham_ta: string;
  lunar: string;
  lunar_ta: string;
  subtitle_en: string;
  subtitle_ta: string;
  calc?: boolean;
}

export interface TempleLore {
  title_en: string;
  title_ta: string;
  info_en: string;
  info_ta: string;
  did_you_know_en: string;
  did_you_know_ta: string;
  and_also_en: string;
  and_also_ta: string;
  lore_en: string;
  lore_ta: string;
}

export interface MonthDetail extends MonthMeta {
  body_en: string;
  body_ta: string;
  divya_desam: {
    name: string;
    name_ta: string;
    near: string;
    near_ta: string;
    perumal_en: string;
    perumal_ta: string;
    thayar_en: string;
    thayar_ta: string;
    mangalasasanam_en: string;
    mangalasasanam_ta: string;
    body_en: string;
    body_ta: string;
  };
  temples: Record<string, TempleLore>;
  through: { title_en: string; title_ta: string; dates: string; body_en: string; body_ta: string }[];
  azhwars: { date: string; name_en: string; name_ta: string; star_en: string; star_ta: string }[];
}

export interface CalendarEvent {
  event_id: string;
  temple_id: string | null;
  date: string;
  tamil_date: { month: string; month_ta: string; day: number };
  tithi: string;
  nakshatram: string;
  event_type: EventType;
  title_en: string;
  title_ta: string;
  description_en: string;
  description_ta: string;
  schedule: { time: string; activity: string }[];
  vahanam: string;
  live_stream_url: string;
  major: boolean;
  location: string;
  location_ta?: string;
  source: string;
}

export interface DayDetail {
  date: string;
  month_id: string;
  note_en: string;
  note_ta: string;
  parana: string;
  parana_note_en: string;
  parana_note_ta: string;
  tags: string[];
  thiruppavai: number;
}

export interface TempleImage {
  url: string;
  credit: string;
  source_url: string;
  srcset?: { w: number; url: string }[];
  width?: number;
  height?: number;
  blur?: string;
  title?: string;
}

export interface Temple {
  temple_id: string;
  name_en: string;
  name_ta: string;
  moolavar: string;
  moolavar_ta: string;
  thayar: string;
  thayar_ta: string;
  divya_desam: boolean;
  divya_desam_no: number | null;
  mangalasasanam: string;
  mangalasasanam_ta: string;
  about_en: string;
  about_ta: string;
  location: {
    town: string;
    town_ta: string;
    district: string;
    state: string;
    lat: number | null;
    lng: number | null;
  };
  deity_image: TempleImage;
  gallery: TempleImage[];
  daily_pooja_timings: { time: string; activity: string; activity_ta?: string }[];
  timings_source: string;
  official_website: string;
  wikipedia_url: string;
}

export interface CalendarPage {
  key: string;
  kind: ViewMode;
  title_en: string;
  title_ta: string;
  sub_en: string;
  sub_ta: string;
  month_id: string | null;
  start: string;
  end: string;
  cells: (string | null)[];
  rows: number;
}

export interface Filters {
  scope: 'all' | 'divya';
  state: string;
  type: string;
}
