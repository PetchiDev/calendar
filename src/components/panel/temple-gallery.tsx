import type { TempleImage } from '@/lib/types';
import { ImageCredit, LazyPicture } from './deity-image';

const TempleGallery = ({ images, name }: { images: TempleImage[]; name: string }) => {
  if (!images.length) return null;
  return (
    <ul className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2" style={{ scrollbarWidth: 'thin' }} tabIndex={0} aria-label={name}>
      {images.map((image) => (
        <li key={image.url} className="w-[78%] shrink-0 snap-center">
          <LazyPicture image={image} alt={image.title?.replace(/^File:/, '').replace(/\.[a-z]+$/i, '') ?? name} sizes="(max-width: 768px) 75vw, 360px" className="aspect-[4/3] rounded-xl border border-gold/30" />
          <ImageCredit image={image} />
        </li>
      ))}
    </ul>
  );
};

export default TempleGallery;
