import { useMemo } from 'react';
import { ACHARYAS, ALWARS, SPLIT_NAMES, type Saint } from '@/data/alwars';
import { dayList } from '@/lib/calendar-data';
import { yearOf } from '@/lib/date-utils';
import { useT } from '@/lib/i18n';
import { shortDate } from '@/lib/tamil-date';
import { useCalendarStore } from '@/store/use-calendar-store';
import { Lotus } from '@/components/emblems/emblems';
import { PageShell } from '@/components/layout/page-shell';

interface StarDay {
  name: string;
  nameTa: string;
  dates: string[];
}

const buildStarDays = () => {
  const map = new Map<string, StarDay>();
  dayList.forEach((day) => {
    const stars = day.e.filter((event) => event[2] === 'Thirunakshatram');
    for (let i = 0; i < stars.length; i += 1) {
      const next = stars[i + 1];
      const joined = next && SPLIT_NAMES[stars[i][3]] === next[3];
      const key = stars[i][3];
      const entry = map.get(key) ?? { name: joined ? `${stars[i][3]} ${next[3]}` : stars[i][3], nameTa: joined ? `${stars[i][4]} ${next[4]}` : stars[i][4], dates: [] };
      entry.dates.push(day.d);
      map.set(key, entry);
      if (joined) i += 1;
    }
  });
  return map;
};

const STAR_DAYS = buildStarDays();
const FEATURED = new Set([...ALWARS, ...ACHARYAS].map((saint) => saint.match));

const DateChips = ({ dates }: { dates: string[] }) => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const today = useCalendarStore((s) => s.todayIso);
  const selectDate = useCalendarStore((s) => s.selectDate);
  if (dates.length === 0) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold text-[#7a3a0c]">{t('azInCalendar')}</span>
      {dates.map((iso) => (
        <button
          key={iso}
          type="button"
          onClick={() => selectDate(iso)}
          className={`min-h-[32px] rounded-full bg-maroon px-3 py-1.5 text-xs font-semibold text-gold-light transition-colors hover:bg-surface-2 ${iso < today ? 'opacity-70' : ''}`}
        >
          {shortDate(iso, lang)} {yearOf(iso)}
        </button>
      ))}
    </div>
  );
};

const SaintCard = ({ saint, index }: { saint: Saint; index?: number }) => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const ta = lang === 'ta';
  const total = saint.works?.reduce((sum, work) => sum + (work.count ?? 0), 0) ?? 0;
  return (
    <li className="olai flex min-w-0 flex-col p-4 [overflow-wrap:anywhere]">
      <div className="flex items-start gap-3">
        {index ? (
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-gold-deep bg-maroon font-display text-lg font-bold text-gold-light" aria-hidden="true">
            {index}
          </span>
        ) : (
          <Lotus className="mt-1 h-7 w-auto shrink-0" />
        )}
        <div className="min-w-0">
          <h3 className="font-display text-xl font-bold leading-tight text-[#5a1c08] sm:text-2xl">{ta ? saint.nameTa : saint.name}</h3>
          <p className="text-xs opacity-80" lang={ta ? 'en' : 'ta'}>
            {ta ? saint.name : saint.nameTa}
          </p>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed">{ta ? saint.aboutTa : saint.about}</p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="font-semibold text-[#7a3a0c]">{t('azBorn')}</dt>
        <dd>{ta ? saint.placeTa : saint.place}</dd>
        <dt className="font-semibold text-[#7a3a0c]">{t('azStar')}</dt>
        <dd>{ta ? saint.starTa : saint.star}</dd>
      </dl>
      {saint.works ? (
        <div className="mt-3">
          <p className="text-sm font-semibold text-[#7a3a0c]">
            {t('azWorks')}
            {total > 0 ? (
              <span className="font-normal opacity-80">
                {' '}
                · {total} {t('azPasurams')}
              </span>
            ) : null}
          </p>
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {saint.works.map((work) => (
              <li key={work.en} className="rounded-full border border-[#9b6a2a]/70 px-2.5 py-0.5 text-xs">
                {ta ? work.ta : work.en}
                {work.count ? <span className="opacity-70"> · {work.count}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="mt-auto">
        <DateChips dates={STAR_DAYS.get(saint.match)?.dates ?? []} />
      </div>
    </li>
  );
};

export default function AlwarsPage() {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const others = useMemo(() => [...STAR_DAYS.entries()].filter(([key]) => !FEATURED.has(key)).map(([, value]) => value), []);

  return (
    <PageShell title={t('azTitle')} lead={t('azLead')}>
      <section aria-labelledby="az-twelve">
        <h2 id="az-twelve" className="text-gold-sheen font-display text-3xl font-bold">
          {t('azTwelve')}
        </h2>
        <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ALWARS.map((saint, i) => (
            <SaintCard key={saint.id} saint={saint} index={i + 1} />
          ))}
        </ol>
      </section>

      <section className="mt-12" aria-labelledby="az-acharyas">
        <h2 id="az-acharyas" className="text-gold-sheen font-display text-3xl font-bold">
          {t('azAcharyas')}
        </h2>
        <ul className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ACHARYAS.map((saint) => (
            <SaintCard key={saint.id} saint={saint} />
          ))}
        </ul>
      </section>

      <section className="mt-12" aria-labelledby="az-others">
        <h2 id="az-others" className="text-gold-sheen font-display text-3xl font-bold">
          {t('azOthers')}
        </h2>
        <p className="mt-1 text-sm text-muted">{t('azOthersNote')}</p>
        <ul className="silk mt-4 grid grid-cols-1 gap-x-6 gap-y-3 p-5 [overflow-wrap:anywhere] sm:grid-cols-2 xl:grid-cols-3">
          {others.map((item) => (
            <OtherRow key={item.name} item={item} ta={lang === 'ta'} />
          ))}
        </ul>
      </section>
    </PageShell>
  );
}

const OtherRow = ({ item, ta }: { item: StarDay; ta: boolean }) => {
  const lang = useCalendarStore((s) => s.lang);
  const selectDate = useCalendarStore((s) => s.selectDate);
  return (
    <li className="min-w-0 border-b border-gold/15 pb-2">
      <p className="font-semibold text-ink">{ta ? item.nameTa || item.name : item.name}</p>
      <p className="mt-1 flex flex-wrap gap-1.5">
        {item.dates.map((iso) => (
          <button key={iso} type="button" onClick={() => selectDate(iso)} className="min-h-[32px] rounded-full border border-gold/40 px-3 py-1.5 text-xs text-gold-light transition-colors hover:bg-surface-2">
            {shortDate(iso, lang)} {yearOf(iso)}
          </button>
        ))}
      </p>
    </li>
  );
};
