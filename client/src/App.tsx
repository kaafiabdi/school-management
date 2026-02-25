import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout/Layout';
import StudentLayout from './components/Layout/StudentLayout';
import { SettingsProvider } from './context/SettingsContext';

// Pages
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Teachers from './pages/Teachers';
import Classes from './pages/Classes';
import Subjects from './pages/Subjects';
import RoleGuard from './components/Layout/RoleGuard';
import Attendance from './pages/Attendance';
import Fees from './pages/Fees';
import Exams from './pages/Exams';
import Timetable from './pages/Timetable';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import StudentProfile from './pages/StudentProfile';
import TeacherDashboard from './pages/TeacherDashboard';
import ParentDashboard from './pages/ParentDashboard';

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />

        <Route element={<ProtectedRoute>{user?.role === 'student' ? <StudentLayout /> : <Layout />}</ProtectedRoute>}>
          <Route path="/" element={
            user?.role === 'student' ? <StudentDashboard /> :
              user?.role === 'teacher' ? <TeacherDashboard /> :
                user?.role === 'parent' ? <ParentDashboard /> :
                  <Dashboard />
          } />
          <Route path="/students" element={<RoleGuard allowedRoles={["admin","teacher"]}><Students /></RoleGuard>} />
          <Route path="/teachers" element={<RoleGuard allowedRoles={["admin"]}><Teachers /></RoleGuard>} />
          <Route path="/classes" element={<RoleGuard allowedRoles={["admin","teacher"]}><Classes /></RoleGuard>} />
          <Route path="/subjects" element={<RoleGuard allowedRoles={["admin","teacher"]}><Subjects /></RoleGuard>} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/fees" element={<Fees />} />
          <Route path="/exams" element={<Exams />} />
          <Route path="/timetable" element={<Timetable />} />
          <Route path="/profile" element={user?.role === 'student' ? <StudentProfile /> : <Settings />} />
          <Route path="/notifications" element={<Notifications />} /> {/* Added */}
          <Route path="/settings" element={<Settings />} /> {/* Added */}
          {/* Add more routes here as pages are created */}
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <AppContent />
      </SettingsProvider>
    </AuthProvider>
  );
}

export default App;
