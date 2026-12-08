import { Hono } from "hono";
import { geocodePending } from "./geocode";
import { getPublished, listPublished } from "./listings";

const app = new Hono<{ Bindings: Env }>();

// The directory is public and changes rarely: let browsers keep it for five minutes.
const PUBLIC_CACHE = "public, max-age=300, stale-while-revalidate=3600";

app.get("/api/health", async (c) => {
  const row = await c.env.DB.prepare("SELECT COUNT(*) AS n FROM listings WHERE published = 1").first<{ n: number }>();
  return c.json({ ok: true, listings: row?.n ?? 0 }, 200, { "Cache-Control": "no-store" });
});

app.get("/api/listings", async (c) => {
  const listings = await listPublished(c.env.DB);
  return c.json({ listings }, 200, { "Cache-Control": PUBLIC_CACHE });
});

app.get("/api/listings/:id", async (c) => {
  const listing = await getPublished(c.env.DB, c.req.param("id"));
  if (!listing) return c.json({ error: "Not found" }, 404);
  return c.json({ listing }, 200, { "Cache-Control": PUBLIC_CACHE });
});

app.all("/api/*", (c) => c.json({ error: "Not found" }, 404));

// Everything else is the site itself, from public/.
app.all("*", (c) => c.env.ASSETS.fetch(c.req.raw));

// The Google Places search box needs Google's script, styles and images; the map tiles come
// from CARTO. The policy starts in report-only mode, so a missed source shows up as a console
// warning on the live site instead of breaking the page.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://maps.googleapis.com https://*.gstatic.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://*.basemaps.cartocdn.com https://*.googleapis.com https://*.gstatic.com https://*.google.com https://*.googleusercontent.com",
  "connect-src 'self' https://*.googleapis.com https://*.google.com https://*.gstatic.com",
  "frame-src https://*.google.com",
  "worker-src blob:",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

function withSecurityHeaders(res: Response): Response {
  const out = new Response(res.body, res);
  const h = out.headers;
  h.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  h.set("X-Content-Type-Options", "nosniff");
  h.set("X-Frame-Options", "DENY");
  h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  h.set("Permissions-Policy", "geolocation=(self), camera=(), microphone=(), payment=()");
  h.set("Content-Security-Policy-Report-Only", CSP);
  return out;
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

/** One address for the site: www (or any other host on this Worker) goes to the main domain. */
export function canonicalRedirect(url: URL, siteHost: string): string | null {
  if (!siteHost || url.hostname === siteHost || LOCAL_HOSTS.has(url.hostname)) return null;
  const to = new URL(url);
  to.protocol = "https:";
  to.hostname = siteHost;
  to.port = "";
  return to.toString();
}

export default {
  async fetch(request, env, ctx) {
    const redirect = canonicalRedirect(new URL(request.url), env.SITE_HOST);
    if (redirect) return Response.redirect(redirect, 301);
    return withSecurityHeaders(await app.fetch(request, env, ctx));
  },

  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(
      geocodePending(env.DB, { userAgent: env.GEOCODE_USER_AGENT, limit: 20 }).then((r) =>
        console.log(`geocode: checked ${r.checked}, placed ${r.placed}, failed ${r.failed}`)),
    );
  },
} satisfies ExportedHandler<Env>;
