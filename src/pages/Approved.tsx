import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../lib/i18n";
import {
  checkDoctorProfilePublished,
  markProfilePublished,
  type DoctorApplication,
  type ProfileSyncStatus,
} from "../lib/dataStore";
import {
  OFFICIAL_WEBSITE_URL,
  PHC_WHATSAPP_NUMBER,
  buildPublicProfileUrl,
} from "../lib/constants";

interface Props {
  app: DoctorApplication;
  onHome: () => void;
}

// Polling configuration for profile-publish synchronization.
// We poll Firestore (the source of truth) every POLL_INTERVAL_MS for
// MAX_AUTO_POLLS attempts before showing the "still being published" message.
// Manual "Refresh Profile Status" presses are always available afterwards.
const POLL_INTERVAL_MS = 5000;
const MAX_AUTO_POLLS = 12; // 12 × 5s ≈ 1 minute of automatic polling

/**
 * Approval celebration page with public-profile synchronization.
 *
 * State machine:
 *   publishing → automatically polls Firestore for the published doctor profile
 *   published  → enables the "View My Public Profile" deep link
 *   failed     → polling timed out; shows refresh button + friendly message
 */
export function Approved({ app, onHome }: Props) {
  const { t } = useI18n();
  const [waSentAt, setWaSentAt] = useState<number | null>(null);

  // Initial sync status: if the app was already flagged as published in
  // Firestore we trust it immediately and verify in the background.
  const [syncStatus, setSyncStatus] = useState<ProfileSyncStatus>(
    app.profilePublished ? "published" : "publishing"
  );
  const [checking, setChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState<number | null>(null);
  const pollCountRef = useRef(0);
  const pollTimerRef = useRef<number | null>(null);

  // Build the doctor-facing WhatsApp confirmation message URL.
  const doctorWaUrl = useMemo(() => {
    const cleanWa = (app.whatsapp || "").replace(/[^0-9]/g, "");
    const target = cleanWa || PHC_WHATSAPP_NUMBER;
    const body = [
      t("waConfirmMessageBody"),
      "",
      `*${t("appIdLabel")}:* ${app.applicationId}`,
      `*${t("fullName")}:* ${app.fullName}`,
      `*${t("specialty")}:* ${app.specialty}`,
    ].join("\n");
    return `https://wa.me/${target}?text=${encodeURIComponent(body)}`;
  }, [app, t]);

  const profileUrl = useMemo(
    () => buildPublicProfileUrl(app.applicationId),
    [app.applicationId]
  );

  // Auto-send the WhatsApp confirmation exactly once per app/session.
  useEffect(() => {
    const flagKey = `phc_wa_confirm_sent_${app.applicationId}`;
    if (sessionStorage.getItem(flagKey)) return;
    const id = window.setTimeout(() => {
      window.open(doctorWaUrl, "_blank", "noopener,noreferrer");
      sessionStorage.setItem(flagKey, String(Date.now()));
      setWaSentAt(Date.now());
    }, 1500);
    return () => window.clearTimeout(id);
  }, [doctorWaUrl, app.applicationId]);

  /**
   * Check whether the doctor profile is live in `doctors/{applicationId}`.
   * Returns true on success so callers can stop polling.
   */
  const verifyPublished = useCallback(
    async (silent = false): Promise<boolean> => {
      if (!silent) setChecking(true);
      try {
        const profile = await checkDoctorProfilePublished(app.applicationId);
        setLastChecked(Date.now());
        if (profile) {
          setSyncStatus("published");
          // Best-effort: flip the application's profilePublished flag too,
          // so reloads & other clients see the published state immediately.
          if (!app.profilePublished) {
            void markProfilePublished(app.applicationId, app.id);
          }
          return true;
        }
        return false;
      } finally {
        if (!silent) setChecking(false);
      }
    },
    [app.applicationId, app.id, app.profilePublished]
  );

  // Auto-poll while publishing. Stops on success OR after MAX_AUTO_POLLS.
  useEffect(() => {
    if (syncStatus !== "publishing") return;

    let cancelled = false;
    const tick = async () => {
      if (cancelled) return;
      pollCountRef.current += 1;
      const ok = await verifyPublished(true);
      if (cancelled) return;
      if (ok) return; // verifyPublished already set "published"
      if (pollCountRef.current >= MAX_AUTO_POLLS) {
        setSyncStatus("failed");
        return;
      }
      pollTimerRef.current = window.setTimeout(tick, POLL_INTERVAL_MS);
    };

    // Kick off the first check shortly after mount.
    pollTimerRef.current = window.setTimeout(tick, 800);

    return () => {
      cancelled = true;
      if (pollTimerRef.current) window.clearTimeout(pollTimerRef.current);
    };
  }, [syncStatus, verifyPublished]);

  // Manual refresh — works in any state. If it succeeds, resumes "published".
  async function handleRefresh() {
    const ok = await verifyPublished(false);
    if (!ok && syncStatus === "publishing" && pollCountRef.current >= MAX_AUTO_POLLS) {
      setSyncStatus("failed");
    } else if (!ok && syncStatus === "failed") {
      // Reset the auto-poll budget so the user gets another minute of auto checks.
      pollCountRef.current = 0;
      setSyncStatus("publishing");
    }
  }

  /**
   * View My Public Profile.
   * - published → open the exact doctor profile deep link.
   * - publishing/failed → re-check first; if still not live, open the official
   *   website root as a graceful fallback.
   */
  async function openPublicProfile() {
    if (syncStatus === "published") {
      window.open(profileUrl, "_blank", "noopener,noreferrer");
      return;
    }
    const ok = await verifyPublished(false);
    if (ok) {
      window.open(profileUrl, "_blank", "noopener,noreferrer");
    } else {
      window.open(OFFICIAL_WEBSITE_URL, "_blank", "noopener,noreferrer");
    }
  }

  const isPublished = syncStatus === "published";
  const isPublishing = syncStatus === "publishing";
  const isFailed = syncStatus === "failed";

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 md:py-14">
      <div className="card overflow-hidden">
        {/* HERO */}
        <div className="relative bg-gradient-to-br from-medblue via-medblue to-turquoise text-white p-8 md:p-12 text-center">
          <div
            aria-hidden
            className="absolute -top-16 -right-16 w-72 h-72 rounded-full bg-white/10 blur-3xl"
          />
          <div
            aria-hidden
            className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-turquoise/30 blur-3xl"
          />

          <div className="relative">
            <div className="mx-auto w-20 h-20 rounded-full bg-white/15 border-2 border-white/40 flex items-center justify-center text-4xl shadow-lg backdrop-blur">
              ✓
            </div>
            <h1 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight">
              {t("approvedHeadline")}
            </h1>
            <p className="mt-3 text-white/90 text-lg md:text-xl font-semibold">
              {t("approvedSub")}
            </p>
            <p className="mt-2 text-white/90 text-base md:text-lg">
              {t("approvedWelcome")}
            </p>
            <p className="mt-4 text-white/85 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
              {t("approvedPublished")}
            </p>

            <div className="mt-6 inline-flex flex-col items-center bg-white/15 border border-white/30 backdrop-blur rounded-2xl px-6 py-3">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-white/80">
                {t("appIdLabel")}
              </span>
              <span className="text-base font-bold tracking-wider">
                {app.applicationId}
              </span>
            </div>

            {/* Dynamic sync status pill */}
            <div className="mt-5 flex justify-center">
              <SyncStatusPill status={syncStatus} t={t} />
            </div>
          </div>
        </div>

        {/* SYNC STATUS PANEL */}
        <div className="px-6 md:px-8 pt-6">
          {isPublishing && (
            <div className="rounded-2xl bg-medblue/5 border border-medblue/20 p-4 flex items-start gap-3">
              <Spinner />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-navy text-sm">
                  {t("profilePublishing")}
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  {t("profilePublishingHint")}
                </p>
                <ProgressBar />
              </div>
            </div>
          )}

          {isFailed && (
            <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-400 text-white text-base font-bold flex items-center justify-center shrink-0">
                !
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-amber-900 leading-relaxed">
                  {t("profilePublishFailed")}
                </p>
              </div>
            </div>
          )}

          {isPublished && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-500 text-white text-base font-bold flex items-center justify-center shrink-0">
                ✓
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-emerald-900 text-sm">
                  {t("profilePublished")}
                </div>
                <p className="text-[11px] text-emerald-800/80 mt-0.5 break-all">
                  {profileUrl}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ACTION BUTTONS */}
        <div className="p-6 md:p-8 grid sm:grid-cols-2 gap-4">
          <a
            href={OFFICIAL_WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-center justify-center text-center bg-gradient-to-br from-navy to-medblue text-white rounded-2xl p-6 shadow hover:shadow-xl hover:-translate-y-0.5 transition"
          >
            <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/30 flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition">
              🌐
            </div>
            <span className="text-base md:text-lg font-bold">
              {t("visitWebsite")}
            </span>
            <span className="text-[11px] text-white/70 mt-1 break-all">
              prime-health-consultation.pages.dev
            </span>
          </a>

          <button
            type="button"
            onClick={openPublicProfile}
            disabled={!isPublished && checking}
            aria-disabled={!isPublished}
            className={`group flex flex-col items-center justify-center text-center rounded-2xl p-6 shadow transition relative overflow-hidden ${
              isPublished
                ? "bg-gradient-to-br from-turquoise to-turquoise-dark text-white hover:shadow-xl hover:-translate-y-0.5"
                : "bg-slate-100 text-slate-400 cursor-not-allowed"
            }`}
            title={
              isPublished
                ? profileUrl
                : isPublishing
                ? t("profilePublishing")
                : t("profilePublishFailed")
            }
          >
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-3 transition ${
                isPublished
                  ? "bg-white/15 border border-white/30 group-hover:scale-110"
                  : "bg-slate-200 border border-slate-300"
              }`}
            >
              {isPublishing ? <SmallSpinner /> : "👤"}
            </div>
            <span className="text-base md:text-lg font-bold">
              {t("viewMyProfile")}
            </span>
            <span
              className={`text-[11px] mt-1 ${
                isPublished ? "text-white/85" : "text-slate-400"
              }`}
            >
              {isPublished
                ? app.professionalName || app.fullName
                : isPublishing
                ? t("profilePublishing")
                : t("profilePublishFailed").split(".")[0]}
            </span>
          </button>
        </div>

        {/* REFRESH PROFILE STATUS */}
        <div className="mx-6 md:mx-8 mb-2 flex items-center justify-between gap-3 flex-wrap">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={checking}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-medblue text-medblue text-sm font-semibold hover:bg-medblue hover:text-white transition disabled:opacity-60"
          >
            <svg
              className={`w-4 h-4 ${checking ? "animate-spin" : ""}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <path d="M3 3v6h6" />
            </svg>
            {checking ? t("checkingProfile") : t("refreshProfileStatus")}
          </button>
          {lastChecked && (
            <span className="text-[11px] text-slate-500">
              {t("lastChecked")}: {new Date(lastChecked).toLocaleTimeString()}
            </span>
          )}
        </div>

        {/* WHATSAPP CONFIRMATION */}
        <div className="mx-6 md:mx-8 my-5 p-4 rounded-2xl bg-[#25D366]/8 border border-[#25D366]/30 flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.5 3.5A11.4 11.4 0 0 0 12 0C5.4 0 .1 5.3.1 11.9c0 2.1.6 4.1 1.6 5.9L0 24l6.4-1.7a11.9 11.9 0 0 0 5.6 1.4h.1c6.5 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.1-3.5-8.3Z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-navy text-sm">
              {t("waConfirmTitle")}
            </div>
            <p className="text-xs text-slate-600 mt-0.5">{t("waConfirmSub")}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <a
                href={doctorWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setWaSentAt(Date.now())}
                className="text-xs font-semibold bg-[#25D366] hover:bg-[#1ebe5b] text-white px-3 py-1.5 rounded-full"
              >
                {t("sendConfirmAgain")}
              </a>
              {waSentAt && (
                <span className="text-[11px] text-emerald-700">
                  ✓ {new Date(waSentAt).toLocaleTimeString()}
                </span>
              )}
              <span className="text-[11px] text-slate-500 break-all">
                → {(app.whatsapp || "").trim() || "—"}
              </span>
            </div>
          </div>
        </div>

        {/* APPROVAL AUDIT */}
        {(app.approvedAt || app.approvedBy) && (
          <div className="mx-6 md:mx-8 mb-6 grid sm:grid-cols-2 gap-2 text-[11px] bg-emerald-50 border border-emerald-200 rounded-xl p-3">
            {app.approvedAt && (
              <div>
                <b className="text-emerald-800">{t("approvedAt")}:</b>{" "}
                {new Date(app.approvedAt).toLocaleString()}
              </div>
            )}
            {app.approvedBy && (
              <div>
                <b className="text-emerald-800">{t("approvedBy")}:</b>{" "}
                {app.approvedBy}
              </div>
            )}
            <div className="sm:col-span-2 break-all">
              <b className="text-emerald-800">Website:</b>{" "}
              <a
                href={app.websiteUrl || OFFICIAL_WEBSITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-medblue underline"
              >
                {app.websiteUrl || OFFICIAL_WEBSITE_URL}
              </a>
            </div>
          </div>
        )}

        <div className="px-6 md:px-8 pb-6 text-center">
          <button
            onClick={onHome}
            className="text-sm font-semibold text-medblue hover:text-medblue-dark link-underline"
          >
            ← {t("backHome")}
          </button>
        </div>
      </div>
    </main>
  );
}

/* ----------------------- Small presentational helpers ----------------------- */

function SyncStatusPill({
  status,
  t,
}: {
  status: ProfileSyncStatus;
  t: (k: string) => string;
}) {
  if (status === "published") {
    return (
      <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider bg-emerald-400/20 text-white border border-emerald-300/60 px-3 py-1.5 rounded-full">
        <span className="w-2 h-2 rounded-full bg-emerald-300 shadow-[0_0_0_4px_rgba(110,231,183,0.25)]" />
        {t("profilePublished")}
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider bg-amber-400/20 text-white border border-amber-300/60 px-3 py-1.5 rounded-full">
        <span className="w-2 h-2 rounded-full bg-amber-300" />
        {t("profilePublishing")}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider bg-white/15 text-white border border-white/30 px-3 py-1.5 rounded-full">
      <SmallSpinner />
      {t("profilePublishing")}
    </span>
  );
}

function Spinner() {
  return (
    <div className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-medblue/10">
      <svg
        className="w-5 h-5 animate-spin text-medblue"
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          className="opacity-90"
          fill="currentColor"
          d="M4 12a8 8 0 0 1 8-8v3a5 5 0 0 0-5 5H4z"
        />
      </svg>
    </div>
  );
}

function SmallSpinner() {
  return (
    <svg
      className="w-4 h-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8v3a5 5 0 0 0-5 5H4z"
      />
    </svg>
  );
}

function ProgressBar() {
  return (
    <div className="mt-2 h-1.5 rounded-full bg-medblue/10 overflow-hidden">
      <div
        className="h-full w-1/3 rounded-full bg-gradient-to-r from-medblue to-turquoise"
        style={{ animation: "phc-progress 1.6s ease-in-out infinite" }}
      />
      <style>
        {`@keyframes phc-progress {
            0%   { transform: translateX(-120%); }
            50%  { transform: translateX(40%); }
            100% { transform: translateX(220%); }
          }`}
      </style>
    </div>
  );
}
