import { Container } from "./Container";

export function PolicyPage({
  title,
  intro,
  updated = "6 December 2026",
  children,
}: {
  title: string;
  intro?: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <Container className="py-14 sm:py-20">
      <h1 className="text-[clamp(2.25rem,4.5vw+1rem,3.75rem)] font-extrabold">{title}</h1>
      {intro && <p className="mt-4 max-w-2xl text-lg text-mist">{intro}</p>}
      <article className="on-cream prose-policy mt-10 max-w-3xl rounded-2xl bg-cream p-6 text-[1.0625rem] sm:p-10">
        {children}
        <p className="mt-10 border-t border-ink/15 pt-5 text-sm">Last updated: {updated}</p>
      </article>
    </Container>
  );
}
