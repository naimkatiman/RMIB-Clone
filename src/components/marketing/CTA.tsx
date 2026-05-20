import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';

export function CTA() {
  const t = useTranslations('marketing');

  return (
    <section id="cta" className="py-20">
      <div className="container">
        <div className="rounded-3xl bg-brand-900 text-white p-10 md:p-16 grid gap-6 md:grid-cols-[1.4fr_1fr] items-center">
          <div className="space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">{t('cta.heading')}</h2>
            <p className="text-white/80 max-w-xl">{t('cta.subheading')}</p>
          </div>
          <div className="flex flex-col sm:flex-row md:flex-col gap-3">
            <a
              href="#open-account"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-medium text-brand-900 hover:bg-brand-50"
            >
              {t('cta.primary')}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </a>
            <a
              href="#demo"
              className="inline-flex items-center justify-center rounded-md border border-white/30 px-5 py-3 text-sm font-medium text-white hover:bg-white/10"
            >
              {t('cta.secondary')}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
