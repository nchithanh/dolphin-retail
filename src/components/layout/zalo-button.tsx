"use client";

import { MessageCircle, Phone, X } from "lucide-react";
import { company } from "@/data/company";
import { useUi } from "@/context/ui-context";

export function ZaloButton() {
  const { zaloOpen, openZalo, closeZalo } = useUi();

  return (
    <>
      <button
        type="button"
        onClick={openZalo}
        className="fixed right-3 bottom-6 z-40 hidden h-12 items-center justify-center gap-2 bg-navy px-4 text-sm font-semibold text-white md:inline-flex"
        aria-label="Tư vấn Zalo"
      >
        <MessageCircle size={18} />
        <span>Zalo</span>
      </button>

      {zaloOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/40 p-4 md:items-center">
          <div className="w-full max-w-md border border-line bg-[#FAFAF8] p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold tracking-[-0.02em] text-navy">
                  Tư vấn nhanh
                </p>
                <p className="mt-1 text-sm text-muted">
                  Nhắn Zalo hoặc gọi hotline để được hỗ trợ chọn hàng và báo giá.
                </p>
              </div>
              <button
                type="button"
                onClick={closeZalo}
                className="inline-flex h-10 w-10 items-center justify-center hover:bg-stone"
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-5 grid gap-3">
              <a
                href={company.zaloUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary w-full"
              >
                <MessageCircle size={18} />
                Chat Zalo {company.zalo}
              </a>
              <a href={`tel:${company.phone.replace(/\s/g, "")}`} className="btn-secondary w-full">
                <Phone size={18} />
                Gọi {company.phone}
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
