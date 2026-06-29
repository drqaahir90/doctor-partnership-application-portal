import { useI18n } from "../lib/i18n";
import { subscribeDoctors, type DoctorProfile } from "../lib/dataStore";
import { useEffect, useState } from "react";

interface Props {
  onApply: () => void;
}

export function Home({ onApply }: Props) {
  const { t } = useI18n();
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);

  useEffect(
    () =>
      subscribeDoctors((all) =>
        // Only show approved+visible doctors. Older records without `visible`
        // default to visible to remain backwards-compatible.
        setDoctors(all.filter((d) => d.visible !== false))
      ),
    []
  );

  return (
    <main>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-cream via-white to-cream" />
        <div
          aria-hidden
          className="absolute -top-20 -right-20 w-[420px] h-[420px] rounded-full bg-turquoise/10 blur-3xl -z-10"
        />
        <div
          aria-hidden
          className="absolute -bottom-32 -left-20 w-[460px] h-[460px] rounded-full bg-medblue/10 blur-3xl -z-10"
        />

        <div className="max-w-6xl mx-auto px-4 py-12 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-block bg-turquoise/15 text-turquoise-dark font-semibold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
              {t("heroBadge")}
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-extrabold text-navy leading-tight">
              {t("heroTitle")}
            </h1>
            <p className="mt-4 text-slate-600 text-base md:text-lg">{t("heroSub")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={onApply}
                className="bg-gradient-to-r from-medblue to-turquoise text-white font-semibold px-6 py-3 rounded-full shadow-lg shadow-medblue/20 hover:shadow-xl transition"
              >
                {t("heroCta")} →
              </button>
              <a
                href="#why"
                className="border border-medblue text-medblue font-semibold px-6 py-3 rounded-full hover:bg-medblue hover:text-white transition"
              >
                {t("heroLearn")}
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="card p-6 md:p-8 relative">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-medblue to-turquoise flex items-center justify-center text-white text-xl font-bold">
                  ＋
                </div>
                <div>
                  <div className="font-bold text-navy">Prime Health Consult</div>
                  <div className="text-xs text-slate-500">{t("tagline")}</div>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { icon: "❤", label: "Cardiology" },
                  { icon: "🧠", label: "Neurology" },
                  { icon: "🩺", label: "General Practice" },
                  { icon: "👶", label: "Pediatrics" },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="flex items-center justify-between bg-cream rounded-xl px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{s.icon}</span>
                      <span className="font-medium text-navy">{s.label}</span>
                    </div>
                    <span className="text-xs font-semibold text-turquoise-dark">
                      Online
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute -bottom-4 -right-4 hidden md:block bg-navy text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-lg">
              24/7 Telemedicine
            </div>
          </div>
        </div>
      </section>

      {/* WHY */}
      <section id="why" className="max-w-6xl mx-auto px-4 py-10 md:py-16">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
          {[
            { icon: "🌍", title: t("why1Title"), text: t("why1") },
            { icon: "🗓", title: t("why2Title"), text: t("why2") },
            { icon: "🔒", title: t("why3Title"), text: t("why3") },
          ].map((c) => (
            <div
              key={c.title}
              className="card p-6 hover:-translate-y-0.5 hover:shadow-lg transition"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-medblue/15 to-turquoise/15 flex items-center justify-center text-2xl">
                {c.icon}
              </div>
              <h3 className="mt-4 font-bold text-navy text-lg">{c.title}</h3>
              <p className="mt-1.5 text-slate-600 text-sm">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* APPROVED DOCTORS */}
      <section className="max-w-6xl mx-auto px-4 pb-6 md:pb-12">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-navy">
              {t("docsApprovedTitle")}
            </h2>
            <p className="text-slate-600 text-sm mt-1">{t("docsApprovedSub")}</p>
          </div>
        </div>
        {doctors.length === 0 ? (
          <div className="card p-8 text-center text-slate-500">{t("noDocs")}</div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
            {doctors.map((d) => (
              <div key={d.applicationId} className="card p-5">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-medblue to-turquoise text-white flex items-center justify-center font-bold text-xl">
                    {d.professionalName?.charAt(0) || d.fullName?.charAt(0) || "D"}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-navy truncate">
                      {d.professionalName || d.fullName}
                    </div>
                    <div className="text-xs text-turquoise-dark font-semibold">
                      {d.specialty}
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-600 line-clamp-3">
                  {d.biography}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {d.languages.slice(0, 4).map((l) => (
                    <span
                      key={l}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cream text-navy border border-slate-200"
                    >
                      {l}
                    </span>
                  ))}
                </div>
                <div className="mt-3 text-xs text-slate-500 flex items-center justify-between">
                  <span>📍 {d.country}</span>
                  <span>⏳ {d.experience}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CTA BAND */}
      <section className="max-w-6xl mx-auto px-4 pb-12">
        <div className="card p-8 md:p-10 bg-gradient-to-r from-medblue to-turquoise text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h3 className="text-xl md:text-2xl font-extrabold">{t("heroCta")}</h3>
            <p className="text-white/85 text-sm mt-1 max-w-xl">{t("sectionApplySub")}</p>
          </div>
          <button
            onClick={onApply}
            className="bg-white text-medblue font-bold px-6 py-3 rounded-full shadow hover:shadow-md transition"
          >
            {t("navApply")} →
          </button>
        </div>
      </section>
    </main>
  );
}
