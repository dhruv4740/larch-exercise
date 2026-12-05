export const MIN_GOAL = 25;
export const MAX_GOAL = 2000;

export type AmountResult = { ok: true; value: number } | { ok: false; error: string };

const NOT_A_NUMBER = "Please enter an amount in dollars, like 200.";

/** Turns what someone typed ("$1,500", " 75 ", "200.50") into dollars, or says what is wrong. */
export function parseAmount(input: string): AmountResult {
  const cleaned = input.replace(/\s+/g, "").replace(/^\$/, "");
  const plain = /^(\d+\.?\d*|\.\d+)$/.test(cleaned);
  const grouped = /^\d{1,3}(,\d{3})+(\.\d*)?$/.test(cleaned);
  if (!plain && !grouped) return { ok: false, error: NOT_A_NUMBER };
  const value = Math.round(Number(cleaned.replace(/,/g, "")) * 100) / 100;
  if (!Number.isFinite(value)) return { ok: false, error: NOT_A_NUMBER };
  if (value < MIN_GOAL) return { ok: false, error: "Goals start at $25 a month." };
  if (value > MAX_GOAL) return { ok: false, error: "The most you can set is $2,000 a month." };
  return { ok: true, value };
}
