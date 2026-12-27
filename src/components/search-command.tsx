"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { Search } from "lucide-react";
import { categories } from "@/data/categories";
import { useUi } from "@/context/ui-context";
import { formatVnd } from "@/lib/format";
import { SUPPLY_CHANNEL_LABEL, supplyChannelOf } from "@/lib/catalog-meta";
import { catalogService } from "@/services/catalog.service";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ProductImage } from "@/components/product/product-image";

export function SearchCommand() {
  const router = useRouter();
  const { searchOpen, setSearchOpen, openSearch, closeSearch } = useUi();
  const products = catalogService.listProductsSync();

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openSearch]);

  function go(href: string) {
    closeSearch();
    router.push(href);
  }

  return (
    <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
      <DialogContent
        showClose={false}
        className="top-[12%] w-[min(720px,calc(100%-24px))] translate-y-0 overflow-hidden p-0"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Tìm kiếm Dolphin Mart</DialogTitle>
          <DialogDescription>
            Tìm SKU, sản phẩm và ngành hàng trên Dolphin Mart.
          </DialogDescription>
        </DialogHeader>
        <Command className="bg-white" label="Tìm kiếm sản phẩm">
          <div className="flex items-center gap-2 border-b border-line px-4">
            <Search size={18} className="text-muted" />
            <Command.Input
              autoFocus
              placeholder="Tìm dây dắt, giấy in bill, hạt nhựa..."
              className="h-14 w-full bg-transparent text-base outline-none"
            />
            <kbd className="hidden rounded border border-line px-1.5 py-0.5 text-[10px] font-semibold text-muted sm:inline">
              ESC
            </kbd>
          </div>
          <Command.List className="max-h-[60vh] overflow-y-auto p-2">
            <Command.Empty className="px-3 py-8 text-center text-sm text-muted">
              Không tìm thấy sản phẩm hoặc danh mục phù hợp.
            </Command.Empty>
            <Command.Group
              heading="Danh mục"
              className="px-1 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-2"
            >
              {categories.map((category) => (
                <Command.Item
                  key={category.slug}
                  value={`${category.name} ${category.description}`}
                  onSelect={() => go(`/products/?category=${category.slug}`)}
                  className="flex cursor-pointer items-center justify-between px-3 py-2 text-sm text-foreground data-[selected=true]:bg-tint"
                >
                  <span>{category.name}</span>
                  <span className="text-xs text-muted">{category.audience}</span>
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group
              heading="Sản phẩm"
              className="px-1 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-2"
            >
              {products.map((product) => {
                const category = categories.find(
                  (item) => item.slug === product.category,
                );
                return (
                  <Command.Item
                    key={product.slug}
                    value={`${product.name} ${product.sku} ${product.summary} ${product.tags.join(" ")}`}
                    onSelect={() => go(`/products/${product.slug}/`)}
                    className="flex cursor-pointer items-center gap-3 px-2 py-2 data-[selected=true]:bg-tint"
                  >
                    <div className="h-12 w-12 overflow-hidden bg-stone">
                      <ProductImage fileName={product.images[0]} alt={product.name} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {product.name}
                      </p>
                      <p className="text-xs text-muted">
                        <span className="tabular-nums">{product.sku}</span>
                        {" · "}
                        {category?.shortName} · {SUPPLY_CHANNEL_LABEL[supplyChannelOf(product)]}
                      </p>
                    </div>
                    <p className="tabular-price text-sm font-medium text-foreground">
                      {product.selling_price === null
                        ? `MOQ ${product.moq}`
                        : formatVnd(product.selling_price)}
                    </p>
                  </Command.Item>
                );
              })}
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
