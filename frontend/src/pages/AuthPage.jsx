import { ArrowLeft, ArrowRight, LockKeyhole, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api, { getErrorMessage } from "../api/client";
import Brand from "../components/Brand";
import Button from "../components/Button";
import Field from "../components/Field";
import LanguageToggle from "../components/LanguageToggle";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode = "login" }) {
  const { t } = useTranslation();
  const isRegister = mode === "register";
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);
  const submitted = useRef(false);
  if (user && !submitted.current) return <Navigate to="/dashboard" replace />;

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setErrors((current) => ({ ...current, [event.target.name]: "" }));
  }

  async function submit(event) {
    event.preventDefault();
    setServerError("");
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = t("auth.validEmail");
    if (form.password.length < 8) nextErrors.password = t("auth.passwordLength");
    if (isRegister && form.password !== form.confirmPassword) nextErrors.confirmPassword = t("auth.passwordMatch");
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    submitted.current = true;
    setBusy(true);
    try {
      if (isRegister) await api.post("/auth/register", { email: form.email.trim(), password: form.password });
      await signIn("/auth/login", { email: form.email.trim(), password: form.password });
      let destination = isRegister ? "/onboarding" : location.state?.from?.pathname || "/dashboard";
      if (!isRegister && destination === "/dashboard") {
        try {
          await api.get("/profiles/me");
        } catch (profileError) {
          if (profileError.response?.status === 404) destination = "/onboarding";
        }
      }
      navigate(destination, {
        replace: true,
        state: isRegister ? { newRegistration: true } : undefined
      });
    } catch (error) {
      submitted.current = false;
      setServerError(getErrorMessage(error, "We couldn't sign you in. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-cream lg:grid-cols-[1fr_.85fr]">
      <section className="flex flex-col px-5 py-5 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between"><Brand /><div className="flex items-center gap-2"><LanguageToggle /><Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-ink"><ArrowLeft size={15} /> {t("auth.home")}</Link></div></div>
        <div className="mx-auto my-auto w-full max-w-md py-12">
          <div className="mb-8 grid h-12 w-12 place-items-center rounded-2xl bg-leaf/45 text-forest"><LockKeyhole size={22} /></div>
          <p className="text-xs font-extrabold uppercase tracking-[.15em] text-forest">{isRegister ? t("auth.registerEyebrow") : t("auth.loginEyebrow")}</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{isRegister ? t("auth.createTitle") : t("auth.loginTitle")}</h1>
          <p className="mt-3 text-sm leading-6 text-muted">{isRegister ? t("auth.createIntro") : t("auth.loginIntro")}</p>

          <form className="mt-8 space-y-5" onSubmit={submit} noValidate>
            <Field id="email" label={t("auth.email")} name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={update} error={errors.email} required />
            <Field id="password" label={t("auth.password")} name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} placeholder="At least 8 characters" value={form.password} onChange={update} error={errors.password} required minLength={8} />
            {isRegister && <Field id="confirmPassword" label={t("auth.confirm")} name="confirmPassword" type="password" autoComplete="new-password" placeholder="Enter your password again" value={form.confirmPassword} onChange={update} error={errors.confirmPassword} required />}
            {serverError && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{serverError}</p>}
            <Button type="submit" className="w-full" disabled={busy}>{busy ? "One moment…" : isRegister ? t("auth.create") : t("auth.submitLogin")} {!busy && <ArrowRight size={16} />}</Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted">{isRegister ? t("auth.existing") : t("auth.newUser")} <Link className="font-extrabold text-forest hover:underline" to={isRegister ? "/login" : "/register"}>{isRegister ? t("auth.submitLogin") : t("auth.createLink")}</Link></p>
        </div>
        <p className="text-center text-xs text-muted">Your information helps us personalize matches. It stays yours.</p>
      </section>
      <aside className="relative hidden overflow-hidden bg-forest p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-leaf/20 blur-3xl" />
        <div className="relative"><span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-extrabold text-leaf"><Sparkles size={14} /> {t("auth.asideTag")}</span></div>
        <div className="relative max-w-lg"><h2 className="font-display text-5xl font-extrabold leading-tight tracking-tight">{t("auth.asideTitle")}</h2><p className="mt-5 max-w-md leading-7 text-white/70">{t("auth.asideIntro")}</p><div className="mt-8 rounded-3xl bg-white p-6 text-ink"><p className="text-sm font-bold">{t("auth.asideCardTitle")}</p><p className="mt-2 text-sm leading-6 text-muted">{t("auth.asideCardText")}</p></div></div>
        <p className="relative text-xs text-white/55">{t("auth.asideFooter")}</p>
      </aside>
    </div>
  );
}
