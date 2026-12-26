"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useCart } from "@/context/cart-context";
import { company } from "@/data/company";
import { Field } from "@/components/forms/field";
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
  const { items, subtotal, shippingFee, total, clearCart, hydrated } = useCart();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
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
            name: product.name,
            quantity: item.quantity,
            unitPrice: unitPriceForCartLine(product, items, item.slug) ?? product.selling_price,
            variantLabel: item.variantLabel,
          };
        })
        .filter(Boolean),
    [items],
  );

  function update<K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (form.customerName.trim().length < 2) next.customerName = "Vui lòng nhập họ tên.";
    if (!isValidPhone(form.phone)) {
      next.phone = "Nhập số điện thoại Việt Nam hợp lệ, ví dụ 0779937633.";
    }
    if (form.email.trim() && !isValidEmail(form.email)) next.email = "Email chưa hợp lệ.";
    if (form.address.trim().length < 6) next.address = "Vui lòng nhập địa chỉ giao hàng.";
    if (form.district.trim().length < 2) next.district = "Vui lòng nhập quận / huyện.";
    if (form.city.trim().length < 2) next.city = "Vui lòng nhập tỉnh / thành phố.";
    if (form.needVat) {
      if (form.companyName.trim().length < 2) next.companyName = "Nhập tên công ty xuất hóa đơn.";
      if (!isValidTaxCode(form.taxCode)) next.taxCode = "Mã số thuế gồm 10 hoặc 13 số.";
      if (!isValidEmail(form.invoiceEmail)) next.invoiceEmail = "Email nhận hóa đơn chưa hợp lệ.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (lines.length === 0 || !validate() || submitting) return;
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
      clearCart();
      toast.success("Đặt hàng thành công", { description: `Mã đơn ${created.code}` });
      setOrder(created);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không gửi được đơn hàng.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!hydrated) {
    return (
      <div className="container-page py-16">
        <div className="h-8 w-48 animate-pulse bg-stone" />
        <div className="mt-6 h-64 animate-pulse bg-white" />
      </div>
    );
  }

  if (order) {
    return (
      <div className="container-page py-10">
        <div className="surface mx-auto max-w-2xl p-6 md:p-8">
          <p className="eyebrow text-navy">Biên nhận Dolphin Mart</p>
          <h1 className="headline mt-2 text-3xl">
            Mã đơn <span className="whitespace-nowrap">{order.code}</span>
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            {company.legalName}. Cảm ơn {order.customerName}. Dùng mã này để tra cứu đơn giao nhanh nội địa.
            {order.paymentMethod === "bank_transfer"
              ? ` Vui lòng chuyển khoản và ghi nội dung ${order.code}. Dolphin Mart sẽ gửi thông tin tài khoản qua Zalo ${company.zalo}.`
              : " Bạn thanh toán khi nhận hàng."}
          </p>
          <dl className="mt-4 divide-y divide-line border border-line text-sm">
            <div className="flex justify-between gap-3 px-3 py-2">
              <dt className="text-muted">Người bán</dt>
              <dd>{company.brand}</dd>
            </div>
            <div className="flex justify-between gap-3 px-3 py-2">
              <dt className="text-muted">Hotline / Zalo</dt>
              <dd className="tabular-nums">{company.phone}</dd>
            </div>
            <div className="flex justify-between gap-3 px-3 py-2">
              <dt className="text-muted">Tạm tính</dt>
              <dd className="tabular-nums">{formatVnd(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-3 px-3 py-2">
              <dt className="text-muted">Phí giao</dt>
              <dd className="tabular-nums">{formatVnd(order.shippingFee)}</dd>
            </div>
            <div className="flex justify-between gap-3 px-3 py-2 font-semibold">
              <dt>Tổng thanh toán</dt>
              <dd className="tabular-nums">{formatVnd(order.total)}</dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href={`/orders/?code=${order.code}`} className="btn-primary">
              Tra cứu đơn hàng
            </Link>
            <Link href="/products/" className="btn-secondary">
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="headline text-3xl">Chưa có sản phẩm để thanh toán</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-muted">
          Giỏ giao nhanh chỉ nhận hàng nội địa. Sản phẩm đặt hộ quốc tế đi theo trang
          Đặt hộ quốc tế.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/products/" className="btn-primary">
            Xem sản phẩm nội địa
          </Link>
          <Link href="/global-order/" className="btn-secondary">
            Đặt hộ quốc tế
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page grid min-w-0 gap-6 py-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <form onSubmit={onSubmit} className="min-w-0 space-y-4" noValidate>
        <p className="eyebrow">Giao nhanh 1–3 ngày</p>
        <h1 className="headline text-3xl md:text-4xl">Thanh toán nội địa</h1>
        <section className="surface grid gap-4 p-5">
          <h2 className="font-semibold text-navy">Thông tin nhận hàng</h2>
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

        <section className="surface grid gap-4 p-5">
          <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-navy">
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
                label="Tên công ty"
                value={form.companyName}
                error={errors.companyName}
                onChange={(value) => update("companyName", value)}
              />
              <Field
                label="Mã số thuế"
                value={form.taxCode}
                error={errors.taxCode}
                onChange={(value) => update("taxCode", value)}
              />
              <Field
                label="Email nhận hóa đơn"
                value={form.invoiceEmail}
                error={errors.invoiceEmail}
                onChange={(value) => update("invoiceEmail", value)}
              />
            </>
          ) : null}
        </section>

        <section className="surface grid gap-3 p-5">
          <h2 className="font-semibold text-navy">Phương thức thanh toán</h2>
          <label className="flex min-h-11 items-start gap-3 border border-line bg-stone px-4 py-3 text-sm">
            <input
              type="radio"
              name="payment"
              className="mt-1"
              checked={form.paymentMethod === "cod"}
              onChange={() => update("paymentMethod", "cod")}
            />
            <span>
              <span className="font-medium">Thanh toán khi nhận hàng (COD)</span>
              <span className="mt-1 block text-muted">
                Thanh toán cho nhân viên giao hàng khi nhận đủ sản phẩm.
              </span>
            </span>
          </label>
          <label className="flex min-h-11 items-start gap-3 border border-line bg-stone px-4 py-3 text-sm">
            <input
              type="radio"
              name="payment"
              className="mt-1"
              checked={form.paymentMethod === "bank_transfer"}
              onChange={() => update("paymentMethod", "bank_transfer")}
            />
            <span>
              <span className="font-medium">Chuyển khoản ngân hàng</span>
              <span className="mt-1 block text-muted">
                Sau khi đặt hàng, Dolphin gửi số tài khoản qua Zalo {company.zalo}. Nội
                dung chuyển khoản ghi đúng mã đơn.
              </span>
            </span>
          </label>
        </section>

        <p className="text-sm text-muted">
          Bằng việc đặt hàng, bạn đồng ý với{" "}
          <Link href="/policies/" className="font-medium text-brand">
            chính sách cửa hàng
          </Link>
          .
        </p>

        <button type="submit" className="btn-primary w-full md:w-auto" disabled={submitting}>
          {submitting ? "Đang gửi đơn..." : `Đặt hàng · ${formatVnd(total)}`}
        </button>
      </form>

      <aside className="surface h-fit min-w-0 p-5">
        <h2 className="font-semibold text-navy">Đơn hàng nội địa</h2>
        <ul className="mt-4 space-y-3">
          {lines.map((line) =>
            line ? (
              <li
                key={`${line.slug}-${line.variantLabel || ""}`}
                className="flex min-w-0 justify-between gap-3 text-sm"
              >
                <span className="min-w-0">
                  {line.name} × {line.quantity}
                </span>
                <span className="shrink-0 tabular-price">
                  {formatVnd(line.unitPrice * line.quantity)}
                </span>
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
          <div className="flex justify-between text-base font-semibold text-navy">
            <span>Tổng cộng</span>
            <span>{formatVnd(total)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
