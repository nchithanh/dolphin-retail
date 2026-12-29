export type SupplyModel =
  | "dropship"
  | "pos_partner"
  | "trading"
  | "global_sourcing";

export type OrderType = "buy_now" | "global_order" | "rfq";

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

export type PriceTier = {
  minQty: number;
  maxQty: number | null;
  unitPrice: number;
};

export type StockStatus = "in_stock" | "low_stock" | "preorder" | "quote";

export type LeadTimeBucket = "1-3" | "4-7" | "7-15" | "2-4w";

export type SupplyChannel = "domestic" | "amazon" | "b2b";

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
  pos_store_id: string | null;
  cost_price: number;
  commission_rate: number | null;
  selling_price: number | null;
  compare_at_price: number | null;
  price_tiers: PriceTier[];
  stock_status: StockStatus;
  stock_qty: number | null;
  origin: string;
  vat_invoice: boolean;
  warranty: string;
  lead_time: string;
  lead_time_bucket: LeadTimeBucket;
  supply_channel: SupplyChannel;
  return_policy: string;
};

export type StorefrontProduct = Omit<
  InternalProduct,
  | "supply_model"
  | "supplier_id"
  | "pos_store_id"
  | "cost_price"
  | "commission_rate"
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

export type PaymentMethod = "cod" | "bank_transfer";

export type OrderStatus =
  | "confirmed"
  | "packing"
  | "shipping"
  | "delivered"
  | "cancelled";

export type OrderTimelineEvent = {
  status: string;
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

export type VatInvoice = {
  companyName: string;
  taxCode: string;
  invoiceEmail: string;
};

export type CustomerOrder = {
  kind: "domestic";
  code: string;
  createdAt: string;
  status: OrderStatus;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  district: string;
  city: string;
  paymentMethod: PaymentMethod;
  vatInvoice?: VatInvoice;
  items: OrderLine[];
  subtotal: number;
  shippingFee: number;
  total: number;
  timeline: OrderTimelineEvent[];
  source: "seed" | "checkout";
};

export type GlobalDepositRate = 0.5 | 1;

export type GlobalOrderStatus =
  | "deposit_pending"
  | "deposit_received"
  | "purchasing"
  | "in_transit"
  | "arrived_vn"
  | "delivered";

export type GlobalOrderRequest = {
  kind: "global";
  code: string;
  createdAt: string;
  status: GlobalOrderStatus;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  district: string;
  city: string;
  sourceType: "catalog" | "link";
  productName: string;
  productUrl: string;
  sku: string;
  quantity: number;
  notes: string;
  currency: "USD" | "VND";
  productPriceInput: number;
  productPriceVnd: number;
  serviceFee: number;
  intlShippingFee: number;
  customsFee: number;
  estimatedTotal: number;
  depositRate: GlobalDepositRate;
  depositAmount: number;
  remainingAmount: number;
  timeline: OrderTimelineEvent[];
  source: "seed" | "form";
};

export type RfqStatus = "received" | "quoting" | "quoted" | "closed";

export type RfqRequest = {
  kind: "rfq";
  code: string;
  createdAt: string;
  status: RfqStatus;
  contactName: string;
  companyName: string;
  taxCode: string;
  phone: string;
  email: string;
  category: CategorySlug | "other";
  productRef: string;
  quantity: string;
  needCoCq: boolean;
  needVat: boolean;
  specRequirements: string;
  targetDate: string;
  deliveryLocation: string;
  notes: string;
  productSlug?: string;
  timeline: OrderTimelineEvent[];
  source: "seed" | "form";
};

export type ServiceConsultRequest = {
  kind: "service";
  code: string;
  createdAt: string;
  serviceGroup: "spa" | "edu" | "other";
  customerName: string;
  phone: string;
  area: string;
  contactWindow: string;
  need: string;
  timeline: OrderTimelineEvent[];
  source: "form";
};

export type TrackableRecord =
  | CustomerOrder
  | GlobalOrderRequest
  | RfqRequest
  | ServiceConsultRequest;

export type CatalogQuery = {
  q?: string;
  category?: CategorySlug | "all";
  orderType?: OrderType | "all";
};
