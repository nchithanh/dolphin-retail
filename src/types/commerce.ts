export type SupplyModel = "affiliate" | "dropship" | "trading" | "global_sourcing";

export type OrderType = "buy_now" | "rfq";

export type CategorySlug =
  | "pet-accessories"
  | "business-supplies"
  | "industrial-supplies"
  | "global-products";

export type ProductSpec = {
  label: string;
  value: string;
};

export type ProductVariant = {
  id: string;
  name: string;
  options: string[];
};

export type InternalProduct = {
  id: string;
  sku: string;
  slug: string;
  name: string;
  shortName: string;
  category: CategorySlug;
  summary: string;
  description: string;
  highlights: string[];
  specs: ProductSpec[];
  variants: ProductVariant[];
  images: string[];
  unit: string;
  moq: number;
  featured: boolean;
  orderType: OrderType;
  tags: string[];
  supply_model: SupplyModel;
  supplier_id: string;
  cost_price: number;
  selling_price: number | null;
  compare_at_price: number | null;
  lead_time: string;
  return_policy: string;
};

export type StorefrontProduct = Omit<
  InternalProduct,
  "supply_model" | "supplier_id" | "cost_price"
>;

export type Category = {
  slug: CategorySlug;
  name: string;
  shortName: string;
  priority: 1 | 2 | 3 | 4;
  audience: "B2C" | "B2B" | "B2C & B2B";
  description: string;
  tabLabel: string;
  positioning: string;
  image: string;
  accent: string;
};

export type CartItem = {
  slug: string;
  quantity: number;
  variantLabel?: string;
};

export type PaymentMethod = "cod" | "bank_transfer" | "b2b_net";

export type OrderStatus =
  | "confirmed"
  | "packing"
  | "shipping"
  | "delivered"
  | "cancelled";

export type OrderTimelineEvent = {
  status: OrderStatus;
  label: string;
  detail: string;
  at: string;
  done: boolean;
};

export type OrderLine = {
  slug: string;
  name: string;
  quantity: number;
  unitPrice: number;
  variantLabel?: string;
};

export type CustomerOrder = {
  code: string;
  createdAt: string;
  status: OrderStatus;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  paymentMethod: PaymentMethod;
  vatInvoice?: {
    companyName: string;
    taxCode: string;
    invoiceEmail: string;
  };
  items: OrderLine[];
  subtotal: number;
  shippingFee: number;
  total: number;
  timeline: OrderTimelineEvent[];
  source: "seed" | "checkout";
};

export type RfqRequest = {
  code: string;
  createdAt: string;
  contactName: string;
  companyName: string;
  phone: string;
  email: string;
  category: CategorySlug | "other";
  productRef: string;
  quantity: string;
  notes: string;
  productSlug?: string;
};
