"use client";

import { useActionState, useState } from "react";
import { Globe2, MapPin } from "lucide-react";
import { Card } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import {
  createMockCheckout,
  type CheckoutActionState,
} from "@/features/checkout/actions";
import {
  getShippingOption,
  paymentOptions,
  shippingOptions,
  type PaymentOptionValue,
  type ShippingOptionValue,
  type ShippingScopeValue,
} from "@/lib/checkout-options";
import { formatCurrency, IDR_PER_USD } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type CheckoutItem = {
  id: string;
  name: string;
  quantity: number;
  totalIdr: number;
};

const initialState: CheckoutActionState = { error: "", fieldErrors: {} };

function CheckoutFieldError({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  return message ? (
    <span id={id} className="mt-1 text-sm font-semibold text-rose-700">
      {message}
    </span>
  ) : null;
}

export function CheckoutForm({
  locale,
  recipientName,
  items,
  subtotalIdr,
  sellerGroupCount,
  labels,
}: {
  locale: Locale;
  recipientName: string;
  items: CheckoutItem[];
  subtotalIdr: number;
  sellerGroupCount: number;
  labels: {
    address: string;
    shipping: string;
    payment: string;
    voucher: string;
    placeOrder: string;
    summary: string;
    processing: string;
  };
}) {
  const [state, formAction] = useActionState(createMockCheckout, initialState);
  const [scope, setScope] = useState<ShippingScopeValue>("DOMESTIC");
  const [shippingOption, setShippingOption] =
    useState<ShippingOptionValue>("jne-regular-mock");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentOptionValue>("mock-bank-transfer");
  const [voucherCode, setVoucherCode] = useState("");
  const scopeShippingOptions = shippingOptions[scope];
  const scopePaymentOptions = paymentOptions[scope];
  const shippingFeeIdr =
    getShippingOption(scope, shippingOption)?.feeIdr ?? 0;
  const discountPerOrderIdr =
    voucherCode.trim().toUpperCase() === "LOKAL10" ? 10_000 : 0;
  const shippingTotalIdr = shippingFeeIdr * sellerGroupCount;
  const discountTotalIdr = discountPerOrderIdr * sellerGroupCount;
  const totalIdr = subtotalIdr + shippingTotalIdr - discountTotalIdr;

  function errorProps(field: string) {
    const hasError = Boolean(state.fieldErrors[field]);
    return {
      "aria-invalid": hasError || undefined,
      "aria-describedby": hasError ? `${field}-error` : undefined,
    };
  }

  function selectScope(nextScope: ShippingScopeValue) {
    setScope(nextScope);
    if (nextScope === "DOMESTIC") {
      setShippingOption("jne-regular-mock");
      setPaymentMethod("mock-bank-transfer");
    } else {
      setShippingOption("pos-indonesia-international-mock");
      setPaymentMethod("mock-card");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Card className="p-6">
        <form action={formAction} className="space-y-6">
          <input type="hidden" name="locale" value={locale} />

          <fieldset>
            <legend className="form-label mb-3">
              {locale === "id" ? "Tujuan pengiriman" : "Shipping destination"}
            </legend>
            <div className="checkout-scope-grid">
              <label
                className="checkout-scope-option"
                data-selected={scope === "DOMESTIC"}
              >
                <input
                  type="radio"
                  name="shippingScope"
                  value="DOMESTIC"
                  checked={scope === "DOMESTIC"}
                  onChange={() => selectScope("DOMESTIC")}
                />
                <MapPin className="size-5" aria-hidden />
                <span>
                  <strong>{locale === "id" ? "Dalam negeri" : "Domestic"}</strong>
                  <small>
                    {locale === "id"
                      ? "Alamat tujuan di Indonesia"
                      : "Destination address in Indonesia"}
                  </small>
                </span>
              </label>
              <label
                className="checkout-scope-option"
                data-selected={scope === "INTERNATIONAL"}
              >
                <input
                  type="radio"
                  name="shippingScope"
                  value="INTERNATIONAL"
                  checked={scope === "INTERNATIONAL"}
                  onChange={() => selectScope("INTERNATIONAL")}
                />
                <Globe2 className="size-5" aria-hidden />
                <span>
                  <strong>{locale === "id" ? "Luar negeri" : "International"}</strong>
                  <small>
                    {locale === "id"
                      ? "Alamat tujuan di luar Indonesia"
                      : "Destination outside Indonesia"}
                  </small>
                </span>
              </label>
            </div>
          </fieldset>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="form-label">
              {locale === "id" ? "Nama penerima" : "Recipient name"}
              <input
                className="form-input"
                name="shippingName"
                minLength={2}
                maxLength={100}
                defaultValue={recipientName}
                required
                {...errorProps("shippingName")}
              />
              <CheckoutFieldError
                id="shippingName-error"
                message={state.fieldErrors.shippingName}
              />
            </label>
            <label className="form-label">
              {locale === "id" ? "Telepon" : "Phone"}
              <input
                className="form-input"
                type="tel"
                name="shippingPhone"
                minLength={6}
                maxLength={30}
                required
                {...errorProps("shippingPhone")}
              />
              <CheckoutFieldError
                id="shippingPhone-error"
                message={state.fieldErrors.shippingPhone}
              />
            </label>
            <label className="form-label md:col-span-2">
              {labels.address}
              <textarea
                className="form-textarea"
                name="shippingAddress"
                minLength={8}
                maxLength={300}
                required
                {...errorProps("shippingAddress")}
              />
              <CheckoutFieldError
                id="shippingAddress-error"
                message={state.fieldErrors.shippingAddress}
              />
            </label>
            <label className="form-label">
              {scope === "DOMESTIC"
                ? locale === "id"
                  ? "Kota/Kabupaten"
                  : "City/Regency"
                : "City"}
              <input
                className="form-input"
                name="shippingCity"
                minLength={2}
                maxLength={100}
                required
                {...errorProps("shippingCity")}
              />
              <CheckoutFieldError
                id="shippingCity-error"
                message={state.fieldErrors.shippingCity}
              />
            </label>
            <label className="form-label">
              {scope === "DOMESTIC"
                ? locale === "id"
                  ? "Provinsi"
                  : "Province"
                : locale === "id"
                  ? "Negara bagian/Provinsi"
                  : "State/Province"}
              <input
                className="form-input"
                name="shippingRegion"
                minLength={2}
                maxLength={100}
                required
                {...errorProps("shippingRegion")}
              />
              <CheckoutFieldError
                id="shippingRegion-error"
                message={state.fieldErrors.shippingRegion}
              />
            </label>
            <label className="form-label">
              {locale === "id" ? "Kode pos" : "Postal code"}
              <input
                className="form-input"
                name="shippingPostalCode"
                minLength={3}
                maxLength={12}
                pattern="[A-Za-z0-9][A-Za-z0-9 \-]{2,11}"
                required
                {...errorProps("shippingPostalCode")}
              />
              <CheckoutFieldError
                id="shippingPostalCode-error"
                message={state.fieldErrors.shippingPostalCode}
              />
            </label>
            <label className="form-label">
              {locale === "id" ? "Negara" : "Country"}
              {scope === "DOMESTIC" ? (
                <>
                  <input className="form-input" value="Indonesia" readOnly />
                  <input type="hidden" name="shippingCountry" value="Indonesia" />
                </>
              ) : (
                <input
                  className="form-input"
                  name="shippingCountry"
                  minLength={2}
                  maxLength={100}
                  placeholder={locale === "id" ? "Contoh: Singapura" : "Example: Singapore"}
                  required
                  {...errorProps("shippingCountry")}
                />
              )}
              <CheckoutFieldError
                id="shippingCountry-error"
                message={state.fieldErrors.shippingCountry}
              />
            </label>
            <label className="form-label">
              {labels.shipping}
              <select
                className="form-select"
                name="shippingOption"
                value={shippingOption}
                onChange={(event) =>
                  setShippingOption(event.target.value as ShippingOptionValue)
                }
                {...errorProps("shippingOption")}
              >
                {Object.entries(scopeShippingOptions).map(([value, option]) => (
                  <option key={value} value={value}>
                    {option.label[locale]} - {formatCurrency(option.feeIdr, locale)}
                  </option>
                ))}
              </select>
              <CheckoutFieldError
                id="shippingOption-error"
                message={state.fieldErrors.shippingOption}
              />
            </label>
            <label className="form-label">
              {labels.payment}
              <select
                className="form-select"
                name="paymentMethod"
                value={paymentMethod}
                onChange={(event) =>
                  setPaymentMethod(event.target.value as PaymentOptionValue)
                }
                {...errorProps("paymentMethod")}
              >
                {Object.entries(scopePaymentOptions).map(([value, option]) => (
                  <option key={value} value={value}>
                    {option[locale]}
                  </option>
                ))}
              </select>
              <CheckoutFieldError
                id="paymentMethod-error"
                message={state.fieldErrors.paymentMethod}
              />
            </label>
            <label className="form-label md:col-span-2">
              {labels.voucher}
              <input
                className="form-input"
                name="voucherCode"
                placeholder="LOKAL10"
                maxLength={30}
                value={voucherCode}
                onChange={(event) => setVoucherCode(event.target.value)}
                {...errorProps("voucherCode")}
              />
              <CheckoutFieldError
                id="voucherCode-error"
                message={state.fieldErrors.voucherCode}
              />
            </label>
          </div>

          {state.error ? (
            <p
              className="rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700"
              role="alert"
              aria-live="assertive"
            >
              {state.error}
            </p>
          ) : null}

          <SubmitButton
            className="btn-primary w-full"
            pendingLabel={labels.processing}
            disabled={!items.length}
          >
            {labels.placeOrder}
          </SubmitButton>
        </form>
      </Card>

      <Card className="h-fit p-5 lg:sticky lg:top-24">
        <h2 className="text-lg font-extrabold text-stone-950">{labels.summary}</h2>
        <div className="mt-4 space-y-3 text-sm" aria-live="polite">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between gap-3">
              <span>
                {item.name} x {item.quantity}
              </span>
              <strong>{formatCurrency(item.totalIdr, locale)}</strong>
            </div>
          ))}
          <div className="border-t border-stone-200 pt-3 space-y-2">
            <div className="flex justify-between gap-3">
              <span>Subtotal</span>
              <strong>{formatCurrency(subtotalIdr, locale)}</strong>
            </div>
            <div className="flex justify-between gap-3">
              <span>
                {locale === "id" ? "Pengiriman" : "Shipping"}
                {sellerGroupCount > 1 ? ` x ${sellerGroupCount}` : ""}
              </span>
              <strong>{formatCurrency(shippingTotalIdr, locale)}</strong>
            </div>
            <div className="flex justify-between gap-3">
              <span>{locale === "id" ? "Diskon" : "Discount"}</span>
              <strong>-{formatCurrency(discountTotalIdr, locale)}</strong>
            </div>
            <div className="flex justify-between gap-3 border-t border-stone-200 pt-3 text-base">
              <span>Total</span>
              <strong>{formatCurrency(totalIdr, locale)}</strong>
            </div>
          </div>
        </div>
        <p className="mt-4 text-xs leading-5 text-stone-500">
          {locale === "id"
            ? "Setiap seller menghasilkan pesanan dan biaya pengiriman mock terpisah."
            : `USD uses the fixed academic rate of IDR ${IDR_PER_USD.toLocaleString("en-US")} per USD. Each seller creates a separate mock shipment.`}
        </p>
      </Card>
    </div>
  );
}
