import { useState } from "react";
import { Logo } from "./Logo";
import { useI18n, LANG_LABEL, type Lang } from "../lib/i18n";

interface Props {
  current: "home" | "apply" | "admin";
  onNavigate: (r: "home" | "apply" | "admin") => void;
}

export function Navbar({ current, onNavigate }: Props) {
  const { t, lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);

  const NavBtn = ({
    r,
    label,
  }: {
    r: "home" | "apply" | "admin";
    label: string;
  }) => (
    <button
      onClick={() => {
        onNavigate(r);
        setOpen(false);
      }}
      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        current === r
          ? "bg-medblue/10 text-medblue"
          : "text-navy hover:text-medblue"
      }`}
    >
      {label}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <button onClick={() => onNavigate("home")} className="shrink-0">
          <Logo />
        </button>

        <nav className="hidden md:flex items-center gap-1">
          <NavBtn r="home" label={t("navHome")} />
          <NavBtn r="apply" label={t("navApply")} />
          <NavBtn r="admin" label={t("navAdmin")} />
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex bg-cream rounded-full p-1 border border-slate-200">
            {(Object.keys(LANG_LABEL) as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-3 py-1 text-xs font-semibold rounded-full transition ${
                  lang === l
                    ? "bg-medblue text-white shadow-sm"
                    : "text-navy hover:bg-white"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            onClick={() => onNavigate("apply")}
            className="hidden md:inline-flex bg-gradient-to-r from-medblue to-turquoise text-white text-sm font-semibold px-4 py-2 rounded-full shadow hover:shadow-md transition"
          >
            {t("heroCta")}
          </button>

          <button
            className="md:hidden p-2 rounded-lg hover:bg-cream"
            onClick={() => setOpen((v) => !v)}
            aria-label="menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 6h16M4 12h16M4 18h16"
                stroke="#0b2545"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-100 bg-white">
          <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-1">
            <NavBtn r="home" label={t("navHome")} />
            <NavBtn r="apply" label={t("navApply")} />
            <NavBtn r="admin" label={t("navAdmin")} />
            <div className="flex sm:hidden bg-cream rounded-full p-1 border border-slate-200 mt-2 w-fit">
              {(Object.keys(LANG_LABEL) as Lang[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-3 py-1 text-xs font-semibold rounded-full transition ${
                    lang === l
                      ? "bg-medblue text-white shadow-sm"
                      : "text-navy hover:bg-white"
                  }`}
                >
                  {LANG_LABEL[l]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
