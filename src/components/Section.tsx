import { Container } from "./Container";

type Props = {
  id?: string;
  title?: React.ReactNode;
  intro?: React.ReactNode;
  tone?: "navy" | "raised" | "cream";
  className?: string;
  children: React.ReactNode;
};

const tones = {
  navy: "bg-navy",
  raised: "bg-navy-raised",
  cream: "bg-cream on-cream",
};

export function Section({ id, title, intro, tone = "navy", className = "", children }: Props) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={title ? headingId : undefined} className={`${tones[tone]} py-16 sm:py-24 ${className}`}>
      <Container>
        {title && (
          <div className="mb-10 max-w-2xl sm:mb-14">
            <h2 id={headingId} className="text-[clamp(1.875rem,3.2vw+1rem,3rem)] font-bold">
              {title}
            </h2>
            {intro && (
              <p className={`mt-4 text-lg ${tone === "cream" ? "text-ink-soft" : "text-mist"}`}>{intro}</p>
            )}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}
