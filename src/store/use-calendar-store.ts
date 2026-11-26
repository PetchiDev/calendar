import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Filters, Lang, ViewMode } from '@/lib/types';
import { localTodayIso } from '@/lib/date-utils';

interface CalendarState {
  lang: Lang;
  view: ViewMode;
  filters: Filters;
  selectedDate: string | null;
  storyMonthId: string | null;
  armedDate: string | null;
  activeIndex: number;
  todayIso: string;
  setLang: (lang: Lang) => void;
  setView: (view: ViewMode) => void;
  setFilters: (patch: Partial<Filters>) => void;
  selectDate: (iso: string | null) => void;
  openStory: (monthId: string | null) => void;
  armDate: (iso: string | null) => void;
  setActiveIndex: (i: number) => void;
}

export const useCalendarStore = create<CalendarState>()(
  persist(
    (set) => ({
      lang: 'en',
      view: 'month',
      filters: { scope: 'all', state: 'all', type: 'all' },
      selectedDate: null,
      storyMonthId: null,
      armedDate: null,
      activeIndex: 0,
      todayIso: localTodayIso(),
      setLang: (lang) => set({ lang }),
      setView: (view) => set({ view }),
      setFilters: (patch) => set((s) => ({ filters: { ...s.filters, ...patch } })),
      selectDate: (selectedDate) => set({ selectedDate, storyMonthId: null }),
      openStory: (storyMonthId) => set({ storyMonthId, selectedDate: null }),
      armDate: (armedDate) => set({ armedDate }),
      setActiveIndex: (activeIndex) => set({ activeIndex }),
    }),
    {
      name: 'vaikuntha-prefs',
      partialize: (s) => ({ lang: s.lang, view: s.view }),
    },
  ),
);
