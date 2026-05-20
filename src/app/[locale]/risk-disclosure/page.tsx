import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { RegulatoryBar } from '@/components/layout/RegulatoryBar';
import { RiskDisclosure } from '@/components/compliance/RiskDisclosure';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'compliance' });
  return {
    title: t('risk_disclosure.page_title'),
    description: t('risk_disclosure.meta_description'),
  };
}

export default async function RiskDisclosurePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <RegulatoryBar />
      <Header />
      <main className="flex-1 py-12">
        <div className="container max-w-3xl">
          <RiskDisclosure variant="page" />
        </div>
      </main>
      <Footer />
    </>
  );
}
