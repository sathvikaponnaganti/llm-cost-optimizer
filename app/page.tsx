"use client";

import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { MODELS } from "@/lib/models";
import type { Quality } from "@/lib/recommend";
import type { IntakeLine } from "@/lib/intake-schema";
import {
  analyzeWorkload,
  fromIntake,
  type FormLine,
  type TaskType,
} from "@/lib/workload";
import { Results } from "@/components/Results";

type SavedState = { lines: FormLine[]; showResults: boolean };

const STORAGE_KEY = "llm-cost-optimizer:v2";
const MAX_LINES = 5;
const MAX_DESCRIPTION = 1500;
const AI_DOWN = "AI intake is unavailable right now. Please fill in the form manually.";

const QUALITY_LABELS: Record<Quality, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

function newLine(): FormLine {
  return {
    id: crypto.randomUUID(),
    label: "Workload",
    modelId: "",
    requestsPerMonth: 10000,
    inputTokens: 1000,
    outputTokens: 300,
    taskType: "chat",
    quality: "good_enough",
    cachedPercent: 0,
    batchPercent: 0,
    inferred: [],
  };
}

// The same on the server and in the browser, so the first paint needs no JavaScript to decide it.
const DEFAULT_STATE: SavedState = {
  lines: [
    {
      id: "line-1",
      label: "Support bot",
      modelId: "openai-astra",
      requestsPerMonth: 40000,
      inputTokens: 2000,
      outputTokens: 400,
      taskType: "chat",
      quality: "good_enough",
      cachedPercent: 60,
      batchPercent: 0,
      inferred: [],
    },
  ],
  showResults: true,
};

function looksValid(l: unknown): l is FormLine {
  if (typeof l !== "object" || l === null) return false;
  const o = l as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.label === "string" &&
    typeof o.modelId === "string" &&
    typeof o.taskType === "string" &&
    typeof o.quality === "string" &&
    typeof o.requestsPerMonth === "number" &&
    typeof o.inputTokens === "number" &&
    typeof o.outputTokens === "number" &&
    typeof o.cachedPercent === "number" &&
    typeof o.batchPercent === "number" &&
    Array.isArray(o.inferred)
  );
}

// Saved form values live outside React. The server renders the default form (fast first paint),
// and the browser swaps in the saved values right after loading.
const listeners = new Set<() => void>();
let memory: string | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): string | null {
  if (memory !== null) return memory;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

function writeState(next: SavedState) {
  memory = JSON.stringify(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, memory);
  } catch {
    // storage can be blocked; the form still works without saving
  }
  listeners.forEach((l) => l());
}

function parseState(raw: string | null): SavedState {
  if (!raw) return DEFAULT_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    if (
      !Array.isArray(parsed.lines) ||
      parsed.lines.length === 0 ||
      parsed.lines.length > MAX_LINES ||
      !parsed.lines.every(looksValid)
    ) {
      return DEFAULT_STATE;
    }
    return { lines: parsed.lines, showResults: parsed.showResults === true };
  } catch {
    return DEFAULT_STATE;
  }
}

function Guess({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="ml-2 rounded bg-amber-200 px-1.5 py-0.5 text-xs font-medium text-black">
      guessed by AI
    </span>
  );
}

function NumberField(props: {
  id: string;
  label: string;
  value: number;
  guessed: boolean;
  onChange: (n: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={props.id} className="text-sm font-medium">
        {props.label}
        <Guess show={props.guessed} />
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

function SelectField(props: {
  id: string;
  label: string;
  value: string;
  guessed: boolean;
  onChange: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={props.id} className="text-sm font-medium">
        {props.label}
        <Guess show={props.guessed} />
      </label>
      <select
        id={props.id}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        className="rounded border border-gray-400 bg-white px-3 py-2 text-black"
      >
        {props.children}
      </select>
    </div>
  );
}

function Calculator() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const state = useMemo(() => parseState(raw), [raw]);
  const [description, setDescription] = useState("");
  const [intakeMessage, setIntakeMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { lines, showResults } = state;

  function setState(update: (prev: SavedState) => SavedState) {
    writeState(update(parseState(getSnapshot())));
  }

  function updateLine<K extends keyof FormLine>(id: string, key: K, value: FormLine[K]) {
    setState((prev) => ({
      ...prev,
      lines: prev.lines.map((l) =>
        l.id === id
          ? { ...l, [key]: value, inferred: l.inferred.filter((f) => f !== key) }
          : l,
      ),
    }));
  }

  function addLine() {
    setState((prev) =>
      prev.lines.length >= MAX_LINES ? prev : { ...prev, lines: [...prev.lines, newLine()] },
    );
  }

  function removeLine(id: string) {
    setState((prev) =>
      prev.lines.length <= 1 ? prev : { ...prev, lines: prev.lines.filter((l) => l.id !== id) },
    );
  }

  function calculate() {
    setState((prev) => ({ ...prev, showResults: true }));
    setTimeout(
      () => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }),
      50,
    );
  }

  async function fillFromDescription() {
    setLoading(true);
    setIntakeMessage(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = (await res.json()) as { ok: boolean; reason?: string; lines?: IntakeLine[] };
      if (data.ok && data.lines && data.lines.length > 0) {
        writeState({
          lines: data.lines.map((l) => fromIntake(l, crypto.randomUUID())),
          showResults: false,
        });
        setIntakeMessage(
          "Check the values below. Fields marked guessed by AI are estimates. Edit anything, then press Calculate savings.",
        );
      } else {
        setIntakeMessage(data.reason ?? AI_DOWN);
      }
    } catch {
      setIntakeMessage(AI_DOWN);
    } finally {
      setLoading(false);
    }
  }

  const result = showResults ? analyzeWorkload(lines) : null;

  return (
    <div>
      <section className="rounded-lg border border-gray-400 p-4">
        <label htmlFor="description" className="text-sm font-medium">
          Describe your workload in plain English (optional)
        </label>
        <textarea
          id="description"
          value={description}
          maxLength={MAX_DESCRIPTION}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Example: a support bot on GPT-4-class models, about 40k chats a month, and a nightly job that tags 200k tickets."
          className="mt-1 w-full rounded border border-gray-400 bg-white px-3 py-2 text-black"
        />
        <button
          type="button"
          onClick={fillFromDescription}
          disabled={loading || description.trim().length === 0}
          className="mt-2 rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {loading ? "Reading your description..." : "Fill the form from my description"}
        </button>
        {intakeMessage && (
          <p role="status" className="mt-2 text-sm">
            {intakeMessage}
          </p>
        )}
      </section>

      <div className="mt-6 flex flex-col gap-6">
        {lines.map((line, index) => (
          <fieldset key={line.id} className="rounded-lg border border-gray-400 p-4">
            <legend className="px-2 text-sm font-semibold">Workload line {index + 1}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1 sm:col-span-2">
                <label htmlFor={`${line.id}-label`} className="text-sm font-medium">
                  Name
                </label>
                <input
                  id={`${line.id}-label`}
                  type="text"
                  maxLength={80}
                  value={line.label}
                  onChange={(e) => updateLine(line.id, "label", e.target.value)}
                  className="rounded border border-gray-400 bg-white px-3 py-2 text-black"
                />
              </div>
              <SelectField
                id={`${line.id}-model`}
                label="Current model"
                value={line.modelId}
                guessed={line.inferred.includes("modelId")}
                onChange={(v) => updateLine(line.id, "modelId", v)}
              >
                <option value="">Choose a model...</option>
                {MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.provider})
                  </option>
                ))}
              </SelectField>
              <SelectField
                id={`${line.id}-task`}
                label="Task type"
                value={line.taskType}
                guessed={line.inferred.includes("taskType")}
                onChange={(v) => updateLine(line.id, "taskType", v as TaskType)}
              >
                {(Object.keys(TASK_LABELS) as TaskType[]).map((t) => (
                  <option key={t} value={t}>
                    {TASK_LABELS[t]}
                  </option>
                ))}
              </SelectField>
              <SelectField
                id={`${line.id}-quality`}
                label="Quality requirement"
                value={line.quality}
                guessed={line.inferred.includes("quality")}
                onChange={(v) => updateLine(line.id, "quality", v as Quality)}
              >
                {(Object.keys(QUALITY_LABELS) as Quality[]).map((q) => (
                  <option key={q} value={q}>
                    {QUALITY_LABELS[q]}
                  </option>
                ))}
              </SelectField>
              <NumberField
                id={`${line.id}-requests`}
                label="Requests per month"
                value={line.requestsPerMonth}
                guessed={line.inferred.includes("requestsPerMonth")}
                onChange={(n) => updateLine(line.id, "requestsPerMonth", n)}
              />
              <NumberField
                id={`${line.id}-input`}
                label="Avg input tokens per request"
                value={line.inputTokens}
                guessed={line.inferred.includes("inputTokens")}
                onChange={(n) => updateLine(line.id, "inputTokens", n)}
              />
              <NumberField
                id={`${line.id}-output`}
                label="Avg output tokens per request"
                value={line.outputTokens}
                guessed={line.inferred.includes("outputTokens")}
                onChange={(n) => updateLine(line.id, "outputTokens", n)}
              />
              <NumberField
                id={`${line.id}-cached`}
                label="% of input that is a repeated prefix"
                value={line.cachedPercent}
                guessed={line.inferred.includes("cachedPercent")}
                onChange={(n) => updateLine(line.id, "cachedPercent", n)}
              />
              <NumberField
                id={`${line.id}-batch`}
                label="% of requests that can wait 24 hours"
                value={line.batchPercent}
                guessed={line.inferred.includes("batchPercent")}
                onChange={(n) => updateLine(line.id, "batchPercent", n)}
              />
            </div>
            {lines.length > 1 && (
              <button
                type="button"
                onClick={() => removeLine(line.id)}
                className="mt-4 text-sm underline"
              >
                Remove this line
              </button>
            )}
          </fieldset>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {lines.length < MAX_LINES && (
          <button
            type="button"
            onClick={addLine}
            className="rounded border border-gray-400 px-4 py-2"
          >
            Add another workload line
          </button>
        )}
        {!showResults && (
          <button
            type="button"
            onClick={calculate}
            className="rounded bg-black px-4 py-2 text-white"
          >
            Calculate savings
          </button>
        )}
      </div>

      {result && !result.ok && (
        <p id="results" role="alert" className="mt-6 scroll-mt-4 rounded border border-gray-400 p-4">
          Choose a current model for: {result.missingModel.join(", ")}
        </p>
      )}

      {result && result.ok && <Results result={result} shareLines={lines} />}
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <p className="text-sm font-semibold">LLM Cost Optimizer</p>
      <h1 className="mt-1 text-3xl font-bold">See how much your LLM bill could shrink.</h1>
      <p className="mb-6 mt-2">
        Describe your LLM usage in plain English and get an instant breakdown of cheaper models, caching and
        batch savings. Free, no login.
      </p>
      <Calculator />
    </main>
  );
}