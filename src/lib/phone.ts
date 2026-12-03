/**
 * Nigerian mobile numbers. Accepts 0803 123 4567, 803 123 4567, +234 803 123 4567 and
 * 234803…; returns the 11-digit local form ("08031234567") or null if it isn't one.
 */
export function normalizeNgPhone(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("234")) d = d.slice(3);
  if (d.length === 10 && /^[789]/.test(d)) d = "0" + d;
  return /^0[789][01]\d{8}$/.test(d) ? d : null;
}

/** "08031234567" → "0803 123 4567" for display. */
export const formatNgPhone = (local: string) => `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;

/** "08031234567" → "0803 *** 4567" (the number the code was sent to). */
export const maskNgPhone = (local: string) => `${local.slice(0, 4)} *** ${local.slice(7)}`;
