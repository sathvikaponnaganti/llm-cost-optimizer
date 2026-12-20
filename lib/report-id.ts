const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
export const REPORT_ID_LENGTH = 10;

// The link is public by design; the id only needs to be hard to guess.
export function createReportId(): string {
  const bytes = new Uint8Array(REPORT_ID_LENGTH);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export function isReportId(value: string): boolean {
  return /^[a-z0-9]{10}$/.test(value);
}