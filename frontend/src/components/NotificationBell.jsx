import { Bell, ExternalLink } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import api from "../api/client";

export default function NotificationBell() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const wrapper = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    api.get("/notifications")
      .then(({ data }) => setItems(data.notifications ?? []))
      .catch(() => setError("Notifications could not be loaded."));
    function onPointerDown(event) {
      if (!wrapper.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div className="relative" ref={wrapper}>
      <button onClick={() => { setOpen((value) => !value); setError(""); }} className="relative grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white text-ink transition hover:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest" aria-label={t("notifications.title")} aria-expanded={open}>
        <Bell size={18} />
        {items.length > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-orange-500" />}
      </button>
      {open && <div className="absolute right-0 top-12 z-30 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-ink/10 bg-white p-4 shadow-soft">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-display font-extrabold text-ink">{t("notifications.title")}</h2><span className="text-xs text-muted">{t("notifications.next")}</span></div>
        {error ? <p role="alert" className="text-sm text-red-600">{error}</p> : items.length === 0 ? <p className="rounded-xl bg-cream p-4 text-sm text-muted">{t("notifications.empty")}</p> : <ul className="max-h-72 space-y-2 overflow-auto">
          {items.map((item) => <li key={item.scholarship_id} className="rounded-xl bg-cream p-3">
            <p className="text-sm font-bold text-ink">{item.title}</p>
            <div className="mt-1 flex items-center justify-between gap-3 text-xs text-muted"><span>{item.days_left === 0 ? t("notifications.dueToday") : t("notifications.days", { count: item.days_left })}</span>
              {item.apply_url && <a href={item.apply_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-forest">{t("notifications.details")} <ExternalLink size={12} /></a>}
            </div>
          </li>)}
        </ul>}
      </div>}
    </div>
  );
}
