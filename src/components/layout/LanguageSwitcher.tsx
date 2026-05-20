'use client';

import { useState, useRef, useEffect } from 'react';
import { useLocale } from 'next-intl';
import { useParams } from 'next/navigation';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { usePathname, useRouter, routing, LOCALE_META, type Locale } from '@/i18n/routing';

export function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  function select(next: Locale) {
    setOpen(false);
    if (next === locale) return;
    // Persist preference so middleware honours it on the next visit.
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
    // @ts-expect-error -- params from useParams is the route's segment record
    router.replace({ pathname, params }, { locale: next });
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-md border border-surface-line bg-white px-3 py-2 text-sm font-medium text-ink hover:bg-surface-subtle"
      >
        <Globe className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">{LOCALE_META[locale].native}</span>
        <span className="sm:hidden uppercase">{locale}</span>
        <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute end-0 mt-2 min-w-[180px] rounded-md border border-surface-line bg-white py-1 shadow-lg"
        >
          {routing.locales.map((l) => (
            <li key={l}>
              <button
                type="button"
                role="option"
                aria-selected={l === locale}
                onClick={() => select(l)}
                className="flex w-full items-center justify-between gap-3 px-3 py-2 text-sm hover:bg-surface-subtle"
              >
                <span className="flex flex-col items-start">
                  <span className="font-medium text-ink">{LOCALE_META[l].native}</span>
                  <span className="text-xs text-ink-muted">{LOCALE_META[l].label}</span>
                </span>
                {l === locale && <Check className="h-4 w-4 text-brand-600" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
