"use client";

import { FormEvent, useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Field, TextAreaField } from "@/components/forms/field";
import { ErrorSummary } from "@/components/forms/error-summary";
import { DemoSuccess } from "@/components/forms/demo-success";
import { DEMO_TOAST } from "@/lib/demo";
import { isValidPhone } from "@/lib/format";
import { orderService } from "@/services/order.service";
import type { ServiceConsultRequest } from "@/types/commerce";

const GROUPS: { id: ServiceConsultRequest["serviceGroup"]; label: string }[] = [
  { id: "spa", label: "Spa & Làm đẹp" },
  { id: "edu", label: "Giáo dục & Đào tạo" },
  { id: "other", label: "Khác / Cần tư vấn thêm" },
];

export function ServiceConsultForm() {
  const [serviceGroup, setServiceGroup] = useState<ServiceConsultRequest["serviceGroup"] | "">("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [contactWindow, setContactWindow] = useState("");
  const [need, setNeed] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorFocusKey, setErrorFocusKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<ServiceConsultRequest | null>(null);

  function validate() {
    const next: Record<string, string> = {};
    if (!serviceGroup) next.serviceGroup = "Nhóm dịch vụ: chọn Spa, Giáo dục hoặc Khác.";
    if (customerName.trim().length < 2) next.customerName = "Họ và tên: vui lòng nhập họ tên.";
    if (!isValidPhone(phone)) next.phone = "Số điện thoại / Zalo: nhập số di động gồm 10 chữ số.";
    if (need.trim().length < 8) next.need = "Nhu cầu cụ thể: mô tả ngắn nhu cầu của bạn.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;
    if (!validate() || !serviceGroup) {
      setErrorFocusKey((current) => current + 1);
      return;
    }
    setSubmitting(true);
    try {
      const created = await orderService.submitServiceConsult({
        serviceGroup,
        customerName: customerName.trim(),
        phone: phone.trim(),
        area: area.trim(),
        contactWindow,
        need: need.trim(),
      });
      toast.success(DEMO_TOAST, { description: `Mã lưu trên thiết bị ${created.code}` });
      setSubmitted(created);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không lưu được yêu cầu trên thiết bị này.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <DemoSuccess
        title="Đã lưu yêu cầu tư vấn trên thiết bị này"
        code={submitted.code}
        trackHref={`/orders/?code=${submitted.code}`}
        extra={<p className="mt-3 text-sm text-muted">{submitted.need}</p>}
      />
    );
  }

  return (
    <form onSubmit={onSubmit} className="surface p-4 md:p-6" noValidate>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">Để lại thông tin tư vấn dịch vụ</h2>
          <p className="text-sm text-muted">Đánh dấu * là thông tin bắt buộc. Bản demo chỉ lưu trên thiết bị này.</p>
        </div>
        <span className="badge badge-sample">Nội dung mẫu</span>
      </div>
      <ErrorSummary errors={errors} focusKey={errorFocusKey} />
      <fieldset className="mt-4 min-w-0 border-0 p-0" id="serviceGroup">
        <legend className="mb-2 text-[13px] font-semibold">
          Chọn nhóm dịch vụ quan tâm <span className="text-terracotta">*</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {GROUPS.map((group) => {
            const pressed = serviceGroup === group.id;
            return (
              <button
                key={group.id}
                type="button"
                className="variant-chip"
                aria-pressed={pressed}
                onClick={() => {
                  setServiceGroup(group.id);
                  setErrors((current) => {
                    const next = { ...current };
                    delete next.serviceGroup;
                    return next;
                  });
                }}
              >
                {pressed ? <Check size={14} /> : null}
                {group.label}
              </button>
            );
          })}
        </div>
        {errors.serviceGroup ? (
          <p className="mt-1 text-xs font-semibold text-terracotta">{errors.serviceGroup}</p>
        ) : null}
      </fieldset>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Field
          id="customerName"
          label="Họ và tên"
          value={customerName}
          error={errors.customerName}
          autoComplete="name"
          placeholder="Nhập họ tên của bạn"
          onChange={(value) => {
            setCustomerName(value);
            setErrors((current) => {
              const next = { ...current };
              delete next.customerName;
              return next;
            });
          }}
        />
        <Field
          id="phone"
          label="Số điện thoại / Zalo"
          value={phone}
          error={errors.phone}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="Ví dụ: 09xx xxx xxx"
          onChange={(value) => {
            setPhone(value);
            setErrors((current) => {
              const next = { ...current };
              delete next.phone;
              return next;
            });
          }}
        />
        <Field
          id="area"
          label="Khu vực ưu tiên"
          optional
          value={area}
          placeholder="Nhập tỉnh, thành phố hoặc khu vực"
          onChange={setArea}
        />
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold" htmlFor="contactWindow">
            Khung giờ tiện liên hệ <span className="font-normal text-muted">(không bắt buộc)</span>
          </label>
          <select
            id="contactWindow"
            className="field"
            value={contactWindow}
            onChange={(event) => setContactWindow(event.target.value)}
          >
            <option value="">Chọn khung giờ</option>
            <option value="office">Trong giờ hành chính (8:00–17:30)</option>
            <option value="evening">Buổi tối (17:30–21:00)</option>
            <option value="zalo">Nhắn qua Zalo</option>
          </select>
        </div>
      </div>
      <div className="mt-4">
        <TextAreaField
          id="need"
          label="Nhu cầu cụ thể"
          value={need}
          error={errors.need}
          placeholder="Mô tả ngắn gọn nhu cầu chăm sóc spa hoặc khóa học bạn đang tìm kiếm..."
          onChange={(value) => {
            setNeed(value);
            setErrors((current) => {
              const next = { ...current };
              delete next.need;
              return next;
            });
          }}
        />
      </div>
      <div className="mt-4 flex justify-end">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Đang lưu trên thiết bị..." : "Lưu yêu cầu tư vấn trên thiết bị"}
        </button>
      </div>
    </form>
  );
}
