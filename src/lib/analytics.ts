import siteConfig from '@/data/site-config.json';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const TAG_ID = siteConfig.analytics.googleTagId.trim();
const VALID_ID = /^(GTM|GT|G)-[A-Z0-9]{4,}$/;
const CONTAINER_TAG = TAG_ID.startsWith('GTM-');
const CONSENT_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'GB', 'CH',
];

const optedOut = () => navigator.doNotTrack === '1' || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

export const analyticsEnabled = VALID_ID.test(TAG_ID);

export const startAnalytics = () => {
  if (!analyticsEnabled || !import.meta.env.PROD || window.gtag || optedOut()) return false;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    window.dataLayer?.push(arguments);
  };
  window.gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', region: CONSENT_REGIONS });
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.gtag('set', { allow_google_signals: false, allow_ad_personalization_signals: false });
  window.gtag('js', new Date());
  if (!CONTAINER_TAG) window.gtag('config', TAG_ID);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/${CONTAINER_TAG ? 'gtm.js' : 'gtag/js'}?id=${encodeURIComponent(TAG_ID)}`;
  document.head.appendChild(script);
  return true;
};
