import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import type { NextRequest } from "next/server";
import { getProductById } from "@/data/products";
import { privateFilePath } from "@/lib/server/private-files";
import { readDownloadToken } from "@/lib/server/token";

const deny = (status: number, message: string) =>
  new Response(message, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });

export async function GET(request: NextRequest) {
  const fileId = request.nextUrl.searchParams.get("file") ?? "";
  if (!/^[a-z0-9-]{1,40}$/.test(fileId)) return deny(400, "Invalid download link.");

  let token;
  try {
    token = readDownloadToken(request.nextUrl.searchParams.get("t"));
  } catch {
    console.error("[download] DOWNLOAD_TOKEN_SECRET is missing or too short");
    return deny(503, "Downloads are temporarily unavailable. Please try again later.");
  }
  if (!token) {
    return deny(403, "This download link is invalid or has expired. Get a fresh link at /get-my-downloads.");
  }

  const download = token.productIds
    .flatMap((id) => getProductById(id)?.downloads ?? [])
    .find((d) => d.id === fileId);
  if (!download) return deny(403, "This file is not part of your order.");

  const filePath = privateFilePath(download.file);
  const info = filePath ? await stat(filePath).catch(() => null) : null;
  if (!filePath || !info?.isFile()) {
    console.error(`[download] Missing private file for download id "${download.id}"`);
    return deny(404, "This file is not available right now. Please email support and we will send it.");
  }

  const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream<Uint8Array>;
  return new Response(stream, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(info.size),
      "Content-Disposition": `attachment; filename="${download.file.replace(/[^\w.-]/g, "")}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
