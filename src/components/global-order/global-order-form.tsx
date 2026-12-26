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

  const quantity = Math.max(1, Number(form.quantity) || 1);
  const unitPrice = Number(form.unitPrice) || 0;
  const estimate = useMemo(
    () =>
      estimateGlobalOrder({
        currency: form.currency,
        unitPrice,
        quantity,
      }),
    [form.currency, unitPrice, quantity],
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
    if (!Number.isFinite(quantity) || quantity < 1) next.quantity = "Số lượng tối thiểu là 1.";
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      next.unitPrice = "Nhập giá dự kiến lớn hơn 0.";
    }
    if (form.customerName.trim().length < 2) next.customerName = "Vui lòng nhập họ tên.";
    if (!isValidPhone(form.phone)) next.phone = "Nhập số điện thoại Việt Nam hợp lệ.";
    if (form.email.trim() && !isValidEmail(form.email)) next.email = "Email chưa hợp lệ.";
    if (form.address.trim().length < 6) next.address = "Vui lòng nhập địa chỉ nhận hàng.";
    if (form.district.trim().length < 2) next.district = "Vui lòng nhập quận / huyện.";
    if (form.city.trim().length < 2) next.city = "Vui lòng nhập tỉnh / thành phố.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!validate() || submitting) return;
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
        quantity,
        notes: form.notes.trim(),
        currency: form.currency,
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
            Dolphin Mart sẽ liên hệ để xác nhận giá cuối và hướng dẫn{" "}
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
    <div className="container-page min-w-0 py-4">
      <p className="eyebrow">Luồng tách biệt · Không vào giỏ nội địa</p>
      <h1 className="headline mt-1 text-2xl md:text-3xl">Đặt hộ Amazon & quốc tế</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
        Luồng tách khỏi giỏ nội địa. Dán link Amazon hoặc chọn SKU tham chiếu, xem
        bảng chi phí từng dòng, chọn cọc 50% hoặc 100%. Giao dự kiến 2–4 tuần.
      </p>
    <div className="mt-4 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <form onSubmit={onSubmit} className="order-2 min-w-0 space-y-4 lg:order-1" noValidate>
        <section className="surface grid gap-4 p-5">
          <h2 className="font-semibold text-navy">1. Nguồn sản phẩm</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              className={`min-h-11 border px-4 py-3 text-left text-sm ${
                form.sourceType === "link" ? "border-brand bg-tint" : "border-line bg-white"
              }`}
              onClick={() => update("sourceType", "link")}
            >
              Dán link quốc tế
            </button>
            <button
              type="button"
              className={`min-h-11 border px-4 py-3 text-left text-sm ${
                form.sourceType === "catalog" ? "border-brand bg-tint" : "border-line bg-white"
              }`}
              onClick={() => update("sourceType", "catalog")}
            >
              Chọn SKU Amazon tham chiếu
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
                value={form.currency}
                onChange={(event) => update("currency", event.target.value as "USD" | "VND")}
              >
                <option value="USD">USD</option>
                <option value="VND">VND</option>
              </select>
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

      <aside className="order-1 min-w-0 space-y-4 lg:order-2">
        <div className="surface p-5">
          <h2 className="font-semibold text-navy">Ước tính chi phí minh bạch</h2>
          <p className="mt-2 text-xs leading-5 text-muted">
            Tỷ giá tham khảo 1 USD = {USD_VND_REFERENCE_RATE.toLocaleString("vi-VN")} ₫.
            Số liệu mang tính dự kiến, chốt lại sau khi Dolphin Mart kiểm tra link.
          </p>
          {selectedCatalog ? (
            <p className="mt-3 text-sm text-muted">Đang chọn: {selectedCatalog.shortName}</p>
          ) : null}
          <div className="mt-4 min-w-0">
            <table className="data-table w-full table-fixed">
              <tbody>
                <tr>
                  <th className="w-[58%]">
                    {form.currency === "USD"
                      ? "Giá gốc ước tính (USD → VND)"
                      : "Giá gốc ước tính (VND)"}
                  </th>
                  <td className="num tabular-nums">
                    {form.currency === "USD" ? (
                      <>
                        <span className="block text-[11px] font-normal text-muted">
                          {unitPrice || 0} USD × {quantity}
                        </span>
                        {formatVnd(estimate.productPriceVnd)}
                      </>
                    ) : (
                      formatVnd(estimate.productPriceVnd)
                    )}
                  </td>
                </tr>
                <tr>
                  <th>Phí dịch vụ mua hộ</th>
                  <td className="num tabular-nums">{formatVnd(estimate.serviceFee)}</td>
                </tr>
                <tr>
                  <th>Vận chuyển quốc tế & thông quan dự kiến</th>
                  <td className="num tabular-nums">
                    {formatVnd(estimate.intlShippingFee + estimate.customsFee)}
                    <span className="mt-1 block whitespace-normal text-[11px] font-normal text-muted">
                      VCQT {formatVnd(estimate.intlShippingFee)} · Thông quan {formatVnd(estimate.customsFee)}
                    </span>
                  </td>
                </tr>
                <tr>
                  <th>Tổng tạm tính</th>
                  <td className="num tabular-nums font-semibold">{formatVnd(estimate.estimatedTotal)}</td>
                </tr>
                <tr>
                  <th>Tiền cọc ({form.depositRate === 1 ? "100%" : "50%"})</th>
                  <td className="num tabular-nums">{formatVnd(deposit.depositAmount)}</td>
                </tr>
                <tr>
                  <th>Thanh toán khi nhận hàng</th>
                  <td className="num tabular-nums">{formatVnd(deposit.remainingAmount)}</td>
                </tr>
                <tr>
                  <th>Thời gian dự kiến</th>
                  <td className="tabular-nums">2–4 tuần</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-line bg-midnight p-5 text-white">
          <h2 className="font-semibold">Điều khoản đặt hộ quốc tế</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-white/75">
            <li>Thời gian giao dự kiến 2–4 tuần sau khi mua thành công.</li>
            <li>Dolphin Mart kiểm tra hàng theo link/thông số trước khi mua.</li>
            <li>Hỗ trợ khiếu nại theo chính sách hãng hoặc sàn gốc.</li>
            <li>Chính sách đổi trả/bảo hành riêng, không áp dụng như hàng nội địa.</li>
          </ul>
        </div>
      </aside>
    </div>
    </div>
  );
}
