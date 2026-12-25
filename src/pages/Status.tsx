import { useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";
import {
  getApplicationByApplicationId,
  type DoctorApplication,
} from "../lib/dataStore";

interface Props {
  initialId?: string;
  onApproved: (app: DoctorApplication) => void;
}

/**
 * Lets a returning doctor look up their application by ID and — if it has
 * been approved — be sent to the celebration page. For pending/rejected
 * statuses we show a compact status card.
 */
export function Status({ initialId, onApproved }: Props) {
  const { t } = useI18n();
  const [id, setId] = useState(initialId || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<DoctorApplication | null>(null);

  async function lookup(appId: string) {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const found = await getApplicationByApplicationId(appId.trim());
      if (!found) {
        setError(t("notFound"));
        return;
      }
      if (found.status === "approved") {
        onApproved(found);
        return;
      }
      setResult(found);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to check this application. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialId) lookup(initialId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId]);

  return (
    <main className="max-w-md mx-auto px-4 py-10 md:py-14">
      <div className="card p-6">
        <h1 className="text-xl font-extrabold text-navy">
          {t("statusCheckTitle")}
        </h1>
        <p className="text-sm text-slate-500 mt-1">{t("statusCheckSub")}</p>
        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (id.trim()) lookup(id);
          }}
        >
          <input
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder="PHC-XXXX-XXXX"
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono outline-none focus:ring-2 focus:ring-medblue/30"
          />
          <button
            disabled={loading || !id.trim()}
            className="px-4 py-2.5 rounded-xl bg-medblue text-white text-sm font-semibold hover:bg-medblue-dark disabled:opacity-60"
          >
            {loading ? "…" : t("checkStatus")}
          </button>
        </form>
        {error && (
          <p className="mt-3 text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">
            {error}
          </p>
        )}
        {result && (
          <div className="mt-4 p-4 bg-cream rounded-xl border border-slate-100">
            <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
              {t("statusLabel")}
            </div>
            <div className="mt-1 font-bold text-navy capitalize">
              {result.status.replace("_", " ")}
            </div>
            {result.fullName && (
              <div className="mt-2 text-sm text-slate-700">
                {result.professionalName || result.fullName}
                {result.specialty && (
                  <span className="text-slate-500"> · {result.specialty}</span>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
