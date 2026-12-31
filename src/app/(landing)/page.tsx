import type { Metadata } from "next";
import { BotSection } from "@/components/landing/BotSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { Hero } from "@/components/landing/Hero";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingNav } from "@/components/landing/LandingNav";
import { NewInTownSection } from "@/components/landing/NewInTownSection";
import { PartnersSection } from "@/components/landing/PartnersSection";

export const metadata: Metadata = {
  title: "Bestyy: let your Bestyy handle it",
  description: "Food, groceries, stays and cinema, handled. Order from Bestyy.",
};

// Built section by section. Sections: 1 navbar, 2 hero, 3 bot (scripted demo), 4 partners, 5 new in town (pinned scroll story), 6 FAQ, then the footer (closing call to action + links). TrustSection.tsx and CouponSection.tsx are built but not on the page.
export default function WelcomePage() {
  return (
    <>
      <LandingNav />
      <main>
        <Hero />
        <BotSection />
        <PartnersSection />
        <NewInTownSection />
        <FaqSection />
      </main>
      <LandingFooter />
    </>
  );
}
