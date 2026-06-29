import { useCallback, useEffect, useMemo, useState } from "react";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { Home } from "./pages/Home";
import { Apply } from "./pages/Apply";
import { Success } from "./pages/Success";
import { Admin } from "./pages/Admin";
import { Agreement, type AgreementResult } from "./pages/Agreement";
import { Approved } from "./pages/Approved";
import { Status } from "./pages/Status";
import { I18nContext, RTL_LANGS, translations, type Lang } from "./lib/i18n";
import {
  auth,
  isFirebaseConfigured,
  onAuthStateChanged,
  signInAnonymously,
} from "./lib/firebase";
import {
  getApplicationByApplicationId,
  type DoctorApplication,
} from "./lib/dataStore";

type Route =
  | "home"
  | "agreement"
  | "apply"
  | "admin"
  | "success"
  | "status"
  | "approved";

const LANG_KEY = "phc_lang_v1";
const LAST_APPLICATION_KEY = "phc_last_application_id";
export default function App() {
  // Language
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = (localStorage.getItem(LANG_KEY) as Lang | null) || "so";
    return (["so", "en", "ar"] as Lang[]).includes(stored) ? stored : "so";
  });
  const setLang = useCallback((l: Lang) => {
    localStorage.setItem(LANG_KEY, l);
    setLangState(l);
  }, []);
  const dir: "ltr" | "rtl" = RTL_LANGS.includes(lang) ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const t = useCallback(
    (k: string) => translations[lang][k] || translations.en[k] || k,
    [lang]
  );

  // Routing via hash
  const [route, setRoute] = useState<Route>("home");
  const [successApp, setSuccessApp] = useState<DoctorApplication | null>(null);
  const [approvedApp, setApprovedApp] = useState<DoctorApplication | null>(
    null
  );
  const [statusId, setStatusId] = useState<string>("");
  const [agreement, setAgreement] = useState<AgreementResult | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("phc_last_application");
    if (!saved) return;

    try {
      const app: DoctorApplication = JSON.parse(saved);
      setSuccessApp(app);
    } catch {
      localStorage.removeItem("phc_last_application");
    }
  }, []);

  useEffect(() => {
    const sync = () => {
      const raw = window.location.hash.replace(/^#\/?/, "") || "home";
      const [base, param] = raw.split("/");
      if (base === "status") {
        setStatusId(param || "");
        setRoute("status");
        return;
      }
      if (base === "approved") {
        setStatusId(param || "");
        setRoute("approved");
        return;
      }
      if (
        ["home", "agreement", "apply", "admin", "success"].includes(base)
      ) {
        setRoute(base as Route);
        return;
      }
      setRoute("home");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const navigate = useCallback((r: Route) => {
    window.location.hash = r;
    setRoute(r);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // When landing on #approved/<id>, look up the application so we can render
  // the celebration page. Falls back to a status check if not found / not yet approved.
  useEffect(() => {
    if (route !== "approved") return;
    // Prefer the in-memory just-submitted app if it matches
    if (successApp && successApp.applicationId === statusId) {
      setApprovedApp(successApp);
      return;
    }
    if (!statusId) {
      setApprovedApp(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const found = await getApplicationByApplicationId(statusId);
      if (cancelled) return;
      setApprovedApp(found);
    })();
    return () => {
      cancelled = true;
    };
  }, [route, statusId, successApp]);

  // Anonymous Firebase auth so Firestore rules can require auth even for submitters.
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) signInAnonymously(auth!).catch(() => {});
    });
    return () => unsub();
  }, []);

  const i18nValue = useMemo(
    () => ({ lang, setLang, t, dir }),
    [lang, setLang, t, dir]
  );
  return (
    <I18nContext.Provider value={i18nValue}>
      <div dir={dir} className="min-h-screen flex flex-col">
        <Navbar
          current={
            route === "success" || route === "agreement"
              ? "apply"
              : (route as "home" | "apply" | "admin")
          }
          onNavigate={(r) => {
            // Apply now starts at the agreement step
            navigate(r === "apply" ? "agreement" : r);
          }}
        />

        <div className="flex-1">
          {route === "home" && (
            <Home onApply={() => navigate("agreement")} />
          )}
          {route === "agreement" && (
            <Agreement
              onContinue={(result) => {
                setAgreement(result);
                navigate("apply");
              }}
            />
          )}
          {route === "apply" && agreement && (
            <Apply
              agreement={agreement}
              onBackToAgreement={() => navigate("agreement")}
              onSuccess={(app) => {
                setSuccessApp(app);

                // Save the application locally so it persists after page refresh
                localStorage.setItem(
                  "phc_last_application",
                  JSON.stringify(app)
                );

                setAgreement(null);
                navigate("success");
              }}
            />
          )}
          {route === "apply" && !agreement && (
            // If the user lands on #apply directly, send them to start at agreement
            <Agreement
              onContinue={(result) => {
                setAgreement(result);
                navigate("apply");
              }}
            />
          )}
          {route === "success" && successApp && (
            <Success app={successApp} onHome={() => navigate("home")} />
          )}
          {route === "success" && !successApp && (
            <Home onApply={() => navigate("agreement")} />
          )}

          {route === "status" && (
            <Status
              initialId={statusId}
              onApproved={(app) => {
                setApprovedApp(app);
                window.location.hash = `approved/${app.applicationId}`;
              }}
            />
          )}

          {route === "approved" && approvedApp && (
            <Approved
              app={approvedApp}
              onHome={() => navigate("home")}
            />
          )}
          {route === "approved" && !approvedApp && (
            // Fallback: ask the doctor to look up their application id
            <Status
              initialId={statusId}
              onApproved={(app) => {
                setApprovedApp(app);
                window.location.hash = `approved/${app.applicationId}`;
              }}
            />
          )}

          {route === "admin" && <Admin />}
        </div>

        <Footer />
      </div>
    </I18nContext.Provider>
  );
}

