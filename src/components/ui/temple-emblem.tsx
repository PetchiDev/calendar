import { chakraDataUri } from '@/lib/chakra';

interface TempleEmblemProps {
  className?: string;
  label?: string;
}

export const TempleEmblem = ({ className, label }: TempleEmblemProps) => (
  <svg viewBox="0 0 200 240" className={className} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
    <path d="M100 6c56 0 84 40 84 88v140H16V94C16 46 44 6 100 6Z" fill="#4a1210" stroke="#d4af37" strokeWidth="4" />
    <path d="M100 18c48 0 72 34 72 78v126H28V96c0-44 24-78 72-78Z" fill="none" stroke="#d4af37" strokeOpacity="0.55" strokeWidth="1.500" />
    <g transform="translate(26 84)">
      <path d="M21 4C29 5 36 15 34 26C33 34 27 40 22 44C21 47 18 47 18 44C12 39 6 32 8 22C9 13 14 5 21 4Z" fill="#fffdf5" stroke="#a8832a" strokeWidth="1.200" />
      <path d="M24 22C29 24 30 32 24 38C22 34 21 26 24 22Z" fill="#f2c9a0" stroke="#a8832a" strokeWidth="0.800" />
    </g>
    <image href={chakraDataUri('gold')} x="130" y="84" width="46" height="46" />
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(62 54) scale(0.76)">
      <path d="M14 20H86L74 90Q50 82 26 90Z" fill="#fffdf5" stroke="#fffdf5" strokeWidth="4" />
      <circle cx="50" cy="108" r="8" fill="#fffdf5" />
      <path d="M50 8C51 26 56.500 46 56.500 60C56.500 68 53.500 72.500 50 72.500C46.500 72.500 43.500 68 43.500 60C43.500 46 49 26 50 8Z" fill="#e0364c" />
    </g>
    <path d="M78 176h44l9 26H69Z" fill="#7b5714" stroke="#f3dc8f" />
    <path d="M60 202h80v12H60Z" fill="#a8832a" stroke="#f3dc8f" />
  </svg>
);
