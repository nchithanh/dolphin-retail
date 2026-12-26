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
  const quantity = Math.max(1, input.quantity || 1);
  const unitVnd =
    input.currency === "USD" ? usdToVnd(Math.max(0, input.unitPrice)) : Math.max(0, input.unitPrice);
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
