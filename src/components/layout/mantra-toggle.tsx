import { useEffect, useRef, useState } from 'react';
import { useT } from '@/lib/i18n';
import { pauseMantra, playMantra } from '@/lib/mantra-audio';
import { readStore, writeStore } from '@/lib/scroll';

const KEY = 'svdp.mantra';

const savesData = () => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
const hasGesture = () => Boolean((navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } }).userActivation?.hasBeenActive);

export const MantraToggle = () => {
  const t = useT();
  const button = useRef<HTMLButtonElement>(null);
  const wanted = useRef(readStore('local', KEY) !== 'off');
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    let armed = false;
    let alive = true;

    const onGesture = (event: Event) => {
      if (!wanted.current || button.current?.contains(event.target as Node)) return;
      void attempt();
    };
    const disarm = () => {
      if (!armed) return;
      armed = false;
      window.removeEventListener('click', onGesture, true);
    };
    const arm = () => {
      if (armed) return;
      armed = true;
      window.addEventListener('click', onGesture, true);
    };
    const attempt = async () => {
      const ok = await playMantra();
      if (!alive) return;
      setPlaying(ok && wanted.current);
      if (!wanted.current) pauseMantra();
      if (ok) disarm();
      else arm();
    };
    const onVisibility = () => {
      if (document.hidden) {
        pauseMantra();
        setPlaying(false);
      } else if (wanted.current && hasGesture()) void attempt();
    };

    if (wanted.current && !savesData()) {
      if (hasGesture()) void attempt();
      else arm();
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      alive = false;
      disarm();
      document.removeEventListener('visibilitychange', onVisibility);
      pauseMantra();
    };
  }, []);

  const toggle = async () => {
    if (playing) {
      wanted.current = false;
      writeStore('local', KEY, 'off');
      pauseMantra();
      setPlaying(false);
      return;
    }
    wanted.current = true;
    writeStore('local', KEY, null);
    setPlaying(await playMantra());
  };

  const label = playing ? t('mantraPause') : t('mantraPlay');

  return (
    <button
      ref={button}
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={label}
      title={label}
      className={`btn-chip px-2.5 ${playing ? 'border-gold text-gold-light shadow-[0_0_12px_rgb(255_179_71/0.55)]' : 'text-ink/80'}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" fill="currentColor" fillOpacity="0.25" />
        {playing ? <path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11" /> : <path d="M16 9.500l5 5M21 9.500l-5 5" />}
      </svg>
    </button>
  );
};
