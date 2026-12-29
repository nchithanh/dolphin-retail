import { seedGlobalOrders, seedOrders, seedRfqs } from "@/data/seed-orders";
import { catalogService } from "@/services/catalog.service";
import {
  generateGlobalOrderCode,
  generateOrderCode,
  generateRfqCode,
  sleep,
} from "@/lib/format";
import { unitPriceForCartLine } from "@/lib/catalog-meta";
import { estimateGlobalOrder, splitDeposit } from "@/lib/global-estimate";
import { getStorageRaw, setStorageRaw } from "@/lib/local-store";
import { STORAGE_KEYS } from "@/lib/storage";
import { cartStockIssues, isContactPriceVariant } from "@/lib/stock";
import { DEMO_SAVED_DETAIL } from "@/lib/demo";
import type {
  CartItem,
  CustomerOrder,
  GlobalDepositRate,
  GlobalOrderRequest,
  PaymentMethod,
  RfqRequest,
  ServiceConsultRequest,
  TrackableRecord,
  VatInvoice,
} from "@/types/commerce";

export type DomesticCheckoutInput = {
  customerName: string;
  phone: string;
  email: string;
  address: string;
  district: string;
  city: string;
  paymentMethod: PaymentMethod;
  vatInvoice?: VatInvoice;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
};

export type GlobalOrderInput = {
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
  depositRate: GlobalDepositRate;
};

export type RfqInput = {
  contactName: string;
  companyName: string;
  taxCode: string;
  phone: string;
  email: string;
  category: RfqRequest["category"];
  productRef: string;
  quantity: string;
  needCoCq: boolean;
  needVat: boolean;
  specRequirements: string;
  targetDate: string;
  deliveryLocation: string;
  notes: string;
  productSlug?: string;
};

export type ServiceConsultInput = {
  serviceGroup: ServiceConsultRequest["serviceGroup"];
  customerName: string;
  phone: string;
  area: string;
  contactWindow: string;
  need: string;
};

function parseList<T>(raw: string): T[] {
  try {
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readSaved<T>(key: string): T[] {
  return parseList<T>(getStorageRaw(key, "[]"));
}

function writeSaved<T>(key: string, value: T[]) {
  setStorageRaw(key, JSON.stringify(value));
}

function mergeByCode<T extends { code: string }>(saved: T[], seed: T[]): T[] {
  return [...saved, ...seed.filter((item) => !saved.some((row) => row.code === item.code))];
}

function demoTimeline(kindLabel: string): CustomerOrder["timeline"] {
  const now = new Date().toISOString();
  return [
    {
      status: "saved_locally",
      label: "Đã lưu trên thiết bị này",
      detail: `${kindLabel} ${DEMO_SAVED_DETAIL}`,
      at: now,
      done: true,
    },
    {
      status: "awaiting_real_channel",
      label: "Chưa gửi tới cửa hàng",
      detail: "Bản demo không chuyển yêu cầu tới kho, kế toán hay đối tác. Hãy gọi hoặc nhắn Zalo nếu bạn cần đặt thật.",
      at: "",
      done: false,
    },
  ];
}

function generateServiceCode(): string {
  const stamp = Date.now().toString().slice(-8);
  const rand = Math.floor(Math.random() * 90 + 10);
  return `DV-${stamp}${rand}`;
}

export const orderService = {
  async submitDomesticOrder(input: DomesticCheckoutInput): Promise<CustomerOrder> {
    await sleep(650);
    const products = catalogService.listProductsSync();
    const issues = cartStockIssues(input.items, products);
    if (issues.length > 0) {
      const first = issues[0];
      throw new Error(
        `Kho chỉ còn ${first.stock} ${first.unit} cho ${first.name}. Vui lòng giảm số lượng trước khi lưu yêu cầu.`,
      );
    }
    const lines = input.items
      .map((item) => {
        const product = catalogService.getProductBySlugSync(item.slug);
        if (!product || product.orderType !== "buy_now" || product.selling_price === null) {
          return null;
        }
        if (isContactPriceVariant(product, item.variantLabel)) {
          return null;
        }
        return {
          slug: product.slug,
          name: product.name,
          quantity: item.quantity,
          unitPrice: unitPriceForCartLine(product, input.items, item.slug) ?? product.selling_price,
          variantLabel: item.variantLabel,
        };
      })
      .filter((line): line is NonNullable<typeof line> => Boolean(line));

    if (lines.length === 0) {
      throw new Error("Giỏ hàng nội địa đang trống hoặc chứa sản phẩm không hợp lệ.");
    }

    const order: CustomerOrder = {
      kind: "domestic",
      code: generateOrderCode(),
      createdAt: new Date().toISOString(),
      status: "confirmed",
      customerName: input.customerName,
      phone: input.phone,
      email: input.email,
      address: input.address,
      district: input.district,
      city: input.city,
      paymentMethod: input.paymentMethod,
      vatInvoice: input.vatInvoice,
      items: lines,
      subtotal: input.subtotal,
      shippingFee: input.shippingFee,
      total: input.total,
      timeline: demoTimeline("Yêu cầu nội địa"),
      source: "checkout",
    };

    writeSaved(STORAGE_KEYS.orders, [order, ...readSaved<CustomerOrder>(STORAGE_KEYS.orders)]);
    return order;
  },

  async submitGlobalOrder(input: GlobalOrderInput): Promise<GlobalOrderRequest> {
    await sleep(700);
    const estimate = estimateGlobalOrder({
      currency: input.currency,
      unitPrice: input.productPriceInput,
      quantity: input.quantity,
    });
    const deposit = splitDeposit(estimate.estimatedTotal, input.depositRate);
    const request: GlobalOrderRequest = {
      kind: "global",
      code: generateGlobalOrderCode(),
      createdAt: new Date().toISOString(),
      status: "deposit_pending",
      customerName: input.customerName,
      phone: input.phone,
      email: input.email,
      address: input.address,
      district: input.district,
      city: input.city,
      sourceType: input.sourceType,
      productName: input.productName,
      productUrl: input.productUrl,
      sku: input.sku,
      quantity: input.quantity,
      notes: input.notes,
      currency: input.currency,
      productPriceInput: input.productPriceInput,
      productPriceVnd: estimate.productPriceVnd,
      serviceFee: estimate.serviceFee,
      intlShippingFee: estimate.intlShippingFee,
      customsFee: estimate.customsFee,
      estimatedTotal: estimate.estimatedTotal,
      depositRate: input.depositRate,
      depositAmount: deposit.depositAmount,
      remainingAmount: deposit.remainingAmount,
      timeline: demoTimeline("Yêu cầu đặt hộ"),
      source: "form",
    };
    writeSaved(STORAGE_KEYS.globalOrders, [
      request,
      ...readSaved<GlobalOrderRequest>(STORAGE_KEYS.globalOrders),
    ]);
    return request;
  },

  async submitRfq(input: RfqInput): Promise<RfqRequest> {
    await sleep(650);
    const request: RfqRequest = {
      kind: "rfq",
      code: generateRfqCode(),
      createdAt: new Date().toISOString(),
      status: "received",
      contactName: input.contactName,
      companyName: input.companyName,
      taxCode: input.taxCode,
      phone: input.phone,
      email: input.email,
      category: input.category,
      productRef: input.productRef,
      quantity: input.quantity,
      needCoCq: input.needCoCq,
      needVat: input.needVat,
      specRequirements: input.specRequirements,
      targetDate: input.targetDate,
      deliveryLocation: input.deliveryLocation,
      notes: input.notes,
      productSlug: input.productSlug,
      timeline: demoTimeline("Yêu cầu báo giá"),
      source: "form",
    };
    writeSaved(STORAGE_KEYS.rfqs, [request, ...readSaved<RfqRequest>(STORAGE_KEYS.rfqs)]);
    return request;
  },

  async submitServiceConsult(input: ServiceConsultInput): Promise<ServiceConsultRequest> {
    await sleep(500);
    const request: ServiceConsultRequest = {
      kind: "service",
      code: generateServiceCode(),
      createdAt: new Date().toISOString(),
      serviceGroup: input.serviceGroup,
      customerName: input.customerName,
      phone: input.phone,
      area: input.area,
      contactWindow: input.contactWindow,
      need: input.need,
      timeline: demoTimeline("Yêu cầu tư vấn dịch vụ"),
      source: "form",
    };
    writeSaved(STORAGE_KEYS.services, [
      request,
      ...readSaved<ServiceConsultRequest>(STORAGE_KEYS.services),
    ]);
    return request;
  },

  listDomesticOrders(): CustomerOrder[] {
    return mergeByCode(readSaved<CustomerOrder>(STORAGE_KEYS.orders), seedOrders).map(
      (order) => ({ ...order, kind: "domestic" as const, district: order.district || "" }),
    );
  },

  listGlobalOrders(): GlobalOrderRequest[] {
    return mergeByCode(
      readSaved<GlobalOrderRequest>(STORAGE_KEYS.globalOrders),
      seedGlobalOrders,
    ).map((item) => ({
      ...item,
      intlShippingFee: item.intlShippingFee ?? 0,
    }));
  },

  listRfqs(): RfqRequest[] {
    return mergeByCode(readSaved<RfqRequest>(STORAGE_KEYS.rfqs), seedRfqs).map((item) => ({
      ...item,
      kind: "rfq" as const,
      timeline: item.timeline ?? demoTimeline("Yêu cầu báo giá"),
      specRequirements: item.specRequirements ?? "",
      deliveryLocation: item.deliveryLocation ?? "",
    }));
  },

  listServiceConsults(): ServiceConsultRequest[] {
    return readSaved<ServiceConsultRequest>(STORAGE_KEYS.services);
  },

  listLocalRecords(): TrackableRecord[] {
    return [
      ...readSaved<CustomerOrder>(STORAGE_KEYS.orders).map((order) => ({
        ...order,
        kind: "domestic" as const,
      })),
      ...readSaved<GlobalOrderRequest>(STORAGE_KEYS.globalOrders).map((item) => ({
        ...item,
        kind: "global" as const,
      })),
      ...readSaved<RfqRequest>(STORAGE_KEYS.rfqs).map((item) => ({
        ...item,
        kind: "rfq" as const,
      })),
      ...readSaved<ServiceConsultRequest>(STORAGE_KEYS.services).map((item) => ({
        ...item,
        kind: "service" as const,
      })),
    ];
  },

  async lookupByCode(code: string): Promise<TrackableRecord | null> {
    await sleep(280);
    const needle = code.trim().toLowerCase();
    if (!needle) return null;
    const all: TrackableRecord[] = [
      ...this.listDomesticOrders(),
      ...this.listGlobalOrders(),
      ...this.listRfqs(),
      ...this.listServiceConsults(),
    ];
    return all.find((item) => item.code.toLowerCase() === needle) ?? null;
  },
};
