type Opener = (slug: string) => void;

let opener: Opener | null = null;

/** Registered by the single CheckoutDialog mounted in the root layout. */
export function registerCheckout(fn: Opener) {
  opener = fn;
  return () => {
    if (opener === fn) opener = null;
  };
}

export function openCheckout(slug: string) {
  opener?.(slug);
}
