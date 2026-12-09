import { Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import api, { getErrorMessage } from "../api/client";
import Button from "../components/Button";

const emptyForm = {
  title: "", provider: "", description: "", amount: "", min_marks: "",
  max_family_income: "", allowed_categories: "", allowed_states: "",
  education_levels: "", fields_of_study: "", deadline: "", apply_url: "",
  required_documents: ""
};
const arrayFields = ["allowed_categories", "allowed_states", "education_levels", "fields_of_study", "required_documents"];
const statuses = ["General", "OBC", "SC", "ST", "EWS"];

function splitList(value) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function toForm(scholarship) {
  return {
    ...emptyForm,
    ...scholarship,
    amount: scholarship.amount ?? "",
    min_marks: scholarship.min_marks ?? "",
    max_family_income: scholarship.max_family_income ?? "",
    deadline: scholarship.deadline ?? "",
    apply_url: scholarship.apply_url ?? "",
    allowed_categories: (scholarship.allowed_categories ?? []).join(", "),
    allowed_states: (scholarship.allowed_states ?? []).join(", "),
    education_levels: (scholarship.education_levels ?? []).join(", "),
    fields_of_study: (scholarship.fields_of_study ?? []).join(", "),
    required_documents: (scholarship.required_documents ?? []).join(", ")
  };
}

function toPayload(form) {
  const payload = {
    ...form,
    amount: Number(form.amount),
    min_marks: form.min_marks === "" ? null : Number(form.min_marks),
    max_family_income: form.max_family_income === "" ? null : Number(form.max_family_income),
    deadline: form.deadline || null,
    apply_url: form.apply_url || null
  };
  for (const field of arrayFields) payload[field] = splitList(form[field]);
  return payload;
}

export default function AdminPage() {
  const { t } = useTranslation();
  const [scholarships, setScholarships] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/scholarships");
      setScholarships(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Scholarships could not be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function startEdit(item) {
    setEditingId(item.id);
    setForm(toForm(item));
    setError("");
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const payload = toPayload(form);
      if (editingId) {
        await api.put(`/admin/scholarships/${editingId}`, payload);
      } else {
        await api.post("/admin/scholarships", payload);
      }
      setNotice(t("admin.saved"));
      resetForm();
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Scholarship could not be saved."));
    } finally {
      setBusy(false);
    }
  }

  async function deleteItem(item) {
    if (!window.confirm(t("admin.confirmDelete"))) return;
    setError("");
    setNotice("");
    try {
      await api.delete(`/admin/scholarships/${item.id}`);
      setNotice(t("admin.deleted"));
      setScholarships((items) => items.filter((scholarship) => scholarship.id !== item.id));
      if (editingId === item.id) resetForm();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Scholarship could not be deleted."));
    }
  }

  const textFields = [
    ["title", "admin.titleLabel"], ["provider", "admin.provider"],
    ["amount", "admin.amount"], ["min_marks", "admin.marks"],
    ["max_family_income", "admin.income"], ["deadline", "admin.deadline"],
    ["apply_url", "admin.url"], ["allowed_categories", "admin.categories"],
    ["allowed_states", "admin.states"], ["education_levels", "admin.levels"],
    ["fields_of_study", "admin.fields"], ["required_documents", "admin.documents"]
  ];

  return (
    <div>
      <div className="mb-7"><p className="text-xs font-extrabold uppercase tracking-[.15em] text-forest">{t("admin.eyebrow")}</p><h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t("admin.title")}</h1><p className="mt-2 text-sm text-muted">{t("admin.intro")}</p></div>
      {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
      {notice && <p className="mb-4 rounded-xl bg-leaf/30 px-4 py-3 text-sm text-forest" role="status">{notice}</p>}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,.9fr)]">
        <section className="rounded-3xl border border-ink/[0.07] bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-lg font-extrabold text-ink">{loading ? t("common.loading") : `${scholarships.length} ${t("dashboard.scholarships")}`}</h2><Button variant="secondary" onClick={resetForm}><Plus size={16} />{t("admin.add")}</Button></div>
          {loading ? <div className="py-12 text-center text-sm text-muted">{t("common.loading")}</div> : scholarships.length === 0 ? <p className="rounded-2xl bg-cream p-5 text-sm text-muted">{t("admin.empty")}</p> : <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
            {scholarships.map((item) => <article key={item.id} className="flex items-start gap-3 rounded-2xl bg-cream p-4">
              <div className="min-w-0 flex-1"><h3 className="font-bold text-ink">{item.title}</h3><p className="mt-1 text-xs text-muted">{item.provider} · ₹{Number(item.amount).toLocaleString("en-IN")}</p></div>
              <button onClick={() => startEdit(item)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-ink hover:text-forest" aria-label={`${t("common.edit")} ${item.title}`}><Pencil size={15} /></button>
              <button onClick={() => deleteItem(item)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-muted hover:text-red-600" aria-label={`${t("common.delete")} ${item.title}`}><Trash2 size={15} /></button>
            </article>)}
          </div>}
        </section>

        <form onSubmit={submit} className="rounded-3xl border border-ink/[0.07] bg-white p-5 sm:p-6">
          <h2 className="mb-5 font-display text-lg font-extrabold text-ink">{editingId ? t("admin.edit") : t("admin.add")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {textFields.map(([name, label]) => <div key={name} className={["title", "provider", "apply_url", "required_documents"].includes(name) ? "sm:col-span-2" : ""}>
              <label className="mb-1.5 block text-xs font-bold text-ink" htmlFor={`admin-${name}`}>{t(label)}</label>
              <input className="form-control min-h-10 py-2 text-sm" required={name === "title" || name === "provider" || name === "amount"} id={`admin-${name}`} name={name} type={name === "deadline" ? "date" : name === "amount" || name === "min_marks" || name === "max_family_income" ? "number" : "text"} min={name === "amount" || name === "max_family_income" ? 0 : name === "min_marks" ? 0 : undefined} max={name === "min_marks" ? 100 : undefined} step={name === "min_marks" ? "0.01" : "any"} value={form[name] ?? ""} onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))} />
            </div>)}
            <div className="sm:col-span-2"><label className="mb-1.5 block text-xs font-bold text-ink" htmlFor="admin-description">{t("admin.description")}</label><textarea className="form-control min-h-24 resize-y" id="admin-description" required value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} /></div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2"><Button type="submit" disabled={busy}>{busy ? t("common.loading") : t("admin.save")}</Button>{editingId && <Button variant="secondary" onClick={resetForm}>{t("common.cancel")}</Button>}</div>
        </form>
      </div>
    </div>
  );
}
