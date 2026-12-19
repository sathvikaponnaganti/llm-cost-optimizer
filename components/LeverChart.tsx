import type { LeverName } from "@/lib/breakdown";

type Props = { levers: { lever: LeverName; label: string; savings: number }[] };

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function LeverChart({ levers }: Props) {
  const max = Math.max(...levers.map((l) => l.savings), 1);
  return (
    <figure className="mt-6">
      <figcaption className="text-lg font-semibold">Where the savings come from (per month)</figcaption>
      <ul className="mt-3 flex flex-col gap-3">
        {levers.map((l) => (
          <li key={l.lever}>
            <div className="flex justify-between text-sm">
              <span>{l.label}</span>
              <span className="font-medium">{usd.format(l.savings)}</span>
            </div>
            <div className="mt-1 h-3 rounded bg-gray-200" aria-hidden="true">
              <div
                className="h-3 rounded bg-black"
                style={{ width: `${Math.round((l.savings / max) * 100)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs">
        Levers are applied in this order so nothing is counted twice: downgrade, caching, batch, routing, then
        committed capacity.
      </p>
    </figure>
  );
}