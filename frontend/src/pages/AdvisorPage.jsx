import { ArrowUp, Bot, LoaderCircle, Sparkles, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";

export default function AdvisorPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function sendMessage(text = input) {
    const message = text.trim();
    if (!message || streaming) return;
    setInput("");
    setError("");
    setMessages((items) => [...items, { role: "user", content: message }, { role: "assistant", content: "" }]);
    setStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const base = import.meta.env.VITE_API_URL || window.location.origin;
      const response = await fetch(new URL("/chat", base), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("edu-token")}`
        },
        body: JSON.stringify({ message, language: i18n.language === "hi" ? "hi" : "en" }),
        signal: controller.signal
      });
      if (!response.ok || !response.body) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.detail || t("advisor.unavailable"));
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";
        for (const event of events) {
          const lines = event.split("\n");
          const data = lines.filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim()).join("\n");
          if (lines.some((line) => line === "event: error")) {
            const detail = data ? JSON.parse(data).detail : "The advisor is unavailable right now.";
            throw new Error(detail);
          }
          if (!data || data === "[DONE]") continue;
          const chunk = JSON.parse(data).text;
          if (chunk) setMessages((items) => {
            const next = [...items];
            const last = next[next.length - 1];
            next[next.length - 1] = { ...last, content: last.content + chunk };
            return next;
          });
        }
      }
    } catch (requestError) {
      if (requestError.name !== "AbortError") {
        setError(requestError.message || t("advisor.unavailable"));
        setMessages((items) => items[items.length - 1]?.content ? items : items.slice(0, -1));
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.15em] text-forest"><Sparkles size={15} /> {t("advisor.eyebrow")}</p><h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t("advisor.title")}</h1><p className="mt-2 max-w-xl text-sm leading-6 text-muted">{t("advisor.intro")}</p></div>
        <span className="text-xs font-bold text-muted">{t("advisor.reply")}: {i18n.language === "hi" ? "हिन्दी" : "English"}</span>
      </div>

      <section className="overflow-hidden rounded-[2rem] border border-ink/[0.07] bg-white shadow-soft" aria-label="Conversation with AI advisor">
        <div className="flex items-center gap-3 border-b border-ink/[0.07] bg-cream/70 p-4 sm:px-6">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-forest text-white"><Bot size={20} /></span>
          <div><h2 className="text-sm font-extrabold text-ink">{t("advisor.name")}</h2><p className="text-xs text-muted">{t("advisor.ready")}</p></div>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-leaf/35 px-3 py-1 text-[10px] font-extrabold text-forest"><span className="h-1.5 w-1.5 rounded-full bg-forest" /> Ready</span>
        </div>
        <div className="min-h-[360px] max-h-[58vh] space-y-4 overflow-y-auto p-4 sm:p-6" aria-live="polite">
          {messages.length === 0 ? <div className="py-6 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-leaf/35 text-forest"><Sparkles size={23} /></span><h3 className="mt-4 font-display text-lg font-extrabold text-ink">{t("advisor.question")}</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">{t("advisor.prompt")}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">{[t("advisor.suggestion1"), t("advisor.suggestion2"), t("advisor.suggestion3")].map((suggestion) => <button key={suggestion} disabled={streaming} onClick={() => sendMessage(suggestion)} className="rounded-full border border-ink/10 bg-white px-4 py-2.5 text-left text-xs font-semibold text-ink transition hover:border-forest/30 hover:bg-cream disabled:opacity-60">{suggestion}</button>)}</div>
          </div> : messages.map((message, index) => <div key={`${index}-${message.role}`} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            {message.role === "assistant" && <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-forest text-white"><Bot size={16} /></span>}
            <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "bg-forest text-white" : "bg-cream text-ink"}`}>
              {message.content || (streaming && index === messages.length - 1 ? <span className="inline-flex items-center gap-2 text-muted"><LoaderCircle size={15} className="animate-spin" />{t("advisor.thinking")}</span> : "")}
            </div>
            {message.role === "user" && <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-leaf/45 text-forest"><UserRound size={16} /></span>}
          </div>)}
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
          <div ref={bottomRef} />
        </div>
        <form className="border-t border-ink/[0.07] bg-cream/50 p-3 sm:p-4" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
          <div className="flex items-end gap-2 rounded-2xl border border-ink/10 bg-white p-2 focus-within:border-forest/40 focus-within:ring-2 focus-within:ring-forest/10">
            <label htmlFor="chat-message" className="sr-only">{t("advisor.input")}</label>
            <textarea id="chat-message" rows="1" maxLength="5000" className="max-h-32 min-h-11 flex-1 resize-y border-0 bg-transparent px-3 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:ring-0" placeholder={t("advisor.input")} value={input} onChange={(event) => setInput(event.target.value)} disabled={streaming} />
            <Button type="submit" className="min-h-10 w-10 shrink-0 px-0" disabled={streaming || !input.trim()} aria-label={t("advisor.send")}>{streaming ? <LoaderCircle size={17} className="animate-spin" /> : <ArrowUp size={18} />}</Button>
          </div>
          <p className="mt-2 text-center text-[10px] leading-4 text-muted">{t("advisor.disclaimer")}</p>
        </form>
      </section>
      <p className="mt-4 text-center text-xs text-muted">Personalized for {user?.email}</p>
    </div>
  );
}
