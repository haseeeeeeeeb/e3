import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchLeaderboard } from "../api";
import type { User } from "../types";
import { useAuth } from "../auth/AuthContext";

export function LeaderboardPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchLeaderboard()
      .then((data) => setUsers(data.users))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Could not load leaderboard")
      );
  }, []);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  function handleLogout(): void {
    logout();
    navigate("/");
  }

  const filtered = useMemo(() => {
    return users.filter((user) =>
      user.username.toLowerCase().includes(search.toLowerCase())
    );
  }, [users, search]);

  return (

    <div>
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>snk – Leaderboard</title>
      <link rel="stylesheet" href="snake.css" />
      <main className="game-page">
        {/* ===== NavBar ===== */}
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
          <p className="game-subtitle">Leaderboard</p>
        </header>
        <div className="leaderboard-panel">
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Player</th>
                <th>High Score</th>
              </tr>
            </thead>
            <tbody>
              <tr className="lb-gold">
                <td className="lb-rank">1</td>
                <td>GoldPlayer</td>
                <td className="player-score">120</td>
              </tr>
              <tr className="lb-silver">
                <td className="lb-rank">2</td>
                <td>SilverPlayer</td>
                <td className="player-score">95</td>
              </tr>
              <tr className="lb-bronze">
                <td className="lb-rank">3</td>
                <td>BronzePlayer</td>
                <td className="player-score">78</td>
              </tr>
              <tr>
                <td className="lb-rank">4</td>
                <td>PlayerFour</td>
                <td className="player-score">42</td>
              </tr>
              <tr>
                <td className="lb-rank">5</td>
                <td>PlayerFive</td>
                <td className="player-score">31</td>
              </tr>
              {/* Empty state (shown when no scores exist) */}
              {/* <tr><td colspan="3" class="lb-empty">No scores yet — play a game!</td></tr> */}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}