import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setError("");

    try {
      await login(username, password);
      navigate("/lobby");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  }
  return (
    <div>
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>snk – Login</title>
      <link rel="stylesheet" href="snake.css" />
      <main className="game-page">
        <header className="game-header">
          <h1 className="game-title">SNAKE</h1>
          <p className="game-subtitle">Sign in to play</p>
        </header>
        <form className="join-form" onSubmit={handleSubmit}>
          {error ? <p className="form-error">Invalid username or password</p> : null }

          <input
            className="join-input" type="text" placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            minLength={2}
            maxLength={20}
          />

          <input className="join-input" type="password" placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />

          <button className="join-button" type="submit">Sign In</button>
          <p className="form-footer">
            <p>
              Do not have an account?{" "}
              <Link to="/signup" className="auth-link">
                Sign Up
              </Link>
            </p>

          </p>
        </form>
      </main>
    </div>
  );
}

