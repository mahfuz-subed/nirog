import { Baby, Bone, Brain, HeartPulse, Sparkles, Stethoscope } from "lucide-react";
import { DepartmentCard } from "@/components/department-card";

const departments = [
  { name: "Cardiology", href: "/departments#cardiology", icon: HeartPulse },
  { name: "Neurology", href: "/departments#neurology", icon: Brain },
  { name: "Pediatrics", href: "/departments#pediatrics", icon: Baby },
  { name: "Dermatology", href: "/departments#dermatology", icon: Sparkles },
  { name: "Orthopedics", href: "/departments#orthopedics", icon: Bone },
  {
    name: "General Medicine",
    href: "/departments#general-medicine",
    icon: Stethoscope,
  },
];

export function DepartmentsSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="font-display text-section font-semibold text-nirog-ink">
        Browse by department
      </h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {departments.map((department) => (
          <DepartmentCard key={department.name} {...department} />
        ))}
      </div>
    </section>
  );
}
