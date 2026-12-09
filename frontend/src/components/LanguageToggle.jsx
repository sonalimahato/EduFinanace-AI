import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function LanguageToggle({ compact = false }) {
  const { i18n, t } = useTranslation();
  const nextLanguage = i18n.language === "hi" ? "en" : "hi";
  return (
    <button
      type="button"
      onClick={() => i18n.changeLanguage(nextLanguage)}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-ink/10 bg-white px-3 text-xs font-extrabold text-ink transition hover:border-forest/30 hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest ${compact ? "w-10 px-0" : ""}`}
      aria-label={`${t("nav.language")}: ${nextLanguage === "hi" ? t("common.hindi") : t("common.english")}`}
      title={nextLanguage === "hi" ? t("common.hindi") : t("common.english")}
    >
      <Languages size={15} />{!compact && (i18n.language === "hi" ? "हिन्दी" : "EN")}
    </button>
  );
}
