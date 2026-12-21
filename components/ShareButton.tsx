"use client";

import { useState } from "react";
import type { FormLine } from "@/lib/workload";
import dynamic from "next/dynamic";

const LeadForm = dynamic(() => import("./LeadForm").then((m) => m.LeadForm));

type Status = "idle" | "saving" | "done" | "error";

export function ShareButton({ lines, monthlySavings }: { lines: FormLine[]; monthlySavings: number }) {
  const [status, setStatus] = useState<Status>("idle");
  const [reportId, setReportId] = useState("");
  const [link, setLink] = useState("");
  const [note, setNote] = useState("");

  async function save() {
    setStatus("saving");
    setNote("");
    try {
      // Only the allow-listed fields are sent: no names, no emails.
      const payload = lines.map((l) => ({
        modelId: l.modelId,
        requestsPerMonth: l.requestsPerMonth,
        inputTokens: l.inputTokens,
        outputTokens: l.outputTokens,
        taskType: l.taskType,
        quality: l.quality,
        cachedPercent: l.cachedPercent,
        batchPercent: l.batchPercent,
      }));
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: payload }),
      });
      const data = (await res.json()) as { ok: boolean; id?: string; reason?: string };
      if (data.ok && data.id) {
        setReportId(data.id);
        setLink(`${window.location.origin}/r/${data.id}`);
        setStatus("done");
      } else {
        setNote(data.reason ?? "Could not save the report.");
        setStatus("error");
      }
    } catch {
      setNote("Could not save the report. Check your connection and try again.");
      setStatus("error");
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setNote("Link copied.");
    } catch {
      setNote("Select the link and copy it.");
    }
  }

  return (
    <div className="mt-6 rounded border border-gray-400 p-4">
      {status !== "done" && (
        <button
          type="button"
          onClick={save}
          disabled={status === "saving"}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {status === "saving" ? "Saving..." : "Save and get a shareable link"}
        </button>
      )}
      {status === "done" && (
        <div>
          <p className="text-sm font-medium">Your public report link</p>
          <p className="mt-1 break-all text-sm">{link}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded bg-black px-3 py-1 text-sm text-white"
            >
              Open report
            </a>
            <button type="button" onClick={copy} className="rounded border border-gray-400 px-3 py-1 text-sm">
              Copy link
            </button>
          </div>
          <LeadForm reportId={reportId} monthlySavings={monthlySavings} />
        </div>
      )}
      {note && (
        <p role="status" className="mt-2 text-sm">
          {note}
        </p>
      )}
      <p className="mt-2 text-xs">
        Public reports show models, volumes and savings only. No email, company or workload names.
      </p>
    </div>
  );
}