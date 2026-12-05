import { parseAmount } from "@/lib/amount";

const NAN = "Please enter an amount in dollars, like 200.";

describe("parseAmount", () => {
  it.each([
    ["200", 200],
    ["$75", 75],
    ["1,500", 1500],
    [" $1,500.00 ", 1500],
    ["200.50", 200.5],
  ])("accepts %j", (input, value) => {
    expect(parseAmount(input)).toEqual({ ok: true, value });
  });

  it.each(["abc", "12abc", "", "1e3", "-50"])("rejects %j as not a number", (input) => {
    expect(parseAmount(input)).toEqual({ ok: false, error: NAN });
  });

  it("rejects too low and too high", () => {
    expect(parseAmount("10")).toEqual({ ok: false, error: "Goals start at $25 a month." });
    expect(parseAmount("5000")).toEqual({ ok: false, error: "The most you can set is $2,000 a month." });
  });
});
