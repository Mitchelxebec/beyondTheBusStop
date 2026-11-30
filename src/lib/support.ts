// ─── Support Constants ─────────────────────────────────────────────────────────
// Configured via VITE_SUPPORT_PHONE / VITE_SUPPORT_EMAIL (see .env.example).
// When unset, the corresponding contact option is hidden.

const RAW_SUPPORT_PHONE = ((import.meta.env.VITE_SUPPORT_PHONE as string | undefined) ?? "").trim();
const RAW_SUPPORT_EMAIL = ((import.meta.env.VITE_SUPPORT_EMAIL as string | undefined) ?? "").trim();

/** E.164-ish number for tel: links, e.g. "+2348012345678". Empty string if unset. */
export const SUPPORT_PHONE_NUMBER = RAW_SUPPORT_PHONE.replace(/[^\d+]/g, "");
/** Human-readable number as configured. Empty string if unset. */
export const SUPPORT_PHONE_DISPLAY = RAW_SUPPORT_PHONE;
/** tel: href, or null when no support phone is configured. */
export const SUPPORT_TEL_HREF: string | null = SUPPORT_PHONE_NUMBER
  ? `tel:${SUPPORT_PHONE_NUMBER}`
  : null;
/** Support email, or empty string if unset. */
export const SUPPORT_EMAIL = RAW_SUPPORT_EMAIL;
/** mailto: href, or null when no support email is configured. */
export const SUPPORT_MAILTO_HREF: string | null = SUPPORT_EMAIL
  ? `mailto:${SUPPORT_EMAIL}`
  : null;
