import { ArrowRight, Check, ChevronDown, ClipboardCheck, GripVertical, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import api, { getErrorMessage } from "../api/client";
import Button from "../components/Button";
import ButtonLink from "../components/ButtonLink";

const statuses = ["Saved", "In Progress", "Applied", "Awarded", "Rejected"];
const statusKeys = { Saved: "tracker.saved", "In Progress": "tracker.inProgress", Applied: "tracker.applied", Awarded: "tracker.awarded", Rejected: "tracker.rejected" };
const statusColors = {
  Saved: "bg-slate-100 text-slate-700",
  "In Progress": "bg-blue-50 text-blue-700",
  Applied: "bg-violet-50 text-violet-700",
  Awarded: "bg-leaf/40 text-forest",
  Rejected: "bg-rose-50 text-rose-700"
};

function TrackerCard({ application, scholarship, onStatus, onToggle, onDelete, busy }) {
  const { t } = useTranslation();
  const documents = scholarship?.required_documents ?? [];
  const checked = application.checked_documents ?? [];
  return (
    <article draggable onDragStart={(event) => { event.dataTransfer.setData("text/application-id", String(application.id)); event.dataTransfer.effectAllowed = "move"; }} className="rounded-2xl border border-ink/[0.07] bg-white p-4 shadow-sm focus-within:ring-2 focus-within:ring-forest/20">
      <div className="flex items-start gap-2">
        <span className="mt-1 cursor-grab text-muted" aria-hidden="true"><GripVertical size={17} /></span>
        <div className="min-w-0 flex-1"><h3 className="text-sm font-extrabold leading-snug text-ink">{application.scholarship_title}</h3><span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold ${statusColors[application.status]}`}>{t(statusKeys[application.status])}</span></div>
        <button onClick={() => onDelete(application.id)} disabled={busy} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50" aria-label={`Remove ${application.scholarship_title} from tracker`}><Trash2 size={15} /></button>
      </div>
      {documents.length > 0 && <fieldset className="mt-4 border-t border-ink/[0.07] pt-3">
        <legend className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-ink"><ClipboardCheck size={14} /> {t("tracker.documents")} <span className="font-medium text-muted">({checked.length}/{documents.length})</span></legend>
        <div className="space-y-2">{documents.map((document) => {
          const isChecked = checked.includes(document);
          return <label key={document} className="flex cursor-pointer items-start gap-2 text-xs leading-5 text-muted">
            <input type="checkbox" checked={isChecked} disabled={busy} onChange={() => onToggle(application.id, document)} className="mt-1 h-3.5 w-3.5 accent-forest" />
            <span className={isChecked ? "text-forest line-through" : ""}>{document}</span>
          </label>;
        })}</div>
      </fieldset>}
      <div className="mt-3 border-t border-ink/[0.07] pt-3">
        <label className="mb-1 block text-[11px] font-bold text-muted" htmlFor={`status-${application.id}`}>{t("tracker.move")}</label>
        <div className="relative">
          <select id={`status-${application.id}`} className="form-control min-h-9 appearance-none py-1.5 pr-8 text-xs font-bold" value={application.status} disabled={busy} onChange={(event) => onStatus(application.id, event.target.value)}>
            {statuses.map((status) => <option key={status} value={status}>{t(statusKeys[status])}</option>)}
          </select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
        </div>
      </div>
    </article>
  );
}

export default function TrackerPage() {
  const { t } = useTranslation();
  const [applications, setApplications] = useState([]);
  const [scholarships, setScholarships] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyIds, setBusyIds] = useState(new Set());
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [applicationResponse, scholarshipResponse] = await Promise.all([api.get("/applications"), api.get("/scholarships")]);
      setApplications(applicationResponse.data);
      setScholarships(Object.fromEntries(scholarshipResponse.data.map((item) => [item.id, item])));
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Your tracker couldn't be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function updateStatus(id, status) {
    const previous = applications;
    setApplications((items) => items.map((item) => item.id === id ? { ...item, status } : item));
    setBusyIds((ids) => new Set(ids).add(id));
    try {
      const { data } = await api.patch(`/applications/${id}`, { status });
      setApplications((items) => items.map((item) => item.id === id ? data : item));
    } catch (requestError) {
      setApplications(previous);
      setToast(getErrorMessage(requestError, "We couldn't update that status."));
    } finally {
      setBusyIds((ids) => { const next = new Set(ids); next.delete(id); return next; });
    }
  }

  async function toggleDocument(id, document) {
    setBusyIds((ids) => new Set(ids).add(id));
    try {
      const { data } = await api.post(`/applications/${id}/documents/toggle`, { document });
      setApplications((items) => items.map((item) => item.id === id ? data : item));
    } catch (requestError) {
      setToast(getErrorMessage(requestError, "We couldn't update this checklist."));
    } finally {
      setBusyIds((ids) => { const next = new Set(ids); next.delete(id); return next; });
    }
  }

  async function removeApplication(id) {
    setBusyIds((ids) => new Set(ids).add(id));
    try {
      await api.delete(`/applications/${id}`);
      setApplications((items) => items.filter((item) => item.id !== id));
    } catch (requestError) {
      setToast(getErrorMessage(requestError, "We couldn't remove this opportunity."));
    } finally {
      setBusyIds((ids) => { const next = new Set(ids); next.delete(id); return next; });
    }
  }

  function handleDrop(event, status) {
    event.preventDefault();
    const id = Number(event.dataTransfer.getData("text/application-id"));
    if (id && applications.find((item) => item.id === id)?.status !== status) updateStatus(id, status);
  }

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.15em] text-forest"><ClipboardCheck size={15} /> {t("tracker.eyebrow")}</p><h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t("tracker.title")}</h1><p className="mt-2 max-w-xl text-sm leading-6 text-muted">{t("tracker.intro")}</p></div>
        <ButtonLink to="/dashboard" variant="secondary">{t("tracker.find")} <ArrowRight size={15} /></ButtonLink>
      </div>
      {toast && <div className="mb-4 flex items-center justify-between rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">{toast}<button className="ml-3 font-bold" onClick={() => setToast("")}>Dismiss</button></div>}
      {error && <div className="mb-6 flex items-center justify-between rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert"><span>{error}</span><Button variant="secondary" onClick={load}>Try again</Button></div>}
      {loading ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">{statuses.map((status) => <div key={status} className="h-56 animate-pulse rounded-3xl bg-white" />)}</div> : applications.length === 0 ? <div className="rounded-3xl border border-dashed border-ink/15 bg-white px-5 py-16 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-leaf/30 text-forest"><Check size={23} /></span><h2 className="mt-4 font-display text-xl font-extrabold text-ink">{t("tracker.empty")}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{t("tracker.emptyText")}</p><ButtonLink to="/dashboard" className="mt-5">{t("tracker.explore")} <ArrowRight size={16} /></ButtonLink>
      </div> : <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="grid min-w-[1160px] grid-cols-5 gap-3">
          {statuses.map((status) => {
            const column = applications.filter((application) => application.status === status);
            return <section key={status} className="min-h-[65vh] rounded-3xl bg-[#eef1ec] p-3" onDragOver={(event) => event.preventDefault()} onDrop={(event) => handleDrop(event, status)} aria-label={`${status} applications`}>
              <div className="mb-3 flex items-center justify-between px-1"><h2 className="text-sm font-extrabold text-ink">{t(statusKeys[status])}</h2><span className="grid h-6 min-w-6 place-items-center rounded-full bg-white px-1.5 text-xs font-bold text-muted">{column.length}</span></div>
              <div className="space-y-3">
                {column.map((application) => <TrackerCard key={application.id} application={application} scholarship={scholarships[application.scholarship_id]} onStatus={updateStatus} onToggle={toggleDocument} onDelete={removeApplication} busy={busyIds.has(application.id)} />)}
                {column.length === 0 && <div className="rounded-2xl border border-dashed border-ink/10 px-3 py-8 text-center text-xs text-muted">{t("tracker.drop")}</div>}
              </div>
            </section>;
          })}
        </div>
      </div>}
      <p className="mt-3 text-center text-xs text-muted">{t("tracker.tip")}</p>
    </div>
  );
}
