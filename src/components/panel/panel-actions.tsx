import { useState } from 'react';
import { motion } from 'motion/react';
import { addDays, isoCompact } from '@/lib/date-utils';
import { longDate } from '@/lib/tamil-date';
import { useT } from '@/lib/i18n';
import { useCalendarStore } from '@/store/use-calendar-store';
import { BellIcon, CalendarPlusIcon, MapPinIcon, ShareIcon } from '@/components/ui/icons';
import type { CalendarEvent, Temple } from '@/lib/types';
import { mapsUrl } from './temple-card';

interface PanelActionsProps {
  iso: string;
  events: CalendarEvent[];
  temple?: Temple;
}

const textFor = (events: CalendarEvent[]) => events.map((e) => e.title_en).join(', ');

const icsEscape = (value: string) => value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

const buildIcs = (iso: string, title: string, details: string) =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vaikuntha Calendar//EN',
    'BEGIN:VEVENT',
    `UID:${iso}@vaikuntha-calendar`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${isoCompact(iso)}`,
    `DTEND;VALUE=DATE:${isoCompact(addDays(iso, 1))}`,
    `SUMMARY:${icsEscape(title)}`,
    `DESCRIPTION:${icsEscape(details)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsEscape(title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

export const PanelActions = ({ iso, events, temple }: PanelActionsProps) => {
  const t = useT();
  const lang = useCalendarStore((s) => s.lang);
  const [toast, setToast] = useState('');
  const title = textFor(events) || `Vaikuntha Calendar: ${longDate(iso, 'en')}`;
  const details = `${longDate(iso, 'en')}. Source: Sri Vaishnava Calendar 2026–28. Confirm with the temple office before travelling.`;
  const shareUrl = `${window.location.origin}${window.location.pathname}?date=${iso}`;

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2800);
  };

  const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${isoCompact(iso)}/${isoCompact(addDays(iso, 1))}&details=${encodeURIComponent(details)}${temple ? `&location=${encodeURIComponent(`${temple.name_en}, ${temple.location.town}`)}` : ''}`;

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `Vaikuntha Calendar: ${longDate(iso, lang)}`, text: title, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        notify(t('linkCopied'));
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') notify(shareUrl);
    }
  };

  const remind = () => {
    const blob = new Blob([buildIcs(iso, title, details)], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vaikuntha-${iso}.ics`;
    link.click();
    URL.revokeObjectURL(url);
    notify(t('reminderSaved'));
  };

  return (
    <div className="relative border-t border-gold/25 bg-night/85 p-2 backdrop-blur-md">
      {toast ? (
        <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} role="status" className="absolute inset-x-3 bottom-full mb-2 rounded-lg border border-gold/40 bg-surface p-2 text-center text-xs text-gold-light shadow-lg">
          {toast}
        </motion.p>
      ) : null}
      <div className="panel-actions flex flex-wrap items-center justify-center gap-1.5">
        <a href={googleUrl} target="_blank" rel="noreferrer noopener" className="btn-chip text-xs">
          <CalendarPlusIcon /> {t('addToCalendar')}
        </a>
        <button type="button" onClick={share} className="btn-chip text-xs">
          <ShareIcon /> {t('share')}
        </button>
        <button type="button" onClick={remind} className="btn-chip text-xs">
          <BellIcon /> {t('setReminder')}
        </button>
        {temple ? (
          <a href={mapsUrl(temple)} target="_blank" rel="noreferrer noopener" className="btn-chip text-xs">
            <MapPinIcon /> {t('openInMaps')}
          </a>
        ) : null}
      </div>
    </div>
  );
};
