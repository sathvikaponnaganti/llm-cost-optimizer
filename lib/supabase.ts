const TIMEOUT_MS = 8000;

export type ReportRow = {
  id: string;
  created_at: string;
  lines: unknown;
  current_cost: number | string;
  optimised_cost: number | string;
  monthly_savings: number | string;
};

export type LeadRow = {
  report_id: string;
  email: string;
  company: string | null;
  role: string | null;
  spend_band: string | null;
  wants_call: boolean;
};

function config() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase environment variables are not set");
  const headers: Record<string, string> = { apikey: key };
  // Older service_role keys are JWTs and also go in the Authorization header.
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  return { base: url.replace(/\/+$/, ""), headers };
}

async function insertRow(table: string, row: object): Promise<void> {
  const { base, headers } = config();
  const res = await fetch(`${base}/rest/v1/${table}`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(row),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 300);
    throw new Error(`Supabase insert into ${table} failed: ${res.status}: ${detail}`);
  }
}

export function insertReport(row: Omit<ReportRow, "created_at">): Promise<void> {
  return insertRow("reports", row);
}

export function insertLead(row: LeadRow): Promise<void> {
  return insertRow("leads", row);
}

// The id must already be checked with isReportId before calling this.
export async function fetchReport(id: string): Promise<ReportRow | null> {
  const { base, headers } = config();
  const res = await fetch(`${base}/rest/v1/reports?id=eq.${encodeURIComponent(id)}&select=*`, {
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Supabase fetch failed: ${res.status}`);
  const rows = (await res.json()) as ReportRow[];
  return rows[0] ?? null;
}