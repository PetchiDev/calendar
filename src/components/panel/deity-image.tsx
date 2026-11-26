import { useState } from 'react';
import { useT } from '@/lib/i18n';
import { TempleEmblem } from '@/components/ui/temple-emblem';
import type { Temple, TempleImage } from '@/lib/types';

const srcSetOf = (image: TempleImage) => image.srcset?.map((s) => `${s.url} ${s.w}w`).join(', ');

export const LazyPicture = ({ image, alt, sizes, className }: { image: TempleImage; alt: string; sizes: string; className?: string }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-surface ${className ?? ''}`} style={image.blur ? { backgroundImage: `url(${image.blur})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>
      <img
        src={image.url}
        srcSet={srcSetOf(image)}
        sizes={sizes}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
};

export const ImageCredit = ({ image }: { image: TempleImage }) => {
  const t = useT();
  if (!image.credit) return null;
  return (
    <p className="mt-1 text-[0.68rem] leading-snug text-muted">
      {t('imageCredit')}: {image.source_url ? <a href={image.source_url} target="_blank" rel="noreferrer noopener" className="underline decoration-gold/50 underline-offset-2 hover:text-gold-light">{image.credit}</a> : image.credit}
    </p>
  );
};

export const DeityImage = ({ temple, name }: { temple: Temple; name: string }) => {
  const t = useT();
  const image = temple.deity_image;
  if (!image.url) {
    return (
      <figure>
        <TempleEmblem className="mx-auto h-44 w-auto" label={name} />
        <figcaption className="mt-1 text-center text-[0.68rem] text-muted">{t('deityPending')}</figcaption>
      </figure>
    );
  }
  return (
    <figure>
      <div style={{ aspectRatio: image.width && image.height ? `${image.width} / ${image.height}` : '4 / 5' }}>
        <LazyPicture
          image={image}
          alt={name}
          sizes="(max-width: 768px) 90vw, 440px"
          className={`h-full w-full border-2 border-gold/60 shadow-[0_0_28px_rgb(242_210_122/0.25)] ${image.width && image.height && image.width > image.height ? 'rounded-2xl' : 'rounded-t-[999px] rounded-b-2xl'}`}
        />
      </div>
      <figcaption>
        <ImageCredit image={image} />
      </figcaption>
    </figure>
  );
};
