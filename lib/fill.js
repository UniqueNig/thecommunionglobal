// Shows a church detail if we have it. While building (the Placeholders switch on the
// admin's Look page) a missing one shows as [PLACEHOLDER].
// After launch it is left out, so nothing looks unfinished.

import { church, PREVIEW } from './church';

export { PREVIEW };

const present = (v) => v !== null && v !== undefined && v !== '';

/** True when the detail is in, or while building (so its place shows). */
export function has(...values) {
  return values.every(present) || PREVIEW;
}

/** The detail itself, or [LABEL] while building, or null on the live site. */
export function fill(value, label) {
  if (present(value)) return value;
  return PREVIEW ? `[${label}]` : null;
}

/** A wa.me link that opens WhatsApp to the church with a message typed in. */
export function whatsappLink(text) {
  if (!church.whatsapp) return null;
  const digits = String(church.whatsapp).replace(/\D/g, '');
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

/** "Sunday · 9 am" from a service entry. */
export function serviceWhen(s) {
  const day = fill(s.day, 'DAY');
  const time = fill(s.time, 'TIME');
  return [day, time].filter(Boolean).join(' · ') || null;
}

export const naira = (n) => '₦' + Number(n).toLocaleString('en-NG');
