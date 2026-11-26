import { useId } from 'react';
import { useForm } from 'react-hook-form';
import siteConfig from '@/data/site-config.json';
import { useT, type UiKey } from '@/lib/i18n';
import { PageShell } from '@/components/layout/page-shell';

interface ContactForm {
  name: string;
  email: string;
  topic: string;
  message: string;
}

const TOPICS: UiKey[] = ['ctTopicDate', 'ctTopicTiming', 'ctTopicTamil', 'ctTopicOther'];
const HELP: UiKey[] = ['ctHelp1', 'ctHelp2', 'ctHelp3'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage() {
  const t = useT();
  const id = useId();
  const ready = EMAIL_PATTERN.test(siteConfig.contactEmail);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactForm>({ defaultValues: { name: '', email: '', topic: TOPICS[0], message: '' } });

  const send = (values: ContactForm) => {
    if (!ready) return;
    const subject = `Vaikuntha Calendar: ${t(values.topic as UiKey)}`;
    const body = `${values.message.trim()}\n\n${values.name.trim()}\n${values.email.trim()}`;
    window.location.href = `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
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

  return (
    <PageShell title={t('ctTitle')} lead={t('ctLead')}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <form onSubmit={handleSubmit(send)} noValidate className="silk space-y-4 p-5 md:p-7">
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
                {...register('email', { required: t('ctRequired'), pattern: { value: EMAIL_PATTERN, message: t('ctBadEmail') } })}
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
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn-lotus disabled:cursor-not-allowed disabled:opacity-50" disabled={!ready}>
              {t('ctSend')}
            </button>
            <p className="min-w-0 flex-1 text-xs leading-relaxed text-muted">{ready ? t('ctSendNote') : t('ctNotSet')}</p>
          </div>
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
    </PageShell>
  );
}
