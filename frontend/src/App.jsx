import { Navigate, Route, Routes } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AppShell from "./components/AppShell";
import AdminRoute from "./components/AdminRoute";
import PageLoader from "./components/PageLoader";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import AdvisorPage from "./pages/AdvisorPage";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import AdminPage from "./pages/AdminPage";
import EssayHelperPage from "./pages/EssayHelperPage";
import LandingPage from "./pages/LandingPage";
import LoanPlannerPage from "./pages/LoanPlannerPage";
import OnboardingPage from "./pages/OnboardingPage";
import TrackerPage from "./pages/TrackerPage";

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  return user ? <Navigate to="/dashboard" replace /> : <LandingPage />;
}

export default function App() {
  const { i18n } = useTranslation();
  document.documentElement.lang = i18n.language;
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/tracker" element={<TrackerPage />} />
          <Route path="/advisor" element={<AdvisorPage />} />
          <Route path="/loan-planner" element={<LoanPlannerPage />} />
          <Route path="/essay-helper" element={<EssayHelperPage />} />
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
