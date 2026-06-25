"use client";

import { useState, useSyncExternalStore } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/i18n";

const subscribeToHydration = () => () => undefined;
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export function LoginForm({
  locale,
  labels,
}: {
  locale: Locale;
  labels: { email: string; password: string; login: string };
}) {
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );

  async function onSubmit(formData: FormData) {
    setIsPending(true);
    setError("");
    const result = await signIn("credentials", {
      email: String(formData.get("email")),
      password: String(formData.get("password")),
      redirect: false,
    });
    setIsPending(false);

    if (result?.error) {
      setError(locale === "id" ? "Email atau password salah." : "Invalid email or password.");
      return;
    }

    const requestedUrl = new URL(
      searchParams.get("callbackUrl") ?? `/${locale}`,
      window.location.origin,
    );
    const isLocalLocaleRoute =
      requestedUrl.origin === window.location.origin &&
      (requestedUrl.pathname === `/${locale}` ||
        requestedUrl.pathname.startsWith(`/${locale}/`));
    const destination = isLocalLocaleRoute
      ? `${requestedUrl.pathname}${requestedUrl.search}${requestedUrl.hash}`
      : `/${locale}`;
    window.location.assign(destination);
  }

  return (
    <form
      action={onSubmit}
      className="space-y-4"
      data-testid="login-form"
      data-hydrated={isHydrated}
    >
      <label className="form-label">
        {labels.email}
        <input className="form-input" type="email" name="email" required />
      </label>
      <label className="form-label">
        {labels.password}
        <input className="form-input" type="password" name="password" required />
      </label>
      {error ? <p className="rounded-md bg-rose-50 p-3 text-sm font-semibold text-rose-700" role="alert" aria-live="assertive">{error}</p> : null}
      <button
        className="btn-primary w-full"
        type="submit"
        disabled={!isHydrated || isPending}
      >
        {isPending ? "..." : labels.login}
      </button>
    </form>
  );
}
