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
import { Button } from "@/components/ui/button";

type SelectedRole = "patient" | "operator";

function dashboardForRole(role: string | undefined): string {
  if (role === "operator") return "/dashboard/operator";
  if (role === "admin") return "/dashboard/admin";
  return "/dashboard/patient";
}

function RegisterForm() {
  const router = useRouter();
  const callbackUrl = safeCallbackUrl(useSearchParams().get("callbackUrl"));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [role, setRole] = useState<SelectedRole>("patient");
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

    const result = await authClient.signUp.email({
      name,
      email,
      password,
      image: imageUrl,
      role,
    });

    if (result.error) {
      setError(result.error.message ?? "Unable to create account");
      setIsSubmitting(false);
      return;
    }

    const createdRole = (result.data?.user as { role?: string } | undefined)
      ?.role;
    router.push(callbackUrl ?? dashboardForRole(createdRole ?? role));
  };

  const handleGoogle = async () => {
    setError("");
    setIsSubmitting(true);

    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL: callbackUrl ?? "/dashboard/patient",
    });

    if (result.error) {
      setError(result.error.message ?? "Unable to continue with Google");
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-lg border border-nirog-mint bg-white p-6 shadow-sm">
        <h1 className="font-display text-page font-bold text-nirog-ink">
          Create your Nirog account
        </h1>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor="name" className="text-small text-nirog-ink">
              Full name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1 w-full rounded-md border border-nirog-mint px-4 py-3 text-body focus:border-nirog-primary focus:outline-none focus:ring-2 focus:ring-nirog-primary/20"
            />
          </div>

          <div>
            <label htmlFor="email" className="text-small text-nirog-ink">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-md border border-nirog-mint px-4 py-3 text-body focus:border-nirog-primary focus:outline-none focus:ring-2 focus:ring-nirog-primary/20"
            />
          </div>

          <div>
            <label htmlFor="password" className="text-small text-nirog-ink">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-md border border-nirog-mint px-4 py-3 text-body focus:border-nirog-primary focus:outline-none focus:ring-2 focus:ring-nirog-primary/20"
            />
            <p className="mt-1 text-caption text-nirog-ink/60">
              At least 6 characters, with one uppercase and one lowercase
              letter.
            </p>
          </div>

          <div>
            <p className="text-small text-nirog-ink">
              Profile photo (optional)
            </p>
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
                <div className="flex size-12 items-center justify-center rounded-full bg-nirog-mint text-small font-medium text-nirog-primary">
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
              <Button
                type="button"
                variant="outline"
                disabled={isUploading}
                onClick={() => fileInput.current?.click()}
              >
                {isUploading
                  ? "Uploading…"
                  : imageUrl
                    ? "Change photo"
                    : "Upload photo"}
              </Button>
            </div>
            <p className="mt-1 text-caption text-nirog-ink/60">
              JPG, PNG or WebP, up to 2 MB. Your photo is uploaded before
              account creation.
            </p>
          </div>

          <fieldset>
            <legend className="text-small text-nirog-ink">Register as</legend>
            <div className="mt-2 flex gap-4">
              <label className="flex items-center gap-2 text-small text-nirog-ink">
                <input
                  type="radio"
                  name="role"
                  value="patient"
                  checked={role === "patient"}
                  onChange={() => setRole("patient")}
                />
                Patient
              </label>
              <label className="flex items-center gap-2 text-small text-nirog-ink">
                <input
                  type="radio"
                  name="role"
                  value="operator"
                  checked={role === "operator"}
                  onChange={() => setRole("operator")}
                />
                Doctor / Clinic
              </label>
            </div>
          </fieldset>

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
            {isSubmitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-nirog-mint" />
          <span className="text-caption text-nirog-ink/50">or</span>
          <span className="h-px flex-1 bg-nirog-mint" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={isSubmitting}
          className="w-full rounded-md border border-nirog-primary px-4 py-3 text-small font-medium text-nirog-primary transition-colors hover:bg-nirog-mint disabled:opacity-60"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-small text-nirog-ink/70">
          Already have an account?{" "}
          <Link
            href={
              callbackUrl
                ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
                : "/login"
            }
            className="text-nirog-primary underline"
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
        <main className="mx-auto max-w-md px-4 py-12 text-small text-nirog-ink/70">
          Loading…
        </main>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
