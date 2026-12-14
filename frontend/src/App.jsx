import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppShell from './components/layout/AppShell';
import Dashboard from './pages/Dashboard/Dashboard';
import Analytics from './pages/Analytics/Analytics';
import Students from './pages/Students/Students';
import Registration from './pages/Registration/Registration';
import StudentDetails from './pages/StudentDetails/StudentDetails';
import EditStudent from './pages/EditStudent/EditStudent';
import Activity from './pages/Activity/Activity';
import ImportExport from './pages/ImportExport/ImportExport';
import NotFound from './pages/NotFound/NotFound';

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1A1A1F',
            color: '#F5F5F7',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            fontSize: '0.875rem',
            borderRadius: '12px',
          },
        }}
      />
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/students" element={<Students />} />
          <Route path="/register" element={<Registration />} />
          <Route path="/students/:id" element={<StudentDetails />} />
          <Route path="/students/:id/edit" element={<EditStudent />} />
          <Route path="/activity" element={<Activity />} />
          <Route path="/import-export" element={<ImportExport />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
