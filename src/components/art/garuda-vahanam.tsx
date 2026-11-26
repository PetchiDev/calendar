interface GarudaVahanamProps {
  alt: string;
  className?: string;
  eager?: boolean;
  sizes?: string;
}

export const GarudaVahanam = ({ alt, className, eager, sizes = '(max-width: 1023px) 340px, 440px' }: GarudaVahanamProps) => (
  <div className={`garuda-vahanam ${className ?? ''}`}>
    <img
      src="/images/art/vishnu-garuda-748.webp"
      srcSet="/images/art/vishnu-garuda-374.webp 374w, /images/art/vishnu-garuda-748.webp 748w"
      sizes={sizes}
      width={748}
      height={1082}
      alt={alt}
      decoding="async"
      loading={eager ? 'eager' : 'lazy'}
    />
  </div>
);
