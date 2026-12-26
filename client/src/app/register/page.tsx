"use client";

import {
  Suspense,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/api/auth";
import { uploadPublicAvatar } from "@/api/profile";
import { safeCallbackUrl } from "@/hooks/use-auth-guard";
import { AmbientSurface } from "@/components/ambient-surface";

type SelectedRole = "patient" | "operator";

const inputClass =
  "mt-1 w-full rounded-md border border-nirog-primary/20 bg-white/30 px-4 py-3 text-body text-nirog-ink placeholder:text-nirog-ink/45 focus:border-nirog-primary focus:outline-none focus:ring-2 focus:ring-nirog-primary/20";

const labelClass = "text-small text-nirog-ink/80";

const departments = [
  { value: "cardiology", label: "Cardiology" },
  { value: "neurology", label: "Neurology" },
  { value: "pediatrics", label: "Pediatrics" },
  { value: "dermatology", label: "Dermatology" },
  { value: "orthopedics", label: "Orthopedics" },
  { value: "general-medicine", label: "General Medicine" },
];

function dashboardForRole(role: string | undefined): string {
  if (role === "operator") return "/dashboard/operator";
  if (role === "admin") return "/dashboard/admin";
  return "/dashboard/patient";
}

function RegisterForm() {
  const router = useRouter();
  const callbackUrl = safeCallbackUrl(useSearchParams().get("callbackUrl"));
  const [accountType, setAccountType] = useState<SelectedRole>("patient");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [department, setDepartment] = useState("cardiology");
  const [location, setLocation] = useState("");
  const [clinicAffiliation, setClinicAffiliation] = useState("");
  const [fee, setFee] = useState("");
  const [qualification, setQualification] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be 2 MB or smaller");
      return;
    }

    setIsUploading(true);
    try {
      const uploaded = await uploadPublicAvatar(file);
      setImageUrl(uploaded.url);
      toast.success("Profile photo uploaded");
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Unable to upload photo",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const payload = {
      name,
      email,
      password,
      image: imageUrl,
      role: accountType,
      ...(accountType === "operator"
        ? {
            department,
            location,
            clinicAffiliation,
            fee: Number(fee),
            qualification,
            registrationNumber,
          }
        : {}),
    };

    const result = await authClient.signUp.email(payload);

    if (result.error) {
      setError(result.error.message ?? "Unable to create account");
      setIsSubmitting(false);
      return;
    }

    const createdRole = (result.data?.user as { role?: string } | undefined)
      ?.role;
    router.push(dashboardForRole(createdRole ?? accountType));
  };

  const handleGoogle = async () => {
    setError("");
    setIsSubmitting(true);

    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard/patient",
    });

    if (result.error) {
      setError(result.error.message ?? "Unable to continue with Google");
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center px-4 py-24">
      <AmbientSurface />

      <div className="w-full max-w-md rounded-xl border border-white/70 bg-white/40 p-7 text-nirog-ink shadow-sm backdrop-blur-md sm:p-8">
        <div className="flex justify-center gap-1 rounded-md border border-nirog-primary/15 bg-white/30 p-1 text-small">
          <span className="rounded-sm bg-white/70 px-4 py-1.5 font-medium text-nirog-primary">
            Sign up
          </span>
          <Link
            href={
              callbackUrl
                ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
                : "/login"
            }
            className="rounded-sm px-4 py-1.5 text-nirog-ink/60 transition-colors hover:text-nirog-ink"
          >
            Sign in
          </Link>
        </div>

        <h1 className="mt-6 text-center font-display text-page font-semibold">
          {accountType === "operator"
            ? "Create your doctor account"
            : "Create your account"}
        </h1>
        <p className="mt-1 text-center text-small text-nirog-ink/65">
          {accountType === "operator"
            ? "Add your practice details so patients can find you once verified."
            : "Get started with Nirog for free."}
        </p>

        <div
          className="mt-6 flex justify-center gap-1 rounded-md border border-nirog-primary/15 bg-white/30 p-1 text-small"
          role="group"
          aria-label="Account type"
        >
          <button
            type="button"
            aria-pressed={accountType === "patient"}
            onClick={() => {
              setAccountType("patient");
              setError("");
            }}
            className={`flex-1 rounded-sm px-3 py-1.5 font-medium transition-colors ${
              accountType === "patient"
                ? "bg-nirog-primary text-white"
                : "text-nirog-ink/60 hover:text-nirog-ink"
            }`}
          >
            Patient
          </button>
          <button
            type="button"
            aria-pressed={accountType === "operator"}
            onClick={() => {
              setAccountType("operator");
              setError("");
            }}
            className={`flex-1 rounded-sm px-3 py-1.5 font-medium transition-colors ${
              accountType === "operator"
                ? "bg-nirog-primary text-white"
                : "text-nirog-ink/60 hover:text-nirog-ink"
            }`}
          >
            Doctor / Clinic
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor="name" className={labelClass}>
              {accountType === "operator" ? "Doctor name" : "Full name"}
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
            />
            <p className="mt-1 text-caption text-nirog-ink/60">
              At least 6 characters, with one uppercase and one lowercase
              letter.
            </p>
          </div>

          <div>
            <p className={labelClass}>Profile photo (optional)</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt="Selected profile photo"
                  width={48}
                  height={48}
                  unoptimized
                  className="rounded-full object-cover"
                />
              ) : (
                <div className="flex size-12 items-center justify-center rounded-full bg-white/50 text-small font-medium text-nirog-primary">
                  {(name.trim().charAt(0) || "U").toUpperCase()}
                </div>
              )}
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                aria-label="Choose profile photo"
                className="hidden"
                disabled={isUploading}
                onChange={(event) => void handleImageFile(event)}
              />
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInput.current?.click()}
                className="rounded-md border border-nirog-primary/25 bg-white/30 px-3 py-2 text-small font-medium text-nirog-ink transition-colors hover:bg-white/60 disabled:opacity-60"
              >
                {isUploading
                  ? "Uploading…"
                  : imageUrl
                    ? "Change photo"
                    : "Upload photo"}
              </button>
            </div>
            <p className="mt-1 text-caption text-nirog-ink/60">
              JPG, PNG or WebP, up to 2 MB.
            </p>
          </div>

          {accountType === "operator" && (
            <div className="flex flex-col gap-4 border-t border-nirog-primary/15 pt-4">
              <div>
                <h2 className="font-display text-title font-semibold">
                  Practice details
                </h2>
                <p className="mt-1 text-caption text-nirog-ink/60">
                  Your profile starts unverified and is reviewed by an admin.
                </p>
              </div>

              <div>
                <label htmlFor="department" className={labelClass}>
                  Department
                </label>
                <select
                  id="department"
                  required
                  value={department}
                  onChange={(event) => setDepartment(event.target.value)}
                  className={inputClass}
                >
                  {departments.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="location" className={labelClass}>
                  City / Location
                </label>
                <input
                  id="location"
                  type="text"
                  required
                  placeholder="Dhaka"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="clinic-affiliation" className={labelClass}>
                  Hospital / Clinic
                </label>
                <input
                  id="clinic-affiliation"
                  type="text"
                  required
                  placeholder="Nirog Medical Center"
                  value={clinicAffiliation}
                  onChange={(event) => setClinicAffiliation(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="fee" className={labelClass}>
                  Consultation fee (৳)
                </label>
                <input
                  id="fee"
                  type="number"
                  min="0"
                  required
                  placeholder="800"
                  value={fee}
                  onChange={(event) => setFee(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="qualification" className={labelClass}>
                  Qualification
                </label>
                <input
                  id="qualification"
                  type="text"
                  required
                  placeholder="MBBS, MS (Cardiology)"
                  value={qualification}
                  onChange={(event) => setQualification(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="registration-number" className={labelClass}>
                  BMDC registration number
                </label>
                <input
                  id="registration-number"
                  type="text"
                  required
                  placeholder="BMDC-12345"
                  value={registrationNumber}
                  onChange={(event) => setRegistrationNumber(event.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {error && (
            <p className="text-small text-status-cancelled" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || isUploading}
            className="rounded-md bg-nirog-primary px-4 py-3 text-small font-medium text-white transition-colors hover:bg-nirog-forest disabled:opacity-60"
          >
            {isSubmitting
              ? "Creating account…"
              : accountType === "operator"
                ? "Create doctor account"
                : "Create account"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-nirog-primary/15" />
          <span className="text-caption text-nirog-ink/50">or</span>
          <span className="h-px flex-1 bg-nirog-primary/15" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={isSubmitting}
          className="w-full rounded-md border border-nirog-primary/25 bg-white/30 px-4 py-3 text-small font-medium text-nirog-ink transition-colors hover:bg-white/60 disabled:opacity-60"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-small text-nirog-ink/70">
          Already have an account?{" "}
          <Link
            href={
              callbackUrl
                ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
                : "/login"
            }
            className="font-medium text-nirog-primary underline underline-offset-4"
          >
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <main className="relative isolate flex min-h-screen items-center justify-center text-small text-nirog-ink/70">
          <AmbientSurface />
          Loading…
        </main>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
