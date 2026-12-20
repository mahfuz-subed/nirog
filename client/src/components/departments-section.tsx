import { Baby, Bone, Brain, HeartPulse, Sparkles, Stethoscope } from "lucide-react";
import { DepartmentCard } from "@/components/department-card";

const departments = [
  { name: "Cardiology", icon: HeartPulse },
  { name: "Neurology", icon: Brain },
  { name: "Pediatrics", icon: Baby },
  { name: "Dermatology", icon: Sparkles },
  { name: "Orthopedics", icon: Bone },
  { name: "General Medicine", icon: Stethoscope },
];

export function DepartmentsSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="font-display text-section font-semibold text-nirog-ink">
        Browse by department
      </h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {departments.map((department) => (
          <DepartmentCard
            key={department.name}
            name={department.name}
            icon={department.icon}
            href={`/doctors?department=${department.name.toLowerCase().replace(/\s+/g, "-")}`}
          />
        ))}
      </div>
    </section>
  );
}
