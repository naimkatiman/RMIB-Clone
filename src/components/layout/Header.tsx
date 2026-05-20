import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Menu } from 'lucide-react';

export function Header() {
  const t = useTranslations('marketing');
  const brand = process.env.NEXT_PUBLIC_BRAND_NAME ?? 'Placeholder Broker';

  return (
    <header className="sticky top-0 z-40 border-b border-surface-line bg-surface/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-brand-600 text-white text-sm font-bold">
            {brand.slice(0, 2).toUpperCase()}
          </span>
          <span className="hidden sm:inline">{brand}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm text-ink-muted">
          <Link href="/" className="hover:text-ink">{t('nav.home')}</Link>
          <a href="#accounts" className="hover:text-ink">{t('nav.accounts')}</a>
          <a href="#platforms" className="hover:text-ink">{t('nav.platforms')}</a>
          <a href="#partners" className="hover:text-ink">{t('nav.partners')}</a>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <a
            href="#cta"
            className="hidden sm:inline-flex items-center rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            {t('nav.open_account')}
          </a>
          <button
            type="button"
            aria-label={t('nav.menu')}
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-md border border-surface-line"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
