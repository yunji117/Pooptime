import app from "../server/server.js";

export default function handler(req, res) {
  const rawPath = req.query.path;
  const path = Array.isArray(rawPath) ? rawPath.join("/") : rawPath || "";
  const query = new URLSearchParams();

  Object.entries(req.query).forEach(([key, value]) => {
    if (key === "path") return;
    if (Array.isArray(value)) {
      value.forEach((item) => query.append(key, item));
    } else if (value !== undefined) {
      query.set(key, value);
    }
  });

  const queryString = query.toString();
  req.url = `/${path}${queryString ? `?${queryString}` : ""}`;
  return app(req, res);
}
