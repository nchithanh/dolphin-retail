"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { company, USD_VND_REFERENCE_RATE } from "@/data/company";
import { Field, TextAreaField } from "@/components/forms/field";
import { ErrorSummary } from "@/components/forms/error-summary";
import { DemoSuccess } from "@/components/forms/demo-success";
import { ProductImage } from "@/components/product/product-image";
import { DEMO_TOAST } from "@/lib/demo";
import {
  formatVnd,
  isValidEmail,
  isValidHttpUrl,
  isValidPhone,
} from "@/lib/format";
import { estimateGlobalOrder, splitDeposit } from "@/lib/global-estimate";
import { parseMoneyInput, parsePositiveInt } from "@/lib/stock";
import { catalogService } from "@/services/catalog.service";
import { orderService } from "@/services/order.service";
import type { GlobalDepositRate, GlobalOrderRequest } from "@/types/commerce";

const emptyForm = {
  sourceType: "link" as "catalog" | "link",
  productUrl: "",
  productName: "",
  sku: "",
  quantity: "1",
  currency: "USD" as "USD" | "VND",
  unitPrice: "",
  notes: "",
  customerName: "",
  phone: "",
  email: "",
  address: "",
  district: "",
  city: "TP. Hồ Chí Minh",
  depositRate: 0.5 as GlobalDepositRate,
};

export function GlobalOrderForm() {
  const searchParams = useSearchParams();
  const skuParam = searchParams.get("sku") || "";
  const variantParam = searchParams.get("variant") || "";
  const catalog = catalogService
    .listProductsSync()
    .filter((product) => product.orderType === "global_order");
  const prefill = skuParam ? catalogService.getProductBySlugSync(skuParam) : undefined;
  const prefillValid = prefill?.orderType === "global_order" ? prefill : undefined;
  const invalidSku = Boolean(skuParam && !prefillValid);

  const [form, setForm] = useState<typeof emptyForm>(() => ({
    ...emptyForm,
    sourceType: prefillValid ? "catalog" : "link",
    sku: prefillValid?.slug ?? "",
    productName: prefillValid?.name ?? "",
    currency: prefillValid ? "VND" : "USD",
    unitPrice: prefillValid?.selling_price ? String(prefillValid.selling_price) : "",
    notes: variantParam,
  }));
  const [prefilledSku, setPrefilledSku] = useState(skuParam);
  if (prefilledSku !== skuParam) {
    setPrefilledSku(skuParam);
    setForm((current) => ({
      ...current,
      sourceType: prefillValid ? "catalog" : current.sourceType,
      sku: prefillValid?.slug ?? current.sku,
      productName: prefillValid?.name ?? current.productName,
      currency: prefillValid ? "VND" : current.currency,
      unitPrice: prefillValid?.selling_price
        ? String(prefillValid.selling_price)
        : current.unitPrice,
      notes: variantParam || current.notes,
    }));
  }

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorFocusKey, setErrorFocusKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<GlobalOrderRequest | null>(null);

  const quantity = parsePositiveInt(form.quantity);
  const unitPrice = parseMoneyInput(form.unitPrice, form.currency);
  const estimateReady = Boolean(quantity && unitPrice);
  const estimate = useMemo(
    () =>
      estimateReady
        ? estimateGlobalOrder({
            currency: form.currency,
            unitPrice: unitPrice ?? 0,
            quantity: quantity ?? 1,
          })
        : null,
    [estimateReady, form.currency, unitPrice, quantity],
  );
  const deposit = estimate ? splitDeposit(estimate.estimatedTotal, form.depositRate) : null;
  const selectedCatalog = catalog.find((item) => item.slug === form.sku);

  function update<K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function switchSource(sourceType: "catalog" | "link") {
    if (form.sourceType === sourceType) return;
    setForm((current) => ({
      ...current,
      sourceType,
      sku: sourceType === "catalog" ? current.sku : "",
      productUrl: sourceType === "link" ? current.productUrl : "",
      productName: sourceType === "catalog" ? current.productName : "",
      unitPrice: "",
      currency: sourceType === "catalog" ? "VND" : "USD",
    }));
    setErrors({});
  }

  function selectCatalogSku(slug: string) {
    const product = catalog.find((item) => item.slug === slug);
    if (!product) return;
    setForm((current) => ({
      ...current,
      sourceType: "catalog",
      sku: product.slug,
      productName: product.name,
      currency: "VND",
      unitPrice: product.selling_price ? String(product.selling_price) : "",
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next.sku;
      delete next.productName;
      delete next.unitPrice;
      return next;
    });
  }

  function changeCurrency(currency: "USD" | "VND") {
    setForm((current) => ({ ...current, currency, unitPrice: "" }));
    setErrors((current) => {
      const next = { ...current };
      delete next.unitPrice;
      return next;
    });
  }

  function validate() {
    const next: Record<string, string> = {};
    if (form.sourceType === "link") {
      if (!isValidHttpUrl(form.productUrl)) {
        next.productUrl = "Link sản phẩm: dán link Amazon hoặc trang quốc tế hợp lệ.";
      }
    } else if (!form.sku) {
      next.sku = "Sản phẩm catalog: chọn một SKU Amazon tham chiếu.";
    }
    if (form.productName.trim().length < 3) next.productName = "Tên sản phẩm: nhập ít nhất 3 ký tự.";
    if (!quantity) next.quantity = "Số lượng: nhập số nguyên từ 1 trở lên.";
    if (!unitPrice) {
      next.unitPrice =
        form.currency === "USD"
          ? "Giá dự kiến: nhập số lớn hơn 0. Có thể viết 19.99 hoặc 19,99."
          : "Giá dự kiến: nhập số lớn hơn 0. Có thể viết 329.000.";
    }
    if (form.customerName.trim().length < 2) next.customerName = "Họ tên: vui lòng nhập họ tên.";
    if (!isValidPhone(form.phone)) next.phone = "Số điện thoại: nhập số di động Việt Nam gồm 10 chữ số.";
    if (form.email.trim() && !isValidEmail(form.email)) next.email = "Email chưa hợp lệ.";
    if (form.address.trim().length < 6) next.address = "Địa chỉ: vui lòng nhập địa chỉ nhận hàng.";
    if (form.district.trim().length < 2) next.district = "Quận / Huyện: vui lòng nhập quận hoặc huyện.";
    if (form.city.trim().length < 2) next.city = "Tỉnh / Thành phố: vui lòng nhập tỉnh hoặc thành phố.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;
    if (!validate() || !quantity || !unitPrice) {
      setErrorFocusKey((current) => current + 1);
      return;
    }
    setSubmitting(true);
    try {
      const created = await orderService.submitGlobalOrder({
        customerName: form.customerName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        district: form.district.trim(),
        city: form.city.trim(),
        sourceType: form.sourceType,
        productName: form.productName.trim(),
        productUrl: form.sourceType === "link" ? form.productUrl.trim() : "",
        sku: form.sourceType === "catalog" ? form.sku : "",
        quantity,
        notes: form.notes.trim(),
        currency: form.currency,
        productPriceInput: unitPrice,
        depositRate: form.depositRate,
      });
      toast.success(DEMO_TOAST, { description: `Mã lưu trên thiết bị ${created.code}` });
      setSubmitted(created);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không lưu được yêu cầu trên thiết bị này.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="container-page py-10">
        <DemoSuccess
          title="Đã lưu yêu cầu đặt hộ trên thiết bị này"
          code={submitted.code}
          trackHref={`/orders/?code=${submitted.code}`}
          extra={
            <p className="mt-3 text-sm text-muted">
              {submitted.productName} × {submitted.quantity}
              {submitted.notes ? ` · ${submitted.notes}` : ""}. Tổng tạm tính {formatVnd(submitted.estimatedTotal)}.
            </p>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-page min-w-0 py-4">
      <p className="text-xs text-muted">
        <Link href="/">Trang chủ</Link> / <span className="font-semibold text-foreground">Đặt hộ Amazon & Quốc tế</span>
      </p>
      <h1 className="headline mt-2 text-[22px] md:text-[28px]">Đặt hộ Amazon & Quốc tế</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Gửi link sản phẩm hoặc chọn từ {catalog.length} SKU tham chiếu. Hiển thị từng khoản phí trước khi lưu yêu cầu trên thiết bị.
      </p>
      {invalidSku ? (
        <p className="callout callout-warning mt-3">
          Liên kết sản phẩm không hợp lệ. Form đang ở chế độ dán link quốc tế.
        </p>
      ) : null}

      <div className="mt-4 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,440px)]">
        <form id="global-order-form" onSubmit={onSubmit} className="surface min-w-0 space-y-4 p-4 md:p-5" noValidate>
          <ErrorSummary errors={errors} focusKey={errorFocusKey} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold">1. Nguồn sản phẩm</h2>
            <span className="badge badge-brand">Tách riêng khỏi giỏ nội địa</span>
          </div>
          <p className="text-xs text-muted">Đánh dấu * là thông tin bắt buộc. Bản demo không gửi yêu cầu tới cửa hàng.</p>
          <fieldset className="min-w-0 border-0 p-0">
            <legend className="sr-only">Nguồn sản phẩm</legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="variant-chip"
                aria-pressed={form.sourceType === "link"}
                onClick={() => switchSource("link")}
              >
                {form.sourceType === "link" ? "✓ " : ""}Dán link quốc tế
              </button>
              <button
                type="button"
                className="variant-chip"
                aria-pressed={form.sourceType === "catalog"}
                onClick={() => switchSource("catalog")}
              >
                {form.sourceType === "catalog" ? "✓ " : ""}Chọn SKU Amazon tham chiếu
              </button>
            </div>
          </fieldset>

          {form.sourceType === "link" ? (
            <Field
              id="productUrl"
              label="Link Amazon / sản phẩm quốc tế"
              value={form.productUrl}
              error={errors.productUrl}
              type="url"
              autoComplete="url"
              placeholder="https://www.amazon.com/..."
              onChange={(value) => update("productUrl", value)}
            />
          ) : (
            <div>
              <label className="mb-1.5 block text-[13px] font-semibold" htmlFor="sku">
                Sản phẩm catalog <span className="text-terracotta">*</span>
              </label>
              <select
                id="sku"
                className="field"
                value={form.sku}
                aria-invalid={Boolean(errors.sku)}
                onChange={(event) => selectCatalogSku(event.target.value)}
              >
                <option value="">Chọn SKU Amazon tham chiếu</option>
                {catalog.map((product) => (
                  <option key={product.slug} value={product.slug}>
                    {product.sku} — {product.name}
                  </option>
                ))}
              </select>
              {errors.sku ? <p className="mt-1 text-xs font-semibold text-terracotta">{errors.sku}</p> : null}
            </div>
          )}

          <Field
            id="productName"
            label="Tên sản phẩm"
            value={form.productName}
            error={errors.productName}
            onChange={(value) => update("productName", value)}
          />
          {selectedCatalog?.selling_price ? (
            <p className="text-xs text-muted">
              Giá hàng tham khảo <strong>{formatVnd(selectedCatalog.selling_price)}</strong> chưa bao gồm phí dịch vụ mua hộ, vận chuyển quốc tế và thông quan dự kiến.
            </p>
          ) : null}

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[13px] font-semibold" htmlFor="quantity">
                Số lượng <span className="text-terracotta">*</span>
              </label>
              <div className={`qty-stepper w-full ${errors.quantity ? "is-error" : ""}`}>
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Giảm số lượng"
                  onClick={() => update("quantity", String(Math.max(1, (quantity ?? 1) - 1)))}
                >
                  −
                </button>
                <input
                  id="quantity"
                  className="qty-input min-w-0 flex-1"
                  inputMode="numeric"
                  value={form.quantity}
                  aria-invalid={Boolean(errors.quantity)}
                  onChange={(event) => update("quantity", event.target.value)}
                />
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Tăng số lượng"
                  onClick={() => update("quantity", String((quantity ?? 0) + 1))}
                >
                  +
                </button>
              </div>
              {errors.quantity ? <p className="mt-1 text-xs font-semibold text-terracotta">{errors.quantity}</p> : null}
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-semibold" htmlFor="currency">
                Tiền tệ giá gốc <span className="text-terracotta">*</span>
              </label>
              <select
                id="currency"
                className="field"
                value={form.currency}
                onChange={(event) => changeCurrency(event.target.value as "USD" | "VND")}
              >
                <option value="USD">USD</option>
                <option value="VND">VND</option>
              </select>
            </div>
            <Field
              id="unitPrice"
              label={`Giá dự kiến / đơn vị (${form.currency})`}
              value={form.unitPrice}
              error={errors.unitPrice}
              inputMode="decimal"
              hint={
                form.currency === "USD"
                  ? "Khi đổi tiền tệ, vui lòng nhập lại giá dự kiến. Có thể viết 19.99 hoặc 19,99."
                  : "Khi đổi tiền tệ, vui lòng nhập lại giá dự kiến. Có thể viết 329.000."
              }
              onChange={(value) => update("unitPrice", value)}
            />
          </div>
          <TextAreaField
            id="notes"
            label="Phân loại / ghi chú"
            optional
            value={form.notes}
            placeholder="Màu, size, điện áp, link dự phòng..."
            onChange={(value) => update("notes", value)}
          />

          <div className="border-t border-line pt-4">
            <h2 className="text-base font-bold">2. Thông tin nhận hàng tại Việt Nam</h2>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <Field
                id="customerName"
                label="Họ tên"
                value={form.customerName}
                error={errors.customerName}
                autoComplete="shipping name"
                onChange={(value) => update("customerName", value)}
              />
              <Field
                id="phone"
                label="Số điện thoại"
                value={form.phone}
                error={errors.phone}
                type="tel"
                inputMode="tel"
                autoComplete="shipping tel"
                onChange={(value) => update("phone", value)}
              />
              <div className="md:col-span-2">
                <Field
                  id="email"
                  label="Email"
                  optional
                  type="email"
                  autoComplete="shipping email"
                  value={form.email}
                  error={errors.email}
                  onChange={(value) => update("email", value)}
                />
              </div>
              <div className="md:col-span-2">
                <Field
                  id="address"
                  label="Địa chỉ"
                  value={form.address}
                  error={errors.address}
                  autoComplete="shipping address-line1"
                  onChange={(value) => update("address", value)}
                />
              </div>
              <Field
                id="district"
                label="Quận / Huyện"
                value={form.district}
                error={errors.district}
                autoComplete="shipping address-level2"
                onChange={(value) => update("district", value)}
              />
              <Field
                id="city"
                label="Tỉnh / Thành phố"
                value={form.city}
                error={errors.city}
                autoComplete="shipping address-level1"
                onChange={(value) => update("city", value)}
              />
            </div>
          </div>

          <div className="border-t border-line pt-4">
            <h2 className="text-base font-bold">3. Đặt cọc</h2>
            <fieldset className="mt-3 min-w-0 border-0 p-0">
              <legend className="sr-only">Đặt cọc</legend>
              <div className="grid gap-2">
                <label className="flex min-h-11 items-start gap-3 border border-line px-4 py-3 text-sm">
                  <input
                    type="radio"
                    name="deposit"
                    className="mt-1"
                    checked={form.depositRate === 0.5}
                    onChange={() => update("depositRate", 0.5)}
                  />
                  <span>
                    <span className="font-medium">
                      Đặt cọc 50%{deposit ? ` (${formatVnd(deposit.depositAmount)})` : ""}
                    </span>
                    <span className="mt-1 block text-muted">Thanh toán phần còn lại khi hàng về Việt Nam.</span>
                  </span>
                </label>
                <label className="flex min-h-11 items-start gap-3 border border-line px-4 py-3 text-sm">
                  <input
                    type="radio"
                    name="deposit"
                    className="mt-1"
                    checked={form.depositRate === 1}
                    onChange={() => update("depositRate", 1)}
                  />
                  <span>
                    <span className="font-medium">
                      Thanh toán trước 100%{deposit ? ` (${formatVnd(deposit.depositAmount)})` : ""}
                    </span>
                    <span className="mt-1 block text-muted">Không còn khoản thu khi hàng về Việt Nam.</span>
                  </span>
                </label>
              </div>
            </fieldset>
          </div>

          <button type="submit" className="btn-primary w-full lg:hidden" disabled={submitting}>
            {submitting ? "Đang lưu trên thiết bị..." : "Lưu yêu cầu đặt hộ trên thiết bị"}
          </button>
        </form>

        <aside className="surface h-fit min-w-0 p-4 md:sticky md:top-24 md:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold">Bảng phí ước tính</h2>
            <span className="badge badge-neutral">2–4 tuần</span>
          </div>
          {selectedCatalog ? (
            <div className="mt-3 flex gap-3 border-b border-line pb-3">
              <div className="h-14 w-14 overflow-hidden border border-line">
                <ProductImage fileName={selectedCatalog.images[0]} alt="" />
              </div>
              <div>
                <p className="tabular-nums text-xs font-bold text-brand-deep">{selectedCatalog.sku}</p>
                <p className="text-sm font-semibold">{selectedCatalog.shortName}</p>
                <p className="text-xs text-muted">
                  SL: {quantity ?? "—"} · Tỷ giá tham khảo: {USD_VND_REFERENCE_RATE.toLocaleString("vi-VN")} ₫/USD
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs text-muted">
              Tỷ giá tham khảo 1 USD = {USD_VND_REFERENCE_RATE.toLocaleString("vi-VN")} ₫.
            </p>
          )}

          {estimate && deposit && quantity && unitPrice ? (
            <>
              <table className="data-table mt-3">
                <tbody>
                  <tr>
                    <td>Giá hàng tham khảo ({quantity} × {form.currency === "USD" ? `${unitPrice} USD` : formatVnd(unitPrice)})</td>
                    <td className="num">{formatVnd(estimate.productPriceVnd)}</td>
                  </tr>
                  <tr>
                    <td>Phí dịch vụ đặt hộ (10%, tối thiểu 120.000 ₫)</td>
                    <td className="num">{formatVnd(estimate.serviceFee)}</td>
                  </tr>
                  <tr>
                    <td>Vận chuyển quốc tế (8%, tối thiểu 150.000 ₫)</td>
                    <td className="num">{formatVnd(estimate.intlShippingFee)}</td>
                  </tr>
                  <tr>
                    <td>Thông quan dự kiến (12%)</td>
                    <td className="num">{formatVnd(estimate.customsFee)}</td>
                  </tr>
                  <tr>
                    <td className="font-extrabold">Tổng tạm tính</td>
                    <td className="num font-extrabold text-brand-deep">{formatVnd(estimate.estimatedTotal)}</td>
                  </tr>
                </tbody>
              </table>
              <div className="mt-3 rounded-[4px] border border-[var(--color-brand-border)] bg-tint p-3 text-sm">
                <div className="flex justify-between">
                  <span>Cọc trước ({form.depositRate === 1 ? "100%" : "50%"}):</span>
                  <strong className="tabular-nums">{formatVnd(deposit.depositAmount)}</strong>
                </div>
                <div className="mt-1 flex justify-between text-muted">
                  <span>Phần còn lại:</span>
                  <strong className="tabular-nums">{formatVnd(deposit.remainingAmount)}</strong>
                </div>
              </div>
            </>
          ) : (
            <p className="callout callout-info mt-3">Nhập giá dự kiến và số lượng hợp lệ để xem bảng phí. Khi chưa có giá, form không hiện tiền cọc.</p>
          )}

          <button
            type="submit"
            form="global-order-form"
            className="btn-primary mt-4 hidden w-full lg:inline-flex"
            disabled={submitting}
          >
            {submitting ? "Đang lưu trên thiết bị..." : "Lưu yêu cầu đặt hộ trên thiết bị"}
          </button>
          <p className="mt-3 text-xs leading-5 text-muted">
            Số liệu mang tính dự kiến. Bản demo không chốt giá và không thu cọc.
            Xem{" "}
            <Link href="/policies/#dat-ho-quoc-te" className="inline-link">
              điều khoản đặt hộ quốc tế
            </Link>
            . Hotline / Zalo {company.phone}.
          </p>
        </aside>
      </div>
    </div>
  );
}
