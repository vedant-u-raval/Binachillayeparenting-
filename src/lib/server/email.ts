import "server-only";
import type { Product } from "@/data/products";
import { site } from "@/lib/site";

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());

/**
 * Emails the buyer their download link through Resend's HTTP API.
 * `idempotencyKey` makes Resend drop duplicates (for example when two webhook events arrive for one order).
 * Returns false when email is not configured or sending failed.
 */
export async function sendDownloadEmail(input: {
  to: string;
  link: string;
  products: Product[];
  idempotencyKey?: string;
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) {
    console.info("[email] RESEND_API_KEY or EMAIL_FROM not set, skipped sending the download email");
    return false;
  }

  const names = input.products.map((p) => p.name);
  const list = names.map((n) => `<li>${escape(n)}</li>`).join("");
  const html = `<!doctype html><html><body style="margin:0;background:#fff8ec;font-family:Arial,sans-serif;color:#0b1b3a">
<div style="max-width:520px;margin:0 auto;padding:32px 24px">
<h1 style="font-size:24px;margin:0 0 12px">Aapki files taiyaar hain</h1>
<p style="font-size:16px;line-height:1.5;margin:0 0 8px">Shukriya! Ye rahe aapke downloads:</p>
<ul style="font-size:16px;line-height:1.5;padding-left:20px">${list}</ul>
<p style="margin:24px 0"><a href="${escape(input.link)}" style="display:inline-block;background:#f28c28;color:#0b1b3a;font-weight:bold;text-decoration:none;padding:14px 24px;border-radius:999px">Downloads kholein</a></p>
<p style="font-size:14px;line-height:1.5;color:#46516b">Ye link 7 din tak chalega. Baad mein naya link chahiye ho to ${escape(site.url)}/get-my-downloads pe apna email daaliye.</p>
<p style="font-size:14px;line-height:1.5;color:#46516b">Koi dikkat? ${escape(site.supportEmail)} pe reply kijiye.</p>
<p style="font-size:14px;color:#46516b">${escape(site.name)}</p>
</div></body></html>`;
  const text = `Shukriya! Aapke downloads: ${names.join(", ")}.\n\nDownloads kholein: ${input.link}\n\nYe link 7 din tak chalega. Naya link: ${site.url}/get-my-downloads\nKoi dikkat? ${site.supportEmail}\n\n${site.name}`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        ...(input.idempotencyKey ? { "Idempotency-Key": input.idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        reply_to: site.supportEmail,
        subject: `Aapke downloads: ${names.join(" + ")}`,
        html,
        text,
      }),
    });
    if (!response.ok) {
      console.error("[email] Resend rejected the request", { status: response.status });
      return false;
    }
    return true;
  } catch {
    console.error("[email] Could not reach Resend");
    return false;
  }
}
