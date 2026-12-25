import type { Category } from "@/types/commerce";

export const categories: Category[] = [
  {
    slug: "pet-accessories",
    name: "Thú cưng & Phụ kiện",
    shortName: "Thú cưng",
    priority: 1,
    audience: "B2C",
    description:
      "Đồ dùng hằng ngày cho chó mèo: dây dắt, đồ chơi, vệ sinh và chăm sóc lông.",
    accent: "#0F766E",
  },
  {
    slug: "business-supplies",
    name: "Vật tư kinh doanh",
    shortName: "Kinh doanh",
    priority: 2,
    audience: "B2C & B2B",
    description:
      "Giấy in bill, tem mã vạch, băng keo và túi đóng gói cho cửa hàng, kho vận.",
    accent: "#1D4E89",
  },
  {
    slug: "industrial-supplies",
    name: "Vật tư công nghiệp",
    shortName: "Công nghiệp",
    priority: 3,
    audience: "B2B",
    description:
      "Hạt nhựa, màng PE và bảo hộ lao động theo lô — nhận báo giá theo nhu cầu.",
    accent: "#B45309",
  },
  {
    slug: "global-products",
    name: "Hàng tuyển chọn quốc tế",
    shortName: "Quốc tế",
    priority: 4,
    audience: "B2C & B2B",
    description:
      "Sản phẩm tiện ích từ nguồn Amazon, Taobao và đối tác nước ngoài, giao tại Việt Nam.",
    accent: "#0E7490",
  },
];

export function getCategory(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}
