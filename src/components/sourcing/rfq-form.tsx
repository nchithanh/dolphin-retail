"use client";

import { FormEvent, useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { categories } from "@/data/categories";
import { company } from "@/data/company";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { getStorefrontProductBySlug } from "@/lib/storefront";
import {
  generateRfqCode,
  isValidEmail,
  isValidPhone,
} from "@/lib/format";
import {
  getStorageRaw,
  setStorageRaw,
  subscribeStorageKey,
} from "@/lib/local-store";
import { STORAGE_KEYS } from "@/lib/storage";
import type { CategorySlug, RfqRequest } from "@/types/commerce";

const emptyForm = {
  contactName: "",
  companyName: "",
  phone: "",
  email: "",
  category: "industrial-supplies" as CategorySlug | "other",
  productRef: "",
  quantity: "",
  notes: "",
};

export function RfqForm() {
  const searchParams = useSearchParams();
  const productSlug = searchParams.get("product") || "";
  const prefillProduct = productSlug
    ? getStorefrontProductBySlug(productSlug)
    : undefined;

  const [form, setForm] = useState(() => ({
    ...emptyForm,
    category: prefillProduct?.category ?? emptyForm.category,
    productRef: prefillProduct?.name ?? "",
  }));
  const [prefilledSlug, setPrefilledSlug] = useState(productSlug);

  if (prefilledSlug !== productSlug) {
    setPrefilledSlug(productSlug);
    setForm((current) => ({
      ...current,
      category: prefillProduct?.category ?? emptyForm.category,
      productRef: prefillProduct?.name ?? "",
    }));
  }
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<RfqRequest | null>(null);
  const historyRaw = useSyncExternalStore(
    (listener) => subscribeStorageKey(STORAGE_KEYS.rfqs, listener),
    () => getStorageRaw(STORAGE_KEYS.rfqs, "[]"),
    () => "[]",
  );
  const history = useMemo(() => {
    try {
      return JSON.parse(historyRaw) as RfqRequest[];
    } catch {
      return [];
    }
  }, [historyRaw]);

  const categoryOptions = useMemo(
    () => [
      ...categories.map((category) => ({
        value: category.slug,
        label: category.name,
      })),
      { value: "other", label: "Nhu cầu khác / link Amazon, Taobao" },
    ],
    [],
  );

  function update<K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (form.contactName.trim().length < 2) next.contactName = "Vui lòng nhập họ tên.";
    if (form.companyName.trim().length < 2) next.companyName = "Vui lòng nhập tên công ty.";
    if (!isValidPhone(form.phone)) next.phone = "Số điện thoại / Zalo chưa hợp lệ.";
    if (!isValidEmail(form.email)) next.email = "Email chưa hợp lệ.";
    if (form.productRef.trim().length < 3) {
      next.productRef = "Nhập tên sản phẩm hoặc đường dẫn tham khảo.";
    }
    if (!form.quantity.trim()) next.quantity = "Vui lòng nhập số lượng dự kiến.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!validate()) return;
    const request: RfqRequest = {
      code: generateRfqCode(),
      createdAt: new Date().toISOString(),
      contactName: form.contactName.trim(),
      companyName: form.companyName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      category: form.category,
      productRef: form.productRef.trim(),
      quantity: form.quantity.trim(),
      notes: form.notes.trim(),
      productSlug: prefillProduct?.slug,
    };
    const nextHistory = [request, ...history].slice(0, 8);
    setStorageRaw(STORAGE_KEYS.rfqs, JSON.stringify(nextHistory));
    toast.success("Đã gửi yêu cầu báo giá", { description: request.code });
    setSubmitted(request);
  }

  return (
    <div className="container-page grid min-w-0 gap-8 py-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="min-w-0">
        <p className="eyebrow">Đặt hàng / B2B</p>
        <h1 className="headline mt-2 text-3xl md:text-4xl">
          Gửi yêu cầu nguồn hàng
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-muted">
          Dành cho vật tư công nghiệp, đơn số lượng lớn và sản phẩm cần tìm từ
          Amazon, Taobao hoặc nhà cung cấp nước ngoài.
        </p>

        {submitted ? (
          <div className="surface mt-6 p-6">
            <p className="eyebrow text-emerald">Đã nhận yêu cầu</p>
            <h2 className="headline mt-2 text-2xl">
              Mã báo giá{" "}
              <span className="whitespace-nowrap">{submitted.code}</span>
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              Dolphin Retail sẽ liên hệ qua Zalo hoặc email trong giờ làm việc để
              xác nhận quy cách, số lượng và lịch giao.
            </p>
            <button
              type="button"
              className="btn-secondary mt-5"
              onClick={() => {
                setSubmitted(null);
                setForm(emptyForm);
              }}
            >
              Gửi yêu cầu khác
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="surface mt-6 grid gap-4 p-5 md:p-6">
            <Field
              label="Họ tên người liên hệ"
              error={errors.contactName}
              value={form.contactName}
              onChange={(value) => update("contactName", value)}
            />
            <Field
              label="Tên công ty"
              error={errors.companyName}
              value={form.companyName}
              onChange={(value) => update("companyName", value)}
            />
            <div className="grid gap-4 md:grid-cols-2">
              <Field
                label="Số điện thoại / Zalo"
                error={errors.phone}
                value={form.phone}
                onChange={(value) => update("phone", value)}
              />
              <Field
                label="Email"
                error={errors.email}
                value={form.email}
                onChange={(value) => update("email", value)}
              />
            </div>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-navy">Danh mục</span>
              <select
                className="field"
                value={form.category}
                onChange={(event) =>
                  update("category", event.target.value as CategorySlug | "other")
                }
              >
                {categoryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <Field
              label="Tên sản phẩm hoặc link Amazon / Taobao"
              error={errors.productRef}
              value={form.productRef}
              onChange={(value) => update("productRef", value)}
            />
            <Field
              label="Số lượng dự kiến"
              error={errors.quantity}
              value={form.quantity}
              onChange={(value) => update("quantity", value)}
            />
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-navy">
                Ghi chú giao hàng / đóng gói
              </span>
              <textarea
                className="field min-h-28"
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                placeholder="Ví dụ: giao kho Bình Dương, cần CO/CQ, đóng pallet..."
              />
            </label>
            <button type="submit" className="btn-primary">
              Gửi yêu cầu báo giá
            </button>
          </form>
        )}
      </div>

      <aside className="min-w-0 space-y-4">
        <div className="relative overflow-hidden border border-line bg-midnight p-5 text-white">
          <div className="mb-4">
            <BrandLockup href="" tone="dark" size="sm" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">
            Quy trình 3 bước · Hotline {company.phone}
          </p>
          <ol className="mt-4 space-y-4">
            {[
              ["01", "Gửi nhu cầu", "Link Amazon/Taobao/1688 hoặc quy cách nhà máy."],
              ["02", "Nhận báo giá", "Giá, MOQ, chứng từ và lịch giao dự kiến."],
              ["03", "Chốt đơn", "Dolphin điều phối nguồn hàng và giao tại Việt Nam."],
            ].map(([step, title, text]) => (
              <li key={step}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                  {step}
                </p>
                <p className="mt-1 font-semibold">{title}</p>
                <p className="mt-1 text-sm leading-6 text-white/70">{text}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="surface p-5">
          <h2 className="text-lg font-semibold text-navy">Yêu cầu gần đây</h2>
          {history.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              Chưa có yêu cầu nào trên thiết bị này.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {history.map((item) => (
                <li key={item.code} className="border border-line bg-stone p-4">
                  <p className="text-sm font-semibold text-navy">{item.code}</p>
                  <p className="mt-1 text-sm text-muted">{item.productRef}</p>
                  <p className="mt-1 text-xs text-muted">
                    {item.companyName} · SL {item.quantity}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-navy">{label}</span>
      <input
        className="field"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? <span className="mt-1 block text-xs text-terracotta">{error}</span> : null}
    </label>
  );
}
