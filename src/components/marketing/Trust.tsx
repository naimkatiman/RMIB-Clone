import { useTranslations } from 'next-intl';
import { Users, Globe2, Wallet, Trophy } from 'lucide-react';

const ICONS = {
  clients: Users,
  countries: Globe2,
  volume: Wallet,
  awards: Trophy,
} as const;

type StatKey = keyof typeof ICONS;

export function Trust() {
  const t = useTranslations('marketing');
  const stats: StatKey[] = ['clients', 'countries', 'volume', 'awards'];

  return (
    <section className="border-y border-surface-line bg-white">
      <div className="container py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((key) => {
          const Icon = ICONS[key];
          return (
            <div key={key} className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <div className="text-xl font-semibold text-ink">{t(`trust.${key}.value`)}</div>
                <div className="text-xs text-ink-muted">{t(`trust.${key}.label`)}</div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
