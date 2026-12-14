/**
 * Server-only lead delivery for POST /api/demo-request.
 *   1. JSON POST to LEADS_WEBHOOK_URL over HTTPS (Google Apps Script, Web3Forms, CRM, Zapier, ...).
 *      Port 443 is open on every host, so this works where outbound SMTP is blocked.
 *   2. Email alert to the Bitots team via SMTP (nodemailer).
 * Configured channels run concurrently and the first success answers the visitor, so a blocked SMTP port never
 * delays a lead the webhook has already delivered. Every channel failure is logged.
 * Only imported by the route handler, never by client components (it reads secrets from process.env).
 */
import { after } from "next/server";
import nodemailer from "nodemailer";
import { moduleLabel, timeLabel } from "@/lib/leads";
import { siteConfig } from "@/lib/siteConfig";

const WEBHOOK_TIMEOUT_MS = 10_000; // Apps Script cold starts can take several seconds

/** SMTP settings from env, or null when any required value is missing. */
function smtpConfig() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const port = Number(SMTP_PORT) || 587;
  return {
    transport: {
      host: SMTP_HOST,
      port,
      secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 8000, // covers DNS and every address tried, so a blocked port fails within 8 s
      greetingTimeout: 8000,
      socketTimeout: 10_000,
    },
    from: SMTP_FROM || `"Bitots Website" <${SMTP_USER || siteConfig.email}>`,
  };
}

let cachedTransporter = null;
function getTransporter(config) {
  cachedTransporter ??= nodemailer.createTransport(config.transport);
  return cachedTransporter;
}

const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const istTime = (iso) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }).format(new Date(iso)) +
  " IST";

const formatPhone = (e164) => (e164 ? `${e164.slice(0, 3)} ${e164.slice(3, 8)} ${e164.slice(8)}` : "");

/** Ordered [label, value] rows shared by the HTML email, the text email and the dev console log. */
function leadRows(lead) {
  const isDemo = lead.requestType === "demo";
  const utm = Object.entries(lead.utm || {})
    .map(([k, v]) => `${k.replace("utm_", "")}: ${v}`)
    .join(" · ");
  return [
    ["Reference", lead.reference],
    ["Source page", lead.sourcePage],
    ["Request", isDemo ? "Live demo" : `Question — ${lead.topic}`],
    ["Name", lead.name],
    ["Hospital", lead.hospitalName],
    ["Mobile", formatPhone(lead.phone)],
    ["Email", lead.email],
    ["City", lead.city],
    ["Facility", lead.facilityType],
    ["Beds", lead.bedCount],
    ["Modules", lead.modules.map(moduleLabel).join(", ")],
    ["Preferred time", lead.preferredTime ? timeLabel(lead.preferredTime) : ""],
    [isDemo ? "Notes" : "Question", lead.notes],
    ["Campaign", utm],
    ["Received", istTime(lead.receivedAt)],
  ].filter(([, v]) => v);
}

function subjectFor(lead) {
  const where = lead.city ? `, ${lead.city}` : "";
  const head = lead.requestType === "demo" ? `Demo request: ${lead.hospitalName}${where}` : `Question (${lead.topic}): ${lead.hospitalName}`;
  return `${head} [${lead.reference}] · from ${lead.sourcePage}`;
}

function textEmail(lead) {
  const rows = leadRows(lead);
  const width = Math.max(...rows.map(([k]) => k.length));
  return [
    lead.requestType === "demo" ? "New demo request from bitots.com" : "New question from bitots.com",
    "",
    ...rows.flatMap(([k, v]) => String(v).split("\n").map((line, i) => `${(i ? "" : k).padEnd(width)}  ${line}`)),
    "",
    `Call: tel:${lead.phone}`,
    `WhatsApp: https://wa.me/${lead.phone.replace(/\D/g, "")}`,
    `Page: ${siteConfig.siteUrl}${lead.sourcePage}`,
  ].join("\n");
}

function htmlEmail(lead) {
  const rows = leadRows(lead)
    .map(([k, v]) => {
      let value = escapeHtml(v).replace(/\n/g, "<br>");
      if (k === "Mobile") value = `<a href="tel:${lead.phone}" style="color:#01002A;font-weight:600">${value}</a>`;
      if (k === "Email") value = `<a href="mailto:${escapeHtml(lead.email)}" style="color:#01002A">${value}</a>`;
      if (k === "Source page")
        value = `<a href="${escapeHtml(siteConfig.siteUrl + lead.sourcePage)}" style="color:#01002A;font-weight:600">${value}</a>`;
      if (k === "Reference") value = `<span style="font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:700">${value}</span>`;
      return `<tr>
        <td style="padding:10px 16px 10px 0;border-bottom:1px solid #E2E8F0;color:#64748B;font-size:13px;white-space:nowrap;vertical-align:top">${escapeHtml(k)}</td>
        <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#0F172A;font-size:14px;line-height:1.5">${value}</td>
      </tr>`;
    })
    .join("");

  const title = lead.requestType === "demo" ? "New demo request" : "New question";
  const wa = `https://wa.me/${lead.phone.replace(/\D/g, "")}`;

  return `<!doctype html>
<html><body style="margin:0;background:#F7F8FA;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F8FA;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden">
        <tr><td style="background:#01002A;padding:18px 24px;border-bottom:3px solid #26B9C7">
          <div style="color:#FFFFFF;font-size:17px;font-weight:700">${title}</div>
          <div style="color:#B1B0CF;font-size:13px;margin-top:4px">From ${escapeHtml(lead.sourcePage)} on bitots.com</div>
        </td></tr>
        <tr><td style="padding:8px 24px 4px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
        </td></tr>
        <tr><td style="padding:16px 24px 24px">
          <a href="tel:${lead.phone}" style="display:inline-block;background:#01002A;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:11px 18px;border-radius:6px">Call ${escapeHtml(formatPhone(lead.phone))}</a>
          <a href="${wa}" style="display:inline-block;margin-left:8px;background:#047857;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:11px 18px;border-radius:6px">WhatsApp</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

async function sendEmail(config, lead, receiverEmail) {
  await getTransporter(config).sendMail({
    from: config.from,
    to: receiverEmail,
    replyTo: lead.email || undefined,
    subject: subjectFor(lead),
    text: textEmail(lead),
    html: htmlEmail(lead),
  });
}

/** Webhook settings from env, or null when unset. LEAD_WEBHOOK_* are the older names, still honoured. */
function webhookConfig() {
  const url = process.env.LEADS_WEBHOOK_URL || process.env.LEAD_WEBHOOK_URL;
  return url ? { url, secret: process.env.LEADS_WEBHOOK_SECRET || process.env.LEAD_WEBHOOK_SECRET } : null;
}

/**
 * Form services report some failures inside a 200 response: Web3Forms answers { success: false }, and Apps Script
 * shows script errors and sign-in prompts as an HTML page. Return a reason, or "" when the lead was accepted.
 */
function webhookRejection(res, text) {
  if (!res.ok) return `HTTP ${res.status}`;
  if (text.trim().toLowerCase() === "forbidden") return "forbidden (check LEADS_WEBHOOK_SECRET)";
  const isGoogle = /(^|\.)(google|googleusercontent)\.com$/.test(new URL(res.url).hostname);
  if (isGoogle && /^\s*</.test(text)) return "Apps Script returned an HTML page (script error, or access is not set to Anyone)";
  try {
    const body = JSON.parse(text);
    if (body?.success === false || body?.ok === false) return "endpoint reported a failure";
  } catch {
    // Plain-text replies such as "ok" are fine.
  }
  return "";
}

async function postWebhook({ url, secret }, lead) {
  // Flat values only, so each key maps straight onto a spreadsheet column.
  const { utm = {}, ...rest } = lead;
  const body = {
    ...rest,
    modules: lead.modules.join(", "),
    campaign: Object.entries(utm)
      .map(([k, v]) => `${k}=${v}`)
      .join("&"),
    receivedAtIST: istTime(lead.receivedAt),
    // Ready-made email, so a script only has to forward it.
    subject: subjectFor(lead),
    message: textEmail(lead),
  };
  // Apps Script web apps cannot read request headers, so the secret travels in the body. Web3Forms calls it access_key.
  if (secret) body[new URL(url).hostname === "api.web3forms.com" ? "access_key" : "token"] = secret;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    redirect: "follow", // Apps Script answers with a 302 to script.googleusercontent.com
  });
  const text = await res.text();
  const rejection = webhookRejection(res, text);
  if (rejection) throw new Error(`${rejection}. Response: ${text.replace(/\s+/g, " ").slice(0, 200)}`);
}

/** Boxed, readable console block for local development (or as a last-resort record in server logs). */
export function formatLeadForConsole(lead) {
  const rows = leadRows(lead);
  const width = Math.max(...rows.map(([k]) => k.length));
  const lines = rows.flatMap(([k, v]) => String(v).split("\n").map((line, i) => `${(i ? "" : k).padEnd(width)}  ${line}`));
  const bar = "─".repeat(64);
  return [`┌${bar}`, `│ ${subjectFor(lead)}`, `├${bar}`, ...lines.map((l) => `│ ${l}`), `└${bar}`].join("\n");
}

/** One-line reason for the runtime log, with the codes needed to tell a blocked port from a bad password. */
function describeError(err) {
  const codes = [err?.code, err?.command, err?.responseCode, err?.cause?.code].filter((c) => c && typeof c !== "object");
  return `${err?.message || err}${codes.length ? ` (${codes.join(", ")})` : ""}`;
}

/** Run one delivery channel; log its failure, then rethrow so Promise.any moves on to the other channel. */
async function attempt(channel, lead, send) {
  try {
    await send();
    return channel;
  } catch (err) {
    console.error(`[demo-request] ${lead.reference} ${channel} failed: ${describeError(err)}`);
    throw err;
  }
}

/**
 * Deliver a validated lead; the SMTP email goes to `receiverEmail` (chosen by the route handler). Returns
 *   { mode: "email" | "webhook" | "dev-logged" | "failed" }
 * where email / webhook is the first channel that accepted the lead.
 */
export async function deliverLead(lead, { receiverEmail }) {
  const smtp = smtpConfig();
  const webhook = webhookConfig();

  const attempts = [];
  if (webhook) attempts.push(attempt("webhook", lead, () => postWebhook(webhook, lead)));
  if (smtp) attempts.push(attempt("email", lead, () => sendEmail(smtp, lead, receiverEmail)));

  if (attempts.length) {
    after(Promise.allSettled(attempts)); // let the slower channel finish after the response is sent
    try {
      return { mode: await Promise.any(attempts) };
    } catch {
      // Every channel failed; each one has logged its reason.
    }
  } else if (process.env.NODE_ENV !== "production") {
    console.info(`\n[demo-request] No SMTP or webhook configured — lead logged instead of sent:\n${formatLeadForConsole(lead)}\n`);
    return { mode: "dev-logged" };
  } else {
    console.error("[demo-request] No delivery channel configured. Set LEADS_WEBHOOK_URL, or SMTP_HOST, SMTP_USER and SMTP_PASS.");
  }

  // Nothing delivered: keep the full lead in the server log so it can be recovered.
  console.error(`[demo-request] ${lead.reference} NOT DELIVERED:\n${formatLeadForConsole(lead)}`);
  return { mode: "failed" };
}
