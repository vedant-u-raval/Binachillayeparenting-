"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Loader2, Lock, X } from "lucide-react";
import { bundleSavings, formatPrice, getProduct, getProductById } from "@/data/products";
import { normalizeEmail, normalizePhone } from "@/lib/checkout";
import { registerCheckout } from "@/lib/checkout-store";
import { track, trackPurchase } from "@/lib/pixel";
import { site } from "@/lib/site";
import { buttonStyles } from "./Button";

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open: () => void; on: (event: "payment.failed", cb: () => void) => void };
type RazorpayCtor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayCtor;
  }
}

const SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
let scriptPromise: Promise<RazorpayCtor> | null = null;

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  scriptPromise ??= new Promise<RazorpayCtor>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error("missing")));
    script.onerror = () => {
      script.remove();
      reject(new Error("load failed"));
    };
    document.body.appendChild(script);
  }).catch((error) => {
    scriptPromise = null;
    throw error;
  });
  return scriptPromise;
}

function showDialog(dialog: HTMLDialogElement | null) {
  if (dialog && !dialog.open) dialog.showModal();
}

type View = "form" | "verifying" | "verify-failed";
type Notice = { tone: "info" | "error"; text: string } | null;
type Choice = "solo" | "bundle";
type VerifyReply = { redirect?: string; amount?: number; productIds?: string[] };

/** Gives the Pixel a moment to send before the page navigates away. Only waits when a pixel is actually running. */
const letPixelSend = () => (window.fbq ? new Promise<void>((resolve) => setTimeout(resolve, 300)) : Promise.resolve());

const NETWORK_ERROR = "Internet connection check karke dobara try kijiye.";

function ChoiceOption({
  name,
  checked,
  onSelect,
  label,
  price,
  badge,
}: {
  name: string;
  checked: boolean;
  onSelect: () => void;
  label: string;
  price: string;
  badge?: string;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 bg-white p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-orange-deep ${
        checked ? "border-orange-deep" : "border-ink/20 hover:border-ink/40"
      }`}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onSelect}
        className="size-5 shrink-0 accent-orange-deep"
      />
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-semibold">{label}</span>
        {badge && <span className="rounded-full bg-orange px-2.5 py-0.5 text-sm font-bold text-navy">{badge}</span>}
      </span>
      <span className="font-display text-lg font-bold tabular-nums">{price}</span>
    </label>
  );
}

export function CheckoutDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [slug, setSlug] = useState<string | null>(null);
  // The buyer starts on the single product. The bundle is never pre-selected.
  const [choice, setChoice] = useState<Choice>("solo");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ email?: string; phone?: string }>({});
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<View>("form");
  const [notice, setNotice] = useState<Notice>(null);
  const [payment, setPayment] = useState<RazorpayResponse | null>(null);
  const titleId = useId();
  const emailId = useId();
  const phoneId = useId();
  const choiceName = useId();

  const product = slug ? getProduct(slug) : undefined;
  const bundle = product?.bundle ? getProductById(product.bundle) : undefined;
  const offerBundle = Boolean(product && product.price !== null && bundle?.status === "live" && bundle.price !== null);
  // The one SKU being bought. Its price comes from products.ts; the server prices the order again from the SKU.
  const selected = offerBundle && choice === "bundle" ? bundle : product;
  const total = selected?.price ?? 0;
  const savings = bundle ? bundleSavings(bundle) : 0;

  const show = () => showDialog(dialogRef.current);

  useEffect(
    () =>
      registerCheckout((nextSlug) => {
        const next = getProduct(nextSlug);
        if (!next || next.status !== "live") return;
        // Opening an already-open dialog (a second tap) is not a new checkout.
        const wasOpen = dialogRef.current?.open ?? false;
        setSlug(nextSlug);
        setChoice("solo");
        setErrors({});
        setNotice(null);
        setView("form");
        showDialog(dialogRef.current);
        requestAnimationFrame(() => emailRef.current?.focus());
        // The dialog always opens on the single product, so that is what is being checked out right now.
        if (!wasOpen) {
          track("InitiateCheckout", {
            content_ids: [next.id],
            content_type: "product",
            num_items: 1,
            value: next.price ?? 0,
            currency: "INR",
          });
        }
        loadRazorpay().catch(() => {});
      }),
    [],
  );

  const verify = async (response: RazorpayResponse) => {
    setPayment(response);
    setView("verifying");
    show();
    try {
      const res = await fetch("/api/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(response),
      });
      const data = (await res.json().catch(() => null)) as VerifyReply | null;
      if (res.ok && data?.redirect?.startsWith("/thank-you?")) {
        // Payment is now confirmed by the server. This is the only place a Purchase is sent, with the amount
        // Razorpay actually charged. trackPurchase ignores a repeat for the same order.
        if (typeof data.amount === "number" && Array.isArray(data.productIds)) {
          const sent = trackPurchase({
            orderId: response.razorpay_order_id,
            value: data.amount,
            contentIds: data.productIds,
          });
          if (sent) await letPixelSend();
        }
        window.location.assign(data.redirect);
        return;
      }
    } catch {}
    setView("verify-failed");
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!product || !selected || busy) return;

    const cleanEmail = normalizeEmail(email);
    const cleanPhone = normalizePhone(phone);
    const nextErrors = {
      email: cleanEmail ? undefined : "Sahi email daaliye, download link isi pe aayega.",
      phone: cleanPhone ? undefined : "10 digit ka mobile number daaliye.",
    };
    setErrors(nextErrors);
    if (!cleanEmail || !cleanPhone) return;

    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Only the SKU is sent. The server looks up the price itself, so the amount can't be changed in the browser.
        body: JSON.stringify({ productIds: [selected.id], email: cleanEmail, phone: cleanPhone }),
      });
      const order = (await res.json().catch(() => null)) as
        | { orderId: string; amount: number; currency: string; keyId: string; error?: string }
        | null;
      if (!res.ok || !order?.orderId) {
        setNotice({ tone: "error", text: order?.error ?? "Payment abhi shuru nahi ho paaya. Dobara try kijiye." });
        return;
      }

      let Razorpay: RazorpayCtor;
      try {
        Razorpay = await loadRazorpay();
      } catch {
        setNotice({ tone: "error", text: `Payment window load nahi hui. ${NETWORK_ERROR}` });
        return;
      }

      let failed = false;
      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: site.name,
        description: selected.name,
        prefill: { email: cleanEmail, contact: `+91${cleanPhone}` },
        theme: { color: "#0B1B3A" },
        handler: (response: RazorpayResponse) => verify(response),
        modal: {
          ondismiss: () => {
            setNotice(
              failed
                ? { tone: "error", text: "Payment fail ho gaya. Dobara try kijiye, ya koi aur payment method chuniye." }
                : { tone: "info", text: "No payment was taken. Jab ready hon, dobara try kar sakte hain." },
            );
            setView("form");
            show();
          },
        },
      });
      checkout.on("payment.failed", () => {
        failed = true;
      });
      dialogRef.current?.close();
      checkout.open();
    } catch {
      setNotice({ tone: "error", text: NETWORK_ERROR });
    } finally {
      setBusy(false);
    }
  };

  const onCancel = (event: React.SyntheticEvent<HTMLDialogElement>) => {
    if (view === "verifying") event.preventDefault();
  };

  const field =
    "min-h-12 w-full min-w-0 rounded-full border bg-white px-5 text-base text-ink placeholder:text-ink-soft aria-invalid:border-[#b42318]";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={onCancel}
      className="on-cream m-auto [color-scheme:light] w-[calc(100%-1.5rem)] max-w-md rounded-2xl bg-cream p-0 text-ink shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] backdrop:bg-navy/80"
    >
      <div className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto p-6 sm:p-7">
        {view === "form" && product && (
          <>
            <div className="flex items-start justify-between gap-4">
              <h2 id={titleId} className="text-2xl font-bold">
                Aapka order
              </h2>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
              >
                <X aria-hidden="true" className="size-5" />
                <span className="sr-only">Close</span>
              </button>
            </div>

            {offerBundle && bundle ? (
              <fieldset className="mt-4 grid gap-3 border-b border-ink/15 pb-5">
                <legend className="mb-3 font-semibold">{product.name}</legend>
                <ChoiceOption
                  name={choiceName}
                  checked={choice === "solo"}
                  onSelect={() => setChoice("solo")}
                  label={product.choiceLabel ?? product.name}
                  price={formatPrice(product.price)}
                />
                <ChoiceOption
                  name={choiceName}
                  checked={choice === "bundle"}
                  onSelect={() => setChoice("bundle")}
                  label={bundle.choiceLabel ?? bundle.name}
                  price={formatPrice(bundle.price)}
                  badge={savings > 0 ? `${formatPrice(savings)} bachat` : undefined}
                />
              </fieldset>
            ) : (
              <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-ink/15 pb-4">
                <span className="font-semibold">{product.name}</span>
                <span className="font-display font-bold tabular-nums">{formatPrice(product.price)}</span>
              </div>
            )}

            <form onSubmit={onSubmit} noValidate className="mt-5 grid gap-4">
              <div>
                <label htmlFor={emailId} className="mb-1.5 block text-sm font-semibold">
                  Email
                </label>
                <input
                  ref={emailRef}
                  id={emailId}
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  placeholder="aapka@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? `${emailId}-error` : undefined}
                  className={`${field} border-ink/25`}
                />
                {errors.email && (
                  <p id={`${emailId}-error`} className="mt-1.5 text-sm text-[#b42318]">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={phoneId} className="mb-1.5 block text-sm font-semibold">
                  Mobile number
                </label>
                <div className="flex items-center gap-2">
                  <span className="inline-flex min-h-12 items-center rounded-full border border-ink/15 bg-cream-deep px-4 font-semibold text-ink-soft">
                    +91
                  </span>
                  <input
                    id={phoneId}
                    type="tel"
                    required
                    autoComplete="tel-national"
                    inputMode="numeric"
                    placeholder="98765 43210"
                    maxLength={14}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? `${phoneId}-error` : undefined}
                    className={`${field} border-ink/25`}
                  />
                </div>
                {errors.phone && (
                  <p id={`${phoneId}-error`} className="mt-1.5 text-sm text-[#b42318]">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="flex items-baseline justify-between gap-4 border-t border-ink/15 pt-4">
                <span className="font-semibold">Total</span>
                <span className="font-display text-3xl font-bold tabular-nums" aria-live="polite">
                  {formatPrice(total)}
                </span>
              </div>

              {notice && (
                <p
                  role={notice.tone === "error" ? "alert" : "status"}
                  className={`rounded-xl px-4 py-3 text-sm font-medium ${
                    notice.tone === "error" ? "bg-[#fde8e6] text-[#8a1c12]" : "bg-cream-deep text-ink"
                  }`}
                >
                  {notice.text}
                </p>
              )}

              <button type="submit" disabled={busy} className={`${buttonStyles.primary} w-full min-h-14 text-lg disabled:opacity-70`}>
                {busy ? <Loader2 aria-hidden="true" className="size-5 animate-spin" /> : <Lock aria-hidden="true" className="size-4" />}
                {busy ? "Payment khul raha hai…" : `${formatPrice(total)} pay karein`}
              </button>
              <p className="text-center text-sm text-ink-soft">
                Razorpay se secure payment · UPI, cards, netbanking. Payment ke turant baad download page khulega.
              </p>
            </form>
          </>
        )}

        {view === "verifying" && (
          <div className="grid justify-items-center gap-4 py-8 text-center" role="status">
            <Loader2 aria-hidden="true" className="size-8 animate-spin text-orange-deep" />
            <h2 id={titleId} className="text-2xl font-bold">
              Payment confirm ho raha hai…
            </h2>
            <p className="text-ink-soft">Bas kuch second. Ye window band mat kijiye.</p>
          </div>
        )}

        {view === "verify-failed" && payment && (
          <div className="grid gap-4 py-2">
            <h2 id={titleId} className="text-2xl font-bold">
              Payment confirm nahi ho paaya
            </h2>
            <p className="text-ink-soft">
              Agar paisa kat gaya hai to ghabraiye mat, aapka order safe hai. Ek baar dobara check kijiye.
            </p>
            <button type="button" onClick={() => verify(payment)} className={`${buttonStyles.primary} w-full`}>
              Dobara check karein
            </button>
            <p className="text-sm text-ink-soft">
              Phir bhi na ho to payment ID <strong className="break-all text-ink">{payment.razorpay_payment_id}</strong> ke
              saath{" "}
              <a href={`mailto:${site.supportEmail}?subject=${encodeURIComponent("Payment help")}`} className="underline">
                {site.supportEmail}
              </a>{" "}
              pe email kijiye. Hum files bhej denge.
            </p>
          </div>
        )}
      </div>
    </dialog>
  );
}
