import { ArrowLeft, ArrowRight, Check, Compass, GraduationCap, Heart, Lightbulb, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api, { getErrorMessage } from "../api/client";
import Brand from "../components/Brand";
import Button from "../components/Button";
import Field from "../components/Field";
import LanguageToggle from "../components/LanguageToggle";
import SelectField from "../components/SelectField";
import { useAuth } from "../context/AuthContext";
import { profileCompletion } from "../components/ProfileMeter";

const initialProfile = {
  age: "", state: "", district: "", education_level: "", field_of_study: "",
  marks_percentage: "", family_income_annual: "", category: "", gender: "",
  disability_status: false, skills: []
};
const steps = [
  { name: "Personal", icon: Heart, title: "First, a little about you", note: "This helps us find opportunities that are right for your circumstances." },
  { name: "Education", icon: GraduationCap, title: "Where are you headed?", note: "Your studies help us surface funding in the right area." },
  { name: "Family income", icon: Wallet, title: "Let's talk about affordability", note: "Some opportunities are designed for students from lower-income families." },
  { name: "Skills", icon: Lightbulb, title: "What makes you, you?", note: "Add the skills and strengths you'd like us to know about." }
];
const states = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"];
const levels = ["Class 9", "Class 10", "Class 11", "Class 12", "Diploma", "Undergraduate", "Postgraduate"];
const fields = ["Engineering", "Medicine", "Science", "Arts", "Commerce", "Law", "Management", "Education", "Agriculture", "Technology", "Other"];

function profilePayload(profile) {
  return {
    ...profile,
    age: profile.age === "" ? null : Number(profile.age),
    marks_percentage: profile.marks_percentage === "" ? null : Number(profile.marks_percentage),
    family_income_annual: profile.family_income_annual === "" ? null : Number(profile.family_income_annual),
    skills: Array.isArray(profile.skills) ? profile.skills : []
  };
}

export default function OnboardingPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState(initialProfile);
  const [skillText, setSkillText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const current = steps[step];
  const stepNames = ["personal", "education", "income", "skills"];
  const titles = ["onboarding.titlePersonal", "onboarding.titleEducation", "onboarding.titleIncome", "onboarding.titleSkills"];
  const notes = ["onboarding.notePersonal", "onboarding.noteEducation", "onboarding.noteIncome", "onboarding.noteSkills"];
  const completion = useMemo(() => profileCompletion(profile), [profile]);

  useEffect(() => {
    if (location.state?.newRegistration) {
      setLoading(false);
      return;
    }
    api.get("/profiles/me")
      .then(({ data }) => {
        setProfile({ ...initialProfile, ...data, age: data.age ?? "", marks_percentage: data.marks_percentage ?? "", family_income_annual: data.family_income_annual ?? "" });
        setSkillText((data.skills ?? []).join(", "));
      })
      .catch((requestError) => {
        if (requestError.response?.status !== 404) setError(getErrorMessage(requestError, "Your profile couldn't be loaded."));
      })
      .finally(() => setLoading(false));
  }, [location.state?.newRegistration]);

  function setField(event) {
    const { name, value, type, checked } = event.target;
    setProfile((previous) => ({ ...previous, [name]: type === "checkbox" ? checked : value }));
  }

  async function saveProfile(redirect = false) {
    setSaving(true);
    setError("");
    try {
      const { data } = await api.put("/profiles/me", profilePayload(profile));
      setProfile({ ...initialProfile, ...data, age: data.age ?? "", marks_percentage: data.marks_percentage ?? "", family_income_annual: data.family_income_annual ?? "" });
      setSkillText((data.skills ?? []).join(", "));
      if (redirect) navigate("/dashboard", { replace: true, state: { welcome: true } });
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError, "We couldn't save your profile."));
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function nextStep() {
    if (step < steps.length - 1) {
      setStep((value) => value + 1);
      return;
    }
    const skills = skillText.split(",").map((skill) => skill.trim()).filter(Boolean);
    const updatedProfile = { ...profile, skills };
    setProfile(updatedProfile);
    setSaving(true);
    try {
      await api.put("/profiles/me", profilePayload(updatedProfile));
      navigate("/dashboard", { replace: true, state: { welcome: true } });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "We couldn't save your profile."));
    } finally {
      setSaving(false);
    }
  }

  async function skipForNow() {
    const saved = await saveProfile();
    if (saved) navigate("/dashboard", { replace: true });
  }

  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-muted">Getting your profile ready…</div>;
  const StepIcon = current.icon;
  return (
    <div className="min-h-screen bg-cream">
      <header className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8"><Brand /><div className="flex items-center gap-2"><LanguageToggle /><Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-ink"><ArrowLeft size={15} /> {t("onboarding.dashboard")}</Link></div></header>
      <main className="mx-auto max-w-3xl px-4 pb-14 pt-4 sm:px-8 sm:pt-8">
        <div className="mb-7 rounded-2xl border border-forest/10 bg-white p-4 sm:flex sm:items-center sm:gap-4 sm:p-5">
          <div className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#285b49 ${completion}%, #e8eee8 ${completion}% 100%)` }}><div className="grid h-11 w-11 place-items-center rounded-full bg-white text-xs font-extrabold text-ink">{completion}%</div></div>
          <div className="mt-3 sm:mt-0"><p className="font-bold text-ink">{t("onboarding.completion")}</p><p className="mt-1 text-xs leading-5 text-muted">{t("onboarding.completionHelp")}</p></div>
        </div>

        <section className="rounded-[2rem] border border-ink/[0.06] bg-white p-5 shadow-soft sm:p-9">
          <div className="flex items-start justify-between gap-5">
            <div><p className="text-xs font-extrabold uppercase tracking-[.14em] text-forest">{t("onboarding.step", { current: step + 1, name: t(`onboarding.${stepNames[step]}`) })}</p><h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{t(titles[step])}</h1><p className="mt-2 text-sm leading-6 text-muted">{t(notes[step])}</p></div>
            <span className="hidden h-12 w-12 shrink-0 place-items-center rounded-2xl bg-leaf/40 text-forest sm:grid"><StepIcon size={22} /></span>
          </div>
          <div className="mt-7 h-2 overflow-hidden rounded-full bg-cream" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={steps.length} aria-label={t("onboarding.step", { current: step + 1, name: t(`onboarding.${stepNames[step]}`) })}>
            <div className="h-full rounded-full bg-forest transition-all duration-300" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
          </div>

          <div className="mt-8">
            {step === 0 && <div className="grid gap-5 sm:grid-cols-2">
              <Field id="age" label={t("onboarding.age")} name="age" type="number" min="10" max="100" placeholder={t("onboarding.agePlaceholder")} value={profile.age} onChange={setField} />
              <SelectField id="state" label={t("onboarding.state")} name="state" options={states} value={profile.state} onChange={setField} />
              <Field id="district" label={t("onboarding.district")} name="district" placeholder={t("onboarding.districtPlaceholder")} value={profile.district} onChange={setField} />
              <SelectField id="category" label={t("onboarding.category")} name="category" options={[{ value: "General", label: t("onboarding.general") }, "OBC", "SC", "ST", "EWS"]} value={profile.category} onChange={setField} placeholder={t("onboarding.choose")} />
              <SelectField id="gender" label={t("onboarding.gender")} name="gender" options={[{ value: "Female", label: t("onboarding.female") }, { value: "Male", label: t("onboarding.male") }, { value: "Non-binary", label: t("onboarding.nonbinary") }, { value: "Prefer not to say", label: t("onboarding.preferNot") }]} value={profile.gender} onChange={setField} placeholder={t("onboarding.choose")} />
              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-ink/10 p-4 text-sm font-semibold text-ink"><input type="checkbox" name="disability_status" checked={Boolean(profile.disability_status)} onChange={setField} className="h-4 w-4 accent-forest" /> {t("onboarding.disability")}</label>
            </div>}
            {step === 1 && <div className="grid gap-5 sm:grid-cols-2">
              <SelectField id="education_level" label={t("onboarding.level")} name="education_level" options={levels.map((value, index) => ({ value, label: t(`onboarding.levelOptions.${index}`) }))} value={profile.education_level} onChange={setField} placeholder={t("onboarding.choose")} />
              <SelectField id="field_of_study" label={t("onboarding.field")} name="field_of_study" options={fields.map((value, index) => ({ value, label: t(`onboarding.fieldOptions.${index}`) }))} value={profile.field_of_study} onChange={setField} placeholder={t("onboarding.choose")} />
              <Field id="marks_percentage" label={t("onboarding.marks")} name="marks_percentage" type="number" min="0" max="100" step="0.01" placeholder={t("onboarding.marksPlaceholder")} value={profile.marks_percentage} onChange={setField} hint={t("onboarding.marksHint")} />
            </div>}
            {step === 2 && <div className="max-w-md">
              <label htmlFor="family_income_annual" className="mb-2 block text-sm font-bold text-ink">{t("onboarding.incomeLabel")}</label>
              <div className="relative"><span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted">₹</span><input id="family_income_annual" className="form-control pl-9" name="family_income_annual" type="number" min="0" step="1000" placeholder="e.g. 250000" value={profile.family_income_annual} onChange={setField} /></div>
              <p className="mt-2 text-xs leading-5 text-muted">{t("onboarding.incomeHint")}</p>
            </div>}
            {step === 3 && <div>
              <label htmlFor="skills" className="mb-2 block text-sm font-bold text-ink">{t("onboarding.skillsLabel")}</label>
              <textarea id="skills" className="form-control min-h-32 resize-y" placeholder={t("onboarding.skillsPlaceholder")} value={skillText} onChange={(event) => setSkillText(event.target.value)} />
              <p className="mt-2 text-xs text-muted">{t("onboarding.skillsHint")}</p>
              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-leaf/25 p-4 text-sm leading-6 text-ink"><Compass size={18} className="mt-1 shrink-0 text-forest" /><p>{t("onboarding.supportNote")}</p></div>
            </div>}
          </div>
          {error && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
          <div className="mt-9 flex flex-col-reverse justify-between gap-3 border-t border-ink/[0.07] pt-5 sm:flex-row sm:items-center">
            <div>{step > 0 ? <Button variant="ghost" onClick={() => setStep((value) => value - 1)}><ArrowLeft size={16} /> {t("onboarding.back")}</Button> : <button onClick={skipForNow} className="min-h-11 px-2 text-sm font-bold text-muted hover:text-ink" disabled={saving}>{t("onboarding.later")}</button>}</div>
            <Button onClick={nextStep} disabled={saving}>{saving ? t("onboarding.saving") : step === steps.length - 1 ? t("onboarding.finish") : t("onboarding.continue")} {!saving && (step === steps.length - 1 ? <Check size={16} /> : <ArrowRight size={16} />)}</Button>
          </div>
        </section>
        <p className="mt-5 text-center text-xs text-muted">{t("onboarding.signedIn", { email: user?.email })}</p>
      </main>
    </div>
  );
}
