import type { MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { UiKey } from '@/lib/i18n';
import { scrollToId, scrollToTop } from '@/lib/scroll';

export interface NavItem {
  key: string;
  to: string;
  label: UiKey;
  section?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { key: 'home', to: '/', label: 'navHome' },
  { key: 'calendar', to: '/', label: 'navCalendar', section: 'calendar' },
  { key: 'festivals', to: '/festivals', label: 'navFestivals' },
  { key: 'divya', to: '/divya-desams', label: 'navDivya' },
  { key: 'alwars', to: '/alwars-acharyas', label: 'navAlwars' },
  { key: 'slokas', to: '/slokas', label: 'navSlokas' },
  { key: 'contact', to: '/contact', label: 'navContact' },
];

export const useNavAction = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return (item: NavItem, e?: MouseEvent) => {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0)) return;
    e?.preventDefault();
    if (item.section) {
      if (pathname === '/') scrollToId(item.section);
      else navigate('/', { state: { scrollTo: item.section } });
    } else if (pathname === item.to) scrollToTop();
    else navigate(item.to);
  };
};
