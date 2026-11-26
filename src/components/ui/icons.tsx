import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base = (props: IconProps) => ({
  viewBox: '0 0 24 24',
  width: '1em',
  height: '1em',
  'aria-hidden': true,
  ...props,
});

export const LotusIcon = (props: IconProps) => (
  <svg {...base(props)} fill="none">
    <path d="M12 3c2.600 3 3.500 6 3.200 9.300C14.400 14.800 13.300 16.300 12 17c-1.300-.7-2.400-2.200-3.200-4.700C8.500 9 9.400 6 12 3Z" fill="#f2d27a" />
    <path d="M4.300 7.300c3 .6 5 2.300 6.200 4.900.5 1.700 1 3.300 1.500 4.800-3.200.5-6-.5-7.500-3.300-.8-2-.9-4.200-.2-6.400Z" fill="#d4a537" />
    <path d="M19.700 7.300c-3 .6-5 2.300-6.200 4.900-.5 1.700-1 3.300-1.500 4.800 3.200.5 6-.5 7.500-3.300.8-2 .9-4.200.2-6.400Z" fill="#d4a537" />
    <path d="M2 14c2.600-.2 5 .7 7 2.700l3 2.300-3 1.200c-3.300.3-6-1.500-7-6.200Z" fill="#b8871f" />
    <path d="M22 14c-2.600-.2-5 .7-7 2.700L12 19l3 1.200c3.300.3 6-1.500 7-6.200Z" fill="#b8871f" />
  </svg>
);

export const ChariotIcon = (props: IconProps) => (
  <svg {...base(props)} fill="none" stroke="#f2d27a" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2.500v3" />
    <path d="m8.500 10 3.500-4.500L15.500 10" />
    <path d="M7 10h10l1.500 5.500h-13Z" fill="#d4a53755" />
    <path d="M4 15.500h16" />
    <circle cx="7.500" cy="18.500" r="3" />
    <circle cx="16.500" cy="18.500" r="3" />
    <path d="M7.500 15.500v6M4.500 18.500h6M16.500 15.500v6M13.500 18.500h6" strokeWidth="1" />
  </svg>
);

export const MoonIcon = ({ full, ...props }: IconProps & { full?: boolean }) => (
  <svg {...base(props)}>
    <circle cx="12" cy="12" r="8" fill={full ? '#f6e4ae' : '#0b0f1e'} stroke={full ? '#d4a537' : '#a8a3b8'} strokeWidth="1.6" />
  </svg>
);

export const ChevronIcon = ({ dir = 'right', ...props }: IconProps & { dir?: 'left' | 'right' | 'down' }) => (
  <svg
    {...base(props)}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ transform: dir === 'left' ? 'rotate(180deg)' : dir === 'down' ? 'rotate(90deg)' : undefined, ...props.style }}
  >
    <path d="m9 5 7 7-7 7" />
  </svg>
);

export const CloseIcon = (props: IconProps) => (
  <svg {...base(props)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const MapPinIcon = (props: IconProps) => (
  <svg {...base(props)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 21s7-6.100 7-11.500A7 7 0 0 0 5 9.500C5 14.900 12 21 12 21Z" />
    <circle cx="12" cy="9.500" r="2.500" />
  </svg>
);

export const CalendarPlusIcon = (props: IconProps) => (
  <svg {...base(props)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3.500" y="5" width="17" height="15.500" rx="2.500" />
    <path d="M3.500 10h17M8 3v4M16 3v4M12 13v5M9.500 15.500h5" />
  </svg>
);

export const ShareIcon = (props: IconProps) => (
  <svg {...base(props)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5.500" r="2.500" />
    <circle cx="6" cy="12" r="2.500" />
    <circle cx="18" cy="18.500" r="2.500" />
    <path d="m8.200 10.800 7.600-4.100M8.200 13.200l7.600 4.100" />
  </svg>
);

export const BellIcon = (props: IconProps) => (
  <svg {...base(props)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 16.500V11a6 6 0 1 1 12 0v5.500l1.500 2h-15Z" />
    <path d="M10 21h4" />
  </svg>
);

export const ReplayIcon = (props: IconProps) => (
  <svg {...base(props)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12a8 8 0 1 0 2.600-5.900" />
    <path d="M4 4v4.500h4.500" />
  </svg>
);

export const FilterIcon = (props: IconProps) => (
  <svg {...base(props)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 6h16M7 12h10M10 18h4" />
  </svg>
);

export const ScrollStoryIcon = (props: IconProps) => (
  <svg {...base(props)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1Z" />
    <path d="M9 9h6M9 13h6" />
  </svg>
);
