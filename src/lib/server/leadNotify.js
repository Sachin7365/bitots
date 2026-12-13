/**
 * Server-only lead delivery for POST /api/demo-request.
 *   1. Email alert to the Bitots team via SMTP (nodemailer).
 *   2. Optional JSON POST to LEAD_WEBHOOK_URL (Google Sheets Apps Script, CRM, Zapier, ...).
 * Both run concurrently; a webhook failure never blocks or fails the email.
 * Only imported by the route handler, never by client components (it reads secrets from process.env).
 */
import nodemailer from "nodemailer";
import { moduleLabel, timeLabel } from "@/lib/leads";
import { siteConfig } from "@/lib/siteConfig";

const WEBHOOK_TIMEOUT_MS = 6000;

/** SMTP settings from env, or null when any required value is missing. */
function smtpConfig() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const port = Number(SMTP_PORT) || 587;
  return {
    transport: {
      host: SMTP_HOST,
      port,
      secure: SMTP_SECURE ? SMTP_SECURE === "true" : port === 465, // 465 = implicit TLS, 587 = STARTTLS
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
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

async function postWebhook(url, lead) {
  // Flat values only, so each key maps straight onto a spreadsheet column.
  const { utm = {}, ...rest } = lead;
  const body = {
    ...rest,
    modules: lead.modules.join(", "),
    campaign: Object.entries(utm)
      .map(([k, v]) => `${k}=${v}`)
      .join("&"),
    receivedAtIST: istTime(lead.receivedAt),
  };
  // Apps Script web apps cannot read request headers, so the shared secret travels in the body.
  if (process.env.LEAD_WEBHOOK_SECRET) body.token = process.env.LEAD_WEBHOOK_SECRET;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    redirect: "follow", // Apps Script answers with a 302 to script.googleusercontent.com
  });
  if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
}

/** Boxed, readable console block for local development (or as a last-resort record in server logs). */
export function formatLeadForConsole(lead) {
  const rows = leadRows(lead);
  const width = Math.max(...rows.map(([k]) => k.length));
  const lines = rows.flatMap(([k, v]) => String(v).split("\n").map((line, i) => `${(i ? "" : k).padEnd(width)}  ${line}`));
  const bar = "─".repeat(64);
  return [`┌${bar}`, `│ ${subjectFor(lead)}`, `├${bar}`, ...lines.map((l) => `│ ${l}`), `└${bar}`].join("\n");
}

/**
 * Deliver a validated lead; the email goes to `receiverEmail` (chosen by the route handler). Returns
 *   { mode: "email" | "webhook" | "dev-logged" | "failed", email, webhook }
 * where email / webhook are "sent" | "failed" | "skipped".
 */
export async function deliverLead(lead, { receiverEmail }) {
  const smtp = smtpConfig();
  const webhookUrl = process.env.LEAD_WEBHOOK_URL;

  const [email, webhook] = await Promise.allSettled([
    smtp ? sendEmail(smtp, lead, receiverEmail) : Promise.resolve("skipped"),
    webhookUrl ? postWebhook(webhookUrl, lead) : Promise.resolve("skipped"),
  ]);

  const status = (r) => (r.status === "rejected" ? "failed" : r.value === "skipped" ? "skipped" : "sent");
  const result = { email: status(email), webhook: status(webhook) };

  if (email.status === "rejected") console.error(`[demo-request] ${lead.reference} email failed:`, email.reason?.message || email.reason);
  if (webhook.status === "rejected") console.error(`[demo-request] ${lead.reference} webhook failed:`, webhook.reason?.message || webhook.reason);

  if (result.email === "sent") return { mode: "email", ...result };
  if (result.webhook === "sent") return { mode: "webhook", ...result };

  if (!smtp && process.env.NODE_ENV !== "production") {
    console.info(`\n[demo-request] SMTP not configured — lead logged instead of emailed:\n${formatLeadForConsole(lead)}\n`);
    return { mode: "dev-logged", ...result };
  }

  // Nothing delivered in production: keep the full lead in the server log so it can be recovered.
  console.error(`[demo-request] ${lead.reference} NOT DELIVERED (email: ${result.email}, webhook: ${result.webhook}):\n${formatLeadForConsole(lead)}`);
  return { mode: "failed", ...result };
}
