"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { MODELS } from "@/lib/models";
import { analyzeLine } from "@/lib/analyze";
import type { Quality } from "@/lib/recommend";

type FormState = {
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  quality: Quality;
  cachedPercent: number;
  batchPercent: number;
};

const STORAGE_KEY = "llm-cost-optimizer:form";

const DEFAULTS: FormState = {
  modelId: "openai-astra",
  requestsPerMonth: 40000,
  inputTokens: 2000,
  outputTokens: 400,
  quality: "good_enough",
  cachedPercent: 60,
  batchPercent: 0,
};

const QUALITY_LABELS: Record<Quality, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const clampPercent = (n: number) => Math.min(100, Math.max(0, n));

function loadSaved(): FormState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const merged = { ...DEFAULTS, ...(JSON.parse(raw) as Partial<FormState>) };
    return MODELS.some((m) => m.id === merged.modelId) ? merged : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

function NumberField(props: {
  id: string;
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={props.id} className="text-sm font-medium">
        {props.label}
      </label>
      <input
        id={props.id}
        type="number"
        min={0}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value) || 0)}
        className="rounded border border-gray-400 bg-white px-3 py-2 text-black"
      />
    </div>
  );
}

function Calculator() {
  const [form, setForm] = useState<FormState>(loadSaved);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // storage can be blocked; the form still works without saving
    }
  }, [form]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const analysis = analyzeLine(
    {
      requestsPerMonth: form.requestsPerMonth,
      inputTokens: form.inputTokens,
      outputTokens: form.outputTokens,
      cachedPrefixShare: clampPercent(form.cachedPercent) / 100,
      batchShare: clampPercent(form.batchPercent) / 100,
    },
    form.modelId,
    form.quality,
  );
  const { currentCost, optimisedCost, monthlySavings, options, recommendation } = analysis;

  let message: string;
  if (monthlySavings < 50) {
    message =
      "Your setup looks efficient already, so we won't invent savings. Want a heads-up when prices drop for your stack?";
  } else if (monthlySavings > 1000) {
    message = `You could save about ${usd.format(monthlySavings)} a month. At this size, Meterline can help you capture even more of it.`;
  } else {
    message = `You could save about ${usd.format(monthlySavings)} a month.`;
  }

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="model" className="text-sm font-medium">
            Current model
          </label>
          <select
            id="model"
            value={form.modelId}
            onChange={(e) => update("modelId", e.target.value)}
            className="rounded border border-gray-400 bg-white px-3 py-2 text-black"
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.provider})
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="quality" className="text-sm font-medium">
            Quality requirement
          </label>
          <select
            id="quality"
            value={form.quality}
            onChange={(e) => update("quality", e.target.value as Quality)}
            className="rounded border border-gray-400 bg-white px-3 py-2 text-black"
          >
            {(Object.keys(QUALITY_LABELS) as Quality[]).map((q) => (
              <option key={q} value={q}>
                {QUALITY_LABELS[q]}
              </option>
            ))}
          </select>
        </div>
        <NumberField id="requests" label="Requests per month" value={form.requestsPerMonth} onChange={(n) => update("requestsPerMonth", n)} />
        <NumberField id="input" label="Avg input tokens per request" value={form.inputTokens} onChange={(n) => update("inputTokens", n)} />
        <NumberField id="output" label="Avg output tokens per request" value={form.outputTokens} onChange={(n) => update("outputTokens", n)} />
        <NumberField id="cached" label="% of input that is a repeated prefix" value={form.cachedPercent} onChange={(n) => update("cachedPercent", n)} />
        <NumberField id="batch" label="% of requests that can wait 24 hours" value={form.batchPercent} onChange={(n) => update("batchPercent", n)} />
      </div>

      <section aria-live="polite" className="mt-8 rounded-lg border border-gray-400 p-6">
        <p className="text-sm">Current monthly spend</p>
        <p className="text-3xl font-bold">{usd.format(currentCost)}</p>
        <p className="mt-4 text-sm">Optimised monthly spend</p>
        <p className="text-3xl font-bold">{usd.format(optimisedCost)}</p>
        <p className="mt-4 text-sm">Annual savings</p>
        <p className="text-3xl font-bold">{usd.format(monthlySavings * 12)}</p>
        <p className="mt-4">{message}</p>
        <p className="mt-2 font-medium">
          {recommendation.switching
            ? `Recommended: switch to ${recommendation.model.name}.`
            : `Recommended: stay on ${recommendation.model.name} and use caching and batch where you can.`}
        </p>

        <h2 className="mt-6 font-semibold">Top options</h2>
        <ul className="mt-2 list-disc pl-5">
          {options.map((o) => (
            <li key={o.model.id}>
              {o.model.name} ({o.model.tier}): {usd.format(o.monthlyCost)} per month
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

const subscribe = () => () => {};

export default function Home() {
  // Render the form only in the browser so saved values load without a mismatch.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-6 text-3xl font-bold">LLM Cost Optimizer</h1>
      {mounted ? <Calculator /> : <p>Loading…</p>}
    </main>
  );
}