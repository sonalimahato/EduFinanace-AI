import { ArrowDown, ArrowRight, BadgeCheck, BookOpenCheck, HeartHandshake, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Brand from "../components/Brand";
import ButtonLink from "../components/ButtonLink";
import LanguageToggle from "../components/LanguageToggle";
import { useAuth } from "../context/AuthContext";

export default function LandingPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const destination = user ? "/dashboard" : "/register";
  const steps = [
    ["01", t("landing.step1"), t("landing.stepText1")],
    ["02", t("landing.step2"), t("landing.stepText2")],
    ["03", t("landing.step3"), t("landing.stepText3")]
  ];
  return (
    <div className="min-h-screen overflow-hidden bg-cream">
      <header className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Brand />
        <div className="flex items-center gap-2">
          <LanguageToggle />
          {user ? <Link to="/dashboard" className="hidden text-sm font-bold text-ink sm:block">{t("landing.dashboard")}</Link> : <Link to="/login" className="hidden rounded-xl px-4 py-2.5 text-sm font-bold text-ink hover:bg-white sm:block">{t("auth.submitLogin")}</Link>}
          <ButtonLink to={destination} className="min-h-10 px-4">{t("landing.start")} <ArrowRight size={16} /></ButtonLink>
        </div>
      </header>

      <main>
        <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 sm:pb-28 sm:pt-20 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
          <div className="relative z-10">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-forest/10 bg-white px-4 py-2 text-xs font-extrabold text-forest"><Sparkles size={14} /> {t("landing.tagline")}</span>
            <h1 className="max-w-3xl font-display text-[2.8rem] font-extrabold leading-[1.07] tracking-[-0.05em] text-ink sm:text-6xl lg:text-[4.3rem]">{t("landing.title")}</h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">{t("landing.intro")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to={destination} className="w-full sm:w-auto">{t("landing.cta")} <ArrowRight size={17} /></ButtonLink>
              <a href="#how-it-works" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white px-5 text-sm font-bold text-ink hover:bg-cream">{t("landing.how")} <ArrowDown size={16} /></a>
            </div>
            <div className="mt-9 flex items-center gap-3 text-sm text-muted"><span className="grid h-8 w-8 place-items-center rounded-full bg-leaf/60 text-forest"><BadgeCheck size={17} /></span> {t("landing.free")}</div>
          </div>
          <div className="relative mx-auto w-full max-w-[520px]">
            <div className="absolute -left-7 top-6 h-24 w-24 rounded-full bg-leaf/60 blur-2xl" />
            <div className="absolute -bottom-8 -right-4 h-40 w-40 rounded-full bg-blue-100 blur-3xl" />
            <div className="relative rounded-[2rem] bg-forest p-5 text-white shadow-soft sm:p-8">
              <div className="mb-8 flex items-center justify-between">
                <div><p className="text-sm font-bold text-white/65">{t("landing.tagline")}</p><p className="mt-1 font-display text-xl font-extrabold">{t("landing.snapshot")}</p></div>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-leaf text-forest"><BookOpenCheck size={22} /></span>
              </div>
              <div className="space-y-3">
                <div className="rounded-2xl bg-white p-4 text-ink">
                  <div className="flex items-center justify-between"><span className="rounded-full bg-leaf/50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-forest">{t("landing.fit")}</span><span className="text-sm font-extrabold text-forest">92%</span></div>
                  <p className="mt-3 font-display font-extrabold">{t("landing.merit")}</p><p className="mt-1 text-xs text-muted">{t("landing.personalized")}</p>
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-cream"><div className="h-full w-[92%] rounded-full bg-forest" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/10 p-4"><p className="text-xs text-white/60">{t("landing.keep")}</p><p className="mt-1 font-bold">{t("landing.documents")}</p></div>
                  <div className="rounded-2xl bg-leaf p-4 text-forest"><p className="text-xs text-forest/65">{t("landing.guide")}</p><p className="mt-1 font-bold">{t("landing.advisor")}</p></div>
                </div>
              </div>
              <div className="mt-7 flex items-center gap-3 border-t border-white/15 pt-5 text-sm text-white/75"><HeartHandshake size={18} className="text-leaf" />{t("landing.ambition")}</div>
            </div>
          </div>
        </section>

        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
            <div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-forest">{t("landing.challenge")}</p><h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">{t("landing.problemTitle")}</h2></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <article className="rounded-3xl bg-cream p-6"><span className="text-2xl">🧭</span><h3 className="mt-4 font-display text-lg font-extrabold text-ink">{t("landing.challengeCard1")}</h3><p className="mt-2 text-sm leading-6 text-muted">{t("landing.challengeText1")}</p></article>
              <article className="rounded-3xl bg-leaf/30 p-6"><span className="text-2xl">💛</span><h3 className="mt-4 font-display text-lg font-extrabold text-ink">{t("landing.challengeCard2")}</h3><p className="mt-2 text-sm leading-6 text-muted">{t("landing.challengeText2")}</p></article>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-xl text-center"><p className="text-xs font-extrabold uppercase tracking-[.16em] text-forest">{t("landing.how")}</p><h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t("landing.stepsTitle")}</h2><p className="mt-4 text-muted">{t("landing.howIntro")}</p></div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map(([number, title, description]) => <article key={number} className="rounded-3xl border border-ink/[0.07] bg-white p-6 sm:p-8"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-leaf text-sm font-extrabold text-forest">{number}</span><h3 className="mt-7 font-display text-xl font-extrabold text-ink">{title}</h3><p className="mt-3 text-sm leading-6 text-muted">{description}</p></article>)}
          </div>
        </section>

        <section className="px-5 pb-16 sm:px-8 sm:pb-24">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-[2rem] bg-forest p-7 text-white sm:flex-row sm:items-center sm:p-12">
            <div><span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-leaf"><Sparkles size={14} /> {t("landing.future")}</span><h2 className="mt-3 max-w-xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t("landing.finalTitle")}</h2></div>
            <ButtonLink to={destination} className="shrink-0 bg-leaf text-forest hover:bg-white">{t("landing.startFree")} <ArrowRight size={17} /></ButtonLink>
          </div>
        </section>
      </main>
      <footer className="border-t border-ink/[0.07] bg-white px-5 py-6 text-center text-xs text-muted">EduFinance AI · {t("landing.footer")}</footer>
    </div>
  );
}
