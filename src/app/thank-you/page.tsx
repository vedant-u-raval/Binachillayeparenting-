import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { Container } from "@/components/Container";
import { InvalidLink, ThankYouView } from "@/components/ThankYouView";
import { pageMetadata } from "@/lib/metadata";
import { readDownloadToken } from "@/lib/server/token";

export const metadata: Metadata = {
  ...pageMetadata({ title: "Shukriya", path: "/thank-you", noindex: true }),
  referrer: "no-referrer",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default function ThankYouPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<ThankYouSkeleton />}>
      <ThankYouContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ThankYouContent({ searchParams }: Props) {
  const { t } = await searchParams;
  const raw = typeof t === "string" ? t : "";
  await io();
  let token = null;
  try {
    token = readDownloadToken(raw);
  } catch {
    console.error("[thank-you] DOWNLOAD_TOKEN_SECRET is missing or too short");
  }
  return token ? <ThankYouView token={token} rawToken={raw} /> : <InvalidLink />;
}

function ThankYouSkeleton() {
  return (
    <Container className="py-14 sm:py-20">
      <div className="max-w-3xl space-y-5" aria-busy="true">
        <div className="h-14 w-4/5 animate-pulse rounded-lg bg-navy-raised" />
        <div className="h-6 w-3/5 animate-pulse rounded-lg bg-navy-raised" />
        <div className="h-48 animate-pulse rounded-2xl bg-navy-raised" />
      </div>
    </Container>
  );
}
