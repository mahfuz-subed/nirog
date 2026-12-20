import { DepartmentsSection } from "@/components/departments-section";
import { FeaturedDoctors } from "@/components/featured-doctors";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { TrustSection } from "@/components/trust-section";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <FeaturedDoctors />
      <DepartmentsSection />
      <HowItWorks />
      <TrustSection />
    </main>
  );
}
