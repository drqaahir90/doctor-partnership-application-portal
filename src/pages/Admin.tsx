import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";
import {
  checkIsAdmin,
  createDoctorProfile,
  DEMO_ADMIN_PASSWORD,
  subscribeApplications,
  updateApplicationStatus,
  updateDocumentVerification,
  type ApplicationStatus,
  type DocumentsChecklist,
  type DoctorApplication,
} from "../lib/dataStore";
import {
  auth,
  isFirebaseConfigured,
  signInWithEmailAndPassword,
  signOut,
} from "../lib/firebase";

const ADMIN_SESSION = "phc_admin_session_v1";
const ADMIN_EMAIL_KEY = "phc_admin_email_v1";

export function Admin() {
  const { t } = useI18n();
  const [loggedIn, setLoggedIn] = useState(
    () => sessionStorage.getItem(ADMIN_SESSION) === "1"
  );
  const [adminEmail, setAdminEmail] = useState<string>(
    () => sessionStorage.getItem(ADMIN_EMAIL_KEY) || ""
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
   try {
  if (isFirebaseConfigured && auth) {
    await signInWithEmailAndPassword(auth, email, password);

    const ok = await checkIsAdmin(email);
    if (!ok) {
      await signOut(auth);
      throw new Error("not_admin");
    }
  } else {
    // Demo mode
    const ok = await checkIsAdmin(email);
    if (!ok || password !== DEMO_ADMIN_PASSWORD) {
      throw new Error("invalid_demo_login");
    }
  }

  sessionStorage.setItem(ADMIN_SESSION, "1");
  sessionStorage.setItem(ADMIN_EMAIL_KEY, email);
  setAdminEmail(email);
  setLoggedIn(true);

} catch (e: any) {
  console.error("Admin Login Error:", e);
  alert(
    "CODE: " + (e?.code || "NO_CODE") +
    "\nMESSAGE: " + (e?.message || e)
  );
  setError(e?.code || e?.message || t("invalidLogin"));

} finally {
  setBusy(false);
}
  }

  function handleLogout() {
    sessionStorage.removeItem(ADMIN_SESSION);
    sessionStorage.removeItem(ADMIN_EMAIL_KEY);
    if (isFirebaseConfigured && auth) signOut(auth);
    setLoggedIn(false);
    setAdminEmail("");
  }

  if (!loggedIn) {
    return (
      <main className="max-w-md mx-auto px-4 py-12">
        <div className="card p-7">
          <h1 className="text-xl font-extrabold text-navy">{t("adminLogin")}</h1>
          <p className="text-sm text-slate-500 mt-1">{t("adminTitle")}</p>
          <form onSubmit={handleLogin} className="mt-5 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">
                {t("adminEmail")}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-medblue/30"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">
                {t("adminPassword")}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-medblue/30"
              />
            </div>
            {error && (
              <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}
            <button
              disabled={busy}
              className="w-full bg-gradient-to-r from-medblue to-turquoise text-white font-semibold px-4 py-2.5 rounded-full shadow hover:shadow-md transition disabled:opacity-60"
            >
              {busy ? "…" : t("login")}
            </button>
          </form>
          {!isFirebaseConfigured && (
            <p className="mt-4 text-[11px] text-slate-500 bg-cream p-3 rounded-lg border border-slate-100">
              Demo admin: <b>admin@primehealth.consult</b> / <b>{DEMO_ADMIN_PASSWORD}</b>
            </p>
          )}
        </div>
      </main>
    );
  }

  return <Dashboard adminEmail={adminEmail || "admin"} onLogout={handleLogout} />;
}

function Dashboard({
  adminEmail,
  onLogout,
}: {
  adminEmail: string;
  onLogout: () => void;
}) {
  const { t } = useI18n();
  const [apps, setApps] = useState<DoctorApplication[]>([]);
  const [filter, setFilter] = useState<"all" | ApplicationStatus>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<DoctorApplication | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => subscribeApplications(setApps), []);

  // Keep the open modal in sync with realtime updates
  useEffect(() => {
    if (!selected) return;
    const fresh = apps.find(
      (a) =>
        (a.id && a.id === selected.id) ||
        a.applicationId === selected.applicationId
    );
    if (fresh && fresh !== selected) setSelected(fresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apps]);

  const counts = useMemo(() => {
    const c = { all: apps.length, pending: 0, approved: 0, rejected: 0, needs_info: 0 };
    apps.forEach((a) => {
      c[a.status] = (c[a.status] || 0) + 1;
    });
    return c;
  }, [apps]);

  const filtered = useMemo(() => {
    return apps.filter((a) => {
      if (filter !== "all" && a.status !== filter) return false;
      if (query) {
        const q = query.toLowerCase();
        return (
          a.fullName.toLowerCase().includes(q) ||
          a.professionalName.toLowerCase().includes(q) ||
          a.applicationId.toLowerCase().includes(q) ||
          a.specialty.toLowerCase().includes(q) ||
          a.country.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [apps, filter, query]);

  async function doAction(
    app: DoctorApplication,
    status: ApplicationStatus
  ) {
    // Hard guard: Approve requires documents to be marked received.
    if (status === "approved" && !app.documentsReceived) {
      return;
    }
    setActionBusy(true);
    try {
      await updateApplicationStatus(
        app.id || app.applicationId,
        status,
        note,
        adminEmail
      );
      if (status === "approved") {
        await createDoctorProfile(app, adminEmail);
      }
      setSelected(null);
      setNote("");
    } finally {
      setActionBusy(false);
    }
  }

  const filters: { key: "all" | ApplicationStatus; label: string }[] = [
    { key: "all", label: t("filterAll") },
    { key: "pending", label: t("filterPending") },
    { key: "approved", label: t("filterApproved") },
    { key: "rejected", label: t("filterRejected") },
    { key: "needs_info", label: t("filterNeedsInfo") },
  ];

  return (
    <main className="max-w-6xl mx-auto px-4 py-6 md:py-10">
      <div className="flex items-start md:items-center justify-between gap-3 flex-col md:flex-row mb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">{t("adminTitle")}</h1>
          <p className="text-sm text-slate-500">
            {apps.length} {apps.length === 1 ? "application" : "applications"}
          </p>
        </div>
        <button
          onClick={onLogout}
          className="px-4 py-2 rounded-full border border-slate-200 text-navy text-sm font-semibold hover:bg-cream"
        >
          {t("logout")}
        </button>
      </div>

      {/* Toolbar */}
      <div className="card p-3 md:p-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between mb-5">
        <input
          placeholder={t("search")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full md:w-72 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-medblue/30"
        />
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border ${
                filter === f.key
                  ? "bg-medblue text-white border-medblue"
                  : "bg-white text-navy border-slate-200 hover:border-medblue"
              }`}
            >
              {f.label}
              <span className="ml-1.5 opacity-70">
                ({counts[f.key as keyof typeof counts] ?? 0})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-slate-500">{t("noApps")}</div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((a) => (
            <div
              key={a.id || a.applicationId}
              className="card p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-3"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-medblue to-turquoise text-white flex items-center justify-center font-bold shrink-0">
                {a.fullName.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-navy">
                    {a.professionalName || a.fullName}
                  </span>
                  <StatusBadge status={a.status} />
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      a.documentsReceived
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                    title="Document verification status"
                  >
                    📎 {a.documentsReceived ? "Docs ✓" : "Docs ⌛"}
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {a.specialty} · {a.country} · {a.email}
                </div>
                <div className="text-[11px] text-slate-400 mt-1 font-mono">
                  {a.applicationId} ·{" "}
                  {new Date(a.submittedAt).toLocaleString()}
                </div>
              </div>
              <div className="flex gap-2 md:shrink-0">
                <button
                  onClick={() => {
                    setSelected(a);
                    setNote(a.adminNote || "");
                  }}
                  className="px-3 py-2 rounded-full bg-medblue text-white text-xs font-semibold hover:bg-medblue-dark"
                >
                  {t("viewDetails")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white w-full md:max-w-2xl md:rounded-2xl rounded-t-3xl max-h-[92vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-navy">
                  {selected.professionalName || selected.fullName}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  {selected.applicationId}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="w-9 h-9 rounded-full hover:bg-cream text-slate-500"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <DetailRow label={t("fullName")} value={selected.fullName} />
                <DetailRow label={t("specialty")} value={selected.specialty} />
                <DetailRow label={t("qualification")} value={selected.qualification} />
                <DetailRow label={t("experience")} value={selected.experience} />
                <DetailRow label={t("country")} value={selected.country} />
                <DetailRow label={t("phone")} value={selected.phone} />
                <DetailRow label={t("whatsapp")} value={selected.whatsapp} />
                <DetailRow label={t("email")} value={selected.email} />
                {selected.medicalLicense && (
                  <DetailRow
                    label={t("medicalLicense")}
                    value={selected.medicalLicense}
                  />
                )}
                {selected.medicalCouncil && (
                  <DetailRow
                    label={t("medicalCouncil")}
                    value={selected.medicalCouncil}
                  />
                )}
                <DetailRow
                  label={t("statusLabel")}
                  value={<StatusBadge status={selected.status} />}
                />
                <DetailRow
                  label={t("dateLabel")}
                  value={new Date(selected.submittedAt).toLocaleString()}
                />
              </div>

              <div>
                <div className="text-xs font-semibold text-navy mb-1">
                  {t("biography")}
                </div>
                <p className="text-sm text-slate-700 bg-cream rounded-xl p-3">
                  {selected.biography}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <TagsBlock label={t("languages")} items={selected.languages} />
                <TagsBlock label={t("services")} items={selected.services} />
              </div>

              {/* Signature shown: drawn image OR typed name */}
              <div>
                <div className="text-xs font-semibold text-navy mb-1">
                  {t("signatureTitle")}
                </div>
                {selected.doctorSignatureType === "drawn" &&
                (selected.doctorSignature || selected.signatureDataUrl) ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-2">
                    <img
                      src={
                        selected.doctorSignature || selected.signatureDataUrl
                      }
                      alt="signature"
                      className="max-h-32 mx-auto"
                    />
                  </div>
                ) : (
                  <div
                    className="bg-white border border-slate-200 rounded-xl p-3 text-2xl text-navy"
                    style={{
                      fontFamily:
                        '"Brush Script MT", "Lucida Handwriting", cursive',
                    }}
                  >
                    {selected.doctorSignature || "—"}
                  </div>
                )}
                {selected.agreementAccepted && (
                  <div className="mt-2 grid sm:grid-cols-2 gap-2 text-[11px] text-slate-500">
                    <div>
                      <b className="text-navy">Agreement language:</b>{" "}
                      {(selected.agreementLanguage || "").toUpperCase()}
                    </div>
                    <div>
                      <b className="text-navy">Agreement accepted:</b>{" "}
                      {selected.agreementAcceptedAt
                        ? new Date(
                            selected.agreementAcceptedAt
                          ).toLocaleString()
                        : "—"}
                    </div>
                  </div>
                )}
              </div>

              {/* DOCUMENT VERIFICATION */}
              <DocumentVerification
                app={selected}
                adminEmail={adminEmail}
              />

              {/* Approval audit */}
              {selected.status === "approved" && (
                <div className="grid sm:grid-cols-2 gap-2 text-xs bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  <div>
                    <b className="text-emerald-800">{t("approvedBy")}:</b>{" "}
                    {selected.approvedBy || "—"}
                  </div>
                  <div>
                    <b className="text-emerald-800">{t("approvedAt")}:</b>{" "}
                    {selected.approvedAt
                      ? new Date(selected.approvedAt).toLocaleString()
                      : "—"}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  {t("noteLabel")}
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t("enterNote")}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm min-h-[70px] outline-none focus:ring-2 focus:ring-medblue/30"
                />
              </div>

              {!selected.documentsReceived && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  ⚠ {t("approveDisabledHint")}
                </p>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  disabled={actionBusy || !selected.documentsReceived}
                  onClick={() => doAction(selected, "approved")}
                  title={
                    !selected.documentsReceived
                      ? t("approveDisabledHint")
                      : undefined
                  }
                  className="px-4 py-2 rounded-full bg-turquoise text-white text-sm font-semibold hover:bg-turquoise-dark disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ✓ {t("approve")}
                </button>
                <button
                  disabled={actionBusy}
                  onClick={() => doAction(selected, "rejected")}
                  className="px-4 py-2 rounded-full bg-red-500 text-white text-sm font-semibold hover:bg-red-600 disabled:opacity-60"
                >
                  ✕ {t("reject")}
                </button>
                <button
                  disabled={actionBusy}
                  onClick={() => doAction(selected, "needs_info")}
                  className="px-4 py-2 rounded-full bg-amber-500 text-white text-sm font-semibold hover:bg-amber-600 disabled:opacity-60"
                >
                  ⓘ {t("requestInfo")}
                </button>
                <a
                  href={`https://wa.me/${selected.whatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-full bg-[#25D366] text-white text-sm font-semibold hover:opacity-90"
                >
                  WhatsApp
                </a>
                <button
                  onClick={() => setSelected(null)}
                  className="ms-auto px-4 py-2 rounded-full border border-slate-200 text-navy text-sm font-semibold hover:bg-cream"
                >
                  {t("close")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const map: Record<ApplicationStatus, { bg: string; text: string; label: string }> = {
    pending: { bg: "bg-amber-100", text: "text-amber-700", label: "Pending" },
    approved: { bg: "bg-emerald-100", text: "text-emerald-700", label: "Approved" },
    rejected: { bg: "bg-red-100", text: "text-red-700", label: "Rejected" },
    needs_info: { bg: "bg-sky-100", text: "text-sky-700", label: "Needs info" },
  };
  const s = map[status];
  return (
    <span
      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${s.bg} ${s.text}`}
    >
      {s.label}
    </span>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="bg-cream rounded-xl px-3 py-2">
      <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">
        {label}
      </div>
      <div className="text-sm text-navy mt-0.5 break-words">{value}</div>
    </div>
  );
}

function TagsBlock({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <div className="text-xs font-semibold text-navy mb-1">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((i) => (
          <span
            key={i}
            className="text-[11px] font-semibold px-2 py-1 rounded-full bg-medblue/10 text-medblue"
          >
            {i}
          </span>
        ))}
      </div>
    </div>
  );
}

// -------------------- Document Verification --------------------

const DOC_KEYS: { key: keyof DocumentsChecklist; tKey: string }[] = [
  { key: "professionalPhoto", tKey: "doc1" },
  { key: "medicalDegree", tKey: "doc2" },
  { key: "medicalLicense", tKey: "doc3" },
  { key: "certificates", tKey: "doc4" },
  { key: "cv", tKey: "doc5" },
  { key: "idOrPassport", tKey: "doc6" },
];

function DocumentVerification({
  app,
  adminEmail,
}: {
  app: DoctorApplication;
  adminEmail: string;
}) {
  const { t } = useI18n();
  const initial: DocumentsChecklist = app.documentsChecklist || {
    professionalPhoto: false,
    medicalDegree: false,
    medicalLicense: false,
    certificates: false,
    cv: false,
    idOrPassport: false,
  };
  const [checklist, setChecklist] = useState<DocumentsChecklist>(initial);
  const [received, setReceived] = useState<boolean>(!!app.documentsReceived);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  // Reset when switching applications
  useEffect(() => {
    setChecklist(
      app.documentsChecklist || {
        professionalPhoto: false,
        medicalDegree: false,
        medicalLicense: false,
        certificates: false,
        cv: false,
        idOrPassport: false,
      }
    );
    setReceived(!!app.documentsReceived);
    setSavedAt(null);
  }, [app.applicationId]);

  const allChecked = DOC_KEYS.every((d) => checklist[d.key]);

  async function save(nextReceived: boolean, nextList: DocumentsChecklist) {
    setSaving(true);
    try {
      await updateDocumentVerification(app.id || app.applicationId, {
        documentsReceived: nextReceived,
        documentsChecklist: nextList,
        adminId: adminEmail,
      });
      setSavedAt(Date.now());
    } finally {
      setSaving(false);
    }
  }

  function toggleDoc(k: keyof DocumentsChecklist) {
    const next = { ...checklist, [k]: !checklist[k] };
    setChecklist(next);
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h4 className="text-sm font-bold text-navy">
            📎 {t("docVerificationTitle")}
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            {t("docVerificationSub")}
          </p>
        </div>
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
            received
              ? "bg-emerald-100 text-emerald-700"
              : "bg-amber-100 text-amber-700"
          }`}
        >
          {received ? "✓ " + t("docsReceivedYes") : t("docsReceivedNo")}
        </span>
      </div>

      <div className="mt-3 grid sm:grid-cols-2 gap-1.5">
        {DOC_KEYS.map((d) => (
          <label
            key={d.key}
            className={`flex items-center gap-2 p-2 rounded-lg border text-sm cursor-pointer ${
              checklist[d.key]
                ? "border-turquoise bg-turquoise/5 text-navy"
                : "border-slate-200 bg-white text-slate-700 hover:border-medblue"
            }`}
          >
            <input
              type="checkbox"
              checked={checklist[d.key]}
              onChange={() => toggleDoc(d.key)}
              className="w-4 h-4 accent-medblue"
            />
            {t(d.tKey)}
          </label>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2 flex-wrap">
        <button
          type="button"
          disabled={saving}
          onClick={() => {
            const next = !received;
            setReceived(next);
            save(next, checklist);
          }}
          className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
            received
              ? "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700"
              : "bg-white text-navy border-slate-300 hover:border-emerald-500"
          } disabled:opacity-60`}
        >
          {received ? "✓ " + t("docsReceivedYes") : "Mark documents received"}
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => save(received, checklist)}
          className="px-3 py-1.5 rounded-full text-xs font-semibold border border-slate-200 text-navy hover:bg-cream disabled:opacity-60"
        >
          {saving ? "…" : t("saveDocVerification")}
        </button>

        {allChecked && !received && (
          <span className="text-[11px] text-emerald-700">
            All items checked — click "Mark documents received" to enable Approve.
          </span>
        )}
        {savedAt && (
          <span className="text-[11px] text-slate-400">
            Saved {new Date(savedAt).toLocaleTimeString()}
          </span>
        )}
      </div>

      {app.documentsReceived && (
        <div className="mt-2 grid sm:grid-cols-2 gap-2 text-[11px] text-slate-500">
          <div>
            <b className="text-navy">{t("verifiedBy")}:</b>{" "}
            {app.documentsVerifiedBy || "—"}
          </div>
          <div>
            <b className="text-navy">{t("verifiedAt")}:</b>{" "}
            {app.documentsReceivedAt
              ? new Date(app.documentsReceivedAt).toLocaleString()
              : "—"}
          </div>
        </div>
      )}
    </div>
  );
}
