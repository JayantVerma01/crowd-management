export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://hiring-dev.internal.kloudspot.com"
).replace(/\/$/, "");

export const TOKEN_KEY = "cms.token";
export const SITE_KEY = "cms.site";
