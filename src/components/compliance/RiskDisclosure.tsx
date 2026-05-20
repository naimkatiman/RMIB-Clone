import { useTranslations } from 'next-intl';
import { AlertTriangle } from 'lucide-react';

type Variant = 'footer' | 'page';

export function RiskDisclosure({ variant }: { variant: Variant }) {
  const t = useTranslations('compliance');

  if (variant === 'footer') {
    return (
      <section
        aria-labelledby="risk-footer-heading"
        className="border-t border-surface-line bg-surface-subtle"
      >
        <div className="container py-8 text-xs text-ink-muted space-y-3">
          <h2 id="risk-footer-heading" className="flex items-center gap-2 text-sm font-semibold text-ink">
            <AlertTriangle className="h-4 w-4 text-amber-500" aria-hidden="true" />
            {t('risk_disclosure.footer_heading')}
          </h2>
          <p>{t('risk_disclosure.footer_body')}</p>
          <p className="opacity-80">{t('risk_disclosure.entity_disclosure')}</p>
        </div>
      </section>
    );
  }

  // page variant — long form
  return (
    <article className="prose prose-sm max-w-none">
      <h1 className="text-3xl font-bold text-ink">{t('risk_disclosure.page_title')}</h1>
      <p className="mt-2 text-ink-muted">{t('risk_disclosure.intro')}</p>

      <div className="mt-8 space-y-6">
        <Section heading={t('risk_disclosure.sections.general.heading')} body={t('risk_disclosure.sections.general.body')} />
        <Section heading={t('risk_disclosure.sections.leverage.heading')} body={t('risk_disclosure.sections.leverage.body')} />
        <Section heading={t('risk_disclosure.sections.market.heading')} body={t('risk_disclosure.sections.market.body')} />
        <Section heading={t('risk_disclosure.sections.suitability.heading')} body={t('risk_disclosure.sections.suitability.body')} />
        <Section heading={t('risk_disclosure.sections.regional.heading')} body={t('risk_disclosure.sections.regional.body')} />
      </div>

      <hr className="my-10 border-surface-line" />
      <p className="text-xs text-ink-muted">{t('risk_disclosure.entity_disclosure')}</p>
    </article>
  );
}

function Section({ heading, body }: { heading: string; body: string }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-ink">{heading}</h2>
      <p className="mt-2 text-sm text-ink-muted leading-relaxed whitespace-pre-line">{body}</p>
    </section>
  );
}
