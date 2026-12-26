"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useCart } from "@/context/cart-context";
import { formatVnd, generateOrderCode, isValidEmail, isValidPhone, isValidTaxCode } from "@/lib/format";
import { getStorefrontProductBySlug } from "@/lib/storefront";
import { getStorageRaw, setStorageRaw } from "@/lib/local-store";
import { STORAGE_KEYS } from "@/lib/storage";
import type { CustomerOrder, PaymentMethod } from "@/types/commerce";

const emptyForm = {
  customerName: "",
  phone: "",
  email: "",
  address: "",
  city: "TP. Hồ Chí Minh",
  needVat: false,
  companyName: "",
  taxCode: "",
  invoiceEmail: "",
  paymentMethod: "cod" as PaymentMethod,
};

export default function CheckoutPage() {
  const { items, subtotal, shippingFee, total, clearCart } = useCart();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [order, setOrder] = useState<CustomerOrder | null>(null);

  const lines = useMemo(
    () =>
      items
        .map((item) => {
          const product = getStorefrontProductBySlug(item.slug);
          if (!product || product.selling_price === null) return null;
          return {
            slug: product.slug,
            name: product.name,
            quantity: item.quantity,
            unitPrice: product.selling_price,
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
    if (!isValidPhone(form.phone)) next.phone = "Số điện thoại chưa hợp lệ.";
    if (!isValidEmail(form.email)) next.email = "Email chưa hợp lệ.";
    if (form.address.trim().length < 6) next.address = "Vui lòng nhập địa chỉ giao hàng.";
    if (form.needVat) {
      if (form.companyName.trim().length < 2) next.companyName = "Nhập tên công ty xuất hóa đơn.";
      if (!isValidTaxCode(form.taxCode)) next.taxCode = "Mã số thuế gồm 10 hoặc 13 số.";
      if (!isValidEmail(form.invoiceEmail)) next.invoiceEmail = "Email nhận hóa đơn chưa hợp lệ.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (lines.length === 0 || !validate()) return;

    const created: CustomerOrder = {
      code: generateOrderCode(),
      createdAt: new Date().toISOString(),
      status: "confirmed",
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      paymentMethod: form.paymentMethod,
      vatInvoice: form.needVat
        ? {
            companyName: form.companyName.trim(),
            taxCode: form.taxCode.trim(),
            invoiceEmail: form.invoiceEmail.trim(),
          }
        : undefined,
      items: lines as CustomerOrder["items"],
      subtotal,
      shippingFee,
      total,
      timeline: [
        {
          status: "confirmed",
          label: "Đã xác nhận",
          detail: "Dolphin Retail đã tiếp nhận đơn hàng của bạn.",
          at: new Date().toISOString(),
          done: true,
        },
        {
          status: "packing",
          label: "Đang đóng gói",
          detail: "Kho sẽ soạn hàng sau khi xác nhận thanh toán hoặc COD.",
          at: "",
          done: false,
        },
        {
          status: "shipping",
          label: "Đang giao",
          detail: "Đơn sẽ được bàn giao đơn vị vận chuyển.",
          at: "",
          done: false,
        },
        {
          status: "delivered",
          label: "Giao thành công",
          detail: "Bạn sẽ nhận hàng tại địa chỉ đã cung cấp.",
          at: "",
          done: false,
        },
      ],
      source: "checkout",
    };

    let existing: CustomerOrder[] = [];
    try {
      existing = JSON.parse(getStorageRaw(STORAGE_KEYS.orders, "[]")) as CustomerOrder[];
    } catch {
      existing = [];
    }
    setStorageRaw(STORAGE_KEYS.orders, JSON.stringify([created, ...existing]));
    clearCart();
    toast.success("Đặt hàng thành công", { description: `Mã đơn ${created.code}` });
    setOrder(created);
  }

  if (order) {
    return (
      <div className="container-page py-10">
        <div className="surface mx-auto max-w-2xl p-6 md:p-8">
          <p className="eyebrow text-navy">Đặt hàng thành công</p>
          <h1 className="headline mt-2 text-3xl">
            Mã đơn{" "}
            <span className="whitespace-nowrap">{order.code}</span>
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            Cảm ơn {order.customerName}. Bạn có thể dùng mã này để tra cứu tình
            trạng đơn ngay trên trang Tra cứu.
          </p>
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
        <Link href="/products/" className="btn-primary mt-6">
          Xem sản phẩm
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page grid min-w-0 gap-6 py-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <form onSubmit={onSubmit} className="min-w-0 space-y-4">
        <h1 className="headline text-3xl md:text-4xl">Thanh toán</h1>
        <section className="surface grid gap-4 p-5">
          <h2 className="font-semibold text-navy">Thông tin nhận hàng</h2>
          <Field label="Họ tên" value={form.customerName} error={errors.customerName} onChange={(value) => update("customerName", value)} />
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Số điện thoại" value={form.phone} error={errors.phone} onChange={(value) => update("phone", value)} />
            <Field label="Email" value={form.email} error={errors.email} onChange={(value) => update("email", value)} />
          </div>
          <Field label="Địa chỉ" value={form.address} error={errors.address} onChange={(value) => update("address", value)} />
          <Field label="Tỉnh / Thành phố" value={form.city} onChange={(value) => update("city", value)} />
        </section>

        <section className="surface grid gap-4 p-5">
          <label className="flex items-center gap-3 text-sm font-medium text-navy">
            <input
              type="checkbox"
              checked={form.needVat}
              onChange={(event) => update("needVat", event.target.checked)}
            />
            Xuất hóa đơn VAT cho doanh nghiệp
          </label>
          {form.needVat ? (
            <>
              <Field label="Tên công ty" value={form.companyName} error={errors.companyName} onChange={(value) => update("companyName", value)} />
              <Field label="Mã số thuế" value={form.taxCode} error={errors.taxCode} onChange={(value) => update("taxCode", value)} />
              <Field label="Email nhận hóa đơn" value={form.invoiceEmail} error={errors.invoiceEmail} onChange={(value) => update("invoiceEmail", value)} />
            </>
          ) : null}
        </section>

        <section className="surface grid gap-3 p-5">
          <h2 className="font-semibold text-navy">Phương thức thanh toán</h2>
          {[
            { id: "cod", label: "Thanh toán khi nhận hàng (COD)" },
            { id: "bank_transfer", label: "Chuyển khoản ngân hàng" },
            { id: "b2b_net", label: "Công nợ doanh nghiệp (Net terms)" },
          ].map((method) => (
            <label key={method.id} className="flex items-center gap-3 border border-line bg-stone px-4 py-3 text-sm">
              <input
                type="radio"
                name="payment"
                checked={form.paymentMethod === method.id}
                onChange={() => update("paymentMethod", method.id as PaymentMethod)}
              />
              {method.label}
            </label>
          ))}
        </section>

        <button type="submit" className="btn-primary w-full md:w-auto">
          Đặt hàng · {formatVnd(total)}
        </button>
      </form>

      <aside className="surface h-fit min-w-0 p-5">
        <h2 className="font-semibold text-navy">Đơn hàng</h2>
        <ul className="mt-4 space-y-3">
          {lines.map((line) =>
            line ? (
              <li key={`${line.slug}-${line.variantLabel || ""}`} className="flex min-w-0 justify-between gap-3 text-sm">
                <span className="min-w-0">
                  {line.name} × {line.quantity}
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
          <div className="flex justify-between text-base font-semibold text-navy">
            <span>Tổng cộng</span>
            <span>{formatVnd(total)}</span>
          </div>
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
      <input className="field" value={value} onChange={(event) => onChange(event.target.value)} />
      {error ? <span className="mt-1 block text-xs text-terracotta">{error}</span> : null}
    </label>
  );
}
