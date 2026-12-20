const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

// Text for the share image. Never shows a savings figure the report does not support.
export function ogHeadline(found: boolean, monthlySavings: number): { big: string; small: string } {
  if (!found) {
    return { big: "LLM Cost Optimizer", small: "See how much you could save on your LLM API bill" };
  }
  if (monthlySavings < 50) {
    return {
      big: "Already efficient",
      small: "This setup has little room to save, and the tool says so honestly",
    };
  }
  return { big: `${usd.format(monthlySavings * 12)} a year`, small: "potential savings on LLM API costs" };
}