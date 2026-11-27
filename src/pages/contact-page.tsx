import { useId, useState } from 'react';
import emailjs from '@emailjs/browser';
import { useForm } from 'react-hook-form';
import siteConfig from '@/data/site-config.json';
import { UI, useT, type UiKey } from '@/lib/i18n';
import { Lotus } from '@/components/emblems/emblems';
import { PageShell } from '@/components/layout/page-shell';

interface ContactForm {
  name: string;
  email: string;
  topic: string;
  message: string;
  website: string;
}

type SendState = 'idle' | 'sending' | 'sent' | 'failed' | 'offline' | 'wait';

const TOPICS: UiKey[] = ['ctTopicDate', 'ctTopicTiming', 'ctTopicTamil', 'ctTopicOther'];
const HELP: UiKey[] = ['ctHelp1', 'ctHelp2', 'ctHelp3'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STATE_TEXT: Record<Exclude<SendState, 'idle' | 'sending'>, UiKey> = { sent: 'ctSent', failed: 'ctFailed', offline: 'ctOffline', wait: 'ctWait' };

const mail = siteConfig.emailjs;
const mailReady = Boolean(mail.serviceId && mail.templateId && mail.publicKey);
const donation = siteConfig.donation;
const PHONE_STEPS: UiKey[] = ['dnStep1', 'dnStep2', 'dnStep3'];
const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const Donation = () => {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const [ios] = useState(isIos);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(donation.upiId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="donate" className="silk mt-8 grid grid-cols-1 items-center gap-6 p-5 md:grid-cols-[260px_minmax(0,1fr)] md:gap-10 md:p-8" aria-labelledby="donate-title">
      <figure className="mx-auto w-[min(100%,260px)] overflow-hidden rounded-2xl border-2 border-gold bg-white shadow-[0_18px_30px_-18px_#000]">
        <img src={donation.qr} width={donation.qrWidth} height={donation.qrHeight} alt={t('dnQrAlt')} loading="lazy" decoding="async" className="block h-auto w-full" />
      </figure>
      <div className="min-w-0 text-center md:text-left">
        <Lotus className="mx-auto h-8 w-auto md:mx-0" />
        <h2 id="donate-title" className="text-gold-sheen mt-2 font-display text-2xl font-bold [overflow-wrap:anywhere] sm:text-3xl lg:text-4xl">
          {t('dnTitle')}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-ink">{t('dnBody')}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink/85">{t('dnThanks')}</p>
        <p className="mt-4 text-sm leading-relaxed text-gold-light">{t('dnHow')}</p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 md:justify-start">
          <span className="rounded-full border border-gold/50 bg-night/60 px-4 py-2 text-sm [overflow-wrap:anywhere]">
            <span className="text-muted">{t('dnUpiLabel')}: </span>
            <span className="font-semibold text-thiruman">{donation.upiId}</span>
          </span>
          <button type="button" onClick={copy} className="btn-chip text-gold-light" aria-live="polite">
            {copied ? t('slCopied') : t('dnCopy')}
          </button>
        </div>
        <div className="mt-4 rounded-xl border border-gold/25 bg-night/35 p-4 text-left md:hidden">
          <h3 className="text-sm font-semibold text-gold-light">{t('dnPhoneTitle')}</h3>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-ink">
            {PHONE_STEPS.map((key) => (
              <li key={key}>{t(key)}</li>
            ))}
          </ol>
          {ios ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="w-full text-xs text-muted">{t('dnOpenWith')}</span>
              {donation.iosApps.map((app) => (
                <a key={app.name} href={app.url} onClick={copy} className="btn-lotus">
                  {app.name}
                </a>
              ))}
            </div>
          ) : null}
          <p className="mt-3 text-xs leading-relaxed text-muted">{t('dnLinkNote')}</p>
        </div>
        <p className="mt-5 font-[family-name:var(--font-tamil)] text-lg font-bold text-gold-light" lang="ta">
          {t('tagline')}
        </p>
      </div>
    </section>
  );
};

export default function ContactPage() {
  const t = useT();
  const id = useId();
  const [state, setState] = useState<SendState>('idle');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactForm>({ defaultValues: { name: '', email: '', topic: TOPICS[0], message: '', website: '' } });

  const send = async (values: ContactForm) => {
    if (!mailReady || state === 'sending') return;
    if (values.website) {
      setState('sent');
      reset();
      return;
    }
    setState('sending');
    const name = values.name.trim();
    const email = values.email.trim();
    const topic = UI.en[values.topic as UiKey] ?? values.topic;
    try {
      await emailjs.send(
        mail.serviceId,
        mail.templateId,
        {
          name,
          from_name: name,
          user_name: name,
          email,
          from_email: email,
          user_email: email,
          reply_to: email,
          title: topic,
          subject: topic,
          topic,
          message: values.message.trim(),
          time: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          site: window.location.origin,
        },
        { publicKey: mail.publicKey, limitRate: { id: 'contact-form', throttle: 30000 } },
      );
      setState('sent');
      reset();
    } catch (error) {
      const status = (error as { status?: number } | null)?.status;
      console.error('Contact form could not send', status ?? 'no status');
      setState(!navigator.onLine ? 'offline' : status === 429 ? 'wait' : 'failed');
    }
  };

  const field = (name: keyof ContactForm) => ({
    id: `${id}-${name}`,
    'aria-invalid': errors[name] ? ('true' as const) : undefined,
    'aria-describedby': errors[name] ? `${id}-${name}-error` : undefined,
  });

  const problem = (name: keyof ContactForm) =>
    errors[name] ? (
      <p id={`${id}-${name}-error`} role="alert" className="mt-1 text-xs text-[#ffb4a8]">
        {errors[name]?.message}
      </p>
    ) : null;

  const sending = state === 'sending';
  const outcome = state === 'idle' || state === 'sending' ? null : t(STATE_TEXT[state]);

  return (
    <PageShell title={t('ctTitle')} lead={t('ctLead')}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <form onSubmit={handleSubmit(send)} noValidate className="silk space-y-4 p-5 md:p-7" aria-busy={sending}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-name`} className="mb-1 block text-sm text-gold-light">
                {t('ctName')}
              </label>
              <input type="text" autoComplete="name" className="field" {...field('name')} {...register('name', { required: t('ctRequired'), maxLength: 80 })} />
              {problem('name')}
            </div>
            <div>
              <label htmlFor={`${id}-email`} className="mb-1 block text-sm text-gold-light">
                {t('ctEmail')}
              </label>
              <input
                type="email"
                autoComplete="email"
                className="field"
                {...field('email')}
                {...register('email', { required: t('ctRequired'), maxLength: 120, pattern: { value: EMAIL_PATTERN, message: t('ctBadEmail') } })}
              />
              {problem('email')}
            </div>
          </div>
          <div>
            <label htmlFor={`${id}-topic`} className="mb-1 block text-sm text-gold-light">
              {t('ctSubject')}
            </label>
            <select className="field" {...field('topic')} {...register('topic')}>
              {TOPICS.map((key) => (
                <option key={key} value={key}>
                  {t(key)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-message`} className="mb-1 block text-sm text-gold-light">
              {t('ctMessage')}
            </label>
            <textarea
              rows={6}
              className="field resize-y"
              {...field('message')}
              {...register('message', { required: t('ctRequired'), minLength: { value: 10, message: t('ctTooShort') }, maxLength: 2000 })}
            />
            {problem('message')}
          </div>
          <div className="hidden" aria-hidden="true">
            <label htmlFor={`${id}-website`}>Website</label>
            <input type="text" tabIndex={-1} autoComplete="off" id={`${id}-website`} {...register('website')} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn-lotus disabled:cursor-not-allowed disabled:opacity-50" disabled={!mailReady || sending}>
              {sending ? t('ctSending') : t('ctSend')}
            </button>
            <p className="min-w-0 flex-1 text-xs leading-relaxed text-muted">{mailReady ? t('ctSendNote') : t('ctNotSet')}</p>
          </div>
          <p role="status" aria-live="polite" className={`min-h-[1.5rem] text-sm font-semibold ${state === 'sent' ? 'text-[#b8f0b0]' : 'text-[#ffb4a8]'}`}>
            {outcome}
          </p>
        </form>

        <aside className="space-y-4">
          <div className="olai p-5">
            <h2 className="font-display text-2xl font-bold text-[#5a1c08]">{t('ctHelpTitle')}</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
              {HELP.map((key) => (
                <li key={key}>{t(key)}</li>
              ))}
            </ul>
          </div>
          <div className="olai p-5">
            <h2 className="font-display text-2xl font-bold text-[#5a1c08]">{t('ctBefore')}</h2>
            <p className="mt-2 text-sm leading-relaxed">{t('confirmNote')}</p>
          </div>
          {siteConfig.contactPhone || siteConfig.contactAddress ? (
            <div className="olai space-y-1 p-5 text-sm">
              {siteConfig.contactPhone ? <p>{siteConfig.contactPhone}</p> : null}
              {siteConfig.contactAddress ? <p className="whitespace-pre-line">{siteConfig.contactAddress}</p> : null}
            </div>
          ) : null}
        </aside>
      </div>

      <Donation />
    </PageShell>
  );
}
