import { ArrowUpRight, Check, Clock3, IndianRupee, Sparkles } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import api, { getErrorMessage } from "../api/client";
import Button from "./Button";

function MatchRing({ score }) {
  return (
    <div className="relative grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#285b49 ${score}%, #e8eee8 ${score}% 100%)` }} aria-label={`${score}% match`}>
      <div className="grid h-[46px] w-[46px] place-items-center rounded-full bg-white text-sm font-extrabold text-ink">{score}%</div>
    </div>
  );
}

export default function RecommendationCard({ item, saved = false, onSaved, type = "scholarship" }) {
  const { t, i18n } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const amount = item.amount ?? item.max_amount;
  const [eligibility, setEligibility] = useState(null);
  const [checking, setChecking] = useState(false);

  async function saveScholarship() {
    if (saved || busy || type !== "scholarship") return;
    setBusy(true);
    setError("");
    try {
      await api.post("/applications", { scholarship_id: item.scholarship_id });
      onSaved?.(item.scholarship_id);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not save this opportunity."));
    } finally {
      setBusy(false);
    }
  }

  async function checkEligibility() {
    setChecking(true);
    setError("");
    try {
      const { data } = await api.get(`/scholarships/${item.scholarship_id}/eligibility`, {
        params: { language: i18n.language === "hi" ? "hi" : "en" }
      });
      setEligibility(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Eligibility couldn't be checked."));
    } finally {
      setChecking(false);
    }
  }

  return (
    <article className="flex h-full flex-col rounded-3xl border border-ink/[0.07] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className={`mb-3 inline-flex rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide ${type === "loan" ? "bg-blue-50 text-blue-700" : item.eligible ? "bg-leaf/35 text-forest" : "bg-amber-50 text-amber-800"}`}>
            {type === "loan" ? t("card.loan") : item.eligible ? t("card.eligible") : t("card.almost")}
          </span>
          <h3 className="font-display text-lg font-extrabold leading-snug text-ink">{item.title ?? item.scheme_name}</h3>
          <p className="mt-1 text-sm text-muted">{item.provider ?? item.bank}</p>
        </div>
        {type !== "loan" && <MatchRing score={item.match_score ?? 0} />}
      </div>

      <div className="my-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-ink/[0.07] py-3 text-sm">
        <span className="inline-flex items-center gap-1 font-bold text-ink">{amount == null && type === "loan" ? t("card.varies") : <><IndianRupee size={16} />{Number(amount ?? 0).toLocaleString("en-IN")}</>}</span>
        {type === "loan" && item.interest_rate != null && <span className="text-muted">{item.interest_rate}% interest</span>}
        <span className={`inline-flex items-center gap-1 text-xs font-bold ${item.days_left != null && item.days_left <= 7 ? "text-orange-700" : "text-muted"}`}><Clock3 size={14} />{type === "loan" ? t("card.checkLender") : item.days_left === 0 ? t("card.closesToday") : item.days_left === 1 ? t("card.oneDay") : item.days_left == null ? t("card.noDeadline") : t("card.daysLeft", { count: item.days_left })}</span>
      </div>

      {type === "scholarship" ? (
        <div className="mb-4 flex-1 rounded-2xl bg-cream p-4">
          <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-forest"><Sparkles size={14} /> {t("card.why")}</p>
          <p className="text-sm leading-relaxed text-ink/80">{item.why_it_fits || item.description}</p>
          {item.almost_eligible && item.missing_or_failed?.length > 0 && (
            <div className="mt-3 border-t border-ink/10 pt-3">
              <p className="mb-1 text-xs font-bold text-amber-800">{t("card.missing")}</p>
              <ul className="space-y-1 text-xs text-ink/75">{item.missing_or_failed.map((point) => <li key={point}>• {point}</li>)}</ul>
            </div>
          )}
        </div>
      ) : (
        <p className="mb-4 flex-1 text-sm leading-relaxed text-muted">{item.eligibility_notes}</p>
      )}

      <div className="flex flex-wrap gap-2">
        {type === "scholarship" && <Button variant={saved ? "secondary" : "primary"} onClick={saveScholarship} disabled={busy || saved} className="flex-1">
          {saved ? <><Check size={16} /> {t("card.saved")}</> : busy ? t("card.saving") : t("card.save")}
        </Button>}
        {type === "scholarship" && <Button variant="secondary" onClick={checkEligibility} disabled={checking}>{checking ? t("eligibility.checking") : t("eligibility.check")}</Button>}
        {item.apply_url && <a className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-ink/15 px-4 text-sm font-bold text-ink transition hover:bg-ink/5" href={item.apply_url} target="_blank" rel="noreferrer">
          {t("card.official")} <ArrowUpRight size={15} />
        </a>}
      </div>
      {error && <p className="mt-2 text-xs text-red-600" role="alert">{error}</p>}
      {eligibility && <div className="mt-4 rounded-2xl border border-forest/10 bg-forest/5 p-4" role="status">
        <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-extrabold text-ink">{eligibility.summary}</p><p className="mt-1 text-xs text-forest">{eligibility.match_score}% {t("card.eligible")}</p></div><button onClick={() => setEligibility(null)} className="text-xs font-bold text-muted hover:text-ink">{t("common.close")}</button></div>
        <ul className="mt-3 space-y-1 text-xs text-ink/80">{eligibility.criteria.map((criterion) => <li key={criterion}>• {criterion}</li>)}</ul>
        {eligibility.missing_or_failed?.length > 0 && <p className="mt-3 text-xs text-amber-800">{t("eligibility.missing")}: {eligibility.missing_or_failed.join("; ")}</p>}
        {eligibility.required_documents?.length > 0 && <p className="mt-3 text-xs text-ink/75">{t("eligibility.documents")}: {eligibility.required_documents.join(", ")}</p>}
        <p className="mt-3 text-[11px] leading-relaxed text-muted">{eligibility.disclaimer}</p>
      </div>}
      <p className="mt-3 text-[11px] leading-relaxed text-muted">{t("card.verify")}</p>
    </article>
  );
}
