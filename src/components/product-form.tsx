"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import { SubmitButton } from "@/components/submit-button";
import {
  saveProduct,
  type ProductActionState,
} from "@/features/seller/actions";
import type { Locale } from "@/lib/i18n";
import { localize } from "@/lib/i18n";
import { defaultProductImage } from "@/lib/urls";

type ProductFormCategory = {
  id: string;
  nameId: string;
  nameEn: string;
};

type ProductFormData = {
  id: string;
  categoryId: string;
  nameId: string;
  nameEn: string;
  descriptionId: string;
  descriptionEn: string;
  price: number;
  materialId: string;
  materialEn: string;
  size: string;
  stock: number;
  originRegion: string;
  culturalStoryId: string;
  culturalStoryEn: string;
  images: Array<{ url: string }>;
};

const initialState: ProductActionState = {
  status: "idle",
  message: "",
  fieldErrors: {},
  values: {},
  revision: 0,
};

const productImageAccept = "image/jpeg,image/png,image/webp";

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <span id={id} className="mt-1 text-sm font-semibold text-rose-700">
      {message}
    </span>
  ) : null;
}

function ProductImageField({
  locale,
  initialImage,
  required,
  errorMessage,
}: {
  locale: Locale;
  initialImage: string;
  required: boolean;
  errorMessage?: string;
}) {
  const [previewUrl, setPreviewUrl] = useState(initialImage);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    const file = event.target.files?.[0];
    if (!file) {
      setPreviewUrl(initialImage);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    objectUrlRef.current = objectUrl;
    setPreviewUrl(objectUrl);
  }

  return (
    <div className="md:col-span-2">
      <label className="form-label" htmlFor="imageFile">
        {locale === "id" ? "Foto produk" : "Product photo"}
      </label>
      <div className="mt-2 grid gap-4 sm:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] sm:items-center">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
          <Image
            src={previewUrl}
            alt={
              locale === "id" ? "Pratinjau foto produk" : "Product photo preview"
            }
            fill
            sizes="288px"
            className="object-cover"
            unoptimized={previewUrl.startsWith("blob:")}
          />
        </div>
        <div>
          <input
            id="imageFile"
            className="form-input file:mr-3 file:rounded-md file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:font-semibold file:text-emerald-900"
            type="file"
            name="imageFile"
            accept={productImageAccept}
            required={required}
            onChange={handleImageChange}
            aria-invalid={Boolean(errorMessage) || undefined}
            aria-describedby={errorMessage ? "imageFile-error" : undefined}
          />
          <p className="mt-2 text-sm leading-6 text-stone-600">
            {locale === "id"
              ? "JPEG, PNG, atau WebP. Maksimal 4 MB."
              : "JPEG, PNG, or WebP. Maximum 4 MB."}
          </p>
          {!required ? (
            <p className="mt-1 text-sm leading-6 text-stone-500">
              {locale === "id"
                ? "Kosongkan untuk mempertahankan foto saat ini."
                : "Leave empty to keep the current photo."}
            </p>
          ) : null}
          <FieldError id="imageFile-error" message={errorMessage} />
        </div>
      </div>
    </div>
  );
}

export function ProductForm({
  locale,
  categories,
  product,
}: {
  locale: Locale;
  categories: ProductFormCategory[];
  product?: ProductFormData | null;
}) {
  const [state, formAction] = useActionState(saveProduct, initialState);

  function errorProps(field: string) {
    const hasError = Boolean(state.fieldErrors[field]);
    return {
      "aria-invalid": hasError || undefined,
      "aria-describedby": hasError ? `${field}-error` : undefined,
    };
  }

  function formValue(field: string, fallback: string | number | undefined) {
    return state.values[field] ?? fallback;
  }

  return (
    <form
      key={state.revision}
      action={formAction}
      className="grid gap-4 md:grid-cols-2"
    >
      <input type="hidden" name="locale" value={locale} />
      {product ? <input type="hidden" name="productId" value={product.id} /> : null}

      <label className="form-label">
        Kategori / Category
        <select
          className="form-select"
          name="categoryId"
          defaultValue={formValue("categoryId", product?.categoryId)}
          required
          {...errorProps("categoryId")}
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {localize(locale, category, "name")}
            </option>
          ))}
        </select>
        <FieldError id="categoryId-error" message={state.fieldErrors.categoryId} />
      </label>

      <label className="form-label">
        Price IDR
        <input
          className="form-input"
          type="number"
          name="price"
          min="1000"
          step="1"
          defaultValue={formValue("price", product?.price ?? 100000)}
          required
          {...errorProps("price")}
        />
        <FieldError id="price-error" message={state.fieldErrors.price} />
      </label>

      <label className="form-label">
        Nama Produk (ID)
        <input
          className="form-input"
          name="nameId"
          minLength={2}
          maxLength={120}
          defaultValue={formValue("nameId", product?.nameId)}
          required
          {...errorProps("nameId")}
        />
        <FieldError id="nameId-error" message={state.fieldErrors.nameId} />
      </label>

      <label className="form-label">
        Product Name (EN)
        <input
          className="form-input"
          name="nameEn"
          minLength={2}
          maxLength={120}
          defaultValue={formValue("nameEn", product?.nameEn)}
          required
          {...errorProps("nameEn")}
        />
        <FieldError id="nameEn-error" message={state.fieldErrors.nameEn} />
      </label>

      <label className="form-label">
        Deskripsi (ID)
        <textarea
          className="form-textarea"
          name="descriptionId"
          minLength={10}
          maxLength={2000}
          defaultValue={formValue("descriptionId", product?.descriptionId)}
          required
          {...errorProps("descriptionId")}
        />
        <FieldError
          id="descriptionId-error"
          message={state.fieldErrors.descriptionId}
        />
      </label>

      <label className="form-label">
        Description (EN)
        <textarea
          className="form-textarea"
          name="descriptionEn"
          minLength={10}
          maxLength={2000}
          defaultValue={formValue("descriptionEn", product?.descriptionEn)}
          required
          {...errorProps("descriptionEn")}
        />
        <FieldError
          id="descriptionEn-error"
          message={state.fieldErrors.descriptionEn}
        />
      </label>

      <label className="form-label">
        Material (ID)
        <input
          className="form-input"
          name="materialId"
          minLength={2}
          maxLength={120}
          defaultValue={formValue("materialId", product?.materialId)}
          required
          {...errorProps("materialId")}
        />
        <FieldError id="materialId-error" message={state.fieldErrors.materialId} />
      </label>

      <label className="form-label">
        Material (EN)
        <input
          className="form-input"
          name="materialEn"
          minLength={2}
          maxLength={120}
          defaultValue={formValue("materialEn", product?.materialEn)}
          required
          {...errorProps("materialEn")}
        />
        <FieldError id="materialEn-error" message={state.fieldErrors.materialEn} />
      </label>

      <label className="form-label">
        Size
        <input
          className="form-input"
          name="size"
          maxLength={120}
          defaultValue={formValue("size", product?.size)}
          required
          {...errorProps("size")}
        />
        <FieldError id="size-error" message={state.fieldErrors.size} />
      </label>

      <label className="form-label">
        Stock
        <input
          className="form-input"
          type="number"
          name="stock"
          min="0"
          step="1"
          defaultValue={formValue("stock", product?.stock ?? 1)}
          required
          {...errorProps("stock")}
        />
        <FieldError id="stock-error" message={state.fieldErrors.stock} />
      </label>

      <label className="form-label md:col-span-2">
        Origin Region
        <input
          className="form-input"
          name="originRegion"
          minLength={2}
          maxLength={120}
          defaultValue={formValue("originRegion", product?.originRegion)}
          required
          {...errorProps("originRegion")}
        />
        <FieldError
          id="originRegion-error"
          message={state.fieldErrors.originRegion}
        />
      </label>

      <ProductImageField
        key={state.revision}
        locale={locale}
        initialImage={product?.images[0]?.url ?? defaultProductImage}
        required={!product}
        errorMessage={state.fieldErrors.imageFile}
      />

      <label className="form-label">
        Cerita Budaya (ID)
        <textarea
          className="form-textarea"
          name="culturalStoryId"
          minLength={10}
          maxLength={3000}
          defaultValue={formValue("culturalStoryId", product?.culturalStoryId)}
          required
          {...errorProps("culturalStoryId")}
        />
        <FieldError
          id="culturalStoryId-error"
          message={state.fieldErrors.culturalStoryId}
        />
      </label>

      <label className="form-label">
        Cultural Story (EN)
        <textarea
          className="form-textarea"
          name="culturalStoryEn"
          minLength={10}
          maxLength={3000}
          defaultValue={formValue("culturalStoryEn", product?.culturalStoryEn)}
          required
          {...errorProps("culturalStoryEn")}
        />
        <FieldError
          id="culturalStoryEn-error"
          message={state.fieldErrors.culturalStoryEn}
        />
      </label>

      {state.message ? (
        <p
          className="rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700 md:col-span-2"
          role="alert"
          aria-live="assertive"
        >
          {state.message}
        </p>
      ) : null}

      <SubmitButton
        className="btn-primary md:col-span-2"
        pendingLabel={locale === "id" ? "Menyimpan..." : "Saving..."}
      >
        {locale === "id" ? "Simpan Produk" : "Save Product"}
      </SubmitButton>
    </form>
  );
}
