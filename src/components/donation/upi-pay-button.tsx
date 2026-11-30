import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import siteConfig from '@/data/site-config.json';
import { useT } from '@/lib/i18n';
import { useCopy } from '@/lib/use-copy';
import { CloseIcon } from '@/components/ui/icons';

const donation = siteConfig.donation;
const QUERY = donation.upiLink.slice(donation.upiLink.indexOf('?'));

export type PayDevice = 'android' | 'ios' | 'other';

const detectDevice = (): PayDevice => {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'other';
};

export const usePayDevice = () => useState(detectDevice)[0];

export const UpiPayButton = ({ className = 'btn-lotus' }: { className?: string }) => {
  const t = useT();
  const device = usePayDevice();
  const [copied, copy] = useCopy(donation.upiId);

  if (device === 'other') return null;
  if (device === 'android') {
    return (
      <a href={donation.upiLink} className={className}>
        {t('dnOpenApp')}
      </a>
    );
  }

  return (
    <Dialog.Root>
      <Dialog.Trigger className={className}>{t('dnOpenApp')}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay fixed inset-0 z-40 bg-black/65" />
        <Dialog.Content className="info-pop fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-b-0 border-gold/50 bg-maroon p-5 text-left shadow-[0_-20px_40px_-20px_#000]">
          <div className="flex items-start justify-between gap-3">
            <Dialog.Title className="font-display text-2xl font-bold leading-tight text-gold-light">{t('dnChoose')}</Dialog.Title>
            <Dialog.Close aria-label={t('obClose')} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/40 text-gold-light">
              <CloseIcon className="h-4 w-4" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-2 text-xs leading-relaxed text-ink/85">{t('dnChooseNote')}</Dialog.Description>
          <ul className="mt-4 grid grid-cols-1 gap-2">
            {donation.iosApps.map((app) => (
              <li key={app.name}>
                <a href={`${app.prefix}${QUERY}`} className="btn-lotus w-full justify-center">
                  {app.name}
                </a>
              </li>
            ))}
            <li>
              <a href={donation.upiLink} className="btn-chip w-full justify-center text-gold-light">
                {t('dnOtherApp')}
              </a>
            </li>
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-muted">{t('dnPayNote')}</p>
          <button type="button" onClick={copy} className="btn-chip mt-2 text-gold-light" aria-live="polite">
            {copied ? t('slCopied') : t('dnCopy')}
          </button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
