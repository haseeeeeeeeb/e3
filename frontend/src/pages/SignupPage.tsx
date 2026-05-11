import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export function SignupPage() {
    const { signup } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [password, setPassword] = useState("");
    // const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(event: FormEvent): Promise<void> {
        event.preventDefault();
        setError("");

        try {
            await signup(username, displayName, password);
            navigate("/lobby");
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Signup failed");
        }
    }
    return (
        <div>
            <meta charSet="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>snk – Register</title>
            <link rel="stylesheet" href="snake.css" />
            <main className="game-page">
                <header className="game-header">
                    <h1 className="game-title">SNAKE</h1>
                    <p className="game-subtitle">Create account</p>
                </header>
                <form className="join-form" onSubmit={handleSubmit}>
                    {error ? <p className="form-error">Username already taken</p> : null}

                    <input className="join-input" type="text" placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        minLength={2}
                        maxLength={20}
                    />
                    <input className="join-input" type="text" placeholder="Display name (optional)" maxLength={30}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        required
                        minLength={2}
                    />
                    <input className="join-input" type="password" placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                    />
                    <button className="join-button" type="submit">Register</button>
                    <p className="form-footer">
                        Have an account?
                        <Link to="/login" className="auth-link">
                            Login
                        </Link>

                    </p>
                </form>
            </main>
        </div>
    );
}