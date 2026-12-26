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
      "Đồ dùng hằng ngày cho chó mèo: dây dắt, đồ chơi, vệ sinh và chăm sóc lông. Giao nhanh nội địa.",
    positioning: "Nội địa / đối tác POS, giao nhanh 1–3 ngày.",
    image: "cat-pet-accessories.webp",
    accent: "#7C3AED",
  },
  {
    slug: "business-supplies",
    name: "Vật tư kinh doanh",
    shortName: "Kinh doanh",
    tabLabel: "Vật tư KD",
    priority: 2,
    audience: "B2C & B2B",
    description:
      "Giấy in bill, tem mã vạch, băng keo, túi và carton cho cửa hàng, F&B và kho vận.",
    positioning: "Thương mại nội địa, sẵn kho, có bậc giá sỉ.",
    image: "cat-business-supplies.webp",
    accent: "#5B21B6",
  },
  {
    slug: "industrial-supplies",
    name: "Vật tư công nghiệp & Nhà máy",
    shortName: "Công nghiệp",
    tabLabel: "Nhà máy B2B",
    priority: 3,
    audience: "B2B",
    description:
      "Hạt nhựa PE/PP, màng PE quấn pallet, găng tay PU, thùng carton, ribbon in mã vạch.",
    positioning: "Bán sỉ B2B và báo giá theo lô, xuất VAT.",
    image: "cat-industrial-supplies.webp",
    accent: "#4C1D95",
  },
  {
    slug: "global-products",
    name: "Đặt hộ Amazon & Quốc tế",
    shortName: "Amazon",
    tabLabel: "Amazon / QT",
    priority: 4,
    audience: "B2C & B2B",
    description:
      "SKU tham chiếu Amazon và nguồn quốc tế. Luồng đặt hộ riêng, giao dự kiến 2–4 tuần.",
    positioning: "Đặt hộ Amazon / quốc tế, tách khỏi giỏ giao nhanh nội địa.",
    image: "cat-global-products.webp",
    accent: "#7C3AED",
  },
];

export function getCategory(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}
