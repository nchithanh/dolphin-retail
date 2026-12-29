"use client";

import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { SAMPLE_TRACKING_CODES } from "@/data/seed-orders";
import { company } from "@/data/company";
import { formatDateTime, formatVnd } from "@/lib/format";
import { subscribeStorageKey } from "@/lib/local-store";
import { STORAGE_KEYS } from "@/lib/storage";
import { orderService } from "@/services/order.service";
import type { TrackableRecord } from "@/types/commerce";

const LOCAL_RECORD_KEYS = [
  STORAGE_KEYS.orders,
  STORAGE_KEYS.globalOrders,
  STORAGE_KEYS.rfqs,
  STORAGE_KEYS.services,
] as const;

function subscribeLocalRecords(listener: () => void) {
  const unsubscribers = LOCAL_RECORD_KEYS.map((key) => subscribeStorageKey(key, listener));
  return () => {
    unsubscribers.forEach((unsubscribe) => unsubscribe());
  };
}

function getLocalRecordsSnapshot() {
  return JSON.stringify(orderService.listLocalRecords());
}

function parseLocalRecords(raw: string): TrackableRecord[] {
  try {
    const parsed = JSON.parse(raw) as TrackableRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function kindLabel(record: TrackableRecord) {
  if (record.kind === "domestic") return "Nội địa";
  if (record.kind === "global") return "Đặt hộ";
  if (record.kind === "rfq") return "Báo giá B2B";
  return "Tư vấn dịch vụ";
}

export function OrderTracker() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";
  const [code, setCode] = useState(initialCode);
  const [active, setActive] = useState<TrackableRecord | null>(null);
  const [loading, setLoading] = useState(Boolean(initialCode));
  const [error, setError] = useState("");
  const localRecordsRaw = useSyncExternalStore(
    subscribeLocalRecords,
    getLocalRecordsSnapshot,
    () => "[]",
  );
  const localRecords = parseLocalRecords(localRecordsRaw);

  useEffect(() => {
    if (!initialCode) return;
    let cancelled = false;
    orderService.lookupByCode(initialCode).then((record) => {
      if (cancelled) return;
      setActive(record);
      setError(record ? "" : "Không tìm thấy đơn hàng hoặc yêu cầu với mã này trên thiết bị này.");
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [initialCode]);

  async function lookup(nextCode: string) {
    const trimmed = nextCode.trim();
    setCode(nextCode);
    setError("");
    setActive(null);
    if (!trimmed) {
      setError("Vui lòng nhập mã đơn hoặc mã yêu cầu.");
      setLoading(false);
      return;
    }
    setLoading(true);
    const record = await orderService.lookupByCode(trimmed);
    setActive(record);
    setError(record ? "" : "Không tìm thấy đơn hàng hoặc yêu cầu với mã này trên thiết bị này.");
    setLoading(false);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void lookup(code);
  }

  return (
    <div className="container-page min-w-0 py-8">
      <p className="eyebrow">Hỗ trợ sau mua</p>
      <h1 className="headline mt-2 text-[22px] md:text-[28px]">Tra cứu trên thiết bị này</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted">
        Bản demo chỉ lưu yêu cầu trên trình duyệt này. Đổi máy, trình duyệt hoặc xóa dữ liệu sẽ không tra cứu được.
        Mã mẫu chỉ để minh họa, không phải đơn cửa hàng đã nhận.
      </p>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="order-code">
          Mã đơn hàng hoặc yêu cầu
        </label>
        <input
          id="order-code"
          className="field"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Ví dụ: DR-202601, GLB-202602, RFQ-202603"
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
            className="btn-secondary"
            onClick={() => void lookup(item)}
          >
            Mã mẫu {item}
          </button>
        ))}
      </div>

      {localRecords.length > 0 ? (
        <section className="surface mt-6 p-4">
          <h2 className="text-base font-semibold">Yêu cầu đã lưu trên thiết bị này</h2>
          <ul className="mt-3 space-y-2">
            {localRecords.map((record) => (
              <li key={record.code}>
                <button
                  type="button"
                  className="btn-ghost w-full justify-start"
                  onClick={() => void lookup(record.code)}
                >
                  <span className="tabular-nums font-semibold">{record.code}</span>
                  <span className="text-muted">· {kindLabel(record)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="mt-6 text-sm text-muted">Chưa có yêu cầu nào được lưu trên thiết bị này.</p>
      )}

      {loading ? (
        <p className="mt-8 text-sm text-muted" role="status">
          Đang tìm mã trên thiết bị này…
        </p>
      ) : null}

      {error ? (
        <div className="callout callout-warning mt-6" role="alert">
          <div>
            <p className="font-semibold">{error}</p>
            <p className="mt-2">
              Nếu bạn vừa lưu yêu cầu trên máy khác, hãy mở lại đúng trình duyệt đó. Cần hỗ trợ thật, gọi hoặc nhắn Zalo{" "}
              {company.phone}.
            </p>
          </div>
        </div>
      ) : null}

      {!loading && active ? <TrackableDetail record={active} /> : null}
    </div>
  );
}

function TrackableDetail({ record }: { record: TrackableRecord }) {
  const sample = record.source === "seed";
  return (
    <div className="mt-8 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="surface min-w-0 p-5">
        {sample ? <span className="badge badge-warning">Đơn mẫu</span> : <span className="badge badge-brand">Lưu trên thiết bị</span>}
        <p className="mt-2 text-sm text-muted">{kindLabel(record)}</p>
        <h2 className="mt-1 text-2xl font-semibold">{record.code}</h2>
        <p className="mt-3 text-sm text-muted">Lưu lúc {formatDateTime(record.createdAt)}</p>
        {record.kind === "domestic" ? (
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
              <span className="text-muted">Tổng tiền: </span>
              {formatVnd(record.total)}
            </p>
            <ul className="mt-3 space-y-2">
              {record.items.map((item) => (
                <li key={`${item.slug}-${item.variantLabel || ""}`}>
                  {item.name}
                  {item.variantLabel ? ` · ${item.variantLabel}` : ""} × {item.quantity}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {record.kind === "global" ? (
          <div className="mt-5 space-y-2 text-sm">
            <p>
              <span className="text-muted">Sản phẩm: </span>
              {record.productName} × {record.quantity}
            </p>
            {record.notes ? (
              <p>
                <span className="text-muted">Ghi chú: </span>
                {record.notes}
              </p>
            ) : null}
            <p>
              <span className="text-muted">Người nhận: </span>
              {record.customerName} · {record.phone}
            </p>
            <p>
              <span className="text-muted">Tổng tạm tính: </span>
              {formatVnd(record.estimatedTotal)}
            </p>
          </div>
        ) : null}
        {record.kind === "rfq" ? (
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
              {record.needCoCq ? "Có yêu cầu" : "Chưa chọn"}
            </p>
            <p>
              <span className="text-muted">VAT: </span>
              {record.needVat ? "Cần xuất hóa đơn" : "Chưa chọn"}
            </p>
          </div>
        ) : null}
        {record.kind === "service" ? (
          <div className="mt-5 space-y-2 text-sm">
            <p>
              <span className="text-muted">Nhóm: </span>
              {record.serviceGroup === "spa" ? "Spa & Làm đẹp" : record.serviceGroup === "edu" ? "Giáo dục & Đào tạo" : "Khác"}
            </p>
            <p>
              <span className="text-muted">Liên hệ: </span>
              {record.customerName} · {record.phone}
            </p>
            <p>
              <span className="text-muted">Nhu cầu: </span>
              {record.need}
            </p>
          </div>
        ) : null}
      </div>
      <Timeline events={record.timeline} sample={sample} />
    </div>
  );
}

function Timeline({
  events,
  sample,
}: {
  events: TrackableRecord["timeline"];
  sample: boolean;
}) {
  return (
    <ol className="surface min-w-0 space-y-4 p-5">
      <li className="text-sm text-muted">
        {sample
          ? "Đây là mốc minh họa của đơn mẫu, không phản ánh kho hay vận đơn thật."
          : "Các mốc dưới đây chỉ mô tả việc lưu trên thiết bị. Cửa hàng chưa nhận yêu cầu."}
      </li>
      {events.map((event) => (
        <li key={`${event.status}-${event.label}`} className="flex gap-3">
          <span
            className={`mt-1 h-2.5 w-2.5 ${event.done ? "bg-navy" : "border border-[var(--color-control-border)] bg-white"}`}
            aria-hidden
          />
          <div>
            <p className="font-semibold">
              {event.label}
              <span className="sr-only">{event.done ? " — đã ghi nhận trên bản demo" : " — chưa thực hiện"}</span>
            </p>
            <p className="text-sm text-muted">{event.detail}</p>
            {event.at ? <p className="mt-1 text-xs text-muted">{formatDateTime(event.at)}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
