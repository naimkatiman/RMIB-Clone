import { useTranslations } from 'next-intl';
import { AlertTriangle } from 'lucide-react';
import { Link } from '@/i18n/routing';

export function RegulatoryBar() {
  const t = useTranslations('compliance');
  return (
    <div className="bg-ink text-white text-xs">
      <div className="container flex items-center gap-3 py-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
        <p className="flex-1 leading-snug">
          <span className="font-semibold">{t('regulatory_bar.label')}:</span>{' '}
          <span className="opacity-90">{t('regulatory_bar.summary')}</span>
        </p>
        <Link
          href="/risk-disclosure"
          className="hidden md:inline underline underline-offset-2 hover:opacity-80 whitespace-nowrap"
        >
          {t('regulatory_bar.link_text')}
        </Link>
      </div>
    </div>
  );
}
