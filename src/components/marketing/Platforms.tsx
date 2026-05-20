import { useTranslations } from 'next-intl';
import { Monitor, Smartphone, Globe, Terminal } from 'lucide-react';

const PLATFORMS = [
  { key: 'desktop', Icon: Monitor },
  { key: 'web', Icon: Globe },
  { key: 'mobile', Icon: Smartphone },
  { key: 'api', Icon: Terminal },
] as const;

export function Platforms() {
  const t = useTranslations('marketing');

  return (
    <section id="platforms" className="bg-surface-subtle py-20">
      <div className="container">
        <div className="max-w-2xl mb-10">
          <h2 className="text-3xl font-bold text-ink">{t('platforms.heading')}</h2>
          <p className="mt-2 text-ink-muted">{t('platforms.subheading')}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORMS.map(({ key, Icon }) => (
            <div key={key} className="rounded-xl border border-surface-line bg-white p-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-base font-semibold text-ink">{t(`platforms.${key}.name`)}</h3>
              <p className="mt-1 text-sm text-ink-muted">{t(`platforms.${key}.description`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
