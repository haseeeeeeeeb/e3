import { Link ,useNavigate} from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export function LobbyPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  function handleLogout(): void {
    logout();
    navigate("/");
  }

  return (
    <div>
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>snk Lobby</title>
      <link rel="stylesheet" href="snake.css" />
      <main className="game-page">
        {/* ===== NavBar ===== */}
        <nav className="nav-bar">
          <span className="nav-brand">SNAKE</span>
          <div className="nav-links-group">
            <Link to="/lobby" className="auth-link">
              Lobby
            </Link>
            <Link to="/leaderboard" className="auth-link">
              Leaderboard
            </Link>
            <Link to="/update-profile" className="auth-link">
              Profile
            </Link>
          </div>
          <div className="nav-right">
            <button className="nav-logout" onClick={() => handleLogout()}>Logout</button>
          </div>
        </nav>
        <header className="game-header">
          <h1 className="game-title">SNAKE</h1>
          <p className="game-subtitle">Lobby</p>
        </header>
        <div className="lobby-panel">
          <p className="lobby-username">Welcome back, {user?.username}!</p>
          <p className="lobby-status">Your best: {user?.coins}</p>
          <p className="lobby-status">Choose a game mode:</p>
          <div className="lobby-buttons">
            <button className="join-button">Solo</button>
            <button className="join-button">vs Bot</button>
            <button className="join-button join-button--p2">1 v 1</button>
          </div>
          <p className="lobby-hint">Player 1: WASD, Player 2: Arrow keys</p>
        </div>
      </main>
    </div>
  );
}