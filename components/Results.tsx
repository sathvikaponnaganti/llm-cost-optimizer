import { getModel } from "@/lib/models";
import type { FormLine, WorkloadResult } from "@/lib/workload";
import { LeverChart } from "./LeverChart";
import { ShareButton } from "./ShareButton";

type Done = Extract<WorkloadResult, { ok: true }>;

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function Results({ result, shareLines }: { result: Done; shareLines?: FormLine[] }) {
  let message: string;
  if (result.monthlySavings < 50) {
    message =
      "Your setup looks efficient already, so we will not invent savings. Want a heads-up when prices drop for your stack?";
  } else if (result.monthlySavings > 1000) {
    message = `You could save about ${usd.format(result.monthlySavings)} a month. At this size, Meterline can help you capture even more of it.`;
  } else {
    message = `You could save about ${usd.format(result.monthlySavings)} a month.`;
  }

  return (
    <section id="results" aria-live="polite" className="mt-8 scroll-mt-4 rounded-lg border border-gray-400 p-6">
      <p className="text-sm">Current monthly spend</p>
      <p className="text-3xl font-bold">{usd.format(result.currentCost)}</p>
      <p className="mt-4 text-sm">Optimised monthly spend</p>
      <p className="text-3xl font-bold">{usd.format(result.optimisedCost)}</p>
      <p className="mt-4 text-sm">Annual savings</p>
      <p className="text-3xl font-bold">{usd.format(result.monthlySavings * 12)}</p>
      <p className="mt-4">{message}</p>

      {shareLines && <ShareButton key={JSON.stringify(shareLines)} lines={shareLines} monthlySavings={result.monthlySavings} />}

      <LeverChart levers={result.levers} />

      <aside className="mt-6 rounded border border-gray-400 p-4 text-sm">
        <p className="font-semibold">One more way to protect your bill: usage caps</p>
        <p className="mt-1">
          Engineers who spend thousands a month on LLM APIs often reach for rate limits first when a bill
          jumps: a cap per user or per API key, plus a hard monthly budget. Caps do not lower the price per
          token, so they are not counted in the savings above. They stop surprise bills.
        </p>
      </aside>

      <h2 className="mt-6 text-lg font-semibold">Line by line</h2>
      <ul className="mt-2 flex flex-col gap-4">
        {result.lines.map(({ line, analysis, breakdown }) => {
          const current = getModel(line.modelId);
          const saved = breakdown.currentCost - breakdown.finalCost;
          const reason =
            saved < 1
              ? "This line is already efficient, so we are not inventing savings."
              : breakdown.switching
                ? `Moving to ${breakdown.model.name} meets your quality requirement at a lower price, and the levers take it from ${usd.format(breakdown.currentCost)} to ${usd.format(breakdown.finalCost)} a month.`
                : `No cheaper model meets your quality requirement, so the savings come from caching, batch, routing and committed capacity: ${usd.format(breakdown.currentCost)} down to ${usd.format(breakdown.finalCost)} a month.`;
          return (
            <li key={line.id} className="rounded border border-gray-400 p-4">
              <p className="font-semibold">
                {line.label}: {current.name}, {usd.format(breakdown.currentCost)} per month
              </p>
              <p className="mt-1">{reason}</p>
              <p className="mt-2 text-sm font-medium">Cheapest allowed models (before routing and discount)</p>
              <ul className="list-disc pl-5 text-sm">
                {analysis.options.map((o) => (
                  <li key={o.model.id}>
                    {o.model.name} ({o.model.tier}): {usd.format(o.monthlyCost)} per month
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-xs">
        Assumptions: routing sends an assumed 10% to 60% of requests to a small model, depending on the task type.
        Committed capacity assumes Meterline gives a flat 20% off list price. Prices come from each provider&apos;s
        public pricing page.
      </p>
    </section>
  );
}