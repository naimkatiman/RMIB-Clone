import { useTranslations } from 'next-intl';
import { ArrowRight, ShieldCheck } from 'lucide-react';

export function Hero() {
  const t = useTranslations('marketing');

  return (
    <section className="bg-eyebrow">
      <div className="container py-16 md:py-24 grid gap-10 md:grid-cols-2 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-surface-line bg-white px-3 py-1 text-xs text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
            {t('hero.eyebrow')}
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-ink">
            {t('hero.title')}
          </h1>
          <p className="text-lg text-ink-muted max-w-xl">{t('hero.subtitle')}</p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#cta"
              className="inline-flex items-center gap-2 rounded-md bg-brand-600 px-5 py-3 text-sm font-medium text-white hover:bg-brand-700"
            >
              {t('hero.cta_primary')}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </a>
            <a
              href="#platforms"
              className="inline-flex items-center rounded-md border border-surface-line bg-white px-5 py-3 text-sm font-medium text-ink hover:bg-surface-subtle"
            >
              {t('hero.cta_secondary')}
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-surface-line bg-white p-6 shadow-sm">
          <div className="text-xs text-ink-muted uppercase tracking-wide">{t('hero.preview_label')}</div>
          <div className="mt-2 flex items-baseline justify-between">
            <div className="text-2xl font-semibold text-ink">EUR / USD</div>
            <div className="text-sm font-medium text-emerald-600">+0.42%</div>
          </div>
          <div className="mt-4 h-32 rounded-lg bg-gradient-to-br from-brand-50 to-brand-100 flex items-end gap-1 p-3">
            {Array.from({ length: 28 }).map((_, i) => (
              <span
                key={i}
                className="flex-1 rounded-sm bg-brand-600/70"
                style={{ height: `${30 + ((i * 7) % 60)}%` }}
              />
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-md bg-surface-subtle py-2">
              <div className="text-xs text-ink-muted">{t('hero.stat_spread')}</div>
              <div className="text-sm font-semibold text-ink">0.0 pips</div>
            </div>
            <div className="rounded-md bg-surface-subtle py-2">
              <div className="text-xs text-ink-muted">{t('hero.stat_leverage')}</div>
              <div className="text-sm font-semibold text-ink">1:500</div>
            </div>
            <div className="rounded-md bg-surface-subtle py-2">
              <div className="text-xs text-ink-muted">{t('hero.stat_execution')}</div>
              <div className="text-sm font-semibold text-ink">&lt; 12ms</div>
            </div>
          </div>
          <p className="mt-3 text-[10px] text-ink-muted">{t('hero.preview_disclaimer')}</p>
        </div>
      </div>
    </section>
  );
}
