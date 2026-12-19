const MODEL = "gemini-3.5-flash-lite";
const TIMEOUT_MS = 10_000;

type GeminiReply = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
};

export async function callGemini(system: string, user: string): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0,
            maxOutputTokens: 1200,
          },
        }),
        signal: controller.signal,
      },
    );
        if (!res.ok) {
      const detail = (await res.text()).slice(0, 200);
      throw new Error(`Gemini returned ${res.status}: ${detail}`);
    }
    const data = (await res.json()) as GeminiReply;
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("");
    if (!text) throw new Error("Empty reply");
    return text;
  } finally {
    clearTimeout(timer);
  }
}