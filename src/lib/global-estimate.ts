import { usdToVnd } from "@/lib/format";

export type GlobalEstimateInput = {
  currency: "USD" | "VND";
  unitPrice: number;
  quantity: number;
};

export type GlobalEstimate = {
  productPriceVnd: number;
  serviceFee: number;
  intlShippingFee: number;
  customsFee: number;
  estimatedTotal: number;
};

export function estimateGlobalOrder(input: GlobalEstimateInput): GlobalEstimate {
  const quantity = Math.max(1, input.quantity || 1);
  const unitVnd =
    input.currency === "USD" ? usdToVnd(Math.max(0, input.unitPrice)) : Math.max(0, input.unitPrice);
  const productPriceVnd = Math.round(unitVnd * quantity);
  const serviceFee = Math.max(120000, Math.round(productPriceVnd * 0.1));
  const intlShippingFee = Math.max(150000, Math.round(productPriceVnd * 0.08));
  const customsFee = Math.round(productPriceVnd * 0.12);
  return {
    productPriceVnd,
    serviceFee,
    intlShippingFee,
    customsFee,
    estimatedTotal: productPriceVnd + serviceFee + intlShippingFee + customsFee,
  };
}

export function splitDeposit(total: number, rate: 0.5 | 1) {
  const depositAmount = Math.round(total * rate);
  return {
    depositAmount,
    remainingAmount: Math.max(0, total - depositAmount),
  };
}
