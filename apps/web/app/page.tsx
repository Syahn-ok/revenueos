import { MarketingNav } from "@/components/landing/marketing-nav";
import { Hero } from "@/components/landing/hero";
import { ScrollStory } from "@/components/landing/scroll-story";
import { AgentNetworkSection } from "@/components/landing/agent-network-section";
import { FeatureGrid } from "@/components/landing/feature-grid";
import { GlobalScale } from "@/components/landing/global-scale";
import { StatsBand } from "@/components/landing/stats-band";
import { ClosingCta } from "@/components/landing/closing-cta";
import { Footer } from "@/components/landing/footer";

export default function LandingPage() {
  return (
    <>
      <MarketingNav />
      <Hero />
      <ScrollStory />
      <AgentNetworkSection />
      <FeatureGrid />
      <GlobalScale />
      <StatsBand />
      <ClosingCta />
      <Footer />
    </>
  );
}
