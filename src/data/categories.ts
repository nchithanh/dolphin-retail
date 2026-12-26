import type { Category } from "@/types/commerce";

export const categories: Category[] = [
  {
    slug: "pet-accessories",
    name: "Thú cưng & Phụ kiện",
    shortName: "Thú cưng",
    tabLabel: "Thú cưng",
    priority: 1,
    audience: "B2C",
    description:
      "Đồ dùng hằng ngày cho chó mèo: dây dắt, đồ chơi, vệ sinh và chăm sóc lông.",
    positioning: "Chăm sóc thú cưng mỗi ngày, bán trực tiếp bởi Dolphin.",
    image: "cat-pet-accessories.webp",
    accent: "#7C3AED",
  },
  {
    slug: "business-supplies",
    name: "Vật tư kinh doanh",
    shortName: "Kinh doanh",
    tabLabel: "Vật tư kinh doanh",
    priority: 2,
    audience: "B2C & B2B",
    description:
      "Giấy in bill, tem mã vạch, băng keo và túi đóng gói cho cửa hàng, kho vận.",
    positioning: "Vật tư cửa hàng và đóng gói, sẵn kho cho shop vận hành.",
    image: "cat-business-supplies.webp",
    accent: "#5B21B6",
  },
  {
    slug: "industrial-supplies",
    name: "Vật tư công nghiệp",
    shortName: "Công nghiệp",
    tabLabel: "Công nghiệp B2B",
    priority: 3,
    audience: "B2B",
    description:
      "Hạt nhựa, màng PE và bảo hộ lao động theo lô — nhận báo giá theo nhu cầu.",
    positioning: "Nguyên liệu nhà máy và kho vận, báo giá theo lô.",
    image: "cat-industrial-supplies.webp",
    accent: "#4C1D95",
  },
  {
    slug: "global-products",
    name: "Hàng tuyển chọn quốc tế",
    shortName: "Quốc tế",
    tabLabel: "Hàng quốc tế",
    priority: 4,
    audience: "B2C & B2B",
    description:
      "Sản phẩm tuyển chọn từ Amazon, Mỹ, Nhật, Taobao — đặt hộ quốc tế, giao dự kiến 2–4 tuần.",
    positioning: "Đặt hộ quốc tế, tách biệt với giỏ hàng giao nhanh nội địa.",
    image: "cat-global-products.webp",
    accent: "#7C3AED",
  },
];

export function getCategory(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}
