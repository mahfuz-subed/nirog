import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

const departments = [
  {
    slug: "cardiology",
    name: "Cardiology",
    description:
      "Diagnosis and treatment of heart and blood vessel conditions, including ECG, echocardiography, and cardiac consultation.",
  },
  {
    slug: "neurology",
    name: "Neurology",
    description:
      "Care for the brain, spine, and nervous system, including headache, epilepsy, stroke, and nerve disorders.",
  },
  {
    slug: "pediatrics",
    name: "Pediatrics",
    description:
      "Medical care for infants, children, and adolescents, from routine checkups to childhood illness management.",
  },
  {
    slug: "dermatology",
    name: "Dermatology",
    description:
      "Assessment and treatment of skin, hair, and nail conditions, including acne, eczema, and skin allergy.",
  },
  {
    slug: "orthopedics",
    name: "Orthopedics",
    description:
      "Management of bone, joint, and muscle problems such as fractures, arthritis, and sports injuries.",
  },
  {
    slug: "general-medicine",
    name: "General Medicine",
    description:
      "First-line consultation for common illnesses, fever, fatigue, and long-term condition monitoring.",
  },
];

export default function DepartmentsPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Clinics &amp; Departments
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Explore the medical departments available on Nirog and find a verified
        specialist in each one.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {departments.map((department) => (
          <Card
            key={department.slug}
            id={department.slug}
            className="scroll-mt-24 border-nirog-mint"
          >
            <CardHeader>
              <CardTitle className="font-display text-title">
                {department.name}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <CardDescription>{department.description}</CardDescription>
              <Link
                href={`/doctors?department=${department.slug}`}
                className={buttonVariants({ variant: "outline", className: "w-fit" })}
              >
                Find a specialist
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
