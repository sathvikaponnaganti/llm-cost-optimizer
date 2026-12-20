"use client";

import { useState } from "react";

const BANDS = [
  { value: "", label: "Monthly LLM spend (optional)" },
  { value: "under_50", label: "Under $50" },
  { value: "50_500", label: "$50 to $500" },
  { value: "500_5000", label: "$500 to $5,000" },
  { value: "over_5000", label: "Over $5,000" },
  { value: "not_sure", label: "Not sure" },
];

type Status = "idle" | "sending" | "done" | "error";

export function LeadForm({ reportId, monthlySavings }: { reportId: string; monthlySavings: number }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [wantsCall, setWantsCall] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId,
          email,
          company: company.trim() || undefined,
          role: role.trim() || undefined,
          spendBand: spendBand || undefined,
          wantsCall: wantsCall || undefined,
        }),
      });
      const data = (await res.json()) as { ok: boolean; emailSent?: boolean; reason?: string };
      if (data.ok) {
        setStatus("done");
        setMessage(
          data.emailSent
            ? "Saved. Check your inbox for the link."
            : "Saved. We could not send the email right now, but your report link above still works.",
        );
      } else {
        setStatus("error");
        setMessage(data.reason ?? "Could not save your email.");
      }
    } catch {
      setStatus("error");
      setMessage("Could not save your email. Check your connection and try again.");
    }
  }

  if (status === "done") {
    return (
      <p role="status" className="mt-4 text-sm">
        {message}
      </p>
    );
  }

  const field = "w-full rounded border border-gray-400 bg-white px-3 py-2 text-black";
  return (
    <form onSubmit={submit} className="mt-4 flex flex-col gap-3 border-t border-gray-400 pt-4">
      <p className="text-sm font-medium">Email me this report</p>
      <div>
        <label htmlFor="lead-email" className="text-sm">
          Email
        </label>
        <input
          id="lead-email"
          type="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={field}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="lead-company" className="text-sm">
            Company (optional)
          </label>
          <input
            id="lead-company"
            type="text"
            maxLength={100}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className={field}
          />
        </div>
        <div>
          <label htmlFor="lead-role" className="text-sm">
            Role (optional)
          </label>
          <input
            id="lead-role"
            type="text"
            maxLength={100}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={field}
          />
        </div>
      </div>
      <div>
        <label htmlFor="lead-spend" className="text-sm">
          Monthly LLM spend
        </label>
        <select id="lead-spend" value={spendBand} onChange={(e) => setSpendBand(e.target.value)} className={field}>
          {BANDS.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label}
            </option>
          ))}
        </select>
      </div>
      {monthlySavings > 1000 && (
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={wantsCall} onChange={(e) => setWantsCall(e.target.checked)} className="mt-1" />
          <span>I would like a call with Meterline about capturing more of these savings.</span>
        </label>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="self-start rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {status === "sending" ? "Saving..." : "Email me the report"}
      </button>
      <p className="text-xs">
        We store your email and these answers so we can send the report, and Meterline may follow up if your
        savings are large. The public link never shows them.
      </p>
      {message && (
        <p role="alert" className="text-sm">
          {message}
        </p>
      )}
    </form>
  );
}