import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import { TodayPage } from '../features/dashboard/TodayPage';
import { StatsPage } from '../features/dashboard/StatsPage';
import { PlanPage } from '../features/plan/PlanPage';
import { ResourcesPage } from '../features/resources/ResourcesPage';
import { ReviewPage } from '../features/review/ReviewPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { UiShowcasePage } from '../features/dev/UiShowcasePage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/today" replace />} />
        <Route path="/today" element={<TodayPage />} />
        <Route path="/plan" element={<PlanPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        {import.meta.env.DEV ? <Route path="/dev/ui" element={<UiShowcasePage />} /> : null}
        <Route path="*" element={<Navigate to="/today" replace />} />
      </Route>
    </Routes>
  );
}
