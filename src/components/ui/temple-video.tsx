import { useEffect, useRef, useState } from 'react';
import manifest from '@/data/video-manifest.json';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

interface VideoEntry {
  poster: string;
  webm: string;
  mp4: string;
  mobile: string;
}

const scenes = manifest.scenes as Record<string, VideoEntry | undefined>;

const slowNetwork = () => {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(connection?.saveData) || /(^|-)(2g|3g)$/.test(connection?.effectiveType ?? '');
};

export const TempleVideo = ({ scene, className }: { scene: string; className?: string }) => {
  const entry = scenes[scene];
  const holder = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!holder.current) return undefined;
    const io = new IntersectionObserver(([hit]) => hit.isIntersecting && setNear(true), { rootMargin: '200px' });
    io.observe(holder.current);
    return () => io.disconnect();
  }, []);

  if (!entry) return null;
  const still = reduced || failed || slowNetwork();
  const mobile = window.innerWidth < 768;

  return (
    <div ref={holder} className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ''}`} aria-hidden="true">
      {still || !near ? (
        <img src={entry.poster} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
      ) : (
        <video autoPlay muted loop playsInline preload="metadata" poster={entry.poster} onError={() => setFailed(true)} className="h-full w-full object-cover">
          {mobile ? null : <source src={entry.webm} type="video/webm" />}
          <source src={mobile ? entry.mobile : entry.mp4} type="video/mp4" />
        </video>
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-[#3b0a0a]/45 via-[#3b0a0a]/55 to-[#260707]/80" />
    </div>
  );
};
