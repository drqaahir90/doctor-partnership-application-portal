import { useEffect, useMemo, useState } from "react";
import { useI18n, translations, type Lang } from "../lib/i18n";
import {
  subscribeApplications,
  type DoctorApplication,
} from "../lib/dataStore";
import { WHATSAPP_NUMBER } from "./Apply";
import { Approved } from "./Approved";

interface Props {
  app: DoctorApplication;
  onHome: () => void;
}

export function Success({ app, onHome }: Props) {
  const { t, lang } = useI18n();
  // Keep the WhatsApp handoff in the language used when this application was submitted.
  const messageLang = ((app.language || app.agreementLanguage || lang) as Lang);
  const wt = (key: string) => translations[messageLang]?.[key] || translations.en[key] || key;
  const [redirected, setRedirected] = useState(false);
  const [liveApp, setLiveApp] = useState<DoctorApplication>(app);

  // Watch for admin approval in realtime — promote to the Approved page
  // automatically without requiring the doctor to refresh.
  useEffect(() => {
    const unsub = subscribeApplications((all) => {
      const fresh = all.find(
        (a) => a.applicationId === app.applicationId
      );
      if (fresh) setLiveApp(fresh);
    });
    return () => unsub();
  }, [app.applicationId]);

  if (liveApp.status === "approved") {
    return <Approved app={liveApp} onHome={onHome} />;
  }

  const waUrl = useMemo(() => {
    const lines = [
      `*Prime Health Consult — Doctor Partnership Application*`,
      ``,
      `${wt("waMessageReq")}`,
      ``,
      `*${wt("appIdLabel")}:* ${app.applicationId}`,
      `*${wt("fullName")}:* ${app.fullName}`,
      `*${wt("specialty")}:* ${app.specialty}`,
      `*${wt("country")}:* ${app.country}`,
      `*${wt("phone")}:* ${app.phone}`,
      ``,
      `${wt("waMessageDocs")}`,
      ``,
      `1) ${wt("doc1")}`,
      `2) ${wt("doc2")}`,
      `3) ${wt("doc3")}`,
      `4) ${wt("doc4")}`,
      `5) ${wt("doc5")}`,
      `6) ${wt("doc6")}`,
    ].join("\n");
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines)}`;
  }, [app, messageLang]);

  useEffect(() => {
    // Auto-redirect to WhatsApp after a small delay so the doctor sees confirmation.
    const id = window.setTimeout(() => {
      setRedirected(true);
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }, 1800);
    return () => window.clearTimeout(id);
  }, [waUrl]);

  return (
    <main className="max-w-2xl mx-auto px-4 py-10 md:py-16">
      <div className="card p-7 md:p-10 text-center">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-medblue to-turquoise text-white text-3xl mx-auto flex items-center justify-center shadow-lg">
          ✓
        </div>
        <h1 className="mt-5 text-2xl md:text-3xl font-extrabold text-navy">
          {t("successTitle")}
        </h1>
        <p className="mt-2 text-slate-600 text-sm">{t("successSub")}</p>

        <div className="mt-6 inline-flex flex-col items-center bg-cream rounded-2xl px-6 py-4 border border-slate-100">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            {t("yourAppId")}
          </span>
          <span className="text-lg font-bold text-navy mt-1 tracking-wider">
            {app.applicationId}
          </span>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-medblue">
          <span className="inline-block w-2 h-2 rounded-full bg-medblue animate-pulse" />
          {redirected ? t("openWhatsapp") : t("redirecting")}
        </div>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white font-bold px-6 py-3 rounded-full shadow-lg transition"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.5 3.5A11.4 11.4 0 0 0 12 0C5.4 0 .1 5.3.1 11.9c0 2.1.6 4.1 1.6 5.9L0 24l6.4-1.7a11.9 11.9 0 0 0 5.6 1.4h.1c6.5 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.1-3.5-8.3ZM12 21.4a9.4 9.4 0 0 1-4.8-1.3l-.3-.2-3.8 1 1-3.7-.2-.4a9.4 9.4 0 0 1-1.4-4.9c0-5.2 4.2-9.5 9.5-9.5a9.5 9.5 0 0 1 9.5 9.5c0 5.3-4.2 9.5-9.5 9.5Zm5.2-7.1c-.3-.1-1.7-.8-1.9-.9-.3-.1-.5-.1-.7.1l-1 1.2c-.2.2-.3.2-.6.1a7.7 7.7 0 0 1-2.3-1.4 8.6 8.6 0 0 1-1.6-2c-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5s0-.4 0-.5l-.9-2.1c-.2-.5-.5-.4-.7-.5h-.6c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.4 0 1.5 1 2.9 1.2 3.1.1.2 2.1 3.3 5.2 4.6 1.9.8 2.7.8 3.6.7.6-.1 1.7-.7 1.9-1.4.2-.6.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3Z" />
          </svg>
          {t("openWhatsapp")}
        </a>

        <div className="mt-7 text-left bg-white border border-slate-100 rounded-xl p-4">
          <h3 className="font-bold text-navy text-sm">{t("docsNeededTitle")}</h3>
          <ul className="mt-2 grid sm:grid-cols-2 gap-1.5 text-sm text-slate-700">
            {[t("doc1"), t("doc2"), t("doc3"), t("doc4"), t("doc5"), t("doc6")].map(
              (d, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-turquoise">●</span>
                  {d}
                </li>
              )
            )}
          </ul>
        </div>

        <button
          onClick={onHome}
          className="mt-6 text-sm font-semibold text-medblue hover:text-medblue-dark link-underline"
        >
          ← {t("backHome")}
        </button>
      </div>
    </main>
  );
}
