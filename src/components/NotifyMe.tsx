"use client";

import { useId } from "react";
import { BellRing } from "lucide-react";
import ClickSpark from "./reactbits/ClickSpark";

export function NotifyMe({
  subject,
  supportEmail,
  tone = "cream",
}: {
  subject: string;
  supportEmail: string;
  tone?: "cream" | "navy";
}) {
  const inputId = useId();

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    const body = `Please notify me when it is released.${email ? `\n\nMy email: ${email}` : ""}`;
    window.location.href = `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const field =
    tone === "cream"
      ? "border-ink/25 bg-white text-ink placeholder:text-ink-soft"
      : "border-navy-line bg-navy text-cream placeholder:text-mist";

  return (
    <form onSubmit={onSubmit} className="w-full">
      <label htmlFor={inputId} className="mb-2 block text-sm font-semibold">
        Release hone pe email paayein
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
          className={`min-h-12 w-full min-w-0 rounded-full border px-5 text-base ${field}`}
        />
        <ClickSpark sparkColor={["#f28c28", "#4cc9a6"]} sparkRadius={26} className="w-auto! shrink-0">
          <button
            type="submit"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-orange px-6 font-semibold text-navy transition-colors hover:bg-orange-deep sm:w-auto"
          >
            <BellRing aria-hidden="true" className="size-4" />
            Notify me
          </button>
        </ClickSpark>
      </div>
      <p className={`mt-2 text-sm ${tone === "cream" ? "text-ink-soft" : "text-mist"}`}>
        Ye aapka email app kholega. Hum sirf release ki khabar bhejenge.
      </p>
    </form>
  );
}
