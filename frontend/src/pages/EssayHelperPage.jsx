import { Check, Copy, FilePenLine, Sparkles } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import api, { getErrorMessage } from "../api/client";
import Button from "../components/Button";

export default function EssayHelperPage() {
  const { t, i18n } = useTranslation();
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function review(event) {
    event.preventDefault();
    setError("");
    setResult(null);
    if (draft.trim().length < 80) {
      setError(t("essay.min"));
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post("/essay/review", { draft: draft.trim(), language: i18n.language === "hi" ? "hi" : "en" });
      setResult(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, t("essay.unavailable")));
    } finally {
      setBusy(false);
    }
  }

  async function copyVersion() {
    try {
      await navigator.clipboard.writeText(result.improved_version);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError(t("essay.clipboardUnavailable"));
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8"><p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.15em] text-forest"><Sparkles size={15} />{t("essay.eyebrow")}</p><h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t("essay.title")}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{t("essay.intro")}</p></div>
      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={review} className="rounded-3xl border border-ink/[0.07] bg-white p-5 shadow-sm sm:p-6">
          <label htmlFor="essay-draft" className="inline-flex items-center gap-2 font-display text-lg font-extrabold text-ink"><FilePenLine size={18} />{t("essay.draft")}</label>
          <p className="mt-2 text-xs leading-5 text-muted">{t("essay.note")}</p>
          <textarea id="essay-draft" className="form-control mt-4 min-h-[360px] resize-y leading-6" maxLength={20000} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={t("essay.placeholder")} />
          <div className="mt-2 flex justify-between text-[11px] text-muted"><span>{draft.trim().length}/20,000</span><span>{t("essay.minimumCount")}</span></div>
          {error && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
          <Button type="submit" className="mt-4 w-full" disabled={busy}>{busy ? t("essay.reviewing") : t("essay.review")} <Sparkles size={16} /></Button>
        </form>

        <section className="rounded-3xl border border-ink/[0.07] bg-white p-5 shadow-sm sm:p-6" aria-live="polite">
          {!result ? <div className="grid min-h-[460px] place-items-center text-center"><div><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-leaf/35 text-forest"><FilePenLine size={22} /></span><p className="mt-4 max-w-xs text-sm leading-6 text-muted">{t("essay.note")}</p></div></div> : <div>
            <div className="flex items-center justify-between gap-3"><h2 className="font-display text-xl font-extrabold text-ink">{t("essay.feedback")}</h2><Sparkles size={18} className="text-forest" /></div>
            <ul className="mt-4 space-y-3">{result.feedback.map((item, index) => <li key={`${index}-${item}`} className="flex gap-3 rounded-xl bg-cream p-3 text-sm leading-6 text-ink"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-leaf/50 text-xs font-extrabold text-forest">{index + 1}</span>{item}</li>)}</ul>
            <div className="mt-7 border-t border-ink/[0.07] pt-5"><div className="flex items-center justify-between gap-3"><h2 className="font-display text-lg font-extrabold text-ink">{t("essay.improved")}</h2><button onClick={copyVersion} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-ink/10 px-3 text-xs font-bold text-ink hover:bg-cream">{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? t("essay.copied") : t("essay.copy")}</button></div><p className="mt-3 whitespace-pre-wrap rounded-2xl bg-cream p-4 text-sm leading-7 text-ink">{result.improved_version}</p></div>
          </div>}
        </section>
      </div>
      <p className="mt-4 text-center text-xs text-muted">{t("essay.note")}</p>
    </div>
  );
}
