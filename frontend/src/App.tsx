import { Navigate, Route, Routes } from "react-router-dom";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { useAuth } from "./auth/AuthContext";
import { LobbyPage } from "./pages/LobbyPage";
import { LeaderboardPage } from "./pages/LeaderboardPage";
import { UpdateProfilePage } from "./pages/UpdateProfilePage";
import { ProtectedRoute } from "./components/ProtectedRoute";

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="page">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/lobby" replace /> : <LoginPage />} />
      <Route path="/login" element={user ? <Navigate to="/lobby" replace /> : <LoginPage />} />
      <Route path="/signup" element={user ? <Navigate to="/lobby" replace /> : <SignupPage />} />
      <Route
        path="/leaderboard"
        element={
          <LeaderboardPage />
        }
      />

      <Route
        path="/lobby"
        element={
          <ProtectedRoute>

            <LobbyPage />
          </ProtectedRoute>

        }
      />



      <Route
        path="/update-profile"
        element={
          <ProtectedRoute>

            <UpdateProfilePage />
          </ProtectedRoute>

        }
      />

    </Routes>
  );
}