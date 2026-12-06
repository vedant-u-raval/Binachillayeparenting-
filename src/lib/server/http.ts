import "server-only";

export const GENERIC_ERROR = "Kuch gadbad ho gayi. Thodi der baad dobara try kijiye.";

export const jsonError = (status: number, error = GENERIC_ERROR) =>
  Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/** Parses a small JSON object body. Returns null for anything else. */
export async function readJsonObject(request: Request, maxBytes = 4096): Promise<Record<string, unknown> | null> {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > maxBytes) return null;
  try {
    const text = await request.text();
    if (text.length > maxBytes) return null;
    const value: unknown = JSON.parse(text);
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
