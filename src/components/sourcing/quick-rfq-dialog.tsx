"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { company } from "@/data/company";
import { useUi } from "@/context/ui-context";
import { catalogService } from "@/services/catalog.service";
import { orderService } from "@/services/order.service";
import { DEMO_SAVED_DETAIL, DEMO_TOAST } from "@/lib/demo";
import { isValidPhone } from "@/lib/format";
import { Field, TextAreaField } from "@/components/forms/field";
import { ErrorSummary } from "@/components/forms/error-summary";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { RfqRequest, StorefrontProduct } from "@/types/commerce";

function QuickRfqForm({
  product,
  onClose,
}: {
  product: StorefrontProduct;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [quantity, setQuantity] = useState(String(product.moq));
  const [notes, setNotes] = useState("");
  const [needVat, setNeedVat] = useState(false);
  const [needCoCq, setNeedCoCq] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorFocusKey, setErrorFocusKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<RfqRequest | null>(null);
  const dirty = Boolean(name || phone || notes || needVat || needCoCq);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Tên / doanh nghiệp: vui lòng nhập tên.";
    if (!isValidPhone(phone)) next.phone = "Số điện thoại / Zalo: nhập số di động gồm 10 chữ số.";
    if (!quantity.trim() || Number(quantity) <= 0) next.quantity = "Số lượng: nhập số lớn hơn 0.";
    setErrors(next);
    if (submitting) return;
    if (Object.keys(next).length > 0) {
      setErrorFocusKey((current) => current + 1);
      return;
    }

    setSubmitting(true);
    try {
      const request = await orderService.submitRfq({
        contactName: name.trim(),
        companyName: name.trim(),
        taxCode: "",
        phone: phone.trim(),
        email: "",
        category: product.category,
        productRef: `${product.sku} · ${product.name}`,
        quantity: quantity.trim(),
        needCoCq,
        needVat,
        specRequirements: notes.trim() || `Báo giá nhanh ${product.sku}`,
        targetDate: "",
        deliveryLocation: "Chưa cung cấp",
        notes: notes.trim(),
        productSlug: product.slug,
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
      <div className="space-y-4">
        <p className="text-sm">{DEMO_SAVED_DETAIL}</p>
        <p className="tabular-nums text-lg font-semibold">{submitted.code}</p>
        <div className="flex flex-col gap-2">
          <Link href={`/orders/?code=${submitted.code}`} className="btn-primary" onClick={onClose}>
            Tra cứu trên thiết bị này
          </Link>
          <a href={company.zaloUrl} target="_blank" rel="noreferrer" className="btn-secondary">
            <MessageCircle size={16} />
            Nhắn Zalo {company.zalo}
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-3"
      noValidate
      onChange={() => undefined}
      data-dirty={dirty ? "true" : "false"}
    >
      <ErrorSummary errors={errors} focusKey={errorFocusKey} />
      <div className="border border-line bg-[var(--color-bg)] p-3 text-sm">
        <p className="tabular-nums font-semibold text-brand">{product.sku}</p>
        <p className="mt-0.5 font-medium">{product.name}</p>
        <p className="tabular-nums mt-1 text-muted">
          ĐVT {product.unit} · MOQ {product.moq} {product.unit}
        </p>
      </div>
      <Field id="name" label="Tên / Doanh nghiệp" value={name} onChange={setName} error={errors.name} autoComplete="name" />
      <Field
        id="phone"
        label="Số điện thoại / Zalo"
        value={phone}
        onChange={setPhone}
        error={errors.phone}
        type="tel"
        autoComplete="tel"
      />
      <Field id="quantity" label="Số lượng dự kiến" value={quantity} onChange={setQuantity} error={errors.quantity} />
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={needCoCq} onChange={(event) => setNeedCoCq(event.target.checked)} />
        Cần CO/CQ theo lô
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={needVat} onChange={(event) => setNeedVat(event.target.checked)} />
        Cần xuất hóa đơn VAT
      </label>
      <TextAreaField
        id="notes"
        label="Ghi chú quy cách"
        optional
        value={notes}
        onChange={setNotes}
        placeholder="Quy cách, chứng từ..."
      />
      <button type="submit" className="btn-primary w-full" disabled={submitting}>
        {submitting ? "Đang lưu..." : "Lưu báo giá nhanh trên thiết bị"}
      </button>
      <a href={company.zaloUrl} target="_blank" rel="noreferrer" className="btn-secondary w-full">
        <MessageCircle size={16} />
        Nhắn Zalo {company.zalo}
      </a>
    </form>
  );
}

export function QuickRfqDialog() {
  const { quickRfqSlug, closeQuickRfq } = useUi();
  const product = quickRfqSlug
    ? catalogService.getProductBySlugSync(quickRfqSlug)
    : undefined;
  const open = Boolean(product);
  const [desktop, setDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (desktop === null) return null;

  if (desktop) {
    return (
      <Dialog open={open} onOpenChange={(next) => !next && closeQuickRfq()}>
        <DialogContent className="w-[min(480px,calc(100%-24px))] p-5">
          <DialogHeader>
            <DialogTitle>Báo giá nhanh</DialogTitle>
            <DialogDescription>
              Bản demo chỉ lưu nhu cầu B2B trên thiết bị này. Cửa hàng chưa nhận yêu cầu.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            {product ? (
              <QuickRfqForm key={product.slug} product={product} onClose={closeQuickRfq} />
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Sheet open={open} onOpenChange={(next) => !next && closeQuickRfq()}>
      <SheetContent side="bottom" className="max-h-[92vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Báo giá nhanh</SheetTitle>
          <SheetDescription>
            Bản demo chỉ lưu nhu cầu B2B trên thiết bị này. Cửa hàng chưa nhận yêu cầu.
          </SheetDescription>
        </SheetHeader>
        <div className="overflow-y-auto px-4 py-3">
          {product ? (
            <QuickRfqForm key={product.slug} product={product} onClose={closeQuickRfq} />
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
