/**
 * Runtime copy of the guest-name sanitizer for the Vercel Node function.
 *
 * Copied from `src/utils/guest.ts` (`sanitizeGuestName`) because the Vercel Node
 * runtime does not transpile TypeScript outside `api/` — importing from `src/`
 * crashed with ERR_MODULE_NOT_FOUND on the deployed function.
 *
 * Keep the logic in sync with the app copy: `scripts/verify-guest-parity.mjs`
 * asserts both implementations return identical output for a shared case list.
 *
 * Relative imports inside `api/` must use the `.js` extension (ESM Node rule).
 */

export const MAX_GUEST_LENGTH = 80

export interface SanitizedGuestName {
  name: string
  truncated: boolean
}

/**
 * Sanitizes a guest name according to the project rules:
 * - normalizes tabs/newlines to spaces
 * - strips ASCII & C1 control characters
 * - collapses repeated whitespace and trims edges
 * - caps at 80 Unicode code points (never splitting surrogate pairs / emoji)
 */
export function sanitizeGuestName(raw: string): SanitizedGuestName {
  const cleaned = raw
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (!cleaned) {
    return { name: '', truncated: false }
  }

  const points = Array.from(cleaned)
  if (points.length <= MAX_GUEST_LENGTH) {
    return { name: cleaned, truncated: false }
  }

  return {
    name: points.slice(0, MAX_GUEST_LENGTH).join('').trim(),
    truncated: true,
  }
}
