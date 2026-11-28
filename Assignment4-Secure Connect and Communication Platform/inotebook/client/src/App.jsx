import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Auth from './pages/Auth.jsx';
import Notes from './pages/Notes.jsx';
import Chat from './pages/Chat.jsx';
import Admin from './pages/Admin.jsx';

// Protected route: redirect to /login without a session, check role for RBAC
function Protected({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="splash">Checking your session…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/notes" replace />;
  return children;
}

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/notes" replace /> : <Auth mode="login" />} />
      <Route path="/signup" element={user ? <Navigate to="/notes" replace /> : <Auth mode="signup" />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/notes" element={<Notes />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/admin" element={<Protected role="admin"><Admin /></Protected>} />
      </Route>
      <Route path="*" element={<Navigate to="/notes" replace />} />
    </Routes>
  );
}
