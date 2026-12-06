/** Validation shared by the checkout form and the API routes. The server always re-checks. */

export const EMAIL_MAX = 254;

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > EMAIL_MAX) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null;
}

/** Returns a 10-digit Indian mobile number, accepting +91, 91 or 0 prefixes and spaces/dashes. */
export function normalizePhone(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 20) return null;
  let digits = value.replace(/[\s\-()]/g, "");
  if (digits.startsWith("+91")) digits = digits.slice(3);
  else if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}
