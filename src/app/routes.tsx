import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { AuthPage } from '../features/auth/AuthPage';
import { TodayPage } from '../features/dashboard/TodayPage';
import { StatsPage } from '../features/dashboard/StatsPage';
import { PlanPage } from '../features/plan/PlanPage';
import { ResourcesPage } from '../features/resources/ResourcesPage';
import { ReviewPage } from '../features/review/ReviewPage';
import { NightlyReviewPage } from '../features/diary/NightlyReviewPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { AboutPage } from '../features/about/AboutPage';
import { DailyPrintPage } from '../features/print/DailyPrintPage';
import { MonthlyPrintPage } from '../features/print/MonthlyPrintPage';
import { UiShowcasePage } from '../features/dev/UiShowcasePage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      {import.meta.env.DEV ? (
        <Route element={<AppLayout />}>
          <Route path="/dev/ui" element={<UiShowcasePage />} />
        </Route>
      ) : null}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/today" replace />} />
          <Route path="/today" element={<TodayPage />} />
          <Route path="/plan" element={<PlanPage />} />
          <Route path="/nightly-review" element={<NightlyReviewPage />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/about" element={<AboutPage />} />
        </Route>
        <Route path="/print/daily" element={<DailyPrintPage />} />
        <Route path="/print/monthly" element={<MonthlyPrintPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/today" replace />} />
    </Routes>
  );
}
