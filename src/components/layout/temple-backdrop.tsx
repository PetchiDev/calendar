import type { CSSProperties } from 'react';

export const BACKDROP_CREDIT = {
  label: 'Sri Ranganathaswamy Temple, Srirangam',
  credit: 'Rupesh Maurya · CC BY-SA 4.0 · Wikimedia Commons',
  href: 'https://commons.wikimedia.org/wiki/File:Ranganathaswamy_temple_tiruchirappalli.jpg',
};

export const TempleBackdrop = ({ hero }: { hero: boolean }) => (
  <div className="temple-backdrop" aria-hidden="true" style={hero ? undefined : ({ '--dawn': 0 } as CSSProperties)}>
    <img
      src="/images/temples/srirangam/g1-1200.webp"
      srcSet="/images/temples/srirangam/g1-800.webp 800w, /images/temples/srirangam/g1-1200.webp 1200w"
      sizes="100vw"
      alt=""
      decoding="async"
    />
  </div>
);
