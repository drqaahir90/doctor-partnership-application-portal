import { useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";
import {
  submitApplication,
  type DoctorApplication,
} from "../lib/dataStore";
import { TagInput } from "../components/TagInput";
import type { AgreementResult } from "./Agreement";

export const WHATSAPP_NUMBER = "6285124327946"; // +62 851-2432-7946

interface Props {
  agreement: AgreementResult;
  onSuccess: (app: DoctorApplication) => void;
  onBackToAgreement: () => void;
}

type Errors = Partial<Record<string, string>>;

const SPECIALTIES = [
  "General Practitioner",
  "Cardiology",
  "Dermatology",
  "Pediatrics",
  "Gynecology",
  "Psychiatry",
  "Neurology",
  "Orthopedics",
  "Internal Medicine",
  "Endocrinology",
  "Urology",
  "ENT",
];

export function Apply({ agreement, onSuccess, onBackToAgreement }: Props) {
  const { t, lang } = useI18n();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill fullName from typed signature, if available
  const initialFullName =
    agreement.doctorSignatureType === "typed" ? agreement.doctorSignature : "";

  const [form, setForm] = useState({
    fullName: initialFullName,
    professionalName: "",
    specialty: "",
    qualification: "",
    experience: "",
    country: "",
    phone: "",
    whatsapp: "",
    email: "",
    biography: "",
    languages: [] as string[],
    services: [] as string[],
    medicalLicense: "",
    medicalCouncil: "",
  });
  const [errors, setErrors] = useState<Errors>({});

  function update<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  const stepLabels = useMemo(
    () => [t("step1"), t("step2"), t("step3")],
    [t]
  );

  function validateStep(s: number): Errors {
    const e: Errors = {};
    const req = t("required");
    if (s === 0) {
      if (!form.fullName.trim()) e.fullName = req;
      if (!form.professionalName.trim()) e.professionalName = req;
      if (!form.country.trim()) e.country = req;
      if (!form.phone.trim()) e.phone = req;
      else if (!/^[+0-9 \-()]{6,}$/.test(form.phone)) e.phone = t("invalidPhone");
      if (!form.whatsapp.trim()) e.whatsapp = req;
      else if (!/^[+0-9 \-()]{6,}$/.test(form.whatsapp))
        e.whatsapp = t("invalidPhone");
      if (!form.email.trim()) e.email = req;
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        e.email = t("invalidEmail");
    } else if (s === 1) {
      if (!form.specialty.trim()) e.specialty = req;
      if (!form.qualification.trim()) e.qualification = req;
      if (!form.experience.trim()) e.experience = req;
      if (!form.biography.trim()) e.biography = req;
    } else if (s === 2) {
      if (form.languages.length === 0) e.languages = t("chooseAtLeastOne");
      if (form.services.length === 0) e.services = t("chooseAtLeastOne");
    }
    return e;
  }

  function goNext() {
    const e = validateStep(step);
    setErrors(e);
    if (Object.keys(e).length === 0) {
      setStep((s) => Math.min(s + 1, stepLabels.length - 1));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }
  function goBack() {
    if (step === 0) {
      onBackToAgreement();
      return;
    }
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit() {
    // Validate all steps once
    for (let s = 0; s < stepLabels.length; s++) {
      const e = validateStep(s);
      if (Object.keys(e).length > 0) {
        setErrors(e);
        setStep(s);
        return;
      }
    }
    setSubmitting(true);
    try {
      // Use signature from agreement (data URL if drawn; empty if typed)
      const signatureDataUrl =
        agreement.doctorSignatureType === "drawn"
          ? agreement.doctorSignature
          : "";

      const app = await submitApplication({
        applicationId: agreement.applicationId,
        fullName: form.fullName.trim(),
        professionalName: form.professionalName.trim(),
        specialty: form.specialty.trim(),
        qualification: form.qualification.trim(),
        experience: form.experience.trim(),
        country: form.country.trim(),
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim(),
        email: form.email.trim(),
        biography: form.biography.trim(),
        languages: form.languages,
        services: form.services,
        medicalLicense: form.medicalLicense.trim(),
        medicalCouncil: form.medicalCouncil.trim(),
        signatureDataUrl,
        acceptedPolicies: agreement.agreementChecks.agreePolicies,
        acceptedAgreement: agreement.agreementChecks.readUnderstood,
        language: lang,

        // Agreement step data
        agreementAccepted: agreement.agreementAccepted,
        agreementLanguage: agreement.agreementLanguage,
        agreementAcceptedAt: agreement.agreementAcceptedAt,
        doctorSignature: agreement.doctorSignature,
        doctorSignatureType: agreement.doctorSignatureType,
        agreementChecks: agreement.agreementChecks,

        // Document verification defaults
        documentsReceived: false,
        documentsChecklist: {
          professionalPhoto: false,
          medicalDegree: false,
          medicalLicense: false,
          certificates: false,
          cv: false,
          idOrPassport: false,
        },
      });
localStorage.setItem("phc_application_id", app.applicationId);
onSuccess(app);      
    } catch (err) {
      console.error(err);
      alert(`Submission failed: ${err instanceof Error ? err.message : String(err)}. Please try again.`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 md:py-12">
      {/* Two-step macro indicator */}
      <ol className="flex items-center justify-center gap-3 mb-6 text-xs font-semibold">
        <li className="flex items-center gap-2 opacity-80">
          <span className="w-7 h-7 rounded-full bg-turquoise text-white flex items-center justify-center">
            ✓
          </span>
          <span className="text-navy">{t("agreementStepTitle")}</span>
        </li>
        <span className="w-10 h-0.5 bg-turquoise" />
        <li className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-medblue text-white flex items-center justify-center">
            2
          </span>
          <span className="text-navy">{t("sectionApplyTitle")}</span>
        </li>
      </ol>

      <div className="mb-4 text-center">
        <h1 className="text-2xl md:text-3xl font-extrabold text-navy">
          {t("sectionApplyTitle")}
        </h1>
        <p className="mt-2 text-slate-600 text-sm">{t("sectionApplySub")}</p>
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200">
          ✓ {t("agreementSavedTitle")} —{" "}
          <span className="font-mono">{agreement.applicationId}</span>
        </div>
      </div>

      {/* Sub-stepper */}
      <ol className="flex items-center justify-between mb-6 gap-2">
        {stepLabels.map((label, i) => (
          <li key={label} className="flex-1 flex items-center gap-2 min-w-0">
            <div
              className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                i < step
                  ? "bg-turquoise text-white border-turquoise"
                  : i === step
                  ? "bg-medblue text-white border-medblue"
                  : "bg-white text-slate-400 border-slate-200"
              }`}
            >
              {i < step ? "✓" : i + 1}
            </div>
            <span
              className={`hidden sm:block text-xs font-semibold truncate ${
                i === step ? "text-navy" : "text-slate-500"
              }`}
            >
              {label}
            </span>
            {i < stepLabels.length - 1 && (
              <div
                className={`flex-1 h-0.5 ${
                  i < step ? "bg-turquoise" : "bg-slate-200"
                }`}
              />
            )}
          </li>
        ))}
      </ol>

      <div className="card p-5 md:p-8">
        {step === 0 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={t("fullName")} error={errors.fullName} required>
              <input
                className={inputClass}
                value={form.fullName}
                onChange={(e) => update("fullName", e.target.value)}
                autoFocus
              />
            </Field>
            <Field
              label={t("professionalName")}
              error={errors.professionalName}
              required
            >
              <input
                className={inputClass}
                value={form.professionalName}
                onChange={(e) => update("professionalName", e.target.value)}
              />
            </Field>
            <Field label={t("country")} error={errors.country} required>
              <input
                className={inputClass}
                placeholder={t("countryPlaceholder")}
                value={form.country}
                onChange={(e) => update("country", e.target.value)}
              />
            </Field>
            <Field label={t("email")} error={errors.email} required>
              <input
                type="email"
                className={inputClass}
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </Field>
            <Field label={t("phone")} error={errors.phone} required>
              <input
                className={inputClass}
                placeholder="+252 …"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
              />
            </Field>
            <Field label={t("whatsapp")} error={errors.whatsapp} required>
              <input
                className={inputClass}
                placeholder="+252 …"
                value={form.whatsapp}
                onChange={(e) => update("whatsapp", e.target.value)}
              />
            </Field>
          </div>
        )}

        {step === 1 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={t("specialty")} error={errors.specialty} required>
              <input
                list="specialties"
                className={inputClass}
                value={form.specialty}
                onChange={(e) => update("specialty", e.target.value)}
              />
              <datalist id="specialties">
                {SPECIALTIES.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </Field>
            <Field label={t("qualification")} error={errors.qualification} required>
              <input
                className={inputClass}
                placeholder="MBBS, MD, PhD…"
                value={form.qualification}
                onChange={(e) => update("qualification", e.target.value)}
              />
            </Field>
            <Field label={t("experience")} error={errors.experience} required>
              <input
                className={inputClass}
                placeholder="5+ years"
                value={form.experience}
                onChange={(e) => update("experience", e.target.value)}
              />
            </Field>
            <Field label={t("medicalLicense")}>
              <input
                className={inputClass}
                value={form.medicalLicense}
                onChange={(e) => update("medicalLicense", e.target.value)}
              />
            </Field>
            <Field label={t("medicalCouncil")}>
              <input
                className={inputClass}
                value={form.medicalCouncil}
                onChange={(e) => update("medicalCouncil", e.target.value)}
              />
            </Field>
            <Field
              label={t("biography")}
              error={errors.biography}
              required
              className="sm:col-span-2"
            >
              <textarea
                className={inputClass + " min-h-[110px] resize-y"}
                placeholder={t("biographyPlaceholder")}
                value={form.biography}
                onChange={(e) => update("biography", e.target.value)}
              />
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <Field label={t("languages")} error={errors.languages} required>
              <TagInput
                value={form.languages}
                onChange={(v) => update("languages", v)}
                suggestions={[
                  "Soomaali",
                  "English",
                  "العربية",
                  "Français",
                  "Kiswahili",
                ]}
              />
            </Field>
            <Field label={t("services")} error={errors.services} required>
              <TagInput
                value={form.services}
                onChange={(v) => update("services", v)}
                suggestions={[
                  "Online consultation",
                  "Follow-up care",
                  "Prescription review",
                  "Second opinion",
                  "Chronic disease care",
                ]}
              />
            </Field>

            <div className="text-xs text-slate-500 bg-cream p-3 rounded-xl border border-slate-100">
              🔒 {t("privacyNote")}
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex items-center justify-between gap-3 mt-7">
          <button
            type="button"
            onClick={goBack}
            className="px-5 py-2.5 rounded-full border border-slate-200 text-navy font-semibold text-sm hover:bg-cream"
          >
            ← {t("back")}
          </button>
          {step < stepLabels.length - 1 ? (
            <button
              type="button"
              onClick={goNext}
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-medblue to-turquoise text-white font-semibold text-sm shadow hover:shadow-md transition"
            >
              {t("next")} →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-medblue to-turquoise text-white font-semibold text-sm shadow hover:shadow-md transition disabled:opacity-60"
            >
              {submitting ? t("submitting") : t("submit")}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

const inputClass =
  "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-navy placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-medblue/30 focus:border-medblue transition";

function Field({
  label,
  error,
  required,
  children,
  className = "",
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="block text-xs font-semibold text-navy mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
