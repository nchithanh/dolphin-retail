import { usdToVnd } from "@/lib/format";

export type GlobalEstimateInput = {
  currency: "USD" | "VND";
  unitPrice: number;
  quantity: number;
};

export type GlobalEstimate = {
  productPriceVnd: number;
  serviceFee: number;
  customsFee: number;
  estimatedTotal: number;
};

export function estimateGlobalOrder(input: GlobalEstimateInput): GlobalEstimate {
  const quantity = Number.isFinite(input.quantity) ? Math.max(0, input.quantity) : 0;
  const unitPrice = Number.isFinite(input.unitPrice) ? Math.max(0, input.unitPrice) : 0;
  if (quantity < 1 || unitPrice <= 0) {
    return {
      productPriceVnd: 0,
      serviceFee: 0,
      customsFee: 0,
      estimatedTotal: 0,
    };
  }
  const unitVnd = input.currency === "USD" ? usdToVnd(unitPrice) : unitPrice;
  const productPriceVnd = Math.round(unitVnd * quantity);
  const serviceFee = Math.max(180000, Math.round(productPriceVnd * 0.18));
  const customsFee = Math.round(productPriceVnd * 0.12);
  return {
    productPriceVnd,
    serviceFee,
    customsFee,
    estimatedTotal: productPriceVnd + serviceFee + customsFee,
  };
}

export function splitDeposit(total: number, rate: 0.5 | 1) {
  const depositAmount = Math.round(total * rate);
  return {
    depositAmount,
    remainingAmount: Math.max(0, total - depositAmount),
  };
}
