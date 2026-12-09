import { AlertCircle, ArrowRight, BarChart3, Calculator, CheckCircle2, IndianRupee } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api, { getErrorMessage } from "../api/client";
import ButtonLink from "../components/ButtonLink";
import { profileCompletion } from "../components/ProfileMeter";
import { calculateLoan, compareLoanWithScholarship } from "../utils/loanCalculator";

const initialInputs = { amount: 800000, annualRate: 10, tenureYears: 7, moratoriumMonths: 12, scholarshipAmount: 100000 };
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function Money({ value }) {
  return <>{currency.format(value || 0)}</>;
}

function CostBar({ title, result, t }) {
  const principalShare = result.totalPaid ? (result.originalPrincipal / result.totalPaid) * 100 : 0;
  const interestShare = 100 - principalShare;
  return (
    <div className="rounded-2xl bg-cream p-4">
      <div className="flex items-center justify-between gap-3"><p className="text-sm font-extrabold text-ink">{title}</p><p className="text-xs font-bold text-muted"><Money value={result.totalPaid} /></p></div>
      <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-white" role="img" aria-label={`${t("planner.principal")}: ${Math.round(principalShare)}%, ${t("planner.interest")}: ${Math.round(interestShare)}%`}>
        <div className="h-full bg-forest" style={{ width: `${principalShare}%` }} />
        <div className="h-full bg-leaf" style={{ width: `${interestShare}%` }} />
      </div>
      <div className="mt-3 flex justify-between text-xs text-muted"><span>{t("planner.principal")}: <Money value={result.originalPrincipal} /></span><span>{t("planner.interest")}: <Money value={result.totalInterest} /></span></div>
    </div>
  );
}

export default function LoanPlannerPage() {
  const { t } = useTranslation();
  const [inputs, setInputs] = useState(initialInputs);
  const [loans, setLoans] = useState([]);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showSchedule, setShowSchedule] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get("/loans"),
      api.get("/profiles/me").catch((requestError) => requestError.response?.status === 404 ? { data: null } : Promise.reject(requestError))
    ]).then(([loanResponse, profileResponse]) => {
      setLoans(loanResponse.data);
      setProfile(profileResponse.data);
    }).catch((requestError) => {
      setLoadError(getErrorMessage(requestError, "Loan data could not be loaded."));
    }).finally(() => setLoading(false));
  }, []);

  const calculation = useMemo(() => {
    try {
      const { amount, annualRate, tenureYears, moratoriumMonths, scholarshipAmount } = inputs;
      return {
        plan: calculateLoan({ amount: Number(amount), annualRate: Number(annualRate), tenureYears: Number(tenureYears), moratoriumMonths: Number(moratoriumMonths) }),
        comparison: compareLoanWithScholarship({ amount: Number(amount), annualRate: Number(annualRate), tenureYears: Number(tenureYears), moratoriumMonths: Number(moratoriumMonths), scholarshipAmount: Number(scholarshipAmount) }),
        error: ""
      };
    } catch (calculationError) {
      return { plan: null, comparison: null, error: calculationError.message };
    }
  }, [inputs]);

  function update(event) {
    setInputs((previous) => ({ ...previous, [event.target.name]: event.target.value }));
    setError("");
  }

  function selectLoan(loan) {
    setInputs((previous) => ({
      ...previous,
      annualRate: loan.interest_rate ?? previous.annualRate,
      amount: loan.max_amount == null ? previous.amount : Math.min(Number(previous.amount), loan.max_amount),
      moratoriumMonths: loan.moratorium_months ?? previous.moratoriumMonths
    }));
    setError("");
  }

  const fitReady = Boolean(profile?.education_level && profile?.state && profile?.family_income_annual != null);

  return (
    <div>
      <div className="mb-8">
        <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.15em] text-forest"><Calculator size={15} />{t("planner.eyebrow")}</p>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t("planner.title")}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{t("planner.intro")}</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[.8fr_1.2fr]">
        <section className="rounded-3xl border border-ink/[0.07] bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-display text-xl font-extrabold text-ink">{t("planner.title")}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            {[
              ["amount", "planner.amount", 10000, 100000000, 10000],
              ["annualRate", "planner.rate", 0, 30, 0.1],
              ["tenureYears", "planner.tenure", 1, 40, 1],
              ["moratoriumMonths", "planner.moratorium", 0, 120, 1],
              ["scholarshipAmount", "planner.scholarship", 0, 10000000, 10000]
            ].map(([name, label, min, max, step]) => <div key={name}>
              <label className="mb-2 block text-sm font-bold text-ink" htmlFor={name}>{t(label)}</label>
              <input className="form-control" id={name} name={name} type="number" min={min} max={max} step={step} value={inputs[name]} onChange={update} />
            </div>)}
          </div>
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900"><AlertCircle size={14} className="mr-1 inline" />{t("planner.capitalized")}</p>
          {calculation.error && <p className="mt-3 text-sm text-red-600" role="alert">{calculation.error}</p>}
        </section>

        <div className="space-y-5">
          {calculation.plan && <>
            <section className="rounded-3xl bg-forest p-5 text-white sm:p-6">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-leaf"><IndianRupee size={15} />{t("planner.emi")}</div>
              <p className="mt-2 font-display text-4xl font-extrabold tracking-tight"><Money value={calculation.plan.emi} /></p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/10 p-4"><p className="text-xs text-white/65">{t("planner.totalPayable")}</p><p className="mt-1 font-bold"><Money value={calculation.plan.totalPaid} /></p></div>
                <div className="rounded-2xl bg-white/10 p-4"><p className="text-xs text-white/65">{t("planner.totalInterest")}</p><p className="mt-1 font-bold"><Money value={calculation.plan.totalInterest} /></p></div>
              </div>
              {calculation.plan.moratoriumInterest > 0 && <p className="mt-3 text-xs text-white/70">{t("planner.moratoriumInterest")}: <Money value={calculation.plan.moratoriumInterest} /></p>}
            </section>

            <section className="rounded-3xl border border-ink/[0.07] bg-white p-5 sm:p-6">
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-extrabold text-ink"><BarChart3 size={18} />{t("planner.compare")}</h2>
              <div className="mt-4 space-y-3">
                <CostBar title={t("planner.before")} result={calculation.comparison.withoutScholarship} t={t} />
                <CostBar title={t("planner.after")} result={calculation.comparison.withScholarship} t={t} />
              </div>
              <p className="mt-4 rounded-xl bg-leaf/25 px-4 py-3 text-sm font-bold text-forest">{t("planner.saved")}: <Money value={calculation.comparison.totalCostSaved} /></p>
            </section>
          </>}
        </div>
      </div>

      {calculation.plan && <section className="mt-6 rounded-3xl border border-ink/[0.07] bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="font-display text-xl font-extrabold text-ink">{t("planner.schedule")}</h2><p className="mt-1 text-xs text-muted">{t("planner.scheduleSummary", { count: calculation.plan.schedule.length })} · {t("planner.totalPayable")}: <Money value={calculation.plan.totalPaid} /></p></div><button className="min-h-10 rounded-xl border border-ink/10 px-4 text-sm font-bold text-ink hover:bg-cream" onClick={() => setShowSchedule((value) => !value)}>{showSchedule ? t("common.close") : t("planner.schedule")}</button></div>
        {showSchedule && <div className="mt-4 max-h-96 overflow-auto rounded-2xl border border-ink/10">
          <table className="w-full min-w-[650px] text-left text-xs">
            <thead className="sticky top-0 bg-cream text-muted"><tr><th className="px-4 py-3">{t("planner.month")}</th><th className="px-4 py-3">{t("planner.phase")}</th><th className="px-4 py-3">{t("planner.payment")}</th><th className="px-4 py-3">{t("planner.principal")}</th><th className="px-4 py-3">{t("planner.interest")}</th><th className="px-4 py-3">{t("planner.balance")}</th></tr></thead>
            <tbody>{calculation.plan.schedule.map((row) => <tr key={row.month} className="border-t border-ink/[0.06]"><td className="px-4 py-2.5">{row.month}</td><td className="px-4 py-2.5">{row.phase === "Moratorium" ? t("planner.moratorium") : t("planner.schedule")}</td><td className="px-4 py-2.5"><Money value={row.payment} /></td><td className="px-4 py-2.5"><Money value={row.principal} /></td><td className="px-4 py-2.5"><Money value={row.interest} /></td><td className="px-4 py-2.5"><Money value={row.balance} /></td></tr>)}</tbody>
          </table>
        </div>}
      </section>}

      <section className="mt-8">
        <div className="mb-4"><h2 className="font-display text-xl font-extrabold text-ink">{t("planner.loans")}</h2><p className="mt-1 text-xs leading-5 text-muted">{t("planner.note")}</p></div>
        {loadError && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{loadError}</p>}
        {loading ? <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div className="h-36 animate-pulse rounded-2xl bg-white" key={item} />)}</div>
          : <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{loans.map((loan) => <article key={loan.id} className="rounded-2xl border border-ink/[0.07] bg-white p-4">
            <div className="flex items-start justify-between gap-3"><div><p className="text-[11px] font-extrabold uppercase tracking-wide text-muted">{loan.bank}</p><h3 className="mt-1 font-bold text-ink">{loan.scheme_name}</h3></div>{fitReady ? <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-leaf/40 px-2.5 py-1 text-[10px] font-extrabold text-forest"><CheckCircle2 size={12} />{t("planner.likely")}</span> : <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800">{t("planner.needsProfile")}</span>}</div>
            <p className="mt-3 line-clamp-2 text-xs leading-5 text-muted">{loan.eligibility_notes}</p>
            <div className="mt-3 flex items-center justify-between gap-2"><p className="text-xs font-semibold text-ink">{loan.interest_rate == null ? t("planner.noRate") : `${loan.interest_rate}% · `}{loan.max_amount == null ? "" : currency.format(loan.max_amount)}</p><button onClick={() => selectLoan(loan)} className="shrink-0 rounded-lg bg-forest/5 px-3 py-2 text-xs font-bold text-forest hover:bg-forest hover:text-white">{t("planner.selectLoan")} <ArrowRight size={13} className="inline" /></button></div>
          </article>)}</div>}
        <p className="mt-3 text-[11px] text-muted">{t("planner.note")}</p>
      </section>
    </div>
  );
}
