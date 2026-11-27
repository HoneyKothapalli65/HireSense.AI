
import { useState } from "react";
import "./Login.css";

function Login({ onLogin, onSwitchToRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("recruiter", JSON.stringify(data.recruiter));

      onLogin(data.recruiter);
    } catch (err) {
      setError(err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-brand">
          <div className="login-logo">H</div>
          <h2>HireSense <span>AI</span></h2>
        </div>

        <div className="login-message">
          <span className="login-tag">SMART RECRUITMENT PLATFORM</span>
          <h1>Find the right talent.<br />
            <span>Build the right team.</span>
          </h1>
          <p>
            Simplify your recruitment process with intelligent
            resume screening and AI-powered candidate matching.
          </p>

          <div className="login-feature">
            <span>✦</span>
            AI-powered resume analysis
          </div>
          <div className="login-feature">
            <span>✦</span>
            Intelligent candidate matching
          </div>
          <div className="login-feature">
            <span>✦</span>
            Smarter recruitment decisions
          </div>
        </div>

        <p className="login-copyright">
          © 2026 HireSense AI. All rights reserved.
        </p>
      </div>

      <div className="login-right">
        <div className="login-form-container">
          <div className="mobile-brand">
            <div className="login-logo">H</div>
            <h2>HireSense <span>AI</span></h2>
          </div>

          <span className="form-eyebrow">WELCOME BACK</span>
          <h1>Sign in to your account</h1>
          <p className="form-description">
            Enter your recruiter credentials to continue.
          </p>

          <form onSubmit={handleLogin}>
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
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <p className="login-error">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>

         <p className="login-note">
           Don't have an account?
           <button
            type="button"
            className="login-register-link"
            onClick={onSwitchToRegister}
           >
            Create Account
           </button>
         </p> 
        </div>
      </div>
    </div>
  );
}

export default Login;
