// Unified data layer that uses Firestore if configured, otherwise localStorage.
// This keeps the demo fully functional in preview environments while remaining
// production-ready when a real Firebase project is supplied.

import {
  collection,
  addDoc,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  setDoc,
  getDoc,
  Timestamp,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "./firebase";
import { OFFICIAL_WEBSITE_URL } from "./constants";

export type ApplicationStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "needs_info";

export interface DoctorApplication {
  id?: string;
  applicationId: string;
  fullName: string;
  professionalName: string;
  specialty: string;
  qualification: string;
  experience: string;
  country: string;
  phone: string;
  whatsapp: string;
  email: string;
  biography: string;
  languages: string[];
  services: string[];
  medicalLicense?: string;
  medicalCouncil?: string;
  signatureDataUrl: string;
  acceptedPolicies: boolean;
  acceptedAgreement: boolean;
  status: ApplicationStatus;
  adminNote?: string;
  submittedAt: number; // epoch ms
  language: string;

  // ----- Partnership Agreement (Step 1) -----
  agreementAccepted: boolean;
  agreementLanguage: string;
  agreementAcceptedAt: number; // epoch ms
  doctorSignature: string; // typed name OR drawn signature data URL
  doctorSignatureType: "typed" | "drawn";
  agreementChecks: {
    readUnderstood: boolean;
    agreePolicies: boolean;
    confirmAccurate: boolean;
  };

  // ----- Document Verification (Admin) -----
  documentsReceived: boolean;
  documentsReceivedAt?: number;
  documentsVerifiedBy?: string;
  documentsChecklist?: {
    professionalPhoto: boolean;
    medicalDegree: boolean;
    medicalLicense: boolean;
    certificates: boolean;
    cv: boolean;
    idOrPassport: boolean;
  };

  // ----- Approval audit -----
  approvedAt?: number;
  approvedBy?: string;
  profilePublished?: boolean;
  websiteUrl?: string;
}

export interface DoctorProfile {
  applicationId: string;
  fullName: string;
  professionalName: string;
  specialty: string;
  qualification: string;
  experience: string;
  country: string;
  biography: string;
  languages: string[];
  services: string[];
  approvedAt: number;
  approvedBy?: string;
  visible: boolean;
}

const LS_APPS = "phc_applications_v1";
const LS_DOCS = "phc_doctors_v1";

function loadLS<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}
function saveLS<T>(key: string, list: T[]) {
  localStorage.setItem(key, JSON.stringify(list));
}

// Generate unique short application IDs
export function generateApplicationId() {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `PHC-${ts}-${rnd}`;
}

// ---------------- Applications ----------------

export async function submitApplication(
  data: Omit<DoctorApplication, "id" | "submittedAt" | "status">
): Promise<DoctorApplication> {
  const record: DoctorApplication = {
    ...data,
    status: "pending",
    submittedAt: Date.now(),
  };

  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, "applications"), {
      ...record,
      submittedAt: serverTimestamp(),
    });
    return { ...record, id: ref.id };
  }

  // Local fallback
  const list = loadLS<DoctorApplication>(LS_APPS);
  const withId = { ...record, id: record.applicationId };
  list.unshift(withId);
  saveLS(LS_APPS, list);
  // Notify any listeners
  window.dispatchEvent(new CustomEvent("phc-apps-changed"));
  return withId;
}

export function subscribeApplications(
  cb: (apps: DoctorApplication[]) => void
): () => void {
  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, "applications"),
      orderBy("submittedAt", "desc")
    );
    return onSnapshot(q, (snap) => {
      const list: DoctorApplication[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const ts = data.submittedAt as Timestamp | number | undefined;
        const submittedAt =
          ts instanceof Timestamp
            ? ts.toMillis()
            : typeof ts === "number"
            ? ts
            : Date.now();
        return { id: d.id, ...(data as object), submittedAt } as DoctorApplication;
      });
      cb(list);
    });
  }
  const emit = () => cb(loadLS<DoctorApplication>(LS_APPS));
  emit();
  const handler = () => emit();
  window.addEventListener("phc-apps-changed", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("phc-apps-changed", handler);
    window.removeEventListener("storage", handler);
  };
}

export async function updateApplicationStatus(
  appId: string,
  status: ApplicationStatus,
  note?: string,
  adminId?: string
) {
  const extra: Record<string, unknown> = {};
  if (status === "approved") {
    extra.approvedAt = isFirebaseConfigured ? serverTimestamp() : Date.now();
    extra.approvedBy = adminId || "admin";
    extra.profilePublished = true;
    extra.websiteUrl = OFFICIAL_WEBSITE_URL;
  }
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, "applications", appId), {
      status,
      adminNote: note || "",
      ...extra,
    });
    return;
  }
  const list = loadLS<DoctorApplication>(LS_APPS);
  const idx = list.findIndex((a) => a.id === appId || a.applicationId === appId);
  if (idx >= 0) {
    list[idx] = {
      ...list[idx],
      status,
      adminNote: note || list[idx].adminNote,
      ...(status === "approved"
        ? {
            approvedAt: Date.now(),
            approvedBy: adminId || "admin",
            profilePublished: true,
            websiteUrl: OFFICIAL_WEBSITE_URL,
          }
        : {}),
    };
    saveLS(LS_APPS, list);
    window.dispatchEvent(new CustomEvent("phc-apps-changed"));
  }
}

// Sync state for the public profile (after admin approval).
//   "publishing" → approval recorded but the doctor profile is not yet
//                  present in the public `doctors` collection.
//   "published"  → doctor profile is live in `doctors` (and on the website).
//   "failed"     → still not published after several polling attempts.
export type ProfileSyncStatus = "publishing" | "published" | "failed";

export interface ProfileSyncResult {
  status: ProfileSyncStatus;
  profile: DoctorProfile | null;
  checkedAt: number;
}

// One-shot check: does a public profile already exist for this applicationId?
export async function checkDoctorProfilePublished(
  applicationId: string
): Promise<DoctorProfile | null> {
  if (isFirebaseConfigured && db) {
    try {
      const dsnap = await getDoc(doc(db, "doctors", applicationId));
      if (!dsnap.exists()) return null;
      const data = dsnap.data() as Record<string, unknown>;
      const ts = data.approvedAt as Timestamp | number | undefined;
      const approvedAt =
        ts instanceof Timestamp
          ? ts.toMillis()
          : typeof ts === "number"
          ? ts
          : Date.now();
      const profile: DoctorProfile = {
        applicationId,
        fullName: (data.fullName as string) || "",
        professionalName: (data.professionalName as string) || "",
        specialty: (data.specialty as string) || "",
        qualification: (data.qualification as string) || "",
        experience: (data.experience as string) || "",
        country: (data.country as string) || "",
        biography: (data.biography as string) || "",
        languages: (data.languages as string[]) || [],
        services: (data.services as string[]) || [],
        approvedAt,
        approvedBy: data.approvedBy as string | undefined,
        visible: data.visible !== false,
      };
      return profile.visible ? profile : null;
    } catch {
      return null;
    }
  }
  // Local fallback
  const list = loadLS<DoctorProfile>(LS_DOCS);
  const found = list.find((d) => d.applicationId === applicationId);
  return found && found.visible !== false ? found : null;
}

// Mark an application as having its public profile confirmed live.
// Safe to call repeatedly — no-op if already flagged.
export async function markProfilePublished(
  applicationId: string,
  appDocId?: string
) {
  if (isFirebaseConfigured && db) {
    try {
      const id = appDocId || applicationId;
      await updateDoc(doc(db, "applications", id), {
        profilePublished: true,
        websiteUrl: OFFICIAL_WEBSITE_URL,
      });
    } catch {
      // ignore — best-effort
    }
    return;
  }
  const list = loadLS<DoctorApplication>(LS_APPS);
  const idx = list.findIndex(
    (a) => a.applicationId === applicationId || a.id === appDocId
  );
  if (idx >= 0 && !list[idx].profilePublished) {
    list[idx] = {
      ...list[idx],
      profilePublished: true,
      websiteUrl: OFFICIAL_WEBSITE_URL,
    };
    saveLS(LS_APPS, list);
    window.dispatchEvent(new CustomEvent("phc-apps-changed"));
  }
}

// Public lookup by applicationId — returns the application or null.
export async function getApplicationByApplicationId(
  applicationId: string
): Promise<DoctorApplication | null> {
  if (isFirebaseConfigured && db) {
    try {
      // applications use auto-id; we search the LS first then Firestore.
      // To avoid a query on Firestore (free plan), we also store/keep a copy
      // under doctors/{applicationId} once approved. For pending statuses
      // we fall back to scanning a small snapshot via the realtime listener.
      // Here, do a lightweight getDoc on doctors/{id} as the optimistic path:
      const dref = doc(db, "doctors", applicationId);
      const dsnap = await getDoc(dref);
      if (dsnap.exists()) {
        const data = dsnap.data() as Record<string, unknown>;
        // Return a partial DoctorApplication-shaped object using doctor profile fields.
        return {
          applicationId,
          fullName: (data.fullName as string) || "",
          professionalName: (data.professionalName as string) || "",
          specialty: (data.specialty as string) || "",
          qualification: (data.qualification as string) || "",
          experience: (data.experience as string) || "",
          country: (data.country as string) || "",
          phone: "",
          whatsapp: "",
          email: "",
          biography: (data.biography as string) || "",
          languages: (data.languages as string[]) || [],
          services: (data.services as string[]) || [],
          signatureDataUrl: "",
          acceptedPolicies: true,
          acceptedAgreement: true,
          status: "approved",
          submittedAt: 0,
          language: "so",
          agreementAccepted: true,
          agreementLanguage: "so",
          agreementAcceptedAt: 0,
          doctorSignature: "",
          doctorSignatureType: "typed",
          agreementChecks: {
            readUnderstood: true,
            agreePolicies: true,
            confirmAccurate: true,
          },
          documentsReceived: true,
          profilePublished: true,
          websiteUrl: OFFICIAL_WEBSITE_URL,
          approvedAt:
            data.approvedAt instanceof Timestamp
              ? (data.approvedAt as Timestamp).toMillis()
              : (data.approvedAt as number | undefined),
          approvedBy: data.approvedBy as string | undefined,
        };
      }
    } catch {
      // ignore and fall back to local
    }
  }
  const list = loadLS<DoctorApplication>(LS_APPS);
  return list.find((a) => a.applicationId === applicationId) || null;
}

// ---------------- Document Verification ----------------

export interface DocumentsChecklist {
  professionalPhoto: boolean;
  medicalDegree: boolean;
  medicalLicense: boolean;
  certificates: boolean;
  cv: boolean;
  idOrPassport: boolean;
}

export async function updateDocumentVerification(
  appId: string,
  payload: {
    documentsReceived: boolean;
    documentsChecklist: DocumentsChecklist;
    adminId?: string;
  }
) {
  const data = {
    documentsReceived: payload.documentsReceived,
    documentsChecklist: payload.documentsChecklist,
    documentsReceivedAt: payload.documentsReceived
      ? isFirebaseConfigured
        ? serverTimestamp()
        : Date.now()
      : null,
    documentsVerifiedBy: payload.documentsReceived
      ? payload.adminId || "admin"
      : "",
  };
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, "applications", appId), data);
    return;
  }
  const list = loadLS<DoctorApplication>(LS_APPS);
  const idx = list.findIndex((a) => a.id === appId || a.applicationId === appId);
  if (idx >= 0) {
    list[idx] = {
      ...list[idx],
      documentsReceived: payload.documentsReceived,
      documentsChecklist: payload.documentsChecklist,
      documentsReceivedAt: payload.documentsReceived ? Date.now() : undefined,
      documentsVerifiedBy: payload.documentsReceived
        ? payload.adminId || "admin"
        : undefined,
    };
    saveLS(LS_APPS, list);
    window.dispatchEvent(new CustomEvent("phc-apps-changed"));
  }
}

// ---------------- Doctors (public profiles) ----------------

export async function createDoctorProfile(
  app: DoctorApplication,
  adminId?: string
) {
  const profile: DoctorProfile = {
    applicationId: app.applicationId,
    fullName: app.fullName,
    professionalName: app.professionalName,
    specialty: app.specialty,
    qualification: app.qualification,
    experience: app.experience,
    country: app.country,
    biography: app.biography,
    languages: app.languages,
    services: app.services,
    approvedAt: Date.now(),
    approvedBy: adminId || "admin",
    visible: true,
  };

  if (isFirebaseConfigured && db) {
    // Use applicationId as deterministic doc id to avoid duplicates
    await setDoc(doc(db, "doctors", app.applicationId), {
      ...profile,
      approvedAt: serverTimestamp(),
    });
    return profile;
  }

  const list = loadLS<DoctorProfile>(LS_DOCS);
  if (!list.find((d) => d.applicationId === profile.applicationId)) {
    list.unshift(profile);
    saveLS(LS_DOCS, list);
    window.dispatchEvent(new CustomEvent("phc-docs-changed"));
  }
  return profile;
}

export function subscribeDoctors(cb: (docs: DoctorProfile[]) => void) {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, "doctors"), orderBy("approvedAt", "desc"));
    return onSnapshot(q, (snap) => {
      const list: DoctorProfile[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const ts = data.approvedAt as Timestamp | number | undefined;
        const approvedAt =
          ts instanceof Timestamp
            ? ts.toMillis()
            : typeof ts === "number"
            ? ts
            : Date.now();
        return { ...(data as object), approvedAt } as DoctorProfile;
      });
      cb(list);
    });
  }
  const emit = () => cb(loadLS<DoctorProfile>(LS_DOCS));
  emit();
  const handler = () => emit();
  window.addEventListener("phc-docs-changed", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("phc-docs-changed", handler);
    window.removeEventListener("storage", handler);
  };
}

// ---------------- Admin auth (lightweight) ----------------
// In production use Firebase Auth + custom claims for admins.
// For the demo, allow a local admin via env-less constant.
export const DEMO_ADMIN_EMAIL = "admin@primehealth.consult";
export const DEMO_ADMIN_PASSWORD = "PrimeAdmin2025";

export async function checkIsAdmin(email: string): Promise<boolean> {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, "admins", email.toLowerCase()));
      return snap.exists();
    } catch {
      return false;
    }
  }
  return email.toLowerCase() === DEMO_ADMIN_EMAIL;
}
