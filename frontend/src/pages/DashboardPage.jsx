import { ArrowRight, BookOpen, Frown, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api, { getErrorMessage } from "../api/client";
import Button from "../components/Button";
import ButtonLink from "../components/ButtonLink";
import ProfileMeter, { profileCompletion } from "../components/ProfileMeter";
import RecommendationCard from "../components/RecommendationCard";

function SkeletonCard() {
  return <div className="animate-pulse rounded-3xl border border-ink/[0.07] bg-white p-6"><div className="h-5 w-28 rounded bg-cream" /><div className="mt-4 h-6 w-3/4 rounded bg-cream" /><div className="mt-2 h-4 w-1/2 rounded bg-cream" /><div className="my-5 h-12 rounded-xl bg-cream" /><div className="h-24 rounded-2xl bg-cream" /><div className="mt-4 h-11 rounded-xl bg-cream" /></div>;
}

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const [scholarships, setScholarships] = useState([]);
  const [loans, setLoans] = useState([]);
  const [profile, setProfile] = useState(null);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [amount, setAmount] = useState("all");
  const [deadline, setDeadline] = useState("all");
  const location = useLocation();

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [recommendationResponse, loanResponse, profileResponse, applicationResponse] = await Promise.all([
        api.get("/recommendations", { params: { language: i18n.language === "hi" ? "hi" : "en" } }),
        api.get("/loans"),
        api.get("/profiles/me").catch((requestError) => requestError.response?.status === 404 ? { data: null } : Promise.reject(requestError)),
        api.get("/applications")
      ]);
      setScholarships(recommendationResponse.data.recommendations ?? []);
      setLoans(loanResponse.data ?? []);
      setProfile(profileResponse.data);
      setSavedIds(new Set(applicationResponse.data.map((application) => application.scholarship_id)));
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Your opportunities couldn't be loaded."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [i18n.language]);

  const cards = useMemo(() => {
    const scholarshipCards = type === "loan" ? [] : scholarships.map((item) => ({ ...item, type: "scholarship", searchText: `${item.title} ${item.provider} ${item.description}` }));
    const loanCards = type === "scholarship" ? [] : loans.map((item) => ({ ...item, type: "loan", searchText: `${item.scheme_name} ${item.bank} ${item.eligibility_notes}` }));
    return [...scholarshipCards, ...loanCards].filter((item) => {
      if (search && !item.searchText.toLowerCase().includes(search.toLowerCase())) return false;
      const amountValue = item.amount ?? item.max_amount;
      if (amount !== "all" && (amountValue == null || amountValue > Number(amount))) return false;
      if (deadline === "7" && (item.type === "loan" || item.days_left == null || item.days_left > 7)) return false;
      if (deadline === "30" && (item.type === "loan" || item.days_left == null || item.days_left > 30)) return false;
      if (deadline === "has" && (item.type === "loan" || item.days_left == null)) return false;
      return true;
    });
  }, [scholarships, loans, type, search, amount, deadline]);

  return (
    <div>
      <div className="mb-8 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-end">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.15em] text-forest"><Sparkles size={14} /> {t("dashboard.eyebrow")}</p>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t("dashboard.title")}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{t("dashboard.intro")}</p>
        </div>
        <ProfileMeter profile={profile} />
      </div>

      {profileCompletion(profile) < 70 && <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-forest/10 bg-leaf/20 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="font-bold text-ink">{t("dashboard.improveTitle")}</p><p className="mt-1 text-xs text-muted">{t("dashboard.improveText")}</p></div>
        <ButtonLink to="/onboarding" className="min-h-10 self-start px-4 sm:self-auto">{t("dashboard.complete")} <ArrowRight size={15} /></ButtonLink>
      </div>}

      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-ink/[0.07] bg-white p-3 sm:flex-row sm:items-center sm:p-4">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search opportunities</span><Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="form-control border-transparent bg-cream pl-10 focus:border-forest" placeholder={t("dashboard.search")} value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <div className="grid grid-cols-3 gap-2 sm:flex">
          <label className="sr-only" htmlFor="type-filter">Opportunity type</label>
          <select id="type-filter" className="form-control min-w-0 bg-cream text-xs sm:w-36" value={type} onChange={(event) => setType(event.target.value)}><option value="all">{t("dashboard.allTypes")}</option><option value="scholarship">{t("dashboard.scholarships")}</option><option value="loan">{t("dashboard.loans")}</option></select>
          <label className="sr-only" htmlFor="amount-filter">Maximum award amount</label>
          <select id="amount-filter" className="form-control min-w-0 bg-cream text-xs sm:w-40" value={amount} onChange={(event) => setAmount(event.target.value)}><option value="all">{t("dashboard.anyAmount")}</option><option value="25000">Up to ₹25k</option><option value="50000">Up to ₹50k</option><option value="100000">Up to ₹1 lakh</option><option value="250000">Up to ₹2.5 lakh</option></select>
          <label className="sr-only" htmlFor="deadline-filter">Deadline filter</label>
          <select id="deadline-filter" className="form-control min-w-0 bg-cream text-xs sm:w-40" value={deadline} onChange={(event) => setDeadline(event.target.value)}><option value="all">{t("dashboard.deadline")}</option><option value="7">{t("dashboard.due7")}</option><option value="30">{t("dashboard.due30")}</option><option value="has">{t("dashboard.hasDeadline")}</option></select>
        </div>
      </div>

      {location.state?.welcome && <div className="mb-5 inline-flex items-center gap-2 rounded-xl bg-forest/5 px-4 py-3 text-sm font-semibold text-forest"><BookOpen size={16} /> {t("dashboard.welcome")}</div>}
      {error && <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between" role="alert"><p className="text-sm text-red-700">{t("dashboard.loadError")}: {error}</p><Button variant="secondary" onClick={load}>{t("common.retry")}</Button></div>}

      <div className="mb-4 flex items-center justify-between"><div><h2 className="font-display text-xl font-extrabold text-ink">{t("dashboard.heading")}</h2><p className="mt-1 text-xs text-muted">{loading ? t("dashboard.finding") : `${cards.length} ${t("dashboard.explore")}`}</p></div><SlidersHorizontal size={18} className="text-muted" /></div>
      {loading ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <SkeletonCard key={item} />)}</div> : cards.length === 0 ? <div className="rounded-3xl border border-dashed border-ink/15 bg-white px-5 py-14 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-cream text-muted"><Frown size={24} /></span>
        <h3 className="mt-4 font-display text-lg font-extrabold text-ink">{error ? t("dashboard.nothingAvailable") : t("dashboard.empty")}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{error ? t("dashboard.tryAgain") : t("dashboard.emptyText")}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2"><Button variant="secondary" onClick={() => { setSearch(""); setType("all"); setAmount("all"); setDeadline("all"); }}>{t("dashboard.clear")}</Button><ButtonLink to="/onboarding">{t("dashboard.updateProfile")}</ButtonLink></div>
      </div> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((item) => <RecommendationCard key={`${item.type}-${item.scholarship_id ?? item.id}`} item={item} type={item.type} saved={item.type === "scholarship" && savedIds.has(item.scholarship_id)} onSaved={(id) => setSavedIds((current) => new Set(current).add(id))} />)}
      </div>}
      {!loading && scholarships.length === 0 && !error && <div className="mt-6 rounded-2xl bg-white p-4 text-sm text-muted">{t("dashboard.noScholarships")}</div>}
    </div>
  );
}
