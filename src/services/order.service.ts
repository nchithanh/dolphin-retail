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
import type {
  CartItem,
  CustomerOrder,
  GlobalDepositRate,
  GlobalOrderRequest,
  PaymentMethod,
  RfqRequest,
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

function domesticTimeline(): CustomerOrder["timeline"] {
  const now = new Date().toISOString();
  return [
    {
      status: "confirmed",
      label: "Đã xác nhận",
      detail: "Dolphin Mart đã tiếp nhận đơn hàng nội địa của bạn.",
      at: now,
      done: true,
    },
    {
      status: "packing",
      label: "Đang đóng gói",
      detail: "Kho sẽ soạn hàng sau khi xác nhận thanh toán hoặc COD.",
      at: "",
      done: false,
    },
    {
      status: "shipping",
      label: "Đang giao",
      detail: "Đơn sẽ được bàn giao đơn vị vận chuyển, dự kiến 1–3 ngày.",
      at: "",
      done: false,
    },
    {
      status: "delivered",
      label: "Giao thành công",
      detail: "Bạn sẽ nhận hàng tại địa chỉ đã cung cấp.",
      at: "",
      done: false,
    },
  ];
}

function globalTimeline(depositRate: GlobalDepositRate): GlobalOrderRequest["timeline"] {
  const now = new Date().toISOString();
  return [
    {
      status: "deposit_pending",
      label: depositRate === 1 ? "Chờ thanh toán 100%" : "Chờ đặt cọc 50%",
      detail: "Yêu cầu đặt hộ đã được tạo. Dolphin sẽ gửi hướng dẫn chuyển khoản.",
      at: now,
      done: true,
    },
    {
      status: "deposit_received",
      label: "Xác nhận thanh toán",
      detail: "Sau khi nhận tiền, Dolphin đối chiếu link/thông số trước khi mua.",
      at: "",
      done: false,
    },
    {
      status: "purchasing",
      label: "Đang mua hộ",
      detail: "Đặt mua tại Amazon hoặc nguồn quốc tế theo yêu cầu.",
      at: "",
      done: false,
    },
    {
      status: "in_transit",
      label: "Vận chuyển quốc tế",
      detail: "Thời gian dự kiến 2–4 tuần kể từ khi mua thành công.",
      at: "",
      done: false,
    },
    {
      status: "arrived_vn",
      label: "Về Việt Nam",
      detail:
        depositRate === 1
          ? "Hàng về kho và chuẩn bị giao nội địa."
          : "Thu phần còn lại khi hàng về Việt Nam.",
      at: "",
      done: false,
    },
    {
      status: "delivered",
      label: "Giao thành công",
      detail: "Giao đến địa chỉ khách tại Việt Nam.",
      at: "",
      done: false,
    },
  ];
}

function rfqTimeline(): RfqRequest["timeline"] {
  const now = new Date().toISOString();
  return [
    {
      status: "received",
      label: "Đã tiếp nhận",
      detail: "Dolphin đã nhận yêu cầu báo giá B2B.",
      at: now,
      done: true,
    },
    {
      status: "quoting",
      label: "Đang báo giá",
      detail: "Đội sourcing sẽ phản hồi giá, MOQ, CO/CQ và lịch giao.",
      at: "",
      done: false,
    },
    {
      status: "quoted",
      label: "Gửi báo giá",
      detail: "Báo giá được gửi qua Zalo hoặc email.",
      at: "",
      done: false,
    },
  ];
}

export const orderService = {
  async submitDomesticOrder(input: DomesticCheckoutInput): Promise<CustomerOrder> {
    await sleep(650);
    const lines = input.items
      .map((item) => {
        const product = catalogService.getProductBySlugSync(item.slug);
        if (!product || product.orderType !== "buy_now" || product.selling_price === null) {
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
      timeline: domesticTimeline(),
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
      timeline: globalTimeline(input.depositRate),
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
      timeline: rfqTimeline(),
      source: "form",
    };
    writeSaved(STORAGE_KEYS.rfqs, [request, ...readSaved<RfqRequest>(STORAGE_KEYS.rfqs)]);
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
      timeline: item.timeline ?? rfqTimeline(),
      specRequirements: item.specRequirements ?? "",
      deliveryLocation: item.deliveryLocation ?? "",
    }));
  },

  async lookupByCode(code: string): Promise<TrackableRecord | null> {
    await sleep(280);
    const needle = code.trim().toLowerCase();
    if (!needle) return null;
    const all: TrackableRecord[] = [
      ...this.listDomesticOrders(),
      ...this.listGlobalOrders(),
      ...this.listRfqs(),
    ];
    return all.find((item) => item.code.toLowerCase() === needle) ?? null;
  },
};
