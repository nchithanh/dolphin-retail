# DOLPHIN RETAIL

Cửa hàng tĩnh đa ngành cho khách cá nhân và doanh nghiệp tại Việt Nam.

**SHOP SMART. SOURCE BETTER.**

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

## Cấu trúc dữ liệu

- `src/types/` và `src/data/` chứa SKU nội bộ, sẵn sàng thay bằng REST/GraphQL.
- `toStorefrontProduct()` loại các trường nội bộ (`cost_price`, `supplier_id`, `supply_model`) trước khi hiển thị.
