/** Change the product name in ONE place. */
export const APP_NAME = "LLM Cost Optimizer";
export const TAGLINE = "Find out how much you overspend on LLM APIs, and how to stop.";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
