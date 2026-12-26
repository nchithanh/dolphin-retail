"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { company, USD_VND_REFERENCE_RATE } from "@/data/company";
import { Field } from "@/components/forms/field";
import { ProductImage } from "@/components/product/product-image";
import {
  formatVnd,
  isValidEmail,
  isValidHttpUrl,
  isValidPhone,
  parsePositiveInteger,
  usdToVnd,
} from "@/lib/format";
import { estimateGlobalOrder, splitDeposit } from "@/lib/global-estimate";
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
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<GlobalOrderRequest | null>(null);

  const parsedQuantity = parsePositiveInteger(form.quantity);
  const quantity = parsedQuantity ?? 0;
  const unitPrice = Number(form.unitPrice) || 0;
  const estimateCurrency = form.sourceType === "catalog" ? "VND" : form.currency;
  const estimate = useMemo(
    () =>
      estimateGlobalOrder({
        currency: estimateCurrency,
        unitPrice,
        quantity,
      }),
    [estimateCurrency, unitPrice, quantity],
  );
  const deposit = splitDeposit(estimate.estimatedTotal, form.depositRate);
  const selectedCatalog = catalog.find((item) => item.slug === form.sku);

  function update<K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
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
      unitPrice: product.selling_price ? String(product.selling_price) : current.unitPrice,
    }));
  }

  function switchSource(sourceType: "catalog" | "link") {
    setForm((current) => {
      if (current.sourceType === sourceType) return current;
      if (sourceType === "catalog") {
        const price = Number(current.unitPrice) || 0;
        return {
          ...current,
          sourceType,
          currency: "VND",
          unitPrice:
            current.currency === "USD" && price > 0
              ? String(usdToVnd(price))
              : current.unitPrice,
        };
      }
      return { ...current, sourceType };
    });
  }

  function changeCurrency(next: "USD" | "VND") {
    setForm((current) => {
      if (current.sourceType === "catalog" || current.currency === next) {
        return { ...current, currency: current.sourceType === "catalog" ? "VND" : current.currency };
      }
      const price = Number(current.unitPrice);
      let unitPrice = current.unitPrice;
      if (Number.isFinite(price) && price > 0) {
        unitPrice =
          next === "VND"
            ? String(usdToVnd(price))
            : String(Math.round((price / USD_VND_REFERENCE_RATE) * 100) / 100);
      }
      return { ...current, currency: next, unitPrice };
    });
  }

  function validate() {
    const next: Record<string, string> = {};
    if (form.sourceType === "link") {
      if (!isValidHttpUrl(form.productUrl)) {
        next.productUrl = "Dán link sản phẩm Amazon hoặc trang quốc tế hợp lệ.";
      }
    } else if (!form.sku) {
      next.sku = "Chọn một sản phẩm trong catalog quốc tế.";
    }
    if (form.productName.trim().length < 3) next.productName = "Nhập tên sản phẩm.";
    if (parsedQuantity === null) next.quantity = "Nhập số lượng nguyên từ 1 trở lên.";
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      next.unitPrice = "Nhập giá dự kiến lớn hơn 0.";
    }
    if (form.customerName.trim().length < 2) next.customerName = "Vui lòng nhập họ tên.";
    if (!isValidPhone(form.phone)) {
      next.phone = "Nhập số điện thoại Việt Nam hợp lệ, ví dụ 0779937633 hoặc 02812345678.";
    }
    if (form.email.trim() && !isValidEmail(form.email)) next.email = "Email chưa hợp lệ.";
    if (form.address.trim().length < 6) next.address = "Vui lòng nhập địa chỉ nhận hàng.";
    if (form.district.trim().length < 2) next.district = "Vui lòng nhập quận / huyện.";
    if (form.city.trim().length < 2) next.city = "Vui lòng nhập tỉnh / thành phố.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!validate() || submitting || parsedQuantity === null) return;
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
        productUrl: form.productUrl.trim(),
        sku: form.sku,
        quantity: parsedQuantity,
        notes: form.notes.trim(),
        currency: estimateCurrency,
        productPriceInput: unitPrice,
        depositRate: form.depositRate,
      });
      toast.success("Đã tạo yêu cầu đặt hộ", { description: created.code });
      setSubmitted(created);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không gửi được yêu cầu.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="container-page py-10">
        <div className="surface mx-auto max-w-2xl p-6 md:p-8">
          <p className="eyebrow">Đặt hộ quốc tế</p>
          <h1 className="headline mt-2 text-3xl">
            Mã yêu cầu <span className="whitespace-nowrap">{submitted.code}</span>
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            Dolphin sẽ liên hệ để xác nhận giá cuối và hướng dẫn{" "}
            {submitted.depositRate === 1 ? "thanh toán 100%" : "đặt cọc 50%"}. Giao dự
            kiến 2–4 tuần sau khi mua thành công.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href={`/orders/?code=${submitted.code}`} className="btn-primary">
              Tra cứu yêu cầu
            </Link>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setSubmitted(null);
                setForm(emptyForm);
              }}
            >
              Tạo yêu cầu khác
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page grid min-w-0 gap-8 py-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <form onSubmit={onSubmit} className="min-w-0 space-y-4" noValidate>
        <p className="eyebrow">Luồng tách biệt · Không vào giỏ nội địa</p>
        <h1 className="headline text-3xl md:text-4xl">Đặt hộ quốc tế / Amazon</h1>
        <p className="max-w-2xl text-sm leading-7 text-muted">
          Dán link Amazon, Mỹ, Nhật, Taobao hoặc chọn sản phẩm Dolphin đã tuyển. Xem
          trước chi phí, chọn đặt cọc 50% hoặc thanh toán 100%.
        </p>

        <section className="surface grid gap-4 p-5">
          <h2 className="font-semibold text-navy">1. Nguồn sản phẩm</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              className={`min-h-11 border px-4 py-3 text-left text-sm ${
                form.sourceType === "link" ? "border-brand bg-tint" : "border-line bg-white"
              }`}
              onClick={() => switchSource("link")}
            >
              Dán link quốc tế
            </button>
            <button
              type="button"
              className={`min-h-11 border px-4 py-3 text-left text-sm ${
                form.sourceType === "catalog" ? "border-brand bg-tint" : "border-line bg-white"
              }`}
              onClick={() => switchSource("catalog")}
            >
              Chọn từ catalog Dolphin
            </button>
          </div>

          {form.sourceType === "link" ? (
            <Field
              label="Link Amazon / sản phẩm quốc tế"
              value={form.productUrl}
              error={errors.productUrl}
              placeholder="https://www.amazon.com/..."
              onChange={(value) => update("productUrl", value)}
            />
          ) : (
            <div>
              <p className="mb-2 text-sm font-medium text-navy">Sản phẩm catalog</p>
              <div className="grid gap-3">
                {catalog.map((product) => (
                  <button
                    key={product.slug}
                    type="button"
                    onClick={() => selectCatalogSku(product.slug)}
                    className={`flex min-h-11 items-center gap-3 border p-3 text-left ${
                      form.sku === product.slug ? "border-brand bg-tint" : "border-line bg-white"
                    }`}
                  >
                    <div className="h-14 w-14 overflow-hidden bg-stone">
                      <ProductImage fileName={product.images[0]} alt={product.name} />
                    </div>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{product.name}</span>
                      <span className="text-xs text-muted">{product.sku}</span>
                    </span>
                  </button>
                ))}
              </div>
              {errors.sku ? <p className="mt-1 text-xs text-terracotta">{errors.sku}</p> : null}
            </div>
          )}

          <Field
            label="Tên sản phẩm"
            value={form.productName}
            error={errors.productName}
            onChange={(value) => update("productName", value)}
          />
          <div className="grid gap-4 md:grid-cols-3">
            <Field
              label="Số lượng"
              value={form.quantity}
              error={errors.quantity}
              onChange={(value) => update("quantity", value)}
            />
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-navy">Tiền tệ giá gốc</span>
              <select
                className="field"
                value={estimateCurrency}
                disabled={form.sourceType === "catalog"}
                onChange={(event) => changeCurrency(event.target.value as "USD" | "VND")}
              >
                <option value="USD">USD</option>
                <option value="VND">VND</option>
              </select>
              {form.sourceType === "catalog" ? (
                <span className="mt-1 block text-xs text-muted">
                  Giá catalog Dolphin luôn tính bằng VND.
                </span>
              ) : null}
            </label>
            <Field
              label="Giá dự kiến / đơn vị"
              value={form.unitPrice}
              error={errors.unitPrice}
              onChange={(value) => update("unitPrice", value)}
            />
          </div>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-navy">
              Phân loại / ghi chú
            </span>
            <textarea
              className="field min-h-24"
              value={form.notes}
              onChange={(event) => update("notes", event.target.value)}
              placeholder="Màu, size, điện áp, link dự phòng..."
            />
          </label>
        </section>

        <section className="surface grid gap-4 p-5">
          <h2 className="font-semibold text-navy">2. Thông tin nhận hàng tại Việt Nam</h2>
          <Field
            label="Họ tên"
            value={form.customerName}
            error={errors.customerName}
            onChange={(value) => update("customerName", value)}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Số điện thoại"
              value={form.phone}
              error={errors.phone}
              onChange={(value) => update("phone", value)}
            />
            <Field
              label="Email"
              optional
              value={form.email}
              error={errors.email}
              onChange={(value) => update("email", value)}
            />
          </div>
          <Field
            label="Địa chỉ"
            value={form.address}
            error={errors.address}
            onChange={(value) => update("address", value)}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Quận / Huyện"
              value={form.district}
              error={errors.district}
              onChange={(value) => update("district", value)}
            />
            <Field
              label="Tỉnh / Thành phố"
              value={form.city}
              error={errors.city}
              onChange={(value) => update("city", value)}
            />
          </div>
        </section>

        <section className="surface grid gap-3 p-5">
          <h2 className="font-semibold text-navy">3. Đặt cọc</h2>
          <label className="flex min-h-11 items-start gap-3 border border-line bg-stone px-4 py-3 text-sm">
            <input
              type="radio"
              name="deposit"
              className="mt-1"
              checked={form.depositRate === 0.5}
              onChange={() => update("depositRate", 0.5)}
            />
            <span>
              <span className="font-medium">Đặt cọc 50%</span>
              <span className="mt-1 block text-muted">
                Thanh toán phần còn lại khi hàng về Việt Nam.
              </span>
            </span>
          </label>
          <label className="flex min-h-11 items-start gap-3 border border-line bg-stone px-4 py-3 text-sm">
            <input
              type="radio"
              name="deposit"
              className="mt-1"
              checked={form.depositRate === 1}
              onChange={() => update("depositRate", 1)}
            />
            <span>
              <span className="font-medium">Thanh toán trước 100%</span>
              <span className="mt-1 block text-muted">
                Không còn khoản thu khi hàng về Việt Nam.
              </span>
            </span>
          </label>
        </section>

        <p className="text-sm text-muted">
          Xem{" "}
          <Link href="/policies/" className="font-medium text-brand">
            điều khoản đặt hộ quốc tế
          </Link>
          . Hotline / Zalo {company.phone}.
        </p>

        <button type="submit" className="btn-primary w-full md:w-auto" disabled={submitting}>
          {submitting ? "Đang gửi yêu cầu..." : "Gửi yêu cầu đặt hộ"}
        </button>
      </form>

      <aside className="min-w-0 space-y-4">
        <div className="surface p-5">
          <h2 className="font-semibold text-navy">Ước tính chi phí minh bạch</h2>
          <p className="mt-2 text-xs leading-5 text-muted">
            Tỷ giá tham khảo 1 USD = {USD_VND_REFERENCE_RATE.toLocaleString("vi-VN")} ₫.
            Số liệu mang tính dự kiến, chốt lại sau khi Dolphin kiểm tra link.
          </p>
          {selectedCatalog ? (
            <p className="mt-3 text-sm text-muted">Đang chọn: {selectedCatalog.shortName}</p>
          ) : null}
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Giá sản phẩm dự kiến</dt>
              <dd className="tabular-price font-medium">{formatVnd(estimate.productPriceVnd)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Phí mua hộ & vận chuyển quốc tế</dt>
              <dd className="tabular-price font-medium">{formatVnd(estimate.serviceFee)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Thuế / phụ phí thông quan dự kiến</dt>
              <dd className="tabular-price font-medium">{formatVnd(estimate.customsFee)}</dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-line pt-3 text-base font-semibold">
              <dt>Tổng chi phí dự kiến</dt>
              <dd className="tabular-price">{formatVnd(estimate.estimatedTotal)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Thanh toán ngay</dt>
              <dd className="tabular-price font-medium">{formatVnd(deposit.depositAmount)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Còn lại khi hàng về Việt Nam</dt>
              <dd className="tabular-price font-medium">{formatVnd(deposit.remainingAmount)}</dd>
            </div>
          </dl>
        </div>

        <div className="border border-line bg-midnight p-5 text-white">
          <h2 className="font-semibold">Điều khoản đặt hộ quốc tế</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-white/75">
            <li>Thời gian giao dự kiến 2–4 tuần sau khi mua thành công.</li>
            <li>Dolphin kiểm tra hàng theo link/thông số trước khi mua.</li>
            <li>Hỗ trợ khiếu nại theo chính sách hãng hoặc sàn gốc.</li>
            <li>Không áp dụng đổi trả cảm tính như hàng nội địa.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
