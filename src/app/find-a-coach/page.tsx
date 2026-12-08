import type { Metadata } from "next";
import TopBar from "@/components/TopBar";
import SportsCarousel from "@/components/SportsCarousel";
import { BrandPickLine } from "@/components/BrandTitle";
import ClubsMapSection from "@/components/ClubsMapSection";
import ValueProposition from "@/components/ValueProposition";
import HowItWorks from "@/components/HowItWorks";
import LatestGuides from "@/components/LatestGuides";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import { LaunchSignupSection } from "@/components/SiteForms";

// This is the old homepage, moved here unchanged. Title, description and openGraph come from the root layout.
export const metadata: Metadata = {
  alternates: { canonical: "/find-a-coach" },
};

export default function FindACoach() {
  return (
    <>
      <TopBar />
      <main className="flex-1">
        <SportsCarousel />
        <BrandPickLine />
        <ClubsMapSection />
        <LatestGuides />
        <ValueProposition />
        <HowItWorks />
        <ContactForm />
        <LaunchSignupSection />
      </main>
      <Footer />
    </>
  );
}
