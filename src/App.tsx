import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout';
import { ToastContainer } from './components/toast';
import DashboardPage from './pages/dashboard';
import LessonPage from './pages/lesson';
import ChallengePage from './pages/challenge';
import ImportPage from './pages/import';
import AnalyticsPage from './pages/analytics';
import SettingsPage from './pages/settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="lesson" element={<LessonPage />} />
          <Route path="challenge" element={<ChallengePage />} />
          <Route path="import" element={<ImportPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  );
}
