import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

export function Footer() {
  const t = useTranslations('marketing');
  const brand = process.env.NEXT_PUBLIC_BRAND_NAME ?? 'Placeholder Broker';
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-surface-line bg-surface-subtle">
      <div className="container py-10 grid gap-8 md:grid-cols-4 text-sm">
        <div className="space-y-3">
          <div className="font-semibold text-ink">{brand}</div>
          <p className="text-ink-muted">{t('footer.tagline')}</p>
        </div>

        <div>
          <div className="font-medium text-ink mb-2">{t('footer.col_products')}</div>
          <ul className="space-y-1.5 text-ink-muted">
            <li><a href="#accounts" className="hover:text-ink">{t('nav.accounts')}</a></li>
            <li><a href="#platforms" className="hover:text-ink">{t('nav.platforms')}</a></li>
            <li><a href="#partners" className="hover:text-ink">{t('nav.partners')}</a></li>
          </ul>
        </div>

        <div>
          <div className="font-medium text-ink mb-2">{t('footer.col_company')}</div>
          <ul className="space-y-1.5 text-ink-muted">
            <li><a href="#about" className="hover:text-ink">{t('footer.about')}</a></li>
            <li><a href="#contact" className="hover:text-ink">{t('footer.contact')}</a></li>
            <li><a href="#careers" className="hover:text-ink">{t('footer.careers')}</a></li>
          </ul>
        </div>

        <div>
          <div className="font-medium text-ink mb-2">{t('footer.col_legal')}</div>
          <ul className="space-y-1.5 text-ink-muted">
            <li><Link href="/risk-disclosure" className="hover:text-ink">{t('footer.risk_disclosure')}</Link></li>
            <li><a href="#terms" className="hover:text-ink">{t('footer.terms')}</a></li>
            <li><a href="#privacy" className="hover:text-ink">{t('footer.privacy')}</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-surface-line">
        <div className="container py-4 text-xs text-ink-muted flex flex-wrap items-center justify-between gap-2">
          <span>© {year} {brand}. {t('footer.rights')}</span>
          <span className="opacity-70">{t('footer.disclaimer_short')}</span>
        </div>
      </div>
    </footer>
  );
}
