import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DIVYA_DESAMS, REGIONS, STATE_NAMES_TA, type RegionId } from '@/data/divya-desams';
import { dayList, temples } from '@/lib/calendar-data';
import { useT } from '@/lib/i18n';
import { useCalendarStore } from '@/store/use-calendar-store';
import { PageShell } from '@/components/layout/page-shell';

const TEMPLE_BY_NUMBER = new Map(temples.filter((temple) => temple.divya_desam_no).map((temple) => [temple.divya_desam_no as number, temple.temple_id]));
const TEMPLES_WITH_EVENTS = new Set(dayList.flatMap((day) => day.e.map((event) => event[1])));

export default function DivyaDesamsPage() {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const [region, setRegion] = useState<RegionId | 'all'>('all');
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return DIVYA_DESAMS.filter((item) => {
      if (region !== 'all' && item.region !== region) return false;
      if (!needle) return true;
      return [item.name, item.nameTa, item.place, item.state, item.perumal, item.thayar, String(item.no)].some((text) => text.toLowerCase().includes(needle));
    });
  }, [query, region]);

  const chips: { id: RegionId | 'all'; label: string; count: number }[] = [
    { id: 'all', label: t('allLabel'), count: DIVYA_DESAMS.length },
    ...REGIONS.map((item) => ({ id: item.id, label: lang === 'ta' ? item.ta : item.en, count: item.to - item.from + 1 })),
  ];

  return (
    <PageShell title={t('ddTitle')} lead={t('ddLead')}>
      <div className="silk p-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('ddRegion')}>
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              aria-pressed={region === chip.id}
              onClick={() => setRegion(chip.id)}
              className={`btn-chip ${region === chip.id ? 'border-gold bg-gradient-to-b from-gold-light to-gold font-semibold text-night' : ''}`}
            >
              {chip.label}
              <span className={`text-xs ${region === chip.id ? 'text-night/70' : 'text-muted'}`}>{chip.count}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('ddSearch')} aria-label={t('ddSearch')} className="field min-w-[12rem] flex-1" />
          <p className="text-xs text-muted" role="status">
            {rows.length} {t('ddCount')}
          </p>
        </div>
      </div>

      {rows.length === 0 ? <p className="mt-10 text-center text-muted">{t('noMatches')}</p> : null}

      <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((item) => {
          const templeId = TEMPLE_BY_NUMBER.get(item.no);
          const linked = templeId && TEMPLES_WITH_EVENTS.has(templeId);
          const state = lang === 'ta' ? (STATE_NAMES_TA[item.state] ?? item.state) : item.state;
          return (
            <li key={item.no} className="olai flex min-w-0 gap-3 p-3 [overflow-wrap:anywhere]">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-gold-deep bg-maroon font-display text-xl font-bold text-gold-light" aria-hidden="true">
                {item.no}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold leading-snug">
                  <span className="sr-only">{item.no}. </span>
                  {lang === 'ta' ? item.nameTa : item.name}
                </h2>
                <p className="text-xs opacity-80" lang={lang === 'ta' ? 'en' : 'ta'}>
                  {lang === 'ta' ? item.name : item.nameTa}
                </p>
                <p className="mt-1 text-sm">{item.state ? [item.place, state].filter(Boolean).join(' · ') : t('ddBeyond')}</p>
                <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-2 text-xs">
                  <dt className="font-semibold text-[#7a3a0c]">{t('ddPerumal')}</dt>
                  <dd>{item.perumal}</dd>
                  <dt className="font-semibold text-[#7a3a0c]">{t('ddThayar')}</dt>
                  <dd>{item.thayar}</dd>
                </dl>
                {linked ? (
                  <Link to={`/festivals?temple=${templeId}`} className="mt-2 inline-flex min-h-[32px] items-center rounded-full bg-maroon px-3 py-1.5 text-xs font-semibold text-gold-light transition-colors hover:bg-surface-2">
                    {t('ddInCalendar')}
                  </Link>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-muted">{t('ddSource')}</p>
    </PageShell>
  );
}
