import { setRequestLocale } from 'next-intl/server';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { RegulatoryBar } from '@/components/layout/RegulatoryBar';
import { Hero } from '@/components/marketing/Hero';
import { Trust } from '@/components/marketing/Trust';
import { AccountTypes } from '@/components/marketing/AccountTypes';
import { Platforms } from '@/components/marketing/Platforms';
import { CTA } from '@/components/marketing/CTA';
import { RiskDisclosure } from '@/components/compliance/RiskDisclosure';
import type { Locale } from '@/i18n/routing';

export default async function LandingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <RegulatoryBar />
      <Header />
      <main className="flex-1">
        <Hero />
        <Trust />
        <AccountTypes />
        <Platforms />
        <CTA />
      </main>
      <RiskDisclosure variant="footer" />
      <Footer />
    </>
  );
}
