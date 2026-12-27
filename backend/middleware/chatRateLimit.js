const requests = new Map();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 12;

function chatRateLimit(request, response, next) {
  const forwardedFor = request.headers["x-forwarded-for"];
  const client = (Array.isArray(forwardedFor)
    ? forwardedFor[0]
    : forwardedFor?.split(",")[0])?.trim() || request.ip || "unknown";
  const now = Date.now();
  const recent = (requests.get(client) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    response.set("Retry-After", "60");
    return response.status(429).json({ error: "Too many chat requests. Please wait a minute and try again." });
  }
  recent.push(now);
  requests.set(client, recent);
  return next();
}

module.exports = chatRateLimit;
