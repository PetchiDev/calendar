import { templeMap } from '@/lib/calendar-data';
import { pick, useT } from '@/lib/i18n';
import { localizeDateText, shortDate } from '@/lib/tamil-date';
import { useCalendarStore } from '@/store/use-calendar-store';
import type { MonthDetail } from '@/lib/types';
import { ImageCredit, LazyPicture } from './deity-image';

const TEMPLE_ORDER = ['srirangam', 'kanchi', 'tirumala'];

const Lore = ({ label, text }: { label: string; text: string }) =>
  text ? (
    <div className="rounded-lg border-l-2 border-gold/60 bg-night/40 px-3 py-2">
      <h5 className="text-[0.66rem] uppercase tracking-[0.16em] text-gold-light/80">{label}</h5>
      <p className="mt-0.5 text-sm leading-relaxed text-ink/90">{text}</p>
    </div>
  ) : null;

export const MonthStory = ({ month }: { month: MonthDetail }) => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const selectDate = useCalendarStore((s) => s.selectDate);
  const dd = month.divya_desam;

  return (
    <div className="space-y-5 p-3 pb-6">
      <section>
        <h3 className="font-display text-lg leading-snug text-gold-light">{pick(month, 'subtitle', lang)}</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink/90">{pick(month, 'body', lang)}</p>
      </section>

      <section className="rounded-2xl border border-gold/35 bg-surface/80 p-4">
        <h4 className="text-[0.68rem] uppercase tracking-[0.18em] text-gold-light/80">{t('divyaOfMonth')}</h4>
        <p className="mt-1 font-display text-lg leading-snug">{lang === 'ta' ? dd.name_ta || dd.name : dd.name}</p>
        <p className="text-xs text-muted">{lang === 'ta' ? dd.near_ta || dd.near : dd.near}</p>
        <dl className="mt-3 space-y-2 text-sm">
          <div>
            <dt className="text-gold-light/80">{t('moolavar')}</dt>
            <dd>{pick(dd, 'perumal', lang)}</dd>
          </div>
          <div>
            <dt className="text-gold-light/80">{t('thayar')}</dt>
            <dd>{pick(dd, 'thayar', lang)}</dd>
          </div>
          <div>
            <dt className="text-gold-light/80">{t('mangalasasanam')}</dt>
            <dd>{pick(dd, 'mangalasasanam', lang)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-sm leading-relaxed text-ink/90">{pick(dd, 'body', lang)}</p>
      </section>

      {TEMPLE_ORDER.map((key) => {
        const card = month.temples[key];
        const temple = templeMap.get(key);
        if (!card) return null;
        return (
          <section key={key} className="rounded-2xl border border-gold/25 bg-surface/70 p-4">
            <div className="flex gap-3">
              {temple?.deity_image.url ? (
                <div className="w-20 shrink-0">
                  <LazyPicture image={temple.deity_image} alt={lang === 'ta' ? temple.name_ta : temple.name_en} sizes="90px" className="aspect-[4/5] rounded-t-full rounded-b-lg border border-gold/50" />
                </div>
              ) : null}
              <div className="min-w-0">
                <h4 className="font-display text-base leading-snug text-gold-light">{pick(card, 'title', lang)}</h4>
                <p className="mt-1 text-xs leading-snug text-muted">{pick(card, 'info', lang)}</p>
              </div>
            </div>
            {temple?.deity_image.url ? <ImageCredit image={temple.deity_image} /> : null}
            <div className="mt-3 space-y-2">
              <Lore label={t('didYouKnow')} text={pick(card, 'did_you_know', lang)} />
              <Lore label={t('andAlso')} text={pick(card, 'and_also', lang)} />
              <Lore label={t('templeLore')} text={pick(card, 'lore', lang)} />
            </div>
          </section>
        );
      })}

      {month.through.length ? (
        <section>
          <h4 className="mb-2 text-[0.68rem] uppercase tracking-[0.18em] text-gold-light/80">{t('throughMonth')}</h4>
          <ul className="space-y-2">
            {month.through.map((item) => (
              <li key={item.title_en} className="rounded-lg bg-night/40 p-3 text-sm">
                <p className="font-semibold">
                  {pick(item, 'title', lang)} <span className="text-xs font-normal text-muted">{localizeDateText(item.dates, lang)}</span>
                </p>
                <p className="mt-0.5 leading-relaxed text-ink/85">{pick(item, 'body', lang)}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {month.azhwars.length ? (
        <section>
          <h4 className="mb-2 text-[0.68rem] uppercase tracking-[0.18em] text-gold-light/80">{t('azhwarsAcharyas')}</h4>
          <ul className="space-y-1">
            {month.azhwars.map((a) => (
              <li key={`${a.date}-${a.name_en}`}>
                <button type="button" onClick={() => selectDate(a.date)} className="flex w-full items-baseline gap-3 rounded-lg p-2 text-left text-sm transition-colors hover:bg-megha/25">
                  <span className="w-14 shrink-0 text-xs text-gold-light">{shortDate(a.date, lang)}</span>
                  <span>
                    <span className="font-semibold">{pick(a, 'name', lang)}</span> <span className="text-xs text-muted">{pick(a, 'star', lang)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
};
