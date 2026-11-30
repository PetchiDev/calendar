import { Fragment, useEffect, useRef, useState } from 'react';
import * as Collapsible from '@radix-ui/react-collapsible';
import indexData from '@/data/nityanusandhanam-index.json';
import { useT } from '@/lib/i18n';
import { loadNityaSections, type NityaBlock, type NityaIndexEntry, type NityaSection } from '@/lib/nityanusandhanam';
import { scrollToEl } from '@/lib/scroll';
import { useCalendarStore } from '@/store/use-calendar-store';
import { ChevronIcon } from '@/components/ui/icons';

const INDEX = indexData as NityaIndexEntry[];
const PAUSE = '⋆';
const SOURCE_URL = 'https://www.prapatti.com';

type LoadState = { status: 'loading' } | { status: 'failed' } | { status: 'ready'; section: NityaSection };

const Line = ({ text }: { text: string }) => {
  if (!text) return <span className="block h-3" aria-hidden="true" />;
  const parts = text.split(PAUSE);
  return (
    <span className="nitya-line block">
      {parts.map((part, index) => (
        <Fragment key={index}>
          {part}
          {index < parts.length - 1 ? <span className="nitya-pause">{PAUSE}</span> : null}
        </Fragment>
      ))}
    </span>
  );
};

const Block = ({ block }: { block: NityaBlock }) => {
  if (block.kind === 'heading') {
    return (
      <p className="nitya-text mt-5 text-center text-base font-bold text-[#7a3a0c] first:mt-0" lang="ta-Latn">
        {block.lines.join(' ')}
      </p>
    );
  }
  if (block.kind === 'closing') {
    return (
      <p className="nitya-text mt-6 text-center font-bold text-[#5a1c08]" lang="ta-Latn">
        {`॥ ${block.lines.join(' ')} ॥`}
      </p>
    );
  }
  return (
    <div className="mt-4 flex items-start gap-3 border-t border-[#9b6a2a]/30 pt-4 first:mt-0 first:border-t-0 first:pt-0">
      <p className="nitya-text min-w-0 flex-1 text-[#3b0a0a]" lang={block.lang === 'sa' ? 'sa-Latn' : 'ta-Latn'}>
        {block.lines.map((line, index) => (
          <Line key={index} text={line} />
        ))}
      </p>
      {block.n || block.marked ? (
        <span className="mt-1 flex shrink-0 items-center gap-1 text-[#7a3a0c]">
          {block.marked ? (
            <span className="text-sm font-bold" aria-hidden="true">
              ‡
            </span>
          ) : null}
          {block.n ? <span className="grid h-7 min-w-7 place-items-center rounded-full bg-maroon px-1.5 text-xs font-semibold text-gold-light">{block.n}</span> : null}
        </span>
      ) : null}
    </div>
  );
};

const SectionBody = ({ id }: { id: string }) => {
  const t = useT();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setState({ status: 'loading' });
    loadNityaSections()
      .then((sections) => {
        const section = sections.get(id);
        if (alive) setState(section ? { status: 'ready', section } : { status: 'failed' });
      })
      .catch(() => {
        if (alive) setState({ status: 'failed' });
      });
    return () => {
      alive = false;
    };
  }, [id, attempt]);

  if (state.status === 'loading') {
    return (
      <div className="space-y-3 p-5" role="status" aria-label={t('nyLoading')}>
        {[70, 92, 64, 85].map((width) => (
          <span key={width} className="block h-4 animate-pulse rounded bg-[#9b6a2a]/25" style={{ width: `${width}%` }} />
        ))}
      </div>
    );
  }
  if (state.status === 'failed') {
    return (
      <div className="p-5 text-center text-sm text-[#3b0a0a]" role="alert">
        <p>{t('nyFailed')}</p>
        <button type="button" onClick={() => setAttempt((n) => n + 1)} className="mt-3 min-h-[36px] rounded-full bg-maroon px-4 py-1.5 text-xs font-semibold text-gold-light">
          {t('nyRetry')}
        </button>
      </div>
    );
  }
  const { section } = state;
  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6">
      <p className="nitya-text text-center text-base text-[#7a3a0c]" lang="sa-Latn">
        {section.invocation.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
      <div className="mt-5">
        {section.blocks.map((block, index) => (
          <Block key={index} block={block} />
        ))}
      </div>
    </div>
  );
};

export const Nityanusandhanam = () => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const ta = lang === 'ta';
  const [openId, setOpenId] = useState<string | null>(null);
  const rows = useRef(new Map<string, HTMLLIElement>());

  useEffect(() => {
    if (!openId) return undefined;
    const raf = requestAnimationFrame(() => scrollToEl(rows.current.get(openId), true));
    return () => cancelAnimationFrame(raf);
  }, [openId]);

  return (
    <section id="nityanusandhanam" className="mt-12" aria-labelledby="nitya-title">
      <div className="text-center">
        <h2 id="nitya-title" className="text-gold-sheen font-display text-3xl font-bold leading-snug md:text-4xl">
          {t('nyTitle')}
        </h2>
        <div className="kolam-strip mx-auto mt-2 max-w-xs" aria-hidden="true" />
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-ink/90">{t('nyLead')}</p>
        <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-muted">{t('nyNote')}</p>
      </div>
      <ol className="mx-auto mt-6 grid max-w-4xl grid-cols-1 gap-2">
        {INDEX.map((entry, index) => {
          const open = openId === entry.id;
          return (
            <li
              key={entry.id}
              ref={(el) => {
                if (el) rows.current.set(entry.id, el);
                else rows.current.delete(entry.id);
              }}
            >
              <Collapsible.Root open={open} onOpenChange={(next) => setOpenId(next ? entry.id : null)} className={`overflow-hidden rounded-xl border transition-colors ${open ? 'border-gold bg-night/50' : 'border-gold/25 bg-night/35'}`}>
                <Collapsible.Trigger className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-surface-2/40 md:px-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-gold/50 text-sm font-semibold text-gold-light">{index + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className={`block font-bold leading-snug text-gold-light [overflow-wrap:anywhere] ${ta ? 'font-[family-name:var(--font-tamil)] text-base' : 'font-display text-xl capitalize'}`} lang={ta ? 'ta' : 'ta-Latn'}>
                      {ta ? entry.titleTa : entry.title}
                    </span>
                    <span className={`block text-xs text-ink/75 [overflow-wrap:anywhere] ${ta ? 'font-display text-sm' : 'font-[family-name:var(--font-tamil)]'}`} lang={ta ? 'ta-Latn' : 'ta'}>
                      {ta ? entry.title : entry.titleTa}
                    </span>
                  </span>
                  <span className="shrink-0 whitespace-nowrap text-xs text-muted">
                    {entry.verses} {t('nyVerses')}
                  </span>
                  <ChevronIcon dir={open ? 'down' : 'right'} className="h-4 w-4 shrink-0 text-gold-light" />
                </Collapsible.Trigger>
                <Collapsible.Content className="olai m-2 mt-0">{open ? <SectionBody id={entry.id} /> : null}</Collapsible.Content>
              </Collapsible.Root>
            </li>
          );
        })}
      </ol>
      <p className="mx-auto mt-5 max-w-2xl text-center text-xs leading-relaxed text-muted">
        {t('nyCredit')}{' '}
        <a href={SOURCE_URL} target="_blank" rel="noreferrer noopener" className="inline-block py-1.5 underline decoration-gold/50 underline-offset-2 hover:text-gold-light">
          prapatti.com
        </a>
      </p>
    </section>
  );
};
