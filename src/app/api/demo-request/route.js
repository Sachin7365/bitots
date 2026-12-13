import { randomInt } from "node:crypto";
import { validateLead } from "@/lib/leads";
import { deliverLead } from "@/lib/server/leadNotify";
import { primaryPhone } from "@/lib/siteConfig";

/**
 * POST /api/demo-request
 * Body (JSON): name, hospitalName, phone, email?, city | cityChoice, facilityType, bedCount?, modules[],
 *              preferredTime?, notes?, sourcePage, requestType ("demo" | "inquiry"), topic?, utm?, website (honeypot)
 * 200 { ok: true, reference, mode }   ·   422 { ok: false, error, fieldErrors }   ·   4xx/5xx { ok: false, error }
 */

// Inbox for lead alerts. Server-only: never return it in a response or move it to siteConfig, which ships to the
// browser. The public address is siteConfig.email.
const receiverEmail = process.env.LEAD_RECEIVER_EMAIL || "kumarsachin42512@gmail.com";

const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I, so references are easy to read out on a call

// Best-effort, per-instance limiter. On multi-instance/serverless hosting use a shared store (e.g. Upstash, Redis).
const hits = new Map();

function rateLimited(key, now) {
  const recent = (hits.get(key) || []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(k);
  }
  return recent.length > RATE_MAX;
}

function clientKey(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
}

function referenceId() {
  let id = "";
  for (let i = 0; i < 6; i++) id += REF_ALPHABET[randomInt(REF_ALPHABET.length)];
  return `BT-${id}`;
}

const json = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

const FALLBACK = `Please call ${primaryPhone.display} or message us on WhatsApp.`;

export async function POST(request) {
  if (!(request.headers.get("content-type") || "").includes("application/json")) {
    return json({ ok: false, error: "Send the request as JSON." }, 415);
  }
  if (Number(request.headers.get("content-length") || 0) > MAX_BODY_BYTES) {
    return json({ ok: false, error: "Request is too large." }, 413);
  }

  let raw;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return json({ ok: false, error: "Request is too large." }, 413);
    raw = JSON.parse(text);
  } catch {
    return json({ ok: false, error: "Invalid request body." }, 400);
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return json({ ok: false, error: "Invalid request body." }, 400);
  }

  // Honeypot: real visitors never see the `website` field. Answer like a success so bots learn nothing.
  if (typeof raw.website === "string" && raw.website.trim() !== "") {
    console.warn("[demo-request] honeypot filled, request dropped");
    return json({ ok: true, reference: referenceId() });
  }

  if (rateLimited(clientKey(request), Date.now())) {
    return json({ ok: false, error: `Too many requests from this connection. ${FALLBACK}` }, 429, { "Retry-After": "600" });
  }

  const { data, errors } = validateLead(raw);
  if (Object.keys(errors).length) {
    return json({ ok: false, error: "Please check the highlighted fields.", fieldErrors: errors }, 422);
  }

  const lead = { ...data, reference: referenceId(), receivedAt: new Date().toISOString() };
  const result = await deliverLead(lead, { receiverEmail });

  if (result.mode === "failed") {
    return json({ ok: false, error: `We couldn't send your request just now. ${FALLBACK}` }, 502);
  }
  return json({ ok: true, reference: lead.reference, mode: result.mode });
}
