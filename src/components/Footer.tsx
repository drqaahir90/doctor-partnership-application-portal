import { Logo } from "./Logo";
import { useI18n } from "../lib/i18n";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mt-16 bg-navy text-white">
      <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="bg-white/10 rounded-xl p-3 inline-block">
            <Logo />
          </div>
          <p className="mt-3 text-white/70 text-sm max-w-md">{t("tagline")}</p>
        </div>
        <div className="text-sm text-white/70">
          <p>WhatsApp: +62 851-2432-7946</p>
          <p className="mt-1">{t("poweredBy")}</p>
        </div>
      </div>
    </footer>
  );
}
