import { company } from "@/data/company";

export const DEMO_NOTICE =
  "Bản demo: yêu cầu chỉ được lưu trên thiết bị này. Cửa hàng chưa nhận đơn.";

export const DEMO_SAVED_TITLE = "Đã lưu trên thiết bị này";

export const DEMO_SAVED_DETAIL =
  "Đây là bản demo. Yêu cầu chỉ được lưu trên thiết bị này, cửa hàng chưa nhận thông tin. Để đặt hàng thật, gọi hoặc nhắn Zalo " +
  company.phone +
  ".";

export const DEMO_TOAST = "Đã lưu trên thiết bị này";

export function demoContactHint() {
  return `Hotline / Zalo ${company.phone} · ${company.hours}`;
}
