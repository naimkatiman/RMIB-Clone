import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['en', 'vi', 'th', 'ar'] as const,
  defaultLocale: 'en',
  localePrefix: 'always',
  localeDetection: true,
});

export type Locale = (typeof routing.locales)[number];

export const LOCALE_META: Record<Locale, { label: string; native: string; dir: 'ltr' | 'rtl' }> = {
  en: { label: 'English', native: 'English', dir: 'ltr' },
  vi: { label: 'Vietnamese', native: 'Tiếng Việt', dir: 'ltr' },
  th: { label: 'Thai', native: 'ไทย', dir: 'ltr' },
  ar: { label: 'Arabic', native: 'العربية', dir: 'rtl' },
};

export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
