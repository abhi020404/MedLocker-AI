import { Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import ToastContainer from './components/ToastContainer';
import ChatbotWidget from './components/ChatbotWidget';
import OfflineBanner from './components/OfflineBanner';
import SplashScreen from './screens/SplashScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import ScannerScreen from './screens/ScannerScreen';
import RecordsScreen from './screens/RecordsScreen';
import PrescriptionDetail from './screens/PrescriptionDetail';
import LabReportDetail from './screens/LabReportDetail';
import DashboardScreen from './screens/DashboardScreen';
import ChatbotScreen from './screens/ChatbotScreen';
import ProfileScreen from './screens/ProfileScreen';
import MedicineTracker from './screens/MedicineTracker';
import SharedProfileScreen from './screens/SharedProfileScreen';
import LabReportsScreen from './screens/LabReportsScreen';
import { useLocation } from 'react-router-dom';

function ProtectedRoute({ children }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppShell() {
  const { user, isOnline } = useApp();
  const location = useLocation();
  const isShareScreen = location.pathname.startsWith('/share/');
  const showNav = !!user && !isShareScreen;

  return (
    <div className="app-shell">
      <ToastContainer />
      {!isOnline && <OfflineBanner />}
      {showNav && <Header />}
      <main className={`page-content ${!showNav ? 'no-header no-nav' : ''}`}>
        <Routes>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/login" element={<LoginScreen />} />
          <Route path="/register" element={<RegisterScreen />} />
          <Route path="/home" element={<ProtectedRoute><HomeScreen /></ProtectedRoute>} />
          <Route path="/scan" element={<ProtectedRoute><ScannerScreen /></ProtectedRoute>} />
          <Route path="/records" element={<ProtectedRoute><RecordsScreen /></ProtectedRoute>} />
          <Route path="/records/:id" element={<ProtectedRoute><PrescriptionDetail /></ProtectedRoute>} />
          <Route path="/lab/:id" element={<ProtectedRoute><LabReportDetail /></ProtectedRoute>} />
          <Route path="/insights" element={<ProtectedRoute><DashboardScreen /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><ChatbotScreen /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfileScreen /></ProtectedRoute>} />
          <Route path="/medicines" element={<ProtectedRoute><MedicineTracker /></ProtectedRoute>} />
          <Route path="/lab-reports" element={<ProtectedRoute><LabReportsScreen /></ProtectedRoute>} />
          <Route path="/share/:token" element={<SharedProfileScreen />} />
          <Route path="*" element={<Navigate to={user ? '/home' : '/'} replace />} />
        </Routes>
      </main>
      {showNav && <BottomNav />}
      {showNav && <ChatbotWidget />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
