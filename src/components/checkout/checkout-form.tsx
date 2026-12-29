"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useCart } from "@/context/cart-context";
import { company } from "@/data/company";
import { Field } from "@/components/forms/field";
import { ErrorSummary } from "@/components/forms/error-summary";
import { DemoSuccess } from "@/components/forms/demo-success";
import { DEMO_TOAST } from "@/lib/demo";
import {
  formatVnd,
  isValidEmail,
  isValidPhone,
  isValidTaxCode,
} from "@/lib/format";
import { unitPriceForCartLine } from "@/lib/catalog-meta";
import { catalogService } from "@/services/catalog.service";
import { orderService } from "@/services/order.service";
import type { CustomerOrder, PaymentMethod } from "@/types/commerce";

const emptyForm = {
  customerName: "",
  phone: "",
  email: "",
  address: "",
  district: "",
  city: "TP. Hồ Chí Minh",
  needVat: false,
  companyName: "",
  taxCode: "",
  invoiceEmail: "",
  paymentMethod: "cod" as PaymentMethod,
};

export function CheckoutForm() {
  const { items, subtotal, shippingFee, total, clearCart, hydrated, stockIssues } = useCart();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorFocusKey, setErrorFocusKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<CustomerOrder | null>(null);

  const lines = useMemo(
    () =>
      items
        .map((item) => {
          const product = catalogService.getProductBySlugSync(item.slug);
          if (!product || product.orderType !== "buy_now" || product.selling_price === null) {
            return null;
          }
          return {
            slug: product.slug,
            sku: product.sku,
            name: product.name,
            quantity: item.quantity,
            unitPrice: unitPriceForCartLine(product, items, item.slug) ?? product.selling_price,
            variantLabel: item.variantLabel,
            stock: product.stock_qty,
            unit: product.unit,
          };
        })
        .filter(Boolean),
    [items],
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
    if (form.customerName.trim().length < 2) next.customerName = "Họ tên: vui lòng nhập họ tên.";
    if (!isValidPhone(form.phone)) {
      next.phone = "Số điện thoại: nhập số di động Việt Nam gồm 10 chữ số.";
    }
    if (form.email.trim() && !isValidEmail(form.email)) next.email = "Email chưa hợp lệ.";
    if (form.address.trim().length < 6) next.address = "Địa chỉ: vui lòng nhập địa chỉ giao hàng.";
    if (form.district.trim().length < 2) next.district = "Quận / Huyện: vui lòng nhập quận hoặc huyện.";
    if (form.city.trim().length < 2) next.city = "Tỉnh / Thành phố: vui lòng nhập tỉnh hoặc thành phố.";
    if (form.needVat) {
      if (form.companyName.trim().length < 2) next.companyName = "Tên công ty: nhập tên công ty xuất hóa đơn.";
      if (!isValidTaxCode(form.taxCode)) next.taxCode = "Mã số thuế gồm đúng 10 hoặc 13 chữ số.";
      if (!isValidEmail(form.invoiceEmail)) next.invoiceEmail = "Email nhận hóa đơn chưa hợp lệ.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (lines.length === 0 || stockIssues.length > 0 || submitting) return;
    if (!validate()) {
      setErrorFocusKey((current) => current + 1);
      return;
    }
    setSubmitting(true);
    try {
      const created = await orderService.submitDomesticOrder({
        customerName: form.customerName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        district: form.district.trim(),
        city: form.city.trim(),
        paymentMethod: form.paymentMethod,
        vatInvoice: form.needVat
          ? {
              companyName: form.companyName.trim(),
              taxCode: form.taxCode.trim(),
              invoiceEmail: form.invoiceEmail.trim(),
            }
          : undefined,
        items,
        subtotal,
        shippingFee,
        total,
      });
      const cleared = clearCart();
      toast.success(DEMO_TOAST, { description: `Mã lưu trên thiết bị ${created.code}` });
      if (!cleared.ok) {
        toast.error(cleared.message);
      }
      setOrder(created);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không lưu được yêu cầu trên thiết bị này.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!hydrated) {
    return (
      <div className="container-page py-16" role="status">
        <p className="text-sm text-muted">Đang tải trang thanh toán…</p>
      </div>
    );
  }

  if (order) {
    return (
      <div className="container-page py-10">
        <DemoSuccess
          title="Đã lưu yêu cầu nội địa trên thiết bị này"
          code={order.code}
          trackHref={`/orders/?code=${order.code}`}
          extra={
            <div className="mt-4 text-sm">
              <p>
                Người nhận: {order.customerName} · {order.phone}
              </p>
              <ul className="mt-3 space-y-1">
                {order.items.map((item) => (
                  <li key={`${item.slug}-${item.variantLabel || ""}`}>
                    {item.name}
                    {item.variantLabel ? ` · ${item.variantLabel}` : ""} × {item.quantity} ·{" "}
                    {formatVnd(item.unitPrice * item.quantity)}
                  </li>
                ))}
              </ul>
              <p className="mt-3 font-semibold">Tổng tạm tính trên bản demo: {formatVnd(order.total)}</p>
            </div>
          }
        />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="headline text-3xl">Chưa có sản phẩm để thanh toán</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm text-muted">
          Giỏ giao nhanh chỉ nhận hàng nội địa. Sản phẩm đặt hộ quốc tế đi theo trang Đặt hộ Amazon.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/products/?channel=domestic" className="btn-primary">
            Xem hàng có sẵn
          </Link>
          <Link href="/global-order/" className="btn-secondary">
            Đặt hộ Amazon
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page grid min-w-0 gap-6 py-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <form onSubmit={onSubmit} className="min-w-0 space-y-4" noValidate>
        <p className="eyebrow">Giao nhanh 1–3 ngày</p>
        <h1 className="headline text-[22px] md:text-[28px]">Thanh toán nội địa</h1>
        <p className="text-sm text-muted">
          Bản demo chỉ lưu yêu cầu trên thiết bị này. Cửa hàng chưa nhận đơn. Đánh dấu * là thông tin bắt buộc.
        </p>
        <ErrorSummary errors={errors} focusKey={errorFocusKey} />
        {stockIssues.length > 0 ? (
          <div className="callout callout-warning">
            <div>
              <p className="font-semibold">Không thể lưu yêu cầu khi vượt tồn kho</p>
              <ul className="mt-1 list-disc pl-5">
                {stockIssues.map((issue) => (
                  <li key={issue.slug}>
                    {issue.name}: kho còn {issue.stock} {issue.unit}, đang chọn {issue.quantity} {issue.unit}.
                  </li>
                ))}
              </ul>
              <Link href="/cart/" className="inline-link mt-2 inline-flex">
                Quay lại giỏ để giảm số lượng
              </Link>
            </div>
          </div>
        ) : null}
        <section className="surface grid gap-4 p-5">
          <h2 className="font-semibold">Thông tin nhận hàng</h2>
          <Field
            id="customerName"
            label="Họ tên"
            value={form.customerName}
            error={errors.customerName}
            autoComplete="shipping name"
            onChange={(value) => update("customerName", value)}
          />
          <div className="grid gap-4 md:grid-cols-2">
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
          <Field
            id="address"
            label="Địa chỉ"
            value={form.address}
            error={errors.address}
            autoComplete="shipping address-line1"
            onChange={(value) => update("address", value)}
          />
          <div className="grid gap-4 md:grid-cols-2">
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
        </section>

        <section className="surface grid gap-4 p-5">
          <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.needVat}
              onChange={(event) => update("needVat", event.target.checked)}
            />
            Xuất hóa đơn VAT cho doanh nghiệp
          </label>
          {form.needVat ? (
            <>
              <Field
                id="companyName"
                label="Tên công ty"
                value={form.companyName}
                error={errors.companyName}
                autoComplete="organization"
                onChange={(value) => update("companyName", value)}
              />
              <Field
                id="taxCode"
                label="Mã số thuế"
                value={form.taxCode}
                error={errors.taxCode}
                onChange={(value) => update("taxCode", value)}
              />
              <Field
                id="invoiceEmail"
                label="Email nhận hóa đơn"
                type="email"
                value={form.invoiceEmail}
                error={errors.invoiceEmail}
                onChange={(value) => update("invoiceEmail", value)}
              />
            </>
          ) : null}
        </section>

        <section className="surface grid gap-3 p-5">
          <h2 className="font-semibold">Phương thức thanh toán trên bản demo</h2>
          <label className="flex min-h-11 items-start gap-3 border border-line bg-[var(--color-bg)] px-4 py-3 text-sm">
            <input
              type="radio"
              name="payment"
              className="mt-1 accent-[#7C3AED]"
              checked={form.paymentMethod === "cod"}
              onChange={() => update("paymentMethod", "cod")}
            />
            <span>
              <span className="font-medium">Thanh toán khi nhận hàng (COD)</span>
              <span className="mt-1 block text-muted">
                Lựa chọn này chỉ được lưu cùng yêu cầu trên thiết bị. Bản demo không tạo vận đơn.
              </span>
            </span>
          </label>
          <label className="flex min-h-11 items-start gap-3 border border-line bg-[var(--color-bg)] px-4 py-3 text-sm">
            <input
              type="radio"
              name="payment"
              className="mt-1 accent-[#7C3AED]"
              checked={form.paymentMethod === "bank_transfer"}
              onChange={() => update("paymentMethod", "bank_transfer")}
            />
            <span>
              <span className="font-medium">Chuyển khoản ngân hàng</span>
              <span className="mt-1 block text-muted">
                Bản demo không gửi số tài khoản. Để đặt thật, gọi hoặc nhắn Zalo {company.zalo}.
              </span>
            </span>
          </label>
        </section>

        <p className="text-sm text-muted">
          Bằng việc lưu yêu cầu, bạn đã xem{" "}
          <Link href="/policies/" className="inline-link">
            chính sách cửa hàng
          </Link>
          .
        </p>

        <button
          type="submit"
          className="btn-primary w-full md:w-auto"
          disabled={submitting || stockIssues.length > 0}
        >
          {submitting ? "Đang lưu trên thiết bị..." : `Lưu yêu cầu trên thiết bị · ${formatVnd(total)}`}
        </button>
      </form>

      <aside className="surface h-fit min-w-0 p-5">
        <h2 className="font-semibold">Đơn hàng nội địa</h2>
        <ul className="mt-4 space-y-3">
          {lines.map((line) =>
            line ? (
              <li
                key={`${line.slug}-${line.variantLabel || ""}`}
                className="flex min-w-0 justify-between gap-3 text-sm"
              >
                <span className="min-w-0">
                  <span className="tabular-nums text-xs text-muted">{line.sku}</span>
                  <span className="block">
                    {line.name} × {line.quantity}
                  </span>
                  {line.variantLabel ? <span className="block text-muted">{line.variantLabel}</span> : null}
                  {line.stock !== null ? (
                    <span className="block text-xs text-muted">
                      Kho còn {line.stock} {line.unit}
                    </span>
                  ) : null}
                </span>
                <span className="shrink-0 tabular-price">{formatVnd(line.unitPrice * line.quantity)}</span>
              </li>
            ) : null,
          )}
        </ul>
        <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Tạm tính</span>
            <span>{formatVnd(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Phí giao hàng</span>
            <span>{shippingFee === 0 ? "Miễn phí" : formatVnd(shippingFee)}</span>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <span>Tổng cộng</span>
            <span>{formatVnd(total)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
