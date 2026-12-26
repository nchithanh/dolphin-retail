"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SAMPLE_TRACKING_CODES } from "@/data/seed-orders";
import { formatDateTime, formatVnd } from "@/lib/format";
import { orderService } from "@/services/order.service";
import type { TrackableRecord } from "@/types/commerce";

export function OrderTracker() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";
  const [code, setCode] = useState(initialCode);
  const [active, setActive] = useState<TrackableRecord | null>(null);
  const [loading, setLoading] = useState(Boolean(initialCode));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!initialCode) return;
    let cancelled = false;
    orderService.lookupByCode(initialCode).then((record) => {
      if (cancelled) return;
      setActive(record);
      setError(record ? "" : "Không tìm thấy đơn hàng hoặc yêu cầu với mã này.");
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [initialCode]);

  async function lookup(nextCode: string) {
    const trimmed = nextCode.trim();
    setCode(nextCode);
    if (!trimmed) {
      setActive(null);
      setError("Vui lòng nhập mã đơn hoặc mã yêu cầu.");
      setLoading(false);
      return;
    }
    setLoading(true);
    const record = await orderService.lookupByCode(trimmed);
    setActive(record);
    setError(record ? "" : "Không tìm thấy đơn hàng hoặc yêu cầu với mã này.");
    setLoading(false);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void lookup(code);
  }

  return (
    <div className="container-page min-w-0 py-8">
      <p className="eyebrow">Hỗ trợ sau mua</p>
      <h1 className="headline mt-2 text-3xl md:text-4xl">Tra cứu đơn hàng</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
        Nhập mã DR- cho đơn nội địa, GLB- cho đặt hộ quốc tế, hoặc RFQ- cho báo giá
        B2B. Bạn có thể thử nhanh với các mã mẫu bên dưới.
      </p>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          className="field"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Ví dụ: DR-202601, GLB-202602, RFQ-202603"
          aria-label="Mã đơn hàng hoặc yêu cầu"
        />
        <button type="submit" className="btn-primary sm:w-40">
          Tra cứu
        </button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {SAMPLE_TRACKING_CODES.map((item) => (
          <button
            key={item}
            type="button"
            className="min-h-11 border border-line px-3 py-2 text-sm font-medium text-navy hover:border-navy"
            onClick={() => void lookup(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="h-48 animate-pulse bg-white" />
          <div className="h-48 animate-pulse bg-white" />
        </div>
      ) : null}

      {error ? (
        <div className="mt-6 border border-line bg-white p-5">
          <p className="text-sm text-terracotta">{error}</p>
          <p className="mt-2 text-sm text-muted">
            Thử lại với mã mẫu: {SAMPLE_TRACKING_CODES.join(", ")}.
          </p>
        </div>
      ) : null}

      {!loading && active ? <TrackableDetail record={active} /> : null}
    </div>
  );
}

function TrackableDetail({ record }: { record: TrackableRecord }) {
  if (record.kind === "domestic") {
    const paymentLabel = {
      cod: "Thanh toán khi nhận hàng",
      bank_transfer: "Chuyển khoản ngân hàng",
    } as const;
    return (
      <div className="mt-8 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="surface min-w-0 p-5">
          <p className="text-sm text-muted">Đơn nội địa · Giao nhanh 1–3 ngày</p>
          <h2 className="mt-1 text-2xl font-semibold text-navy">{record.code}</h2>
          <p className="mt-3 text-sm text-muted">Đặt lúc {formatDateTime(record.createdAt)}</p>
          <div className="mt-5 space-y-2 text-sm">
            <p>
              <span className="text-muted">Người nhận: </span>
              {record.customerName} · {record.phone}
            </p>
            <p>
              <span className="text-muted">Địa chỉ: </span>
              {record.address}, {record.district}, {record.city}
            </p>
            <p>
              <span className="text-muted">Thanh toán: </span>
              {paymentLabel[record.paymentMethod]}
            </p>
            <p>
              <span className="text-muted">Tổng tiền: </span>
              {formatVnd(record.total)}
            </p>
          </div>
          <ul className="mt-5 space-y-2 text-sm">
            {record.items.map((item) => (
              <li key={`${item.slug}-${item.variantLabel || ""}`}>
                {item.name} × {item.quantity}
              </li>
            ))}
          </ul>
        </div>
        <Timeline events={record.timeline} />
      </div>
    );
  }

  if (record.kind === "global") {
    return (
      <div className="mt-8 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="surface min-w-0 p-5">
          <p className="text-sm text-muted">Đặt hộ quốc tế · Giao dự kiến 2–4 tuần</p>
          <h2 className="mt-1 text-2xl font-semibold text-navy">{record.code}</h2>
          <p className="mt-3 text-sm text-muted">Tạo lúc {formatDateTime(record.createdAt)}</p>
          <div className="mt-5 space-y-2 text-sm">
            <p>
              <span className="text-muted">Sản phẩm: </span>
              {record.productName} × {record.quantity}
            </p>
            <p>
              <span className="text-muted">Người nhận: </span>
              {record.customerName} · {record.phone}
            </p>
            <p>
              <span className="text-muted">Tổng dự kiến: </span>
              {formatVnd(record.estimatedTotal)}
            </p>
            <p>
              <span className="text-muted">Đặt cọc: </span>
              {record.depositRate === 1 ? "Thanh toán 100%" : "Đặt cọc 50%"} ·{" "}
              {formatVnd(record.depositAmount)}
            </p>
            <p>
              <span className="text-muted">Còn lại khi về VN: </span>
              {formatVnd(record.remainingAmount)}
            </p>
          </div>
        </div>
        <Timeline events={record.timeline} />
      </div>
    );
  }

  return (
    <div className="mt-8 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="surface min-w-0 p-5">
        <p className="text-sm text-muted">Báo giá B2B</p>
        <h2 className="mt-1 text-2xl font-semibold text-navy">{record.code}</h2>
        <p className="mt-3 text-sm text-muted">Gửi lúc {formatDateTime(record.createdAt)}</p>
        <div className="mt-5 space-y-2 text-sm">
          <p>
            <span className="text-muted">Công ty: </span>
            {record.companyName}
          </p>
          <p>
            <span className="text-muted">Liên hệ: </span>
            {record.contactName} · {record.phone}
          </p>
          <p>
            <span className="text-muted">Nhu cầu: </span>
            {record.productRef} · SL {record.quantity}
          </p>
          <p>
            <span className="text-muted">CO/CQ: </span>
            {record.needCoCq ? "Có yêu cầu" : "Không bắt buộc"}
          </p>
          <p>
            <span className="text-muted">VAT: </span>
            {record.needVat ? "Cần xuất hóa đơn" : "Không yêu cầu"}
          </p>
        </div>
      </div>
      <Timeline events={record.timeline} />
    </div>
  );
}

function Timeline({
  events,
}: {
  events: TrackableRecord["timeline"];
}) {
  return (
    <ol className="surface min-w-0 space-y-4 p-5">
      {events.map((event) => (
        <li key={`${event.status}-${event.label}`} className="flex gap-3">
          <span className={`mt-1 h-2.5 w-2.5 ${event.done ? "bg-navy" : "bg-line"}`} />
          <div>
            <p className="font-semibold text-navy">{event.label}</p>
            <p className="text-sm text-muted">{event.detail}</p>
            {event.at ? (
              <p className="mt-1 text-xs text-muted">{formatDateTime(event.at)}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
