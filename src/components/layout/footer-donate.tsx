import { Link, useLocation } from 'react-router-dom';
import siteConfig from '@/data/site-config.json';
import { useT } from '@/lib/i18n';
import { useCopy } from '@/lib/use-copy';
import { UpiPayButton, usePayDevice } from '@/components/donation/upi-pay-button';

const donation = siteConfig.donation;

export const FooterDonate = ({ className = '' }: { className?: string }) => {
  const t = useT();
  const { pathname } = useLocation();
  const [copied, copy] = useCopy(donation.upiId);
  const device = usePayDevice();

  if (pathname === '/contact') return null;

  return (
    <aside
      className={`mx-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-gold/35 bg-night/40 p-3 text-left xl:max-w-[16.5rem] xl:flex-col xl:text-center ${className}`}
      aria-labelledby="footer-donate-title"
    >
      <img src={donation.qrSquare} width={679} height={679} alt={t('dnQrAlt')} loading="lazy" decoding="async" className="h-auto w-28 shrink-0 rounded-xl border border-gold bg-white xl:w-40" />
      <div className="min-w-0">
        <h2 id="footer-donate-title" className="font-display text-lg font-bold leading-tight text-gold-light [overflow-wrap:anywhere]">
          {t('fdTitle')}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-ink/85">{t('fdBody')}</p>
        <p className="mt-1.5 text-xs [overflow-wrap:anywhere]">
          <span className="text-muted">{t('dnUpiLabel')}: </span>
          <span className="font-semibold text-thiruman">{donation.upiId}</span>
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 xl:justify-center">
          {device === 'other' ? (
            <button type="button" onClick={copy} className="btn-chip text-gold-light" aria-live="polite">
              {copied ? t('slCopied') : t('dnCopy')}
            </button>
          ) : (
            <UpiPayButton />
          )}
          <Link to="/contact" state={{ scrollTo: 'donate' }} className="inline-flex min-h-[36px] items-center text-xs text-gold-light underline underline-offset-4 md:hidden">
            {t('fdPhone')}
          </Link>
        </div>
      </div>
    </aside>
  );
};
