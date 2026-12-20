import { DepartmentsSection } from "@/components/departments-section";
import { FeaturedDoctors } from "@/components/featured-doctors";
import { Hero } from "@/components/hero";
import { TrustSection } from "@/components/trust-section";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <FeaturedDoctors />
      <DepartmentsSection />
      <TrustSection />
    </main>
  );
}
