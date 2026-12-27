"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { company } from "@/data/company";
import { useUi } from "@/context/ui-context";
import { catalogService } from "@/services/catalog.service";
import { orderService } from "@/services/order.service";
import { isValidPhone } from "@/lib/format";
import { Field } from "@/components/forms/field";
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
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<RfqRequest | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Vui lòng nhập tên hoặc doanh nghiệp.";
    if (!isValidPhone(phone)) next.phone = "Số điện thoại / Zalo chưa hợp lệ.";
    if (!quantity.trim()) next.quantity = "Vui lòng nhập số lượng dự kiến.";
    setErrors(next);
    if (Object.keys(next).length > 0 || submitting) return;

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
        needCoCq: product.category === "industrial-supplies",
        needVat,
        specRequirements: notes.trim() || `Báo giá nhanh ${product.sku}`,
        targetDate: "",
        deliveryLocation: "Chưa cung cấp",
        notes: notes.trim(),
        productSlug: product.slug,
      });
      toast.success("Đã gửi báo giá nhanh", { description: request.code });
      setSubmitted(request);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không gửi được yêu cầu.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted">
          Đã lưu yêu cầu trên thiết bị này. Tra cứu tại trang đơn hàng bằng mã bên dưới.
        </p>
        <p className="tabular-nums text-lg font-semibold">{submitted.code}</p>
        <div className="flex flex-col gap-2">
          <Link href={`/orders/?code=${submitted.code}`} className="btn-primary" onClick={onClose}>
            Tra cứu mã RFQ
          </Link>
          <a
            href={company.zaloUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary"
          >
            <MessageCircle size={16} />
            Nhắn nhanh qua Zalo {company.zalo}
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      <div className="border border-line bg-mist p-3 text-sm">
        <p className="tabular-nums font-semibold text-brand">{product.sku}</p>
        <p className="mt-0.5 font-medium">{product.name}</p>
        <p className="tabular-nums mt-1 text-muted">
          ĐVT {product.unit} · MOQ {product.moq} {product.unit}
        </p>
      </div>
      <Field
        label="Tên / Doanh nghiệp"
        value={name}
        onChange={setName}
        error={errors.name}
      />
      <Field
        label="SĐT / Zalo"
        value={phone}
        onChange={setPhone}
        error={errors.phone}
      />
      <Field
        label="Số lượng dự kiến"
        value={quantity}
        onChange={setQuantity}
        error={errors.quantity}
      />
      <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-navy">
        <input
          type="checkbox"
          checked={needVat}
          onChange={(event) => setNeedVat(event.target.checked)}
        />
        Cần xuất hóa đơn VAT
      </label>
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-navy">
          Ghi chú quy cách / VAT
          <span className="font-normal text-muted"> (không bắt buộc)</span>
        </span>
        <textarea
          className="field min-h-24"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Quy cách, chứng từ, yêu cầu VAT..."
        />
      </label>
      <button type="submit" className="btn-primary w-full" disabled={submitting}>
        {submitting ? "Đang gửi..." : "Gửi báo giá nhanh"}
      </button>
      <a
        href={company.zaloUrl}
        target="_blank"
        rel="noreferrer"
        className="btn-secondary w-full"
      >
        <MessageCircle size={16} />
        Nhắn nhanh qua Zalo {company.zalo}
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
              Gửi nhu cầu B2B tối giản. Dolphin Mart phản hồi qua Zalo hoặc điện thoại.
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
            Gửi nhu cầu B2B tối giản. Dolphin Mart phản hồi qua Zalo hoặc điện thoại.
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
