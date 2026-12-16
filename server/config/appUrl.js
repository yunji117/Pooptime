const toOrigin = (value) => {
  if (!value) return null;
  const url = value.startsWith("http://") || value.startsWith("https://")
    ? value
    : `https://${value}`;
  return url.replace(/\/$/, "");
};

export const getPublicOrigin = () =>
  toOrigin(process.env.APP_URL) ||
  toOrigin(process.env.CLIENT_URL) ||
  toOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
  toOrigin(process.env.VERCEL_URL) ||
  "http://localhost:3030";

export const getApiOrigin = () =>
  toOrigin(process.env.SERVER_URL) ||
  (process.env.VERCEL ? `${getPublicOrigin()}/api` : "http://localhost:8080");

export const getAllowedOrigins = () => {
  const values = [
    "http://localhost:3030",
    toOrigin(process.env.APP_URL),
    toOrigin(process.env.CLIENT_URL),
    toOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL),
    toOrigin(process.env.VERCEL_URL),
  ];
  return new Set(values.filter(Boolean));
};
