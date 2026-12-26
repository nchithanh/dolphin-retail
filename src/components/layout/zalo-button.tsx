"use client";

import { MessageCircle, Phone } from "lucide-react";
import { company } from "@/data/company";
import { useCompare } from "@/context/compare-context";
import { useUi } from "@/context/ui-context";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function ZaloButton() {
  const { zaloOpen, openZalo, setZaloOpen } = useUi();
  const { slugs } = useCompare();
  const compareOpen = slugs.length > 0;

  return (
    <>
      <button
        type="button"
        onClick={openZalo}
        className={`fixed right-4 z-40 hidden h-12 items-center justify-center gap-2 bg-brand px-4 text-sm font-semibold text-white md:inline-flex ${
          compareOpen ? "bottom-20" : "bottom-8"
        }`}
        aria-label="Tư vấn Zalo"
      >
        <MessageCircle size={18} />
        <span>Zalo</span>
      </button>

      <Dialog open={zaloOpen} onOpenChange={setZaloOpen}>
        <DialogContent className="w-[min(440px,calc(100%-24px))] p-5">
          <DialogHeader>
            <DialogTitle>Tư vấn nhanh</DialogTitle>
            <DialogDescription>
              Nhắn Zalo hoặc gọi hotline {company.phone} để được hỗ trợ chọn hàng
              và báo giá.
            </DialogDescription>
          </DialogHeader>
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
        </DialogContent>
      </Dialog>
    </>
  );
}
