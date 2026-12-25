"use client";

import { FormEvent, useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { seedOrders } from "@/data/seed-orders";
import { formatDateTime, formatVnd } from "@/lib/format";
import {
  getStorageRaw,
  subscribeStorageKey,
} from "@/lib/local-store";
import { STORAGE_KEYS } from "@/lib/storage";
import type { CustomerOrder } from "@/types/commerce";

const TEST_CODES = ["DR-202601", "DR-202602", "DR-202603"];

function parseOrders(raw: string): CustomerOrder[] {
  try {
    return JSON.parse(raw) as CustomerOrder[];
  } catch {
    return [];
  }
}

export function OrderTracker() {
  const searchParams = useSearchParams();
  const [code, setCode] = useState(searchParams.get("code") || "");
  const [submittedCode, setSubmittedCode] = useState(searchParams.get("code") || "");
  const savedRaw = useSyncExternalStore(
    (listener) => subscribeStorageKey(STORAGE_KEYS.orders, listener),
    () => getStorageRaw(STORAGE_KEYS.orders, "[]"),
    () => "[]",
  );

  const orders = useMemo(() => {
    const saved = parseOrders(savedRaw);
    return [
      ...saved,
      ...seedOrders.filter((seed) => !saved.some((item) => item.code === seed.code)),
    ];
  }, [savedRaw]);

  const active = submittedCode
    ? orders.find(
        (item) => item.code.toLowerCase() === submittedCode.trim().toLowerCase(),
      ) || null
    : null;
  const error =
    submittedCode && !active ? "Không tìm thấy đơn hàng với mã này." : "";

  const paymentLabel = {
    cod: "Thanh toán khi nhận hàng",
    bank_transfer: "Chuyển khoản ngân hàng",
    b2b_net: "Công nợ doanh nghiệp",
  } as const;

  function lookup(nextCode: string) {
    setCode(nextCode);
    setSubmittedCode(nextCode.trim());
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    lookup(code);
  }

  return (
    <div className="container-page py-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">
        Hỗ trợ sau mua
      </p>
      <h1 className="mt-2 text-3xl font-semibold text-navy">Tra cứu đơn hàng</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
        Nhập mã đơn dạng DR-... để xem tiến trình giao hàng. Bạn có thể thử nhanh
        với các mã mẫu bên dưới.
      </p>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          className="field"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Ví dụ: DR-202601"
        />
        <button type="submit" className="btn-primary sm:w-40">
          Tra cứu
        </button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {TEST_CODES.map((item) => (
          <button
            key={item}
            type="button"
            className="rounded-full bg-white px-3 py-2 text-sm font-medium text-navy ring-1 ring-line"
            onClick={() => lookup(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {error ? <p className="mt-4 text-sm text-amber">{error}</p> : null}

      {active ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="surface p-5">
            <p className="text-sm text-muted">Mã đơn</p>
            <h2 className="mt-1 text-2xl font-semibold text-navy">{active.code}</h2>
            <p className="mt-3 text-sm text-muted">
              Đặt lúc {formatDateTime(active.createdAt)}
            </p>
            <div className="mt-5 space-y-2 text-sm">
              <p>
                <span className="text-muted">Người nhận: </span>
                {active.customerName} · {active.phone}
              </p>
              <p>
                <span className="text-muted">Địa chỉ: </span>
                {active.address}, {active.city}
              </p>
              <p>
                <span className="text-muted">Thanh toán: </span>
                {paymentLabel[active.paymentMethod]}
              </p>
              <p>
                <span className="text-muted">Tổng tiền: </span>
                {formatVnd(active.total)}
              </p>
            </div>
            <ul className="mt-5 space-y-2 text-sm">
              {active.items.map((item) => (
                <li key={`${item.slug}-${item.variantLabel || ""}`}>
                  {item.name} × {item.quantity}
                </li>
              ))}
            </ul>
          </div>
          <ol className="surface space-y-4 p-5">
            {active.timeline.map((event) => (
              <li key={event.status} className="flex gap-3">
                <span
                  className={`mt-1 h-3 w-3 rounded-full ${
                    event.done ? "bg-teal" : "bg-line"
                  }`}
                />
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
        </div>
      ) : null}
    </div>
  );
}
