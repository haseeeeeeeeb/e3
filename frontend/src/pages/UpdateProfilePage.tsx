import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { updateProfile } from "../api";
import { useAuth } from "../auth/AuthContext";

export function UpdateProfilePage() {
  const { user, refreshUser, logout } = useAuth();

  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  if (!user) return null;

  function handleLogout(): void {
    logout();
    navigate("/");
  }

  useEffect(() => {
    if (!user) return;

    setUsername(user.username);
    setDisplayName(user.displayName);
  }, [user]);

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await updateProfile(username, displayName, password);
      await refreshUser();
      setPassword("");
      setMessage("Profile updated successfully");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not update profile");
    }
  }

  return (
    <div>
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>snk – Profile</title>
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
          <p className="game-subtitle">Profile</p>
        </header>
        <form className="join-form">
          {/* Read-only stats */}
          <div className="profile-stat">
            <span className="profile-label">{user?.username}</span>
            <span className="profile-value">{user?.displayName}</span>
          </div>
          <div className="profile-stat">
            <span className="profile-label">High Score</span>
            <span className="profile-value player-score">{user?.coins}</span>
          </div>
          {/* Success / error messages */}
          {/* <p class="form-success">Profile updated!</p> */}
          {/* <p class="form-error">Passwords do not match</p> */}
          <p className="profile-section-label">Display Name</p>

          <input className="join-input" type="text"                
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                minLength={2}
                maxLength={20}
 />

          <p className="profile-section-label">Change Password</p>

          <input className="join-input" type="password" placeholder="New password (leave blank to keep current)" value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
          />

          <input className="join-input" type="password" placeholder="Confirm new password" />

          <button className="join-button" type="submit">Save Changes</button>
        </form>
      </main>
    </div>);
}
