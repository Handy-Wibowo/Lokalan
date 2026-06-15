"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function useRouteLocale() {
  return usePathname().startsWith("/en") ? "en" : "id";
}

export function RouteLoadingState() {
  const locale = useRouteLocale();
  return (
    <main id="main-content" className="mx-auto min-h-[55vh] w-full max-w-7xl px-4 py-8 lg:px-6">
      <div role="status" aria-live="polite" aria-busy="true">
        <p className="font-bold text-emerald-800">
          {locale === "id" ? "Memuat halaman..." : "Loading page..."}
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-3" aria-hidden="true">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-36 animate-pulse rounded-xl bg-stone-200" />
          ))}
        </div>
      </div>
    </main>
  );
}

export function RouteErrorState({ retry }: { retry: () => void }) {
  const locale = useRouteLocale();
  return (
    <main id="main-content" className="mx-auto min-h-[55vh] w-full max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-extrabold text-stone-950">
        {locale === "id" ? "Halaman tidak dapat dimuat" : "The page could not be loaded"}
      </h1>
      <p className="mt-3 text-stone-600">
        {locale === "id"
          ? "Terjadi masalah sementara. Coba muat ulang halaman ini."
          : "A temporary problem occurred. Try loading this page again."}
      </p>
      <button className="btn-primary mt-6" type="button" onClick={retry}>
        {locale === "id" ? "Coba lagi" : "Try again"}
      </button>
    </main>
  );
}

export function RouteNotFoundState() {
  const locale = useRouteLocale();
  return (
    <main id="main-content" className="mx-auto min-h-[55vh] w-full max-w-3xl px-4 py-16 text-center">
      <p className="text-sm font-extrabold text-emerald-800">404</p>
      <h1 className="mt-2 text-2xl font-extrabold text-stone-950">
        {locale === "id" ? "Halaman tidak ditemukan" : "Page not found"}
      </h1>
      <p className="mt-3 text-stone-600">
        {locale === "id"
          ? "Alamat yang dibuka tidak tersedia atau sudah berubah."
          : "The requested address is unavailable or has changed."}
      </p>
      <Link className="btn-primary mt-6" href={`/${locale}`}>
        {locale === "id" ? "Kembali ke beranda" : "Return home"}
      </Link>
    </main>
  );
}
