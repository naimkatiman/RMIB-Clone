import { useTranslations } from 'next-intl';
import { Check, Sparkles } from 'lucide-react';

const ACCOUNTS = ['standard', 'pro', 'ecn'] as const;
type AccountKey = (typeof ACCOUNTS)[number];

export function AccountTypes() {
  const t = useTranslations('marketing');

  return (
    <section id="accounts" className="py-20">
      <div className="container">
        <div className="max-w-2xl mb-10">
          <h2 className="text-3xl font-bold text-ink">{t('accounts.heading')}</h2>
          <p className="mt-2 text-ink-muted">{t('accounts.subheading')}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {ACCOUNTS.map((key) => (
            <AccountCard key={key} k={key} t={t} highlight={key === 'pro'} />
          ))}
        </div>
      </div>
    </section>
  );
}

function AccountCard({
  k,
  t,
  highlight,
}: {
  k: AccountKey;
  t: ReturnType<typeof useTranslations<'marketing'>>;
  highlight: boolean;
}) {
  return (
    <div
      className={
        'relative flex flex-col rounded-2xl border p-6 ' +
        (highlight
          ? 'border-brand-600 bg-brand-50/50 shadow-sm'
          : 'border-surface-line bg-white')
      }
    >
      {highlight && (
        <span className="absolute -top-3 start-6 inline-flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1 text-xs font-medium text-white">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {t('accounts.popular')}
        </span>
      )}
      <h3 className="text-xl font-semibold text-ink">{t(`accounts.${k}.name`)}</h3>
      <p className="mt-1 text-sm text-ink-muted">{t(`accounts.${k}.tagline`)}</p>
      <div className="mt-4 flex items-baseline gap-1">
        <span className="text-3xl font-bold text-ink">{t(`accounts.${k}.min_deposit`)}</span>
        <span className="text-sm text-ink-muted">{t('accounts.min_deposit_label')}</span>
      </div>
      <ul className="mt-6 space-y-2 text-sm text-ink-muted flex-1">
        {[1, 2, 3, 4].map((i) => (
          <li key={i} className="flex items-start gap-2">
            <Check className="h-4 w-4 text-brand-600 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{t(`accounts.${k}.features.${i}`)}</span>
          </li>
        ))}
      </ul>
      <a
        href="#cta"
        className={
          'mt-6 inline-flex justify-center rounded-md px-4 py-2.5 text-sm font-medium ' +
          (highlight
            ? 'bg-brand-600 text-white hover:bg-brand-700'
            : 'border border-surface-line bg-white text-ink hover:bg-surface-subtle')
        }
      >
        {t('accounts.cta')}
      </a>
    </div>
  );
}
