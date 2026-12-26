"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/api/auth";
import { safeCallbackUrl } from "@/hooks/use-auth-guard";
import { AmbientSurface } from "@/components/ambient-surface";

function dashboardForRole(role: string | undefined): string {
  if (role === "operator") return "/dashboard/operator";
  if (role === "admin") return "/dashboard/admin";
  return "/dashboard/patient";
}

const inputClass =
  "mt-1 w-full rounded-md border border-nirog-primary/20 bg-white/30 px-4 py-3 text-body text-nirog-ink placeholder:text-nirog-ink/45 focus:border-nirog-primary focus:outline-none focus:ring-2 focus:ring-nirog-primary/20";

function LoginForm() {
  const router = useRouter();
  const callbackUrl = safeCallbackUrl(useSearchParams().get("callbackUrl"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const result = await authClient.signIn.email({ email, password });

    if (result.error) {
      setError(result.error.message ?? "Unable to log in");
      setIsSubmitting(false);
      return;
    }

    const role = (result.data?.user as { role?: string } | undefined)?.role;
    router.push(callbackUrl ?? dashboardForRole(role));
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
    <main className="relative isolate flex min-h-screen items-center justify-center px-4 py-24">
      <AmbientSurface />

      <div className="w-full max-w-md rounded-xl border border-white/70 bg-white/40 p-7 text-nirog-ink shadow-sm backdrop-blur-md sm:p-8">
        <div className="flex justify-center gap-1 rounded-md border border-nirog-primary/15 bg-white/30 p-1 text-small">
          <Link
            href={
              callbackUrl
                ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
                : "/register"
            }
            className="rounded-sm px-4 py-1.5 text-nirog-ink/60 transition-colors hover:text-nirog-ink"
          >
            Sign up
          </Link>
          <span className="rounded-sm bg-white/70 px-4 py-1.5 font-medium text-nirog-primary">
            Sign in
          </span>
        </div>

        <h1 className="mt-6 text-center font-display text-page font-semibold">
          Log in to Nirog
        </h1>
        <p className="mt-1 text-center text-small text-nirog-ink/65">
          Continue to your appointments and care.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor="email" className="text-small text-nirog-ink/80">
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
            <label htmlFor="password" className="text-small text-nirog-ink/80">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
            />
          </div>

          {error && (
            <p className="text-small text-status-cancelled" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-nirog-primary px-4 py-3 text-small font-medium text-white transition-colors hover:bg-nirog-forest disabled:opacity-60"
          >
            {isSubmitting ? "Logging in…" : "Log in"}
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
          New to Nirog?{" "}
          <Link
            href={
              callbackUrl
                ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
                : "/register"
            }
            className="font-medium text-nirog-primary underline underline-offset-4"
          >
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="relative isolate flex min-h-screen items-center justify-center text-small text-nirog-ink/70">
          <AmbientSurface />
          Loading…
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
