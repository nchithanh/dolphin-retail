# DOLPHIN MART

Catalog tiện ích B2B/B2C cho khách cá nhân và doanh nghiệp tại Việt Nam. Vận hành bởi Dolphin Software.

**Nội địa · Đặt hộ Amazon · Báo giá nhà máy**

## Chạy local

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

## Kiểm tra

```bash
npm run lint
npx tsc --noEmit
NEXT_PUBLIC_BASE_PATH=/dolphin-retail npm run build
```

Bản build tĩnh nằm trong thư mục `out/`.

## GitHub Pages

Site được cấu hình để deploy tại `/dolphin-retail`.

1. Merge vào `main`.
2. Vào **Settings → Pages → Source: GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` sẽ build với `NEXT_PUBLIC_BASE_PATH=/dolphin-retail` và publish thư mục `out/`.

`public/.nojekyll` giúp GitHub Pages phục vụ thư mục `_next/`.

## Trang chủ và khung dùng chung

- `src/app/page.tsx` ghép 4 section trong `src/components/home/`: `home-hero`, `order-channels`, `featured-products`, `trust-strip`.
- Đổi ảnh hero hoặc sản phẩm tiêu biểu bằng SKU trong `HERO_SKU` và `FEATURED_ROWS` ở `src/app/page.tsx`. Hàng 1 chia 60/40, hàng 2 chia 40/60.
- `FeaturedProducts` nhận `rows={null}` khi lỗi tải và mảng rỗng khi chưa có sản phẩm.
- Header và footer (`src/components/layout/`) dùng cho mọi trang. Class `.shell` giữ lề tối thiểu 16px cho header, footer và trang chủ.

## Cấu trúc dữ liệu

- `src/types/` và `src/data/products.ts` chứa SKU nội bộ, sẵn sàng thay bằng REST/GraphQL hoặc đồng bộ Dolphin POS.
- `src/services/` là lớp dịch vụ catalog và đơn hàng. UI gọi service, không đọc dữ liệu nội bộ.
- `npm run export:storefront` tạo `src/data/storefront-products.ts` chỉ với trường công khai.
- `toStorefrontProduct()` loại `supply_model`, `supplier_id`, `pos_store_id`, `cost_price` và `commission_rate` trước khi dữ liệu vào bundle trình duyệt.
- Ba luồng tách biệt: giỏ nội địa (`buy_now`), đặt hộ quốc tế (`/global-order`), báo giá B2B (`/sourcing`).
