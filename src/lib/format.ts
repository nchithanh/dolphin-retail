import { USD_VND_REFERENCE_RATE } from "@/data/company";

export function formatVnd(value: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(Math.round(value))} ₫`;
}

export function formatUsd(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

function stampCode(prefix: string): string {
  const stamp = Date.now().toString().slice(-8);
  const rand = Math.floor(Math.random() * 90 + 10);
  return `${prefix}-${stamp}${rand}`;
}

export function generateOrderCode(): string {
  return stampCode("DR");
}

export function generateGlobalOrderCode(): string {
  return stampCode("GLB");
}

export function generateRfqCode(): string {
  return stampCode("RFQ");
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function normalizeVnPhone(value: string): string {
  const compact = value.replace(/[\s.\-()]/g, "");
  if (compact.startsWith("+84")) return `0${compact.slice(3)}`;
  if (compact.startsWith("84") && (compact.length === 11 || compact.length === 12)) {
    return `0${compact.slice(2)}`;
  }
  return compact;
}

export function isValidPhone(value: string): boolean {
  const phone = normalizeVnPhone(value);
  const isMobile = /^0(3|5|7|8|9)\d{8}$/.test(phone);
  const isLandline = /^02\d{8,9}$/.test(phone);
  return isMobile || isLandline;
}

export function parsePositiveInteger(value: string): number | null {
  const trimmed = value.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) return null;
  return Number(trimmed);
}

export function formatOrderAddress(parts: {
  address?: string;
  district?: string;
  city?: string;
}): string {
  return [parts.address, parts.district, parts.city]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(", ");
}

export function formatPaymentMethod(method: string): string {
  if (method === "cod") return "Thanh toán khi nhận hàng";
  if (method === "bank_transfer") return "Chuyển khoản ngân hàng";
  if (method === "b2b_net") return "Công nợ doanh nghiệp";
  return method;
}

export function isValidTaxCode(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length === 10 || digits.length === 13;
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function usdToVnd(usd: number): number {
  return Math.round(usd * USD_VND_REFERENCE_RATE);
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
