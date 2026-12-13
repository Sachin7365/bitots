import { ClipboardCheck, DatabaseZap, GraduationCap, Hospital, Printer } from "lucide-react";

/**
 * The five delivery stages shown by ImplementationTracker on the homepage. No durations here: the go-live
 * date depends on departments and data, and is agreed with each hospital (see src/data/faqs.js).
 */
export const IMPLEMENTATION_STAGES = [
  {
    id: "audit",
    icon: ClipboardCheck,
    title: "Workflow Audit & Demo",
    summary: "Modules, bed count & department flow mapped",
    bitots: [
      "Demo with your departments, on a call or at the hospital",
      "OPD, IPD, lab, radiology and pharmacy steps mapped desk by desk",
      "Modules, users and go-live date agreed before work starts",
    ],
    hospital: ["Department list and bed count", "How registration, billing and discharge run today", "One contact person for the project"],
  },
  {
    id: "setup",
    icon: Printer,
    title: "Hospital & Print Setup",
    summary: "UHID format, letterheads & 80mm thermal / A5 bill templates configured",
    bitots: [
      "UHID and bill number formats",
      "Letterheads for bills, reports and discharge summaries",
      "80mm thermal receipts and A5 bills tested on your printers",
    ],
    hospital: ["Logo, letterhead and GST details", "Samples of your current receipts and bills", "Printer models used at each counter"],
  },
  {
    id: "sync",
    icon: DatabaseZap,
    title: "ABDM, Lab & Tariff Sync",
    summary: "ABHA / HFR setup, test master & OPD/IPD rate lists imported",
    bitots: [
      "ABHA and Scan & Share set up against your HFR facility ID",
      "Lab test master with units and reference ranges",
      "OPD, IPD and procedure rate lists imported",
    ],
    hospital: ["HFR facility ID, or the documents to register", "Rate lists for OPD, IPD, lab and pharmacy", "Doctor list, with HPR IDs where available"],
  },
  {
    id: "training",
    icon: GraduationCap,
    title: "Hands-On Staff Training",
    summary: "Reception, doctors, nurses, lab & pharmacy trained on live screens",
    bitots: [
      "Separate sessions for reception, doctors, nurses, lab and pharmacy",
      "Practice on the same screens staff will use every day",
      "User logins with role-based access",
    ],
    hospital: ["Staff list with roles and shifts", "A time slot for each department", "One lead user per department"],
  },
  {
    id: "go-live",
    icon: Hospital,
    title: "Hospital Go-Live",
    summary: "Full daily operations running with priority on-site & remote support",
    bitots: [
      "Registration, billing, lab and pharmacy running on Bitots",
      "Priority support while your desks switch over",
      "Follow-up on phone and WhatsApp, with visits when needed",
    ],
    hospital: ["Currently admitted patients and opening balances", "Go-live date confirmed with every department", "Feedback from each desk in the first days"],
  },
];
