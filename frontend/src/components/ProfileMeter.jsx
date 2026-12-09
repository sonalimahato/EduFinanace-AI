import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

const fields = ["age", "state", "district", "education_level", "field_of_study", "marks_percentage", "family_income_annual", "category", "skills"];

export function profileCompletion(profile) {
  if (!profile) return 0;
  const complete = fields.filter((field) => {
    const value = profile[field];
    return Array.isArray(value) ? value.length > 0 : value !== null && value !== undefined && value !== "";
  }).length;
  return Math.round((complete / fields.length) * 100);
}

export default function ProfileMeter({ profile }) {
  const { t } = useTranslation();
  const percent = profileCompletion(profile);
  return (
    <Link to="/onboarding" className="group flex items-center gap-4 rounded-2xl border border-forest/10 bg-white p-4 transition hover:border-forest/30">
      <div className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#285b49 ${percent}%, #e8eee8 ${percent}% 100%)` }}>
        <div className="grid h-11 w-11 place-items-center rounded-full bg-white text-xs font-extrabold text-ink">{percent}%</div>
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-ink">{t("profile.title")}</p>
        <p className="mt-0.5 text-xs text-muted">{percent === 100 ? t("profile.done") : t("profile.incomplete")}</p>
      </div>
      <ArrowUpRight size={18} className="text-muted transition group-hover:text-forest" />
    </Link>
  );
}
