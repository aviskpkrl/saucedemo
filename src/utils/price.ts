/** SauceDemo applies a flat 8% tax at checkout. */
export const TAX_RATE = 0.08;

export const parsePrice = (text: string): number => {
  const match = text.match(/\$(\d+(?:\.\d{1,2})?)/);
  if (!match) throw new Error(`No price found in "${text}"`);
  return Number(match[1]);
};

export const round2 = (n: number): number => Math.round(n * 100) / 100;

export const formatPrice = (n: number): string => `$${n.toFixed(2)}`;

export interface OrderTotals {
  itemTotal: number;
  tax: number;
  total: number;
}

export function calculateTotals(prices: number[]): OrderTotals {
  const itemTotal = round2(prices.reduce((sum, p) => sum + p, 0));
  const tax = round2(itemTotal * TAX_RATE);
  return { itemTotal, tax, total: round2(itemTotal + tax) };
}
