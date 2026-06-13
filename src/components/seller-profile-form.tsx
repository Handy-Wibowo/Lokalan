"use client";

import { useActionState } from "react";
import type { Seller } from "@prisma/client";
import {
  type SellerProfileActionState,
  updateSellerProfile,
} from "@/features/seller/actions";
import type { Locale } from "@/lib/i18n";
import { SubmitButton } from "@/components/submit-button";

const initialState: SellerProfileActionState = {
  status: "idle",
  message: "",
};

export function SellerProfileForm({
  locale,
  seller,
}: {
  locale: Locale;
  seller: Pick<
    Seller,
    | "storeName"
    | "artisanName"
    | "location"
    | "originRegion"
    | "descriptionId"
    | "descriptionEn"
    | "logoUrl"
  >;
}) {
  const [state, formAction] = useActionState(updateSellerProfile, initialState);

  return (
    <form action={formAction} className="grid gap-4 md:grid-cols-2">
      <input type="hidden" name="locale" value={locale} />
      <label className="form-label">
        {locale === "id" ? "Nama Toko" : "Store Name"}
        <input
          className="form-input"
          name="storeName"
          defaultValue={seller.storeName}
          minLength={2}
          maxLength={80}
          required
        />
      </label>
      <label className="form-label">
        {locale === "id" ? "Nama Perajin / UMKM" : "Artisan / UMKM Name"}
        <input
          className="form-input"
          name="artisanName"
          defaultValue={seller.artisanName}
          minLength={2}
          maxLength={80}
          required
        />
      </label>
      <label className="form-label">
        {locale === "id" ? "Lokasi" : "Location"}
        <input
          className="form-input"
          name="location"
          defaultValue={seller.location}
          minLength={2}
          maxLength={120}
          required
        />
      </label>
      <label className="form-label">
        {locale === "id" ? "Daerah Asal" : "Origin Region"}
        <input
          className="form-input"
          name="originRegion"
          defaultValue={seller.originRegion}
          minLength={2}
          maxLength={80}
          required
        />
      </label>
      <label className="form-label md:col-span-2">
        {locale === "id" ? "Path Logo Lokal" : "Local Logo Path"}
        <input
          className="form-input"
          name="logoUrl"
          defaultValue={seller.logoUrl ?? ""}
          placeholder="/assets/artisan-rupa-rasa.png"
          pattern="/.*"
        />
        <span className="text-xs font-medium text-stone-500">
          {locale === "id"
            ? "Gunakan aset lokal dari folder public, misalnya /assets/artisan-rupa-rasa.png."
            : "Use a local asset from the public folder, for example /assets/artisan-rupa-rasa.png."}
        </span>
      </label>
      <label className="form-label">
        Deskripsi Indonesia
        <textarea
          className="form-textarea"
          name="descriptionId"
          defaultValue={seller.descriptionId}
          minLength={20}
          maxLength={1200}
          required
        />
      </label>
      <label className="form-label">
        English Description
        <textarea
          className="form-textarea"
          name="descriptionEn"
          defaultValue={seller.descriptionEn}
          minLength={20}
          maxLength={1200}
          required
        />
      </label>
      {state.message ? (
        <p
          className={
            state.status === "success"
              ? "md:col-span-2 text-sm font-semibold text-emerald-800"
              : "md:col-span-2 text-sm font-semibold text-rose-700"
          }
          role={state.status === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {state.message}
        </p>
      ) : null}
      <SubmitButton
        className="btn-primary md:col-span-2"
        pendingLabel={locale === "id" ? "Menyimpan profil..." : "Saving profile..."}
      >
        {locale === "id" ? "Simpan Profil" : "Save Profile"}
      </SubmitButton>
    </form>
  );
}
