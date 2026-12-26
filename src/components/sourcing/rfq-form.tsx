"use client";

import { FormEvent, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { categories } from "@/data/categories";
import { company } from "@/data/company";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { Field } from "@/components/forms/field";
import { catalogService } from "@/services/catalog.service";
import { orderService } from "@/services/order.service";
import { isValidEmail, isValidPhone, isValidTaxCode } from "@/lib/format";
import { getStorageRaw, subscribeStorageKey } from "@/lib/local-store";
import { STORAGE_KEYS } from "@/lib/storage";
import type { CategorySlug, RfqRequest } from "@/types/commerce";

const emptyForm = {
  contactName: "",
  companyName: "",
  taxCode: "",
  phone: "",
  email: "",
  category: "industrial-supplies" as CategorySlug | "other",
  productRef: "",
  quantity: "",
  needCoCq: true,
  needVat: true,
  specRequirements: "",
  targetDate: "",
  deliveryLocation: "",
  notes: "",
};

export function RfqForm() {
  const searchParams = useSearchParams();
  const productSlug = searchParams.get("product") || "";
  const prefillProduct = productSlug
    ? catalogService.getProductBySlugSync(productSlug)
    : undefined;

  const [form, setForm] = useState(() => ({
    ...emptyForm,
    category: prefillProduct?.category ?? emptyForm.category,
    productRef: prefillProduct
      ? `${prefillProduct.name} (${prefillProduct.sku})`
      : "",
  }));
  const [prefilledSlug, setPrefilledSlug] = useState(productSlug);

  if (prefilledSlug !== productSlug) {
    setPrefilledSlug(productSlug);
    setForm((current) => ({
      ...current,
      category: prefillProduct?.category ?? emptyForm.category,
      productRef: prefillProduct
        ? `${prefillProduct.name} (${prefillProduct.sku})`
        : "",
    }));
  }
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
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
      ...categories
        .filter((category) => category.slug !== "global-products")
        .map((category) => ({
          value: category.slug,
          label: category.name,
        })),
      { value: "other", label: "Vật tư khác / quy cách riêng" },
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
    if (form.taxCode.trim() && !isValidTaxCode(form.taxCode)) {
      next.taxCode = "Mã số thuế gồm 10 hoặc 13 số.";
    }
    if (!isValidPhone(form.phone)) next.phone = "Số điện thoại / Zalo chưa hợp lệ.";
    if (form.email.trim() && !isValidEmail(form.email)) next.email = "Email chưa hợp lệ.";
    if (form.productRef.trim().length < 3) {
      next.productRef = "Nhập tên sản phẩm, SKU hoặc quy cách vật tư.";
    }
    if (!form.quantity.trim()) next.quantity = "Vui lòng nhập số lượng / MOQ dự kiến.";
    if (form.specRequirements.trim().length < 3) {
      next.specRequirements = "Nhập yêu cầu quy cách hoặc chứng từ.";
    }
    if (!form.targetDate) next.targetDate = "Chọn ngày cần hàng dự kiến.";
    if (form.deliveryLocation.trim().length < 2) {
      next.deliveryLocation = "Nhập địa điểm giao hàng.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!validate() || submitting) return;
    setSubmitting(true);
    try {
      const request = await orderService.submitRfq({
        contactName: form.contactName.trim(),
        companyName: form.companyName.trim(),
        taxCode: form.taxCode.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        category: form.category,
        productRef: form.productRef.trim(),
        quantity: form.quantity.trim(),
        needCoCq: form.needCoCq,
        needVat: form.needVat,
        specRequirements: form.specRequirements.trim(),
        targetDate: form.targetDate,
        deliveryLocation: form.deliveryLocation.trim(),
        notes: form.notes.trim(),
        productSlug: prefillProduct?.slug,
      });
      toast.success("Đã gửi yêu cầu báo giá", { description: request.code });
      setSubmitted(request);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không gửi được yêu cầu.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="min-w-0">
        <p className="eyebrow">Form RFQ kỹ thuật</p>
        <h2 className="headline mt-1 text-xl">Gửi yêu cầu báo giá</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
          Dành cho vật tư công nghiệp và đơn sỉ. Hàng đặt hộ Amazon đi theo trang
          Đặt hộ Amazon, không gửi tại form này.
        </p>

        {submitted ? (
          <div className="surface mt-6 p-6">
            <p className="eyebrow text-emerald">Đã nhận yêu cầu</p>
            <h2 className="headline mt-2 text-2xl">
              Mã báo giá <span className="whitespace-nowrap">{submitted.code}</span>
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              Dolphin Mart sẽ liên hệ qua Zalo hoặc điện thoại trong giờ làm việc
              để xác nhận quy cách, số lượng và lịch giao.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href={`/orders/?code=${submitted.code}`} className="btn-primary">
                Tra cứu mã RFQ
              </Link>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setSubmitted(null);
                  setForm(emptyForm);
                }}
              >
                Gửi yêu cầu khác
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="surface mt-6 grid gap-4 p-5 md:p-6" noValidate>
            <Field
              label="Tên doanh nghiệp"
              error={errors.companyName}
              value={form.companyName}
              onChange={(value) => update("companyName", value)}
            />
            <Field
              label="MST / xuất VAT"
              optional
              error={errors.taxCode}
              value={form.taxCode}
              onChange={(value) => update("taxCode", value)}
            />
            <Field
              label="Họ tên người liên hệ"
              error={errors.contactName}
              value={form.contactName}
              onChange={(value) => update("contactName", value)}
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
                optional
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
              label="Sản phẩm & sản lượng / SKU"
              error={errors.productRef}
              value={form.productRef}
              onChange={(value) => update("productRef", value)}
            />
            <Field
              label="Số lượng / MOQ"
              error={errors.quantity}
              value={form.quantity}
              onChange={(value) => update("quantity", value)}
            />
            <Field
              label="Yêu cầu quy cách / chứng từ"
              error={errors.specRequirements}
              value={form.specRequirements}
              onChange={(value) => update("specRequirements", value)}
            />
            <Field
              label="Tiến độ cần hàng"
              type="date"
              error={errors.targetDate}
              value={form.targetDate}
              onChange={(value) => update("targetDate", value)}
            />
            <Field
              label="Địa điểm giao"
              error={errors.deliveryLocation}
              value={form.deliveryLocation}
              onChange={(value) => update("deliveryLocation", value)}
            />
            <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-navy">
              <input
                type="checkbox"
                checked={form.needCoCq}
                onChange={(event) => update("needCoCq", event.target.checked)}
              />
              Cần CO/CQ theo lô
            </label>
            <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-navy">
              <input
                type="checkbox"
                checked={form.needVat}
                onChange={(event) => update("needVat", event.target.checked)}
              />
              Cần xuất hóa đơn VAT
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-navy">
                Ghi chú giao hàng / đóng gói
              </span>
              <textarea
                className="field min-h-28"
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                placeholder="Ví dụ: giao kho Bình Dương, đóng pallet..."
              />
            </label>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Đang gửi yêu cầu..." : "Gửi yêu cầu báo giá"}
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
            Tư vấn trực tiếp · Zalo {company.zalo}
          </p>
          <ol className="mt-4 space-y-4">
            {[
              ["01", "Gửi nhu cầu", "SKU, quy cách nhà máy, MOQ và ngày cần hàng."],
              ["02", "Nhận báo giá", "Giá, chứng từ CO/CQ, VAT và lịch giao theo lô."],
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
          <a
            href={company.zaloUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-primary mt-6 w-full"
          >
            Chat Zalo {company.zalo}
          </a>
        </div>
        <div className="surface p-5">
          <h2 className="text-lg font-semibold text-navy">Yêu cầu gần đây</h2>
          {history.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Chưa có yêu cầu nào trên thiết bị này.</p>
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
