import { getRequestConfig } from 'next-intl/server';
import { routing, type Locale } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale: Locale = (routing.locales as readonly string[]).includes(requested ?? '')
    ? (requested as Locale)
    : routing.defaultLocale;

  // Marketing and compliance content live in separate JSON files so each
  // owner team can iterate independently. They are merged into a single
  // messages object under distinct namespaces.
  const [marketing, compliance] = await Promise.all([
    import(`../../content/marketing/${locale}.json`).then((m) => m.default),
    import(`../../content/compliance/${locale}.json`).then((m) => m.default),
  ]);

  return {
    locale,
    messages: {
      marketing,
      compliance,
    },
  };
});
