import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <p>Cargando...</p>;
  if (!user) return <Navigate to="/login" />;

  return <>{children}</>;
}

function AppContent() {
  const location = useLocation();
  const showVideo = ["/login", "/register", "/forgot-password"].includes(location.pathname);

  if (!showVideo) {
    // Dashboard y otras rutas sin video - pantalla completa
    return (
      <div className="w-screen h-screen">
        <Routes>
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </div>
    );
  }

  // Páginas de autenticación con video - dos columnas
  return (
    <div className="flex h-screen w-screen">
      {/* Columna izquierda */}
      <div className="w-1/2 h-full">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </div>

      {/* Columna derecha */}
      <div className="w-1/2 h-full">
        <video
          src="src\assets\video-IA-F.mp4"
          autoPlay
          loop
          muted
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
