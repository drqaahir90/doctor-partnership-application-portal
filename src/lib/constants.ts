// Centralized public constants for Prime Health Consult.
// The official healthcare website (consumer-facing) lives here:
export const OFFICIAL_WEBSITE_URL =
  "https://prime-health-consultation.pages.dev/#/";

// Building a deep-link to a doctor's public profile on the official site.
// Because the site is hash-routed, we append `doctors/<applicationId>` after the hash.
// If the live site does not yet have a doctor-detail route synced for this id,
// the page will gracefully fall back to the official website's root.
export function buildPublicProfileUrl(applicationId: string) {
  return `https://prime-health-consultation.pages.dev/#/doctors/${encodeURIComponent(
    applicationId
  )}`;
}

// WhatsApp business number used for application & confirmation messages.
export const PHC_WHATSAPP_NUMBER = "6285124327946"; // +62 851-2432-7946
