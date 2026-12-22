import { DepartmentCard } from "@/components/department-card";

const pexelsPhoto = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;
const unsplashPhoto = (id: string) =>
  `https://images.unsplash.com/${id}?w=900&q=80`;

const departments = [
  {
    slug: "cardiology",
    name: "Cardiology",
    focus: "Heart rhythm, blood pressure and cardiac care",
    image: pexelsPhoto(8460088),
    imageAlt: "ECG machine and anatomical heart model in a treatment room",
  },
  {
    slug: "neurology",
    name: "Neurology",
    focus: "Headache, epilepsy, stroke and nerve disorders",
    image: pexelsPhoto(7088524),
    imageAlt: "Doctor reviewing a brain scan at a clinical workstation",
  },
  {
    slug: "pediatrics",
    name: "Pediatrics",
    focus: "Infant, child and adolescent health",
    image: pexelsPhoto(8460049),
    imageAlt: "Pediatrician checking a young child with a parent present",
  },
  {
    slug: "dermatology",
    name: "Dermatology",
    focus: "Skin, hair and nail conditions",
    image: pexelsPhoto(7446669),
    imageAlt: "Dermatologist examining a patient's skin",
  },
  {
    slug: "orthopedics",
    name: "Orthopedics",
    focus: "Bone, joint, fracture and sports injuries",
    image: unsplashPhoto("photo-1588776814546-1ffcf47267a5"),
    imageAlt: "Doctor reviewing orthopedic X-rays",
  },
  {
    slug: "general-medicine",
    name: "General Medicine",
    focus: "Fever, common illness and ongoing care",
    image: unsplashPhoto("photo-1576091160550-2173dba999ef"),
    imageAlt: "Stethoscope and clinical notes on a consultation desk",
  },
];

export function DepartmentsSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-b border-nirog-mint pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-caption font-medium uppercase tracking-[0.2em] text-nirog-primary">
            Specialties
          </p>
          <h2 className="mt-2 font-display text-section font-semibold text-nirog-ink">
            Browse by department
          </h2>
        </div>
        <p className="max-w-sm text-small text-nirog-ink/70">
          Verified specialists across six clinical departments, available for
          in-person or online consultation.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {departments.map((department, position) => (
          <DepartmentCard
            key={department.slug}
            name={department.name}
            href={`/doctors?department=${department.slug}`}
            focus={department.focus}
            image={department.image}
            imageAlt={department.imageAlt}
            index={String(position + 1).padStart(2, "0")}
          />
        ))}
      </div>
    </section>
  );
}
