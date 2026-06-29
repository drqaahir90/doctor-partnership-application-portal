import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n, LANG_LABEL, type Lang } from "../lib/i18n";
import {
  SignaturePad,
  type SignaturePadHandle,
} from "../components/SignaturePad";
import { generateApplicationId } from "../lib/dataStore";

export interface AgreementResult {
  applicationId: string;
  agreementAccepted: true;
  agreementLanguage: Lang;
  agreementAcceptedAt: number; // epoch ms
  doctorSignature: string; // typed string OR drawn data URL
  doctorSignatureType: "typed" | "drawn";
  agreementChecks: {
    readUnderstood: boolean;
    agreePolicies: boolean;
    confirmAccurate: boolean;
  };
}

interface Props {
  onContinue: (result: AgreementResult) => void;
}

export function Agreement({ onContinue }: Props) {
  const { t, lang, setLang } = useI18n();

  const [scrolledEnd, setScrolledEnd] = useState(false);
  const [readUnderstood, setReadUnderstood] = useState(false);
  const [agreePolicies, setAgreePolicies] = useState(false);
  const [confirmAccurate, setConfirmAccurate] = useState(false);

  const [sigMode, setSigMode] = useState<"typed" | "drawn">("typed");
  const [typedName, setTypedName] = useState("");
  const [drawnEmpty, setDrawnEmpty] = useState(true);
  const [drawnData, setDrawnData] = useState("");
  const sigRef = useRef<SignaturePadHandle>(null);

  const scrollBoxRef = useRef<HTMLDivElement | null>(null);

  // Reset scroll-completion when language changes (new text to read)
  useEffect(() => {
    setScrolledEnd(false);
    if (scrollBoxRef.current) {
      scrollBoxRef.current.scrollTop = 0;
    }
  }, [lang]);

  function handleScroll() {
    const el = scrollBoxRef.current;
    if (!el) return;
    const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (remaining <= 16) setScrolledEnd(true);
  }

  // If the agreement text is short enough that there's no scroll, mark as done.
  useEffect(() => {
    const el = scrollBoxRef.current;
    if (!el) return;
    if (el.scrollHeight - el.clientHeight <= 4) {
      setScrolledEnd(true);
    }
  }, [lang]);

  const allChecksDone = readUnderstood && agreePolicies && confirmAccurate;
  const signatureDone =
    sigMode === "typed" ? typedName.trim().length >= 3 : !drawnEmpty;

  const canContinue = scrolledEnd && allChecksDone && signatureDone;

  const agreementText = useMemo(() => t("agreementBody"), [t, lang]);

  function handleContinue() {
    if (!canContinue) return;
    const signature =
      sigMode === "typed"
        ? typedName.trim()
        : sigRef.current?.toDataURL() || drawnData;
    onContinue({
      applicationId: generateApplicationId(),
      agreementAccepted: true,
      agreementLanguage: lang,
      agreementAcceptedAt: Date.now(),
      doctorSignature: signature,
      doctorSignatureType: sigMode,
      agreementChecks: {
        readUnderstood,
        agreePolicies,
        confirmAccurate,
      },
    });
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 md:py-12">
      {/* Step indicator: Step 1 of 2 */}
      <ol className="flex items-center justify-center gap-3 mb-6 text-xs font-semibold">
        <li className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-medblue text-white flex items-center justify-center">
            1
          </span>
          <span className="text-navy">{t("agreementStepTitle")}</span>
        </li>
        <span className="w-10 h-0.5 bg-slate-200" />
        <li className="flex items-center gap-2 opacity-60">
          <span className="w-7 h-7 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center">
            2
          </span>
          <span className="text-slate-500">{t("sectionApplyTitle")}</span>
        </li>
      </ol>

      <div className="text-center mb-6">
        <span className="inline-block bg-turquoise/15 text-turquoise-dark font-semibold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
          {t("heroBadge")}
        </span>
        <h1 className="mt-3 text-2xl md:text-3xl font-extrabold text-navy">
          {t("agreementStepTitle")}
        </h1>
        <p className="mt-2 text-slate-600 text-sm">{t("agreementStepSub")}</p>
      </div>

      <div className="card p-5 md:p-7 space-y-6">
        {/* Language picker */}
        <div>
          <label className="block text-xs font-semibold text-navy mb-2">
            {t("chooseLanguage")}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(LANG_LABEL) as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`px-3 py-2.5 rounded-xl border text-sm font-semibold transition ${
                  lang === l
                    ? "bg-medblue text-white border-medblue shadow"
                    : "bg-white text-navy border-slate-200 hover:border-medblue"
                }`}
              >
                {LANG_LABEL[l]}
              </button>
            ))}
          </div>
        </div>

        {/* Agreement scroll box */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-navy">
              {t("agreementTitle")}
            </h3>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                scrolledEnd
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {scrolledEnd ? t("scrolledComplete") : t("scrollToEnd")}
            </span>
          </div>
          <div
            ref={scrollBoxRef}
            onScroll={handleScroll}
            className="h-72 md:h-80 overflow-y-auto bg-cream border border-slate-200 rounded-xl p-4 text-sm leading-7 text-navy whitespace-pre-line"
            dir={lang === "ar" ? "rtl" : "ltr"}
          >
            {agreementText}
          </div>
          {/* Scroll progress hint */}
          <div className="mt-2 h-1 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r from-medblue to-turquoise transition-all ${
                scrolledEnd ? "w-full" : "w-1/3"
              }`}
            />
          </div>
        </div>

        {/* Mandatory checkboxes */}
        <div className="space-y-2.5">
          <Checkbox
            label={t("chkReadUnderstood")}
            checked={readUnderstood}
            onChange={setReadUnderstood}
            disabled={!scrolledEnd}
          />
          <Checkbox
            label={t("chkAgreePolicies")}
            checked={agreePolicies}
            onChange={setAgreePolicies}
            disabled={!scrolledEnd}
          />
          <Checkbox
            label={t("chkConfirmAccurate")}
            checked={confirmAccurate}
            onChange={setConfirmAccurate}
            disabled={!scrolledEnd}
          />
        </div>

        {/* Signature */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-bold text-navy">
              {t("signatureTitle")}
            </h4>
            <div className="bg-cream rounded-full p-1 border border-slate-200 flex">
              <button
                type="button"
                onClick={() => setSigMode("typed")}
                className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  sigMode === "typed"
                    ? "bg-medblue text-white"
                    : "text-navy"
                }`}
              >
                {t("typeSignature")}
              </button>
              <button
                type="button"
                onClick={() => setSigMode("drawn")}
                className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  sigMode === "drawn"
                    ? "bg-medblue text-white"
                    : "text-navy"
                }`}
              >
                {t("drawSignature")}
              </button>
            </div>
          </div>

          {sigMode === "typed" ? (
            <div>
              <input
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                placeholder={t("typeFullNameHere")}
                className="w-full px-3.5 py-3 rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-medblue/30 text-base"
              />
              {typedName.trim().length > 0 && (
                <div
                  className="mt-2 px-4 py-3 rounded-xl bg-white border border-dashed border-turquoise text-2xl text-navy"
                  style={{
                    fontFamily:
                      '"Brush Script MT", "Lucida Handwriting", cursive',
                  }}
                >
                  {typedName}
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-end mb-1">
                <button
                  type="button"
                  onClick={() => {
                    sigRef.current?.clear();
                    setDrawnEmpty(true);
                    setDrawnData("");
                  }}
                  className="text-xs font-semibold text-medblue hover:text-medblue-dark"
                >
                  {t("clear")}
                </button>
              </div>
              <SignaturePad
                ref={sigRef}
                onChange={(data, empty) => {
                  setDrawnEmpty(empty);
                  setDrawnData(data);
                }}
              />
              <p className="mt-1 text-xs text-slate-500">{t("signatureHint")}</p>
            </div>
          )}
        </div>

        {/* Continue */}
        <div className="pt-1">
          <button
            type="button"
            onClick={handleContinue}
            disabled={!canContinue}
            className="w-full bg-gradient-to-r from-medblue to-turquoise text-white font-bold px-6 py-3.5 rounded-full shadow hover:shadow-md transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {t("acceptContinue")} →
          </button>
          {!scrolledEnd && (
            <p className="mt-2 text-center text-xs text-amber-600">
              {t("scrollToEnd")}
            </p>
          )}
        </div>

        <p className="text-[11px] text-slate-500 bg-cream p-3 rounded-xl border border-slate-100">
          🔒 {t("privacyNote")}
        </p>
      </div>
    </main>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label
      className={`flex items-start gap-3 p-3 rounded-xl border ${
        disabled
          ? "border-slate-100 bg-slate-50 opacity-60 cursor-not-allowed"
          : checked
          ? "border-turquoise bg-turquoise/5 cursor-pointer"
          : "border-slate-200 bg-white cursor-pointer hover:border-medblue"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-4 h-4 accent-medblue"
      />
      <span className="text-sm text-navy">{label}</span>
    </label>
  );
}
