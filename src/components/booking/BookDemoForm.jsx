"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowRight, Check, ChevronDown, Loader2, RotateCcw } from "lucide-react";
import {
  BED_OPTIONS,
  CITY_OPTIONS,
  FACILITY_OPTIONS,
  MODULE_OPTIONS,
  TIME_OPTIONS,
  TOPIC_OPTIONS,
  moduleLabel,
  timeLabel,
  validateLead,
} from "@/lib/leads";
import { FaWhatsapp } from "react-icons/fa";
import { PREFILL_DEMO } from "@/lib/demoEvents";
import { primaryPhone, whatsappLink } from "@/lib/siteConfig";
import { btn, cn } from "@/lib/ui";

const MODES = [
  { id: "demo", label: "Book a live demo" },
  { id: "inquiry", label: "Ask a question" },
];

const ORDER = {
  demo: ["name", "hospitalName", "phone", "email", "cityChoice", "city", "facilityType", "modules"],
  inquiry: ["name", "hospitalName", "phone", "email", "topic", "notes"],
};

function initialValues(defaultModule, defaultCity) {
  const modules = [defaultModule].flat().filter((m) => MODULE_OPTIONS.some((o) => o.id === m));
  return {
    name: "",
    hospitalName: "",
    phone: "",
    email: "",
    cityChoice: CITY_OPTIONS.some((c) => c.id === defaultCity) ? defaultCity : "",
    city: "",
    facilityType: "",
    bedCount: "",
    modules,
    preferredTime: "",
    topic: "",
    notes: "",
  };
}

/** "Dr. Priya Sharma" -> "Dr. Priya", "Priya Sharma" -> "Priya" */
function greetingName(name) {
  const parts = name.trim().split(/\s+/);
  return /^(dr|mr|mrs|ms|prof)\.?$/i.test(parts[0]) && parts[1] ? `${parts[0]} ${parts[1]}` : parts[0];
}

const cityText = (v) => (v.cityChoice === "Other" ? v.city : v.cityChoice);

function buildMessage(v, mode, reference) {
  const lines =
    mode === "demo"
      ? [
          `Hi Bitots team, I just requested a live demo (ref ${reference}).`,
          `Name: ${v.name}`,
          `Hospital: ${v.hospitalName}, ${cityText(v)}`,
          `Facility: ${v.facilityType}${v.bedCount ? ` (${v.bedCount})` : ""}`,
          `Interested in: ${v.modules.map(moduleLabel).join(", ")}`,
          v.preferredTime ? `Preferred time: ${timeLabel(v.preferredTime)}` : null,
          "Please confirm a slot.",
        ]
      : [
          `Hi Bitots team, I sent a question from your website (ref ${reference}).`,
          `Name: ${v.name}`,
          `Organisation: ${v.hospitalName}`,
          `Topic: ${v.topic}`,
          `Question: ${v.notes}`,
        ];
  return lines.filter(Boolean).join("\n");
}

function readUtm() {
  const params = new URLSearchParams(window.location.search);
  const utm = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign"]) if (params.get(key)) utm[key] = params.get(key);
  return utm;
}

const inputCls = (err) =>
  cn(
    "mt-1.5 block min-h-[46px] w-full rounded-md border bg-white px-3 text-[15px] text-ink-950 outline-none transition-[border-color,box-shadow] placeholder:text-slate-400 focus:ring-[3px]",
    err ? "border-rose-500 focus:ring-rose-100" : "border-slate-300 focus:border-ink-950 focus:ring-ink-950/10",
  );

function Field({ id, label, required, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="text-[13px] font-medium text-ink-950">
        {label}
        {required ? null : <span className="font-normal text-slate-400"> (optional)</span>}
      </label>
      {children}
      <FieldError id={id} error={error} />
    </div>
  );
}

function FieldError({ id, error }) {
  return error ? (
    <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-rose-700">
      {error}
    </p>
  ) : null;
}

function Select({ id, value, onChange, children, invalid, describedBy, onBlur }) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={cn(inputCls(invalid), "appearance-none pr-10")}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 mt-[3px] h-4 w-4 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      />
    </div>
  );
}

/** Radio "cards" used for city and facility type. */
function RadioCards({ id, name, options, value, onChange, describedBy, className }) {
  return (
    <div id={id} tabIndex={-1} aria-describedby={describedBy} className={cn("outline-none", className)}>
      {options.map((o) => {
        const checked = value === o.id;
        return (
          <label
            key={o.id}
            className={cn(
              "flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-md border px-3 text-[13px] font-medium transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-brand-600/30",
              checked ? "border-brand-600 text-ink-950" : "border-slate-300 text-slate-700 hover:border-slate-400",
            )}
          >
            <input type="radio" name={name} value={o.id} checked={checked} onChange={() => onChange(o.id)} className="sr-only" />
            <span
              className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                checked ? "border-brand-600" : "border-slate-300",
              )}
              aria-hidden="true"
            >
              {checked ? <span className="h-2 w-2 rounded-full bg-brand-600" /> : null}
            </span>
            {o.label}
          </label>
        );
      })}
    </div>
  );
}

/**
 * Demo booking / enquiry form. Posts to /api/demo-request with the page it was submitted from.
 * @param {"demo"|"inquiry"} [defaultMode]
 * @param {boolean} [allowModeSwitch]  show the demo / question switcher (Contact page)
 * @param {string|string[]} [defaultModule]  pre-checked module id(s): "HIMS" | "LIMS" | "RIS" | "Pharmacy" | "ABDM/ABHA" | "Ayushman Bharat"
 * Listens for PREFILL_DEMO (lib/demoEvents) so the homepage SuiteExplorer can pre-check modules and facility.
 * @param {string} [defaultCity]  pre-selected location: "Mumbai" | "Noida" | "Bihar"
 */
export default function BookDemoForm({ defaultMode = "demo", allowModeSwitch = false, defaultModule, defaultCity }) {
  const uid = useId();
  const pathname = usePathname();
  const honeypot = useRef(null);
  const [mode, setMode] = useState(defaultMode);
  const [values, setValues] = useState(() => initialValues(defaultModule, defaultCity));
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | submitting | success
  const [reference, setReference] = useState("");
  const [serverError, setServerError] = useState("");
  const [serverFieldErrors, setServerFieldErrors] = useState({});
  const [prefilled, setPrefilled] = useState(null); // modules applied from the Suite Explorer

  const applyPrefill = useEffectEvent(({ modules = [], facilityType } = {}) => {
    const picked = MODULE_OPTIONS.filter((o) => modules.includes(o.id)).map((o) => o.id);
    if (!picked.length) return;
    setMode("demo");
    setStatus("idle");
    setServerError("");
    setValues((v) => ({
      ...v,
      modules: picked,
      facilityType: FACILITY_OPTIONS.includes(facilityType) ? facilityType : v.facilityType,
    }));
    setTouched((t) => ({ ...t, modules: true, facilityType: true }));
    setPrefilled(picked);
  });
  useEffect(() => {
    const onPrefill = (e) => applyPrefill(e.detail);
    window.addEventListener(PREFILL_DEMO, onPrefill);
    return () => window.removeEventListener(PREFILL_DEMO, onPrefill);
  }, []);

  const { errors } = validateLead({ ...values, requestType: mode });
  const show = (k) => serverFieldErrors[k] || (touched[k] || submitted ? errors[k] : undefined);
  const id = (k) => `${uid}-${k}`;
  const described = (k) => (show(k) ? `${id(k)}-error` : undefined);

  const update = (k, value) => {
    setValues((v) => ({ ...v, [k]: value }));
    if (serverFieldErrors[k]) {
      setServerFieldErrors((prev) => {
        const next = { ...prev };
        delete next[k];
        return next;
      });
    }
  };
  const set = (k) => (e) => update(k, e.target.value);
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));
  const choose = (k) => (value) => {
    update(k, value);
    setTouched((t) => ({ ...t, [k]: true }));
  };
  const toggleModule = (m) => {
    update("modules", values.modules.includes(m) ? values.modules.filter((x) => x !== m) : [...values.modules, m]);
    setTouched((t) => ({ ...t, modules: true }));
  };

  const switchMode = (m) => {
    setMode(m);
    setSubmitted(false);
    setTouched({});
    setServerError("");
    setServerFieldErrors({});
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length) {
      const first = ORDER[mode].find((k) => errors[k]);
      document.getElementById(id(first))?.focus();
      return;
    }

    setStatus("submitting");
    setServerError("");
    try {
      const res = await fetch("/api/demo-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          city: cityText(values),
          requestType: mode,
          sourcePage: pathname || "/",
          utm: readUtm(),
          website: honeypot.current?.value ?? "",
        }),
      });
      // Read text first: a 502/504 from the hosting proxy is an HTML page, not our JSON, and is not a connection problem.
      const raw = await res.text();
      let data = null;
      try {
        data = JSON.parse(raw);
      } catch {}
      if (res.ok && data?.ok) {
        setReference(data.reference);
        setStatus("success");
        return;
      }
      if (data?.fieldErrors) setServerFieldErrors(data.fieldErrors);
      setServerError(
        data?.error ||
          `Our server couldn't process your request (error ${res.status}). Please try again, or call ${primaryPhone.display}.`,
      );
    } catch {
      setServerError("We couldn't reach our server. Check your connection and try again, or message us on WhatsApp.");
    }
    setStatus("idle");
  };

  const reset = () => {
    setPrefilled(null);
    setValues(initialValues(defaultModule, defaultCity));
    setTouched({});
    setSubmitted(false);
    setStatus("idle");
    setReference("");
    setServerError("");
    setServerFieldErrors({});
  };

  const textInput = (k, props) => (
    <input
      id={id(k)}
      name={k}
      value={values[k]}
      onChange={set(k)}
      onBlur={blur(k)}
      aria-invalid={Boolean(show(k)) || undefined}
      aria-describedby={described(k)}
      className={inputCls(show(k))}
      {...props}
    />
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="py-6 sm:py-10"
            role="status"
            aria-live="polite"
          >
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.05 }}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-ink-950 text-brand-400"
            >
              <Check className="h-6 w-6" strokeWidth={3} aria-hidden="true" />
            </motion.span>
            <h3 className="mt-6 text-2xl font-semibold">
              {mode === "demo" ? "Demo request received" : "Question received"}
            </h3>
            <p className="mt-2 max-w-md leading-relaxed text-slate-600">
              Thank you, {greetingName(values.name)}. We&apos;ll call you on{" "}
              <span className="font-semibold tabular-nums text-ink-950">{values.phone}</span>
              {mode === "demo" ? (
                <>
                  {" "}
                  to fix a time for the demo for <span className="font-semibold text-ink-950">{values.hospitalName}</span>.
                </>
              ) : (
                " with an answer."
              )}
            </p>
            <dl className="mt-6 inline-flex items-baseline gap-3 rounded-md border border-slate-200 bg-surface px-4 py-3">
              <dt className="text-[13px] text-slate-500">{mode === "demo" ? "Booking reference" : "Reference"}</dt>
              <dd className="font-mono text-base font-semibold tracking-wide text-ink-950">{reference}</dd>
            </dl>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsappLink(buildMessage(values, mode, reference))}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(btn.base, btn.whatsapp, btn.lg)}
              >
                <FaWhatsapp className="size-5" aria-hidden="true" />
                Confirm on WhatsApp
              </a>
              <a href={`tel:${primaryPhone.e164}`} className={cn(btn.base, btn.secondary, btn.lg, "tabular-nums")}>
                Or call {primaryPhone.display}
              </a>
            </div>
            <button
              type="button"
              onClick={reset}
              className="mt-6 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-ink-950"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Send another request
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={onSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label={mode === "demo" ? "Book a live demo" : "Ask the Bitots team a question"}
            className="space-y-5"
          >
            {allowModeSwitch ? (
              <div role="tablist" aria-label="What do you need?" className="grid grid-cols-2 rounded-md border border-slate-300 p-0.5">
                {MODES.map((m) => {
                  const selected = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => switchMode(m.id)}
                      className={cn(
                        "relative min-h-[42px] rounded-[5px] text-[13px] font-semibold transition-colors",
                        selected ? "text-white" : "text-slate-600 hover:text-ink-950",
                      )}
                    >
                      {selected ? (
                        <motion.span
                          layoutId={`${uid}-mode-pill`}
                          className="absolute inset-0 rounded-[5px] bg-ink-950"
                          transition={{ type: "spring", stiffness: 520, damping: 42 }}
                        />
                      ) : null}
                      <span className="relative">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {prefilled && mode === "demo" ? (
              <p role="status" className="flex items-start gap-2.5 rounded-md border border-slate-200 bg-surface px-3 py-2.5 text-[13px] text-slate-700">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink-950" aria-hidden="true" />
                <span>
                  Pre-filled from your suite: <span className="font-semibold text-ink-950">{prefilled.map(moduleLabel).join(", ")}</span>. Add
                  your details below.
                </span>
              </p>
            ) : null}

            {/* Honeypot: hidden from people and assistive tech; bots that fill every field reveal themselves. */}
            <div aria-hidden="true" className="sr-only">
              <label htmlFor={id("website")}>Website</label>
              <input ref={honeypot} id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id={id("name")} label="Your name" required error={show("name")}>
                {textInput("name", { autoComplete: "name", placeholder: "Dr. Priya Sharma" })}
              </Field>
              <Field
                id={id("hospitalName")}
                label={mode === "demo" ? "Hospital / facility" : "Hospital / organisation"}
                required
                error={show("hospitalName")}
              >
                {textInput("hospitalName", { autoComplete: "organization", placeholder: "City Care Hospital" })}
              </Field>
              <Field id={id("phone")} label="Mobile / WhatsApp" required error={show("phone")}>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3 mt-[3px] -translate-y-1/2 text-[15px] text-slate-500">
                    +91
                  </span>
                  <input
                    id={id("phone")}
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="98765 43210"
                    value={values.phone}
                    onChange={set("phone")}
                    onBlur={blur("phone")}
                    aria-invalid={Boolean(show("phone")) || undefined}
                    aria-describedby={described("phone")}
                    className={cn(inputCls(show("phone")), "pl-11 tabular-nums")}
                  />
                </div>
              </Field>
              <Field id={id("email")} label="Email" error={show("email")}>
                {textInput("email", { type: "email", autoComplete: "email", placeholder: "you@hospital.in" })}
              </Field>

              {mode === "inquiry" ? (
                <div className="sm:col-span-2">
                  <Field id={id("topic")} label="What is it about?" required error={show("topic")}>
                    <Select
                      id={id("topic")}
                      value={values.topic}
                      onChange={set("topic")}
                      onBlur={blur("topic")}
                      invalid={Boolean(show("topic"))}
                      describedBy={described("topic")}
                    >
                      <option value="">Select a topic</option>
                      {TOPIC_OPTIONS.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </Select>
                  </Field>
                </div>
              ) : null}
            </div>

            {mode === "demo" ? (
              <>
                <fieldset>
                  <legend className="text-[13px] font-medium text-ink-950">Hospital location</legend>
                  <RadioCards
                    id={id("cityChoice")}
                    name={id("cityChoice")}
                    options={CITY_OPTIONS}
                    value={values.cityChoice}
                    onChange={choose("cityChoice")}
                    describedBy={described("cityChoice")}
                    className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4"
                  />
                  <FieldError id={id("cityChoice")} error={show("cityChoice")} />
                  {values.cityChoice === "Other" ? (
                    <div className="mt-3">
                      <Field id={id("city")} label="City" required error={show("city")}>
                        {textInput("city", { autoComplete: "address-level2", placeholder: "e.g. Lucknow" })}
                      </Field>
                    </div>
                  ) : null}
                </fieldset>

                <fieldset>
                  <legend className="text-[13px] font-medium text-ink-950">Facility type</legend>
                  <RadioCards
                    id={id("facilityType")}
                    name={id("facilityType")}
                    options={FACILITY_OPTIONS.map((f) => ({ id: f, label: f }))}
                    value={values.facilityType}
                    onChange={choose("facilityType")}
                    describedBy={described("facilityType")}
                    className="mt-2 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:grid-cols-3"
                  />
                  <FieldError id={id("facilityType")} error={show("facilityType")} />
                </fieldset>

                <fieldset>
                  <legend className="text-[13px] font-medium text-ink-950">Modules you want to see</legend>
                  <div
                    id={id("modules")}
                    tabIndex={-1}
                    className="mt-2 flex flex-wrap gap-2 outline-none"
                    aria-describedby={described("modules")}
                  >
                    {MODULE_OPTIONS.map((m) => {
                      const on = values.modules.includes(m.id);
                      return (
                        <label
                          key={m.id}
                          className={cn(
                            "inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border px-3 text-[13px] font-medium transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-brand-600/30",
                            on ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 text-slate-700 hover:border-slate-400",
                          )}
                        >
                          <input type="checkbox" checked={on} onChange={() => toggleModule(m.id)} className="sr-only" />
                          <span
                            className={cn(
                              "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border",
                              on ? "border-white bg-white text-brand-700" : "border-slate-300",
                            )}
                            aria-hidden="true"
                          >
                            {on ? <Check className="h-2.5 w-2.5" strokeWidth={4} /> : null}
                          </span>
                          {m.label}
                        </label>
                      );
                    })}
                  </div>
                  <FieldError id={id("modules")} error={show("modules")} />
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id={id("bedCount")} label="Number of beds">
                    <Select id={id("bedCount")} value={values.bedCount} onChange={set("bedCount")}>
                      <option value="">Select</option>
                      {BED_OPTIONS.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field id={id("preferredTime")} label="Preferred time">
                    <Select id={id("preferredTime")} value={values.preferredTime} onChange={set("preferredTime")}>
                      <option value="">Any time</option>
                      {TIME_OPTIONS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>

                <Field id={id("notes")} label="Anything we should prepare?" error={show("notes")}>
                  <textarea
                    id={id("notes")}
                    name="notes"
                    rows={3}
                    placeholder="e.g. We bill PM-JAY patients and print receipts on 80mm thermal."
                    value={values.notes}
                    onChange={set("notes")}
                    className={cn(inputCls(show("notes")), "py-2.5 leading-relaxed")}
                  />
                </Field>
              </>
            ) : (
              <Field id={id("notes")} label="Your question" required error={show("notes")}>
                <textarea
                  id={id("notes")}
                  name="notes"
                  rows={5}
                  placeholder="e.g. We run a 40-bed nursing home in Patna. Can Bitots handle PM-JAY package billing?"
                  value={values.notes}
                  onChange={set("notes")}
                  onBlur={blur("notes")}
                  aria-invalid={Boolean(show("notes")) || undefined}
                  aria-describedby={described("notes")}
                  className={cn(inputCls(show("notes")), "py-2.5 leading-relaxed")}
                />
              </Field>
            )}

            {serverError ? (
              <div role="alert" className="flex gap-3 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <p>{serverError}</p>
                  <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-semibold">
                    <a href={`tel:${primaryPhone.e164}`} className="tabular-nums underline underline-offset-2">
                      Call {primaryPhone.display}
                    </a>
                    <a
                      href={whatsappLink("Hi Bitots team, I tried to book a demo on your website.")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 underline underline-offset-2"
                    >
                      <FaWhatsapp className="size-4 shrink-0" aria-hidden="true" />
                      WhatsApp us
                    </a>
                  </p>
                </div>
              </div>
            ) : null}

            <button type="submit" disabled={status === "submitting"} className={cn(btn.base, btn.primary, btn.lg, "group w-full")}>
              {status === "submitting" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  {mode === "demo" ? "Request my live demo" : "Send question"}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </>
              )}
            </button>
            <p className="text-center text-xs text-slate-500">
              No obligation. Your details are used only to contact you about Bitots.
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
