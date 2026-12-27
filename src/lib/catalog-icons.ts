import {
  AlertTriangle,
  ClipboardList,
  Factory,
  FileText,
  Globe,
  Package,
  PackageCheck,
  PawPrint,
  Store,
  Truck,
  type LucideIcon,
} from "lucide-react";
import type { CategorySlug, StockStatus, SupplyChannel } from "@/types/commerce";

export const CATEGORY_ICONS: Record<CategorySlug, LucideIcon> = {
  "pet-accessories": PawPrint,
  "business-supplies": Store,
  "industrial-supplies": Factory,
  "global-products": Globe,
};

export const SUPPLY_TRACK_ICONS: Record<SupplyChannel, LucideIcon> = {
  domestic: Truck,
  amazon: Globe,
  b2b: ClipboardList,
};

export const STOCK_STATUS_ICONS: Record<StockStatus, LucideIcon> = {
  in_stock: PackageCheck,
  low_stock: AlertTriangle,
  preorder: Package,
  quote: ClipboardList,
};

export const VAT_ICON = FileText;
export const LEAD_TIME_ICON = Truck;
export const AMAZON_ICON = Globe;
