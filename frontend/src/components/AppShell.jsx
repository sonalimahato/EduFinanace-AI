import { Bot, ClipboardCheck, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Brand from "./Brand";
import NotificationBell from "./NotificationBell";
import LanguageToggle from "./LanguageToggle";
import { useAuth } from "../context/AuthContext";

export default function AppShell() {
  const { user, signOut } = useAuth();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  function logout() {
    signOut();
    navigate("/");
  }

  const links = [
    { to: "/dashboard", label: t("nav.discover"), icon: LayoutDashboard },
    { to: "/tracker", label: t("nav.tracker"), icon: ClipboardCheck },
    { to: "/advisor", label: t("nav.advisor"), icon: Bot },
    { to: "/loan-planner", label: t("nav.loans"), icon: ClipboardCheck },
    { to: "/essay-helper", label: t("nav.essay"), icon: Bot },
    ...(user?.role === "admin" ? [{ to: "/admin", label: t("nav.admin"), icon: LayoutDashboard }] : [])
  ];

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-20 border-b border-ink/[0.07] bg-cream/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Brand />
            <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
              {links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => `inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${isActive ? "bg-white text-forest shadow-sm" : "text-muted hover:bg-white/70 hover:text-ink"}`}>
                <Icon size={16} />{label}
              </NavLink>)}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <NotificationBell />
            <div className="hidden max-w-[190px] truncate text-right sm:block">
              <p className="text-sm font-bold text-ink">{user?.email?.split("@")[0]}</p>
              <p className="text-[11px] text-muted">{t("nav.journey")}</p>
            </div>
            <button onClick={logout} className="hidden h-10 w-10 place-items-center rounded-full text-muted transition hover:bg-white hover:text-ink sm:grid" aria-label={t("nav.signOut")}><LogOut size={17} /></button>
            <button onClick={() => setMenuOpen((value) => !value)} className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-white md:hidden" aria-label={menuOpen ? t("nav.menuClose") : t("nav.menuOpen")} aria-expanded={menuOpen}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && <nav className="space-y-1 border-t border-ink/[0.07] bg-white px-4 py-3 md:hidden" aria-label="Mobile navigation">
          {links.map(({ to, label, icon: Icon }) => <NavLink onClick={() => setMenuOpen(false)} key={to} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold ${isActive ? "bg-forest/5 text-forest" : "text-ink"}`}><Icon size={17} />{label}</NavLink>)}
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold text-ink"><LogOut size={17} />{t("nav.signOut")}</button>
        </nav>}
      </header>
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8"><Outlet /></main>
      <footer className="border-t border-ink/[0.07] px-4 py-6 text-center text-xs text-muted">
        {t("common.officialDisclaimer")}
      </footer>
    </div>
  );
}
