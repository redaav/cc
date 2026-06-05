import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import BookRide from './pages/BookRide';
import RideHistory from './pages/RideHistory';
import Profile from './pages/Profile';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div style={{
        width: '40px', height: '40px', border: '3px solid var(--neutral-200)',
        borderTopColor: 'var(--primary-600)', borderRadius: '50%',
        animation: 'spin 1s linear infinite',
      }} />
    </div>
  );
  if (!user) return <Navigate to="/signin" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div style={{
        width: '40px', height: '40px', border: '3px solid var(--neutral-200)',
        borderTopColor: 'var(--primary-600)', borderRadius: '50%',
        animation: 'spin 1s linear infinite',
      }} />
    </div>
  );

  return (
    <Routes>
      <Route path="/signin" element={user ? <Navigate to="/" replace /> : <SignIn />} />
      <Route path="/signup" element={user ? <Navigate to="/" replace /> : <SignUp />} />
      <Route element={<Layout />}>
        <Route path="/" element={user ? <BookRide /> : <Landing />} />
        <Route path="/rides" element={<ProtectedRoute><RideHistory /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
