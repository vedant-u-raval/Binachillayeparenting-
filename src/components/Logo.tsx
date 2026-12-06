import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex min-h-11 items-center gap-2 rounded-lg sm:gap-2.5">
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-7 shrink-0 sm:size-8">
        <path d="M4 6a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H13l-7 6v-6.4A4 4 0 0 1 4 19z" fill="#f28c28" />
        <path d="M10 13.5c2.4 2.6 9.6 2.6 12 0" fill="none" stroke="#0b1b3a" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className="font-display leading-[1.05] font-bold tracking-[-0.02em]">
        <span className="block text-[0.9rem] whitespace-nowrap min-[400px]:text-[0.95rem] sm:text-[1.05rem]">
          Bina Chillaye
        </span>{" "}
        <span className="block text-[0.8rem] font-medium tracking-[0.04em] text-mist">Parenting</span>
      </span>
    </Link>
  );
}
