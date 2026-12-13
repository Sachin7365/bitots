import { BedDouble, FileCheck2, HeartPulse, Receipt, Stethoscope, Users } from "lucide-react";
import { DASHBOARD_SCREEN, SCREENS } from "@/data/screenshots";

const registration = SCREENS.find((s) => s.id === "registration");

export const himsPage = {
  path: "/products/hims",
  crumb: "HIMS",
  meta: {
    title: "Hospital Management Software (HIMS) for Indian Hospitals | Bitots",
    description:
      "Bitots HIMS runs OPD registration and queues, IPD admission, bed transfers and discharge summaries, shared doctor and nurse vitals, and central billing with partial payments and refund audit trails. Prints on 80mm thermal and A5/A4.",
    keywords: [
      "hospital management software",
      "HIMS software India",
      "hospital information management system",
      "OPD management software",
      "IPD billing software",
      "hospital billing software",
      "refund audit trail hospital billing",
      "discharge summary software",
      "bed management software",
      "nursing home management software",
    ],
  },
  hero: {
    eyebrow: "Product · HIMS",
    title: "Hospital management software that keeps OPD, wards and billing on one record",
    lead: "Bitots HIMS covers a patient's whole stay — registration and OPD queues, admission and bed transfers, doctor and nurse charting, discharge — and posts every charge to one central bill against the patient's UHID.",
    facts: [
      { label: "Built for", value: "Hospitals, nursing homes, multi-speciality clinics" },
      { label: "Prints on", value: "80mm thermal · A5 · A4" },
      { label: "Works with", value: "LIMS · RIS · Pharmacy · ABDM · PM-JAY" },
    ],
  },
  shots: [
    { image: registration.image, alt: registration.alt, caption: "Patient registration: search, demographics, ABHA and address on one form." },
    { image: DASHBOARD_SCREEN.image, alt: DASHBOARD_SCREEN.alt, caption: "Admin dashboard: registrations, collections and pending payments for a date range." },
  ],
  workflow: {
    eyebrow: "How it runs",
    title: "From the registration counter to the discharge desk",
    lead: "The same patient record moves through every department, so nothing is typed twice and every charge lands on the bill.",
    steps: [
      {
        icon: Users,
        title: "OPD registration and tokens",
        body: "Reception searches by UHID, visit number, name or mobile, registers new patients with their ABHA details, and issues a token to the right doctor's queue. Walk-ins, follow-ups and emergencies use the same desk.",
        detail: "UHID · doctor-wise tokens · emergency",
      },
      {
        icon: Stethoscope,
        title: "Consultation and orders",
        body: "Doctors see their queue and each patient's history. Lab tests and procedures ordered for the patient reach the lab worklist and the bill without being re-entered.",
        detail: "Queue · history · orders",
      },
      {
        icon: BedDouble,
        title: "Admission and bed management",
        body: "Admit from OPD or emergency, allot a ward and bed, and transfer between beds or wards. Advance deposits are recorded against the admission.",
        detail: "Admission · bed transfer · advance",
      },
      {
        icon: HeartPulse,
        title: "Shared doctor and nurse vitals",
        body: "Nurses and doctors record temperature, pulse, blood pressure and SpO₂ on one chart, so the next shift and the consultant see the same trend.",
        detail: "Vitals chart · shift hand-over",
      },
      {
        icon: Receipt,
        title: "Central billing",
        body: "Consultation, room rent, procedures, lab and pharmacy charges build up on one running bill. Take partial payments and installments, and issue refunds or discounts with a reason and an approver.",
        detail: "Running bill · installments · refunds",
      },
      {
        icon: FileCheck2,
        title: "Discharge",
        body: "Prepare the discharge summary from the admission record, settle the final bill, and print on A4 or A5 — or send it to the patient as a PDF on WhatsApp.",
        detail: "Discharge summary · final bill",
      },
    ],
  },
  specs: {
    eyebrow: "What's included",
    title: "HIMS modules and what each one covers",
    groups: [
      {
        title: "Front desk & OPD",
        items: [
          "Patient search by UHID, visit number, name or mobile",
          "ABHA number and ABHA address on registration",
          "Doctor-wise token queues",
          "Emergency registration",
          "OPD slips on 80mm thermal",
        ],
      },
      {
        title: "IPD & beds",
        items: [
          "Admission from OPD or emergency",
          "Ward, room and bed masters",
          "Bed and ward transfers",
          "Advance deposits against the admission",
          "Discharge summaries",
        ],
      },
      {
        title: "Doctor & nurse charting",
        items: [
          "One vitals chart shared by doctors and nurses",
          "Temperature, pulse, BP and SpO₂",
          "Trends across shifts",
          "Each entry recorded with the user and time",
        ],
      },
      {
        title: "Central billing",
        items: [
          "One running bill per visit or admission",
          "Partial payments and installments",
          "Refunds and discounts with reason and approver",
          "Cancelled bills keep their history",
          "Day-end collection by counter and user",
        ],
      },
      {
        title: "Printing & sharing",
        items: [
          "Receipts and OPD slips on 80mm thermal",
          "Invoices and discharge summaries on A5 or A4",
          "Documents as PDF on WhatsApp",
        ],
      },
      {
        title: "Access & oversight",
        items: [
          "Role-based access for each department",
          "User management for administrators",
          "Audit trail on bill edits, refunds and discounts",
          "Dashboard: registrations, collections, pending payments",
        ],
      },
    ],
  },
  beforeAfter: {
    eyebrow: "What changes",
    title: "Where hospitals lose time and money — and what HIMS does about it",
    rows: [
      {
        before: "Room rent and procedure charges are added from memory at discharge.",
        after: "Charges post as they happen, bed transfers included, so the final bill is already built.",
      },
      {
        before: "Refunds and discounts are given at the counter with no record of who approved them.",
        after: "Every refund and discount carries a reason, the user who made it and the approver.",
      },
      {
        before: "Vitals are charted on paper and the consultant sees them only on rounds.",
        after: "Vitals entered once appear on the shared chart for the next shift and the doctor.",
      },
      {
        before: "The owner calls the accounts desk at night to find out the day's collection.",
        after: "Registrations, collections and pending payments are on the dashboard for any date range.",
      },
      {
        before: "Patients in the OPD corridor don't know when their turn will come.",
        after: "Doctor-wise tokens keep each queue in order from registration onward.",
      },
    ],
  },
  faqs: [
    {
      q: "Can Bitots HIMS handle both OPD and IPD billing?",
      a: "Yes. OPD consultations and procedures, and IPD charges such as room rent, procedures, lab and pharmacy, all post to the patient's bill against one UHID. IPD bills take advances, partial payments and installments, and the final settlement is made at discharge.",
    },
    {
      q: "How are refunds and discounts controlled?",
      a: "A refund or discount needs a reason and is recorded with the user and the time, and you can require an administrator's approval. Cancelled bills keep their history, so the day-end report shows what changed and who changed it.",
    },
    {
      q: "Which printers does Bitots HIMS work with?",
      a: "Receipts and OPD slips print on standard 80mm thermal printers. Invoices, discharge summaries and reports print on A5 or A4 on your existing printers, and any document can be sent to the patient as a PDF on WhatsApp.",
    },
    {
      q: "Can different staff see different parts of the system?",
      a: "Yes. Access is role-based: reception, nursing, doctors, billing, lab, pharmacy and administrators each see the screens their job needs, and sensitive actions can be limited to specific users.",
    },
    {
      q: "Is the HIMS connected to the lab, radiology and the pharmacy?",
      a: "Yes. Lab tests and scans ordered for a patient appear on the lab or radiology worklist and on the bill, and medicines issued to admitted patients post to their IPD bill. Bitots LIMS, RIS and Pharmacy share the same patient record and billing ledger as the HIMS.",
    },
  ],
  related: ["/products/lims", "/products/ris", "/products/pharmacy", "/solutions/abdm-integration", "/solutions/ayushman-bharat"],
  demo: {
    module: "HIMS",
    title: "See Bitots HIMS with your own departments",
    lead: "A 30-minute walkthrough on a call, or at your hospital in Mumbai, Noida or Bihar. No obligation.",
    agenda: [
      "Registration, tokens and the OPD queue with your departments",
      "Admission, bed transfer and the running IPD bill",
      "Partial payments, refunds and the approval trail",
      "Your receipts on 80mm thermal and invoices on A5 / A4",
      "The admin dashboard: collections and pending payments",
    ],
  },
  schema: {
    name: "Bitots HIMS",
    subCategory: "Hospital Information Management System",
    features: [
      "OPD registration and doctor-wise token queues",
      "IPD admission, bed transfer and discharge summaries",
      "Shared doctor and nurse vitals chart",
      "Central billing with partial payments and installments",
      "Refund and discount audit trail with approver",
      "80mm thermal and A5/A4 printing, PDF on WhatsApp",
      "Role-based access",
    ],
  },
};
