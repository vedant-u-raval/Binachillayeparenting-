"use client";

import { useId, useState } from "react";
import { Loader2, Mail } from "lucide-react";
import { normalizeEmail } from "@/lib/checkout";

type State = { kind: "idle" | "sending" | "sent" } | { kind: "error"; message: string };

export function GetDownloadsForm() {
  const inputId = useId();
  const [state, setState] = useState<State>({ kind: "idle" });

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = normalizeEmail(new FormData(event.currentTarget).get("email"));
    if (!email) {
      setState({ kind: "error", message: "Sahi email daaliye." });
      return;
    }
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/get-my-downloads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setState({ kind: "sent" });
        return;
      }
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setState({ kind: "error", message: data?.error ?? "Kuch gadbad ho gayi. Thodi der baad try kijiye." });
    } catch {
      setState({ kind: "error", message: "Internet connection check karke dobara try kijiye." });
    }
  };

  if (state.kind === "sent") {
    return (
      <p role="status" className="rounded-2xl bg-navy-raised p-5 text-lg">
        Agar is email se koi payment hua hai, to kuch minute mein naya download link aa jaayega. Spam ya Promotions
        folder bhi check kar lijiye.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <label htmlFor={inputId} className="mb-2 block text-sm font-semibold">
        Jis email se payment kiya tha
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={inputId}
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="aapka@email.com"
          aria-invalid={state.kind === "error"}
          aria-describedby={state.kind === "error" ? `${inputId}-error` : undefined}
          className="min-h-12 w-full min-w-0 rounded-full border border-navy-line bg-navy px-5 text-base text-cream placeholder:text-mist"
        />
        <button
          type="submit"
          disabled={state.kind === "sending"}
          className="inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-orange px-6 font-semibold whitespace-nowrap text-navy transition-colors hover:bg-orange-deep disabled:opacity-70"
        >
          {state.kind === "sending" ? (
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          ) : (
            <Mail aria-hidden="true" className="size-4" />
          )}
          Link bhejein
        </button>
      </div>
      {state.kind === "error" && (
        <p id={`${inputId}-error`} role="alert" className="mt-2 text-sm text-orange">
          {state.message}
        </p>
      )}
    </form>
  );
}
