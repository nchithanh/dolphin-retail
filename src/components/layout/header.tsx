"use client";

import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";
import { categories } from "@/data/categories";
import { company } from "@/data/company";
import { useCart } from "@/context/cart-context";
import { useUi } from "@/context/ui-context";
import { getStorefrontProducts } from "@/lib/storefront";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { EditorialImage } from "@/components/product/product-image";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

export function Header() {
  const { itemCount } = useCart();
  const { openCart, openSearch } = useUi();
  const products = getStorefrontProducts();
  const skuCount = (slug: string) =>
    products.filter((product) => product.category === slug).length;

  return (
    <div className="sticky top-0 z-40">
      <div className="bg-midnight text-white">
        <div className="container-page flex min-h-9 items-center justify-between gap-3 py-2 text-[11px] sm:text-xs">
          <p className="min-w-0 truncate font-medium tracking-[0.02em]">
            <span className="sm:hidden">Dolphin Direct · {company.phone}</span>
            <span className="hidden sm:inline">
              Bán lẻ trực tiếp bởi Dolphin · Không phải sàn trung gian · Hotline/Zalo{" "}
              {company.phone}
            </span>
          </p>
          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <Link href="/orders/" className="text-white/80 hover:text-white">
              Tra cứu đơn
            </Link>
            <Link href="/policies/" className="hidden text-white/80 hover:text-white sm:inline">
              Chính sách
            </Link>
          </div>
        </div>
      </div>

      <header className="border-b border-line bg-white/95 backdrop-blur">
        <div className="container-page flex h-[72px] items-center justify-between gap-4">
          <BrandLockup />

          <NavigationMenu className="hidden lg:flex">
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Danh mục sản phẩm</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="grid w-[min(760px,calc(100vw-48px))] gap-3 p-4 md:grid-cols-2">
                    {categories.map((category) => (
                      <NavigationMenuLink key={category.slug} asChild>
                        <Link
                          href={`/products/?category=${category.slug}`}
                          className="flex gap-3 border border-line p-3 transition hover:border-brand hover:bg-tint"
                        >
                          <div className="h-20 w-20 shrink-0 overflow-hidden bg-stone">
                            <EditorialImage
                              fileName={category.image}
                              alt={category.name}
                            />
                          </div>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-foreground">
                              {category.name}
                            </span>
                            <span className="mt-1 block text-xs text-brand">
                              {skuCount(category.slug)} SKU · {category.audience}
                            </span>
                            <span className="mt-1 line-clamp-2 block text-xs leading-5 text-muted">
                              {category.description}
                            </span>
                          </span>
                        </Link>
                      </NavigationMenuLink>
                    ))}
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    href="/products/"
                    className="inline-flex h-11 items-center px-3 text-[13px] font-medium text-muted hover:text-foreground"
                  >
                    Tất cả sản phẩm
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    href="/sourcing/"
                    className="inline-flex h-11 items-center px-3 text-[13px] font-medium text-muted hover:text-foreground"
                  >
                    Tìm nguồn / B2B RFQ
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    href="/orders/"
                    className="inline-flex h-11 items-center px-3 text-[13px] font-medium text-muted hover:text-foreground"
                  >
                    Tra cứu đơn
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openSearch}
              className="hidden min-h-11 items-center gap-2 border border-line bg-mist px-3 text-sm text-muted transition hover:border-brand md:inline-flex"
            >
              <Search size={16} />
              <span className="hidden xl:inline">Tìm sản phẩm, SKU...</span>
              <kbd className="border border-line bg-white px-1.5 py-0.5 text-[10px] font-semibold">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={openSearch}
              className="inline-flex h-11 w-11 items-center justify-center text-foreground hover:bg-tint md:hidden"
              aria-label="Tìm sản phẩm"
            >
              <Search size={20} />
            </button>
            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex h-11 w-11 items-center justify-center text-foreground hover:bg-tint"
              aria-label="Mở giỏ hàng"
            >
              <ShoppingBag size={20} />
              {itemCount > 0 ? (
                <span className="absolute right-1 top-1 inline-flex min-w-5 items-center justify-center bg-brand px-1 text-[11px] font-semibold text-white">
                  {itemCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}
