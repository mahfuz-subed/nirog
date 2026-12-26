import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const advisors = [
  {
    name: "Dr. Ayesha Rahman",
    role: "Cardiology advisor",
    detail: "MBBS, MD (Cardiology) — guides cardiac consultation standards.",
  },
  {
    name: "Prof. Mahmudul Hasan",
    role: "Internal medicine advisor",
    detail: "MBBS, FCPS — reviews clinical escalation and referral guidance.",
  },
  {
    name: "Dr. Sharmin Chowdhury",
    role: "Pediatrics advisor",
    detail: "MBBS, DCH — advises on child and family consultation workflows.",
  },
];

const partners = [
  "Nirog Medical Center, Dhaka",
  "Sylhet Diagnostic Hub",
  "Chittagong Care Clinic",
  "Rajshahi Family Practice",
];

const standards = [
  "Every specialist is verified against submitted medical licence documents before appearing in search.",
  "Consultation fees are shown up front and derived from the slot the patient selects.",
  "Patient symptom notes and prescriptions stay tied to the appointment that created them.",
  "AI guidance supports triage only and never replaces a qualified clinician's judgement.",
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        About Nirog
      </h1>
      <p className="mt-3 max-w-3xl text-body text-nirog-ink/70">
        Nirog is a specialist care platform that makes verified medical
        expertise, transparent pricing, and reliable appointment slots easy to
        find. Our goal is to remove the uncertainty from choosing a doctor —
        whether the consultation happens in a clinic or over video.
      </p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <Card className="border-nirog-mint">
          <CardHeader>
            <CardTitle className="font-display text-title">Our vision</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              A healthcare journey where patients can see who they are booking,
              what it costs, and when they will be seen — before they commit.
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="border-nirog-mint">
          <CardHeader>
            <CardTitle className="font-display text-title">Our mission</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Connect patients with verified specialists across Bangladesh,
              keep their consultation history organised, and support every
              appointment with clear, accountable information.
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      <section className="mt-12">
        <h2 className="font-display text-section font-semibold text-nirog-ink">
          Healthcare advisory team
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {advisors.map((advisor) => (
            <Card key={advisor.name} className="border-nirog-mint">
              <CardHeader>
                <CardTitle className="font-display text-title">
                  {advisor.name}
                </CardTitle>
                <CardDescription>{advisor.role}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-small text-nirog-ink/70">{advisor.detail}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-section font-semibold text-nirog-ink">
          Partner medical centers
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {partners.map((partner) => (
            <span
              key={partner}
              className="rounded-full bg-nirog-mint px-3 py-1 text-small text-nirog-primary"
            >
              {partner}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-section font-semibold text-nirog-ink">
          Core clinical standards
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {standards.map((standard) => (
            <li
              key={standard}
              className="rounded-md border border-white/70 bg-white/40 p-4 text-small text-nirog-ink/70 backdrop-blur-sm"
            >
              {standard}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
