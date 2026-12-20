import { siteUrl } from "./site";

const TIMEOUT_MS = 8000;

export function reportEmailText(reportId: string): { subject: string; text: string } {
  const link = `${siteUrl()}/r/${reportId}`;
  return {
    subject: "Your LLM cost report",
    text: `Here is the LLM cost report you saved:\n\n${link}\n\nThe link is public and read-only. It shows models, volumes and savings only.`,
  };
}

// Returns false (never throws) so a failed email can not lose the lead.
export async function sendReportEmail(to: string, reportId: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const from = process.env.RESEND_FROM || "LLM Cost Optimizer <onboarding@resend.dev>";
  const { subject, text } = reportEmailText(reportId);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error("email failed:", res.status, (await res.text()).slice(0, 200));
      return false;
    }
    return true;
  } catch (error) {
    console.error("email failed:", error instanceof Error ? error.message : error);
    return false;
  }
}