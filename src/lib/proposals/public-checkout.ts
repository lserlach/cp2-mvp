import { generateId } from "@/lib/store-utils";

export type CheckoutPayerType = "individual" | "company";

export type CheckoutStep = "payer-type" | "details" | "payment" | "success";

export interface IndividualCheckoutDetails {
  fullName: string;
  email: string;
  phone: string;
}

export interface CompanyCheckoutDetails {
  inn: string;
}

export type CheckoutDetails =
  | { payerType: "individual"; data: IndividualCheckoutDetails }
  | { payerType: "company"; data: CompanyCheckoutDetails };

export interface GeneratedCheckoutPayment {
  id: string;
  amount: number;
  label: string;
  paymentUrl: string;
  invoiceNumber: string;
  createdAt: string;
}

export const EMPTY_INDIVIDUAL_DETAILS: IndividualCheckoutDetails = {
  fullName: "",
  email: "",
  phone: "",
};

export const EMPTY_COMPANY_DETAILS: CompanyCheckoutDetails = {
  inn: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10;
}

export function validateIndividualDetails(
  data: IndividualCheckoutDetails
): Partial<Record<keyof IndividualCheckoutDetails, string>> {
  const errors: Partial<Record<keyof IndividualCheckoutDetails, string>> = {};

  if (!data.fullName.trim()) {
    errors.fullName = "Укажите ФИО";
  }
  if (!data.email.trim()) {
    errors.email = "Укажите email";
  } else if (!isValidEmail(data.email)) {
    errors.email = "Некорректный email";
  }
  if (!data.phone.trim()) {
    errors.phone = "Укажите телефон";
  } else if (!isValidPhone(data.phone)) {
    errors.phone = "Некорректный номер телефона";
  }

  return errors;
}

export function validateCompanyDetails(
  _data: CompanyCheckoutDetails
): Partial<Record<keyof CompanyCheckoutDetails, string>> {
  return {};
}

export async function generateCheckoutPayment(params: {
  proposalSlug: string;
  proposalTitle: string;
  payer: CheckoutDetails;
  amount: number;
  paymentLabel: string;
}): Promise<GeneratedCheckoutPayment> {
  await new Promise((resolve) => setTimeout(resolve, 900));

  const invoiceNumber = `INV-${params.proposalSlug.slice(0, 8).toUpperCase()}-${Date.now().toString().slice(-6)}`;

  return {
    id: generateId("checkout"),
    amount: params.amount,
    label: params.paymentLabel,
    paymentUrl: `https://pay.example.com/checkout/${params.proposalSlug}?invoice=${invoiceNumber}`,
    invoiceNumber,
    createdAt: new Date().toISOString(),
  };
}

export function getCheckoutPayerLabel(payer: CheckoutDetails): string {
  if (payer.payerType === "individual") {
    return payer.data.fullName.trim();
  }
  return `ИНН ${payer.data.inn.trim()}`;
}
