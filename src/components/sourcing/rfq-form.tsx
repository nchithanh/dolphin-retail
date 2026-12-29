"use client";

import { FormEvent, useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { categories } from "@/data/categories";
import { Field, TextAreaField } from "@/components/forms/field";
import { ErrorSummary } from "@/components/forms/error-summary";
import { DemoSuccess } from "@/components/forms/demo-success";
import { catalogService } from "@/services/catalog.service";
import { orderService } from "@/services/order.service";
import { DEMO_TOAST } from "@/lib/demo";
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
  needCoCq: false,
  needVat: false,
  specRequirements: "",
  targetDate: "",
  deliveryLocation: "",
  notes: "",
};

function quantityLooksValid(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/^[-+]?\d+([.,]\d+)?$/.test(trimmed)) {
    const parsed = Number(trimmed.replace(",", "."));
    return Number.isFinite(parsed) && parsed > 0;
  }
  return /\d/.test(trimmed);
}

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function RfqForm() {
  const searchParams = useSearchParams();
  const productSlug = searchParams.get("product") || "";
  const prefillProduct = productSlug
    ? catalogService.getProductBySlugSync(productSlug)
    : undefined;

  const [form, setForm] = useState(() => ({
    ...emptyForm,
    category: prefillProduct?.category ?? emptyForm.category,
    productRef: prefillProduct ? `${prefillProduct.sku} — ${prefillProduct.name}` : "",
    quantity: prefillProduct ? String(prefillProduct.moq) : "",
  }));
  const [prefilledSlug, setPrefilledSlug] = useState(productSlug);

  if (prefilledSlug !== productSlug) {
    setPrefilledSlug(productSlug);
    setForm((current) => ({
      ...current,
      category: prefillProduct?.category ?? emptyForm.category,
      productRef: prefillProduct ? `${prefillProduct.sku} — ${prefillProduct.name}` : "",
      quantity: prefillProduct ? String(prefillProduct.moq) : current.quantity,
    }));
  }
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorFocusKey, setErrorFocusKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<RfqRequest | null>(null);
  const historyRaw = useSyncExternalStore(
    (listener) => subscribeStorageKey(STORAGE_KEYS.rfqs, listener),
    () => getStorageRaw(STORAGE_KEYS.rfqs, "[]"),
    () => "[]",
  );
  const history = useMemo(() => {
    try {
      const parsed = JSON.parse(historyRaw) as RfqRequest[];
      return Array.isArray(parsed) ? parsed : [];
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
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function validate() {
    const next: Record<string, string> = {};
    if (form.companyName.trim().length < 2) next.companyName = "Tên doanh nghiệp: vui lòng nhập tên doanh nghiệp.";
    if (form.taxCode.trim() && !isValidTaxCode(form.taxCode)) {
      next.taxCode = "MST: nhập đúng 10 hoặc 13 chữ số.";
    }
    if (form.contactName.trim().length < 2) next.contactName = "Họ tên người liên hệ: vui lòng nhập họ tên.";
    if (!isValidPhone(form.phone)) next.phone = "Số điện thoại / Zalo: nhập số di động gồm 10 chữ số.";
    if (form.email.trim() && !isValidEmail(form.email)) next.email = "Email chưa hợp lệ.";
    if (form.productRef.trim().length < 3) {
      next.productRef = "Sản phẩm: nhập tên sản phẩm, SKU hoặc quy cách vật tư.";
    }
    if (!quantityLooksValid(form.quantity)) {
      next.quantity = "Số lượng / MOQ: nhập số lớn hơn 0, có thể kèm đơn vị.";
    }
    if (form.specRequirements.trim().length < 3) {
      next.specRequirements = "Yêu cầu quy cách / chứng từ: nhập ít nhất 3 ký tự.";
    }
    if (!form.targetDate) next.targetDate = "Tiến độ cần hàng: chọn ngày cần hàng dự kiến.";
    else if (form.targetDate < todayIso()) next.targetDate = "Tiến độ cần hàng: chọn ngày từ hôm nay trở đi.";
    if (form.deliveryLocation.trim().length < 2) {
      next.deliveryLocation = "Địa điểm giao: nhập địa điểm giao hàng.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;
    if (!validate()) {
      setErrorFocusKey((current) => current + 1);
      return;
    }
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
        productSlug:
          prefillProduct && form.productRef.includes(prefillProduct.sku)
            ? prefillProduct.slug
            : undefined,
      });
      toast.success(DEMO_TOAST, { description: `Mã lưu trên thiết bị ${request.code}` });
      setSubmitted(request);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không lưu được yêu cầu trên thiết bị này.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <DemoSuccess
        title="Đã lưu yêu cầu báo giá trên thiết bị này"
        code={submitted.code}
        trackHref={`/orders/?code=${submitted.code}`}
        extra={
          <p className="mt-3 text-sm text-muted">
            {submitted.companyName} · {submitted.productRef} · SL {submitted.quantity}
          </p>
        }
      />
    );
  }

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
      <form id="rfq-form" onSubmit={onSubmit} className="surface grid min-w-0 gap-4 p-4 md:p-6" noValidate>
        <div>
          <h2 className="text-lg font-bold">Biểu mẫu yêu cầu báo giá B2B (RFQ)</h2>
          <p className="mt-1 text-sm text-muted">
            Đánh dấu * là thông tin bắt buộc. Bản demo chỉ lưu yêu cầu trên thiết bị này.
          </p>
        </div>
        <ErrorSummary errors={errors} focusKey={errorFocusKey} />
        <div className="grid gap-4 md:grid-cols-2">
          <Field
            id="companyName"
            label="Tên doanh nghiệp"
            error={errors.companyName}
            value={form.companyName}
            autoComplete="organization"
            onChange={(value) => update("companyName", value)}
          />
          <Field
            id="taxCode"
            label="MST / xuất VAT"
            optional
            error={errors.taxCode}
            value={form.taxCode}
            placeholder="10 hoặc 13 số"
            onChange={(value) => update("taxCode", value)}
          />
          <Field
            id="contactName"
            label="Họ tên người liên hệ"
            error={errors.contactName}
            value={form.contactName}
            autoComplete="name"
            onChange={(value) => update("contactName", value)}
          />
          <Field
            id="phone"
            label="Số điện thoại / Zalo"
            error={errors.phone}
            value={form.phone}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="Nhập số điện thoại di động"
            onChange={(value) => update("phone", value)}
          />
        </div>
        <Field
          id="email"
          label="Email"
          optional
          type="email"
          autoComplete="email"
          error={errors.email}
          value={form.email}
          onChange={(value) => update("email", value)}
        />
        <div className="grid gap-4 border-t border-line pt-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold" htmlFor="category">
              Danh mục <span className="text-terracotta">*</span>
            </label>
            <select
              id="category"
              className="field"
              value={form.category}
              onChange={(event) => update("category", event.target.value as CategorySlug | "other")}
            >
              {categoryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <Field
            id="productRef"
            label="Sản phẩm & sản lượng / SKU"
            error={errors.productRef}
            value={form.productRef}
            onChange={(value) => update("productRef", value)}
          />
          <Field
            id="quantity"
            label="Số lượng / MOQ"
            error={errors.quantity}
            value={form.quantity}
            hint={
              prefillProduct
                ? `Tối thiểu ${prefillProduct.moq} ${prefillProduct.unit} theo dữ liệu SKU.`
                : "Có thể ghi kèm đơn vị, ví dụ 200 bao."
            }
            onChange={(value) => update("quantity", value)}
          />
          <Field
            id="specRequirements"
            label="Yêu cầu quy cách / chứng từ"
            error={errors.specRequirements}
            value={form.specRequirements}
            onChange={(value) => update("specRequirements", value)}
          />
          <Field
            id="targetDate"
            label="Tiến độ cần hàng"
            type="date"
            error={errors.targetDate}
            value={form.targetDate}
            onChange={(value) => update("targetDate", value)}
          />
          <Field
            id="deliveryLocation"
            label="Địa điểm giao"
            error={errors.deliveryLocation}
            value={form.deliveryLocation}
            autoComplete="shipping street-address"
            onChange={(value) => update("deliveryLocation", value)}
          />
        </div>
        <fieldset className="min-w-0 border-0 p-0">
          <legend className="mb-2 text-[13px] font-semibold">
            Chứng từ và hóa đơn <span className="font-normal text-muted">(không bắt buộc)</span>
          </legend>
          <div className="flex flex-wrap gap-6">
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input
                id="needCoCq"
                type="checkbox"
                checked={form.needCoCq}
                onChange={(event) => update("needCoCq", event.target.checked)}
              />
              Cần CO/CQ theo lô
            </label>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input
                id="needVat"
                type="checkbox"
                checked={form.needVat}
                onChange={(event) => update("needVat", event.target.checked)}
              />
              Cần xuất hóa đơn VAT
            </label>
          </div>
        </fieldset>
        <TextAreaField
          id="notes"
          label="Ghi chú giao hàng / đóng gói"
          optional
          value={form.notes}
          placeholder="Ví dụ: giao kho Bình Dương, đóng pallet..."
          onChange={(value) => update("notes", value)}
        />
        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? "Đang lưu trên thiết bị..." : "Lưu yêu cầu báo giá trên thiết bị"}
          </button>
        </div>
      </form>

      <aside className="surface h-fit p-5">
        <h2 className="text-base font-semibold">Yêu cầu đã lưu trên thiết bị này</h2>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Chưa có yêu cầu nào trên thiết bị này.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {history.map((item) => (
              <li key={item.code} className="border border-line bg-[var(--color-bg)] p-4">
                <p className="tabular-nums text-sm font-semibold">{item.code}</p>
                <p className="mt-1 text-sm text-muted">{item.productRef}</p>
                <p className="mt-1 text-xs text-muted">
                  {item.companyName} · SL {item.quantity}
                </p>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
