import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout';
import { ToastContainer } from './components/toast';
import DashboardPage from './pages/dashboard';
import LessonPage from './pages/lesson';
import ChallengePage from './pages/challenge';
import ImportPage from './pages/import';
import AnalyticsPage from './pages/analytics';

// Placeholder pages — will be replaced in later tasks
function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex h-96 items-center justify-center">
      <p className="text-lg text-gray-400">{title} — 即将实现</p>
    </div>
  );
}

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
          <Route path="settings" element={<PlaceholderPage title="设置" />} />
        </Route>
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  );
}
