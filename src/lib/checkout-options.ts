import type { Locale } from "@/lib/i18n";

export const shippingScopes = ["DOMESTIC", "INTERNATIONAL"] as const;
export type ShippingScopeValue = (typeof shippingScopes)[number];

export const shippingOptions = {
  DOMESTIC: {
    "jne-regular-mock": {
      feeIdr: 25_000,
      label: {
        id: "JNE Regular Mock",
        en: "JNE Regular Mock",
      },
    },
    "jnt-express-mock": {
      feeIdr: 45_000,
      label: {
        id: "J&T Express Mock",
        en: "J&T Express Mock",
      },
    },
  },
  INTERNATIONAL: {
    "pos-indonesia-international-mock": {
      feeIdr: 350_000,
      label: {
        id: "Pos Indonesia International Mock",
        en: "Pos Indonesia International Mock",
      },
    },
    "dhl-express-international-mock": {
      feeIdr: 650_000,
      label: {
        id: "DHL Express International Mock",
        en: "DHL Express International Mock",
      },
    },
  },
} as const;

export const paymentOptions = {
  DOMESTIC: {
    "mock-bank-transfer": {
      id: "Transfer bank mock",
      en: "Mock bank transfer",
    },
    "mock-card": {
      id: "Kartu kredit/debit mock",
      en: "Mock credit/debit card",
    },
    "mock-ewallet": {
      id: "E-wallet mock",
      en: "Mock e-wallet",
    },
  },
  INTERNATIONAL: {
    "mock-card": {
      id: "Kartu kredit/debit mock",
      en: "Mock credit/debit card",
    },
    "mock-paypal": {
      id: "PayPal mock",
      en: "Mock PayPal",
    },
  },
} as const;

export type ShippingOptionValue =
  | keyof typeof shippingOptions.DOMESTIC
  | keyof typeof shippingOptions.INTERNATIONAL;

export type PaymentOptionValue =
  | keyof typeof paymentOptions.DOMESTIC
  | keyof typeof paymentOptions.INTERNATIONAL;

export function getShippingOption(
  scope: ShippingScopeValue,
  value: string,
) {
  const options = shippingOptions[scope] as Record<
    string,
    { feeIdr: number; label: Record<Locale, string> }
  >;
  return options[value];
}

export function getPaymentOption(
  scope: ShippingScopeValue,
  value: string,
) {
  const options = paymentOptions[scope] as Record<string, Record<Locale, string>>;
  return options[value];
}

export function shippingOptionLabel(value: string, locale: Locale) {
  for (const scope of shippingScopes) {
    const option = getShippingOption(scope, value);
    if (option) return option.label[locale];
  }
  return value;
}

export function paymentOptionLabel(value: string | null | undefined, locale: Locale) {
  if (!value) return "-";
  for (const scope of shippingScopes) {
    const option = getPaymentOption(scope, value);
    if (option) return option[locale];
  }
  return value;
}

export function shippingScopeLabel(scope: ShippingScopeValue, locale: Locale) {
  if (scope === "DOMESTIC") {
    return locale === "id" ? "Dalam negeri" : "Domestic";
  }
  return locale === "id" ? "Luar negeri" : "International";
}
