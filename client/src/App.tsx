import { Navigate, Route, Routes } from 'react-router-dom';
import { Navigation } from './components/navigation/Navigation';
import DashboardPage from './pages/DashboardPage';
import DailyEntryPage from './pages/DailyEntryPage';
import ServicesPage from './pages/ServicesPage';
import CollaboratorsPage from './pages/CollaboratorsPage';
import EmployeesPage from './pages/EmployeesPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navigation />
      <main className="flex-1 bg-muted/20 py-6">
        <div className="container space-y-6">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/daily-entry" element={<DailyEntryPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/collaborators" element={<CollaboratorsPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default App;
