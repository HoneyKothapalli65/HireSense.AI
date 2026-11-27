
import { useState } from "react";
import "./Register.css";

function Register({ onRegister, onSwitchToLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ name, email, password })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      onRegister();
    } catch (err) {
      setError(err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      <div className="register-left">
        <div className="register-brand">
          <div className="register-logo">H</div>
          <h2>HireSense <span>AI</span></h2>
        </div>

        <div className="register-message">
          <span>SMART RECRUITMENT PLATFORM</span>

          <h1>Build your team<br />
            <span>with confidence.</span>
          </h1>

          <p>
            Create your recruiter account and experience
            smarter hiring with AI-powered resume screening
            and candidate matching.
          </p>

          <div>✦ Intelligent candidate screening</div>
          <div>✦ Faster recruitment decisions</div>
          <div>✦ Organized hiring workflow</div>
        </div>

        <p className="register-copyright">
          © 2026 HireSense AI. All rights reserved.
        </p>
      </div>

      <div className="register-right">
        <div className="register-form-container">

          <div className="register-mobile-brand">
            <div className="register-logo">H</div>
            <h2>HireSense <span>AI</span></h2>
          </div>

          <span className="register-eyebrow">
            GET STARTED
          </span>

          <h1>Create your account</h1>

          <p className="register-description">
            Register as a recruiter to get started.
          </p>

          <form onSubmit={handleRegister}>

            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />

            {error && (
              <p className="register-error">{error}</p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account →"}
            </button>

          </form>

          <p className="register-switch">
            Already have an account?
            <button type="button" onClick={onSwitchToLogin}>
              Sign In
            </button>
          </p>

        </div>
      </div>

    </div>
  );
}

export default Register;
