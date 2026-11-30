import { useState } from 'react';
import audioManifest from '@/data/audio-manifest.json';
import { VERSES, type Verse, type VerseKind } from '@/data/slokas';
import { useT, type UiKey } from '@/lib/i18n';
import { scrollToId } from '@/lib/scroll';
import { useCalendarStore } from '@/store/use-calendar-store';
import { PageShell } from '@/components/layout/page-shell';
import { Nityanusandhanam } from '@/components/slokas/nityanusandhanam';

const tracks = audioManifest.tracks as Record<string, string | undefined>;
const hasAudio = Object.keys(tracks).length > 0;

const keepDanda = (text: string) => text.replace(/ (\|\|?)/g, ' $1');

const KINDS: { value: VerseKind | 'all'; label: UiKey }[] = [
  { value: 'all', label: 'allLabel' },
  { value: 'thaniyan', label: 'slThaniyan' },
  { value: 'pasuram', label: 'slPasuram' },
  { value: 'sloka', label: 'slSloka' },
];

const VerseCard = ({ verse }: { verse: Verse }) => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const ta = lang === 'ta';
  const [copied, setCopied] = useState(false);
  const track = tracks[verse.id];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(verse.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <li className="olai flex min-w-0 flex-col p-5 [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-bold leading-tight text-[#5a1c08]">{ta ? verse.titleTa : verse.title}</h2>
          <p className="text-xs opacity-80">{ta ? verse.sourceTa : verse.source}</p>
        </div>
        <button type="button" onClick={copy} className="min-h-[32px] rounded-full bg-maroon px-3 py-1.5 text-xs font-semibold text-gold-light transition-colors hover:bg-surface-2" aria-live="polite">
          {copied ? t('slCopied') : t('slCopy')}
        </button>
      </div>
      <p className="verse mt-4 text-[#3b0a0a]" lang="ta">
        {keepDanda(verse.text)}
      </p>
      {verse.roman ? (
        <p className="mt-3 whitespace-pre-line text-sm italic leading-relaxed opacity-85" lang="sa-Latn">
          {keepDanda(verse.roman)}
        </p>
      ) : null}
      <div className="mt-4 border-t border-[#9b6a2a]/40 pt-3">
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a3a0c]">{t('slMeaning')}</h3>
        <p className="mt-1 text-sm leading-relaxed">{ta ? verse.meaningTa : verse.meaning}</p>
      </div>
      {track ? (
        <div className="mt-4">
          <p className="mb-1 text-xs font-semibold text-[#7a3a0c]">{t('slListen')}</p>
          <audio controls preload="none" src={track} className="w-full" />
        </div>
      ) : null}
    </li>
  );
};

export default function SlokasPage() {
  const t = useT();
  const [kind, setKind] = useState<VerseKind | 'all'>('all');
  const rows = VERSES.filter((verse) => kind === 'all' || verse.kind === kind);

  return (
    <PageShell title={t('slTitle')} lead={t('slLead')}>
      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label={t('slKind')}>
        {KINDS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={kind === item.value}
            onClick={() => setKind(item.value)}
            className={`btn-chip ${kind === item.value ? 'border-gold bg-gradient-to-b from-gold-light to-gold font-semibold text-night' : ''}`}
          >
            {t(item.label)}
          </button>
        ))}
        <button type="button" onClick={() => scrollToId('nityanusandhanam')} className="btn-chip border-gold/70 text-gold-light">
          {t('nyJump')} ↓
        </button>
      </div>
      <ul className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {rows.map((verse) => (
          <VerseCard key={verse.id} verse={verse} />
        ))}
      </ul>
      <Nityanusandhanam />
      <div className="mx-auto mt-8 max-w-2xl space-y-1 text-center text-xs leading-relaxed text-muted">
        <p>{t('slReview')}</p>
        {hasAudio ? null : <p>{t('slAudioNone')}</p>}
      </div>
    </PageShell>
  );
}
