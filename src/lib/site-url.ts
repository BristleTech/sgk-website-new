/**
 * SITE URL: the public address of the site, used in page metadata.
 * Set NEXT_PUBLIC_SITE_URL in .env.local (see .env.example).
 */

/** Absolute site URL for metadata, from NEXT_PUBLIC_SITE_URL (falls back to localhost). */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
