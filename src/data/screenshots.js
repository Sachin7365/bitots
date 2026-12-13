/**
 * Real screens from Bitots HIMS (files live in /public/screenshots; keep names lowercase .jpg —
 * Turbopack does not recognise an uppercase .JPG extension).
 * Static imports give next/image the intrinsic size, a blur placeholder and responsive variants.
 * Captions describe only what is visible in each screenshot.
 */
import dashboard from "../../public/screenshots/dashboard.jpg";
import registration from "../../public/screenshots/patient-registration.jpg";
import abhaCreate from "../../public/screenshots/abha-verify-create.jpg";
import onlineQr from "../../public/screenshots/scan-share-online-registration.jpg";

export const DASHBOARD_SCREEN = {
  image: dashboard,
  alt: "Bitots HIMS admin dashboard showing total registrations, revenue collected, pending payments, average bill value, collection rate, and registration and revenue trend charts",
  caption: "Admin dashboard: registrations, collections, pending payments and collection rate for any date range.",
};

export const SCREENS = [
  {
    id: "dashboard",
    label: "Owner dashboard",
    title: "The day's collections and dues on one screen",
    body: DASHBOARD_SCREEN.caption,
    points: [
      "Pending payments and the count of unpaid bills sit beside what was collected",
      "Pick a day, a week or a quarter, and every figure and chart follows that range",
      "Day-wise revenue trend shows slow days and spikes",
      "Registration, IPD, billing, OPD slips and MIS reports in one sidebar",
    ],
    image: DASHBOARD_SCREEN.image,
    alt: DASHBOARD_SCREEN.alt,
  },
  {
    id: "registration",
    label: "Patient registration",
    title: "One registration form for every visit",
    body: "Reception searches by UHID, visit number, name or mobile before creating a record, so returning patients are not registered twice.",
    points: [
      "Demographics, Aadhaar, ABHA number and ABHA address on one form",
      "Present and permanent address, with a same-as-above shortcut",
      "Department, doctor and referring doctor under Treatment and Services",
      "ABHA (OTP), Scan ID and an Emergency switch at the top of the desk",
    ],
    image: registration,
    alt: "Bitots HIMS patient registration form with patient details, ABHA ID and ABHA address fields, present and permanent address, and treatment and services",
  },
  {
    id: "abha",
    label: "ABHA verify & create",
    title: "Verify or create ABHA without leaving the desk",
    body: "Staff verify a patient's existing ABHA, or create a new one with Aadhaar OTP, from inside registration.",
    points: [
      "Four steps: consent & Aadhaar, mobile, ABHA address, complete",
      "Patient consent is taken before the Aadhaar OTP is requested",
      "A mobile number not linked to Aadhaar is verified with its own OTP",
      "ABHA services are provided by the National Health Authority through ABDM",
    ],
    image: abhaCreate,
    alt: "Bitots HIMS ABHA Verify and Create dialog on the Create New ABHA tab, showing the Aadhaar OTP step with Aadhaar number, mobile number and beneficiary name",
  },
  {
    id: "scan-share",
    label: "Scan & Share and online",
    title: "Scan & Share, link requests and online visits in one menu",
    body: "Patients who scan the hospital's ABDM QR, ask to link records or register online arrive in one place on the registration desk.",
    points: [
      "Scan & Share: ABDM QR and walk-in tokens",
      "ABHA link requests from patients linking their visits",
      "ABHA consent requests for records held by other providers",
      "Online Reg: self-registered visits waiting at the desk",
    ],
    image: onlineQr,
    alt: "Bitots HIMS registration desk with the Online and QR menu open, listing Scan and Share, ABHA link requests, ABHA consent requests and Online Reg",
  },
];
