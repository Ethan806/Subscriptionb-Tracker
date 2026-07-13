import { useState } from "react";
import "./LoginModule.css";
import { useNavigate } from "react-router-dom";
function SubscriptionLogin() {
  const navigate = useNavigate();
  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Register state
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [registerError, setRegisterError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // UI state
  const [activeTab, setActiveTab] = useState("signin");
  const [successMessage, setSuccessMessage] = useState("");

  // Handle Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");

    if (!loginEmail || !loginPassword) {
      setLoginError("Please enter both email and password.");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });

      if (!response.ok) {
        setLoginError(
          response.status === 401
            ? "Invalid email or password."
            : "Login failed. Please try again.",
        );
        return;
      }

      const data = await response.json();

      if (!data.token) {
        setLoginError("No token received from server.");
        return;
      }

      // Store credentials
      localStorage.setItem("subscriptionToken", data.token);
      localStorage.setItem("subscriptionEmail", loginEmail);

      // Call parent callback
      navigate("/home");
    } catch (error) {
      console.error("Login error:", error);
      setLoginError("Unable to connect to server.");
    }
  };

  // Handle Registration
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterError("");
    setPasswordError("");

    // Validate passwords match
    if (registerPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    if (registerPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: registerEmail.trim(),
          password: registerPassword,
        }),
      });

      const message = await response.text();

      if (!response.ok) {
        setRegisterError(
          response.status === 409
            ? "Email already registered."
            : data.message || "Registration failed.",
        );
        return;
      }

      // Success
      setSuccessMessage(`✅ Account created for ${registerEmail}!`);
      setRegisterEmail("");
      setRegisterPassword("");
      setConfirmPassword("");

      // Switch to login after 2 seconds
      setTimeout(() => {
        setActiveTab("signin");
        setSuccessMessage("");
        // Pre-fill email for convenience
        setLoginEmail(registerEmail);
      }, 2000);
    } catch (error) {
      console.error("Registration error:", error);
      setRegisterError("Unable to connect to server.");
    }
  };

  // Switch tabs and clear errors
  const switchTab = (tab) => {
    setActiveTab(tab);
    setLoginError("");
    setRegisterError("");
    setPasswordError("");
    setSuccessMessage("");
  };

  return (
    <div className="login-container">
      <div className="login-main">
        {/* Brand Section */}
        <div className="brand-section">
          <div className="login-logo">
            💳 Sub<span>Tracker</span>
          </div>
          <p className="tagline">
            Track all your subscriptions in one place.
            <br />
            Never miss a payment again.
          </p>
          <ul className="feature-list">
            <li>📊 Track spending across all subscriptions</li>
            <li>⏰ Get payment reminders</li>
            <li>📈 Analyze your subscription costs</li>
            <li>🔄 Easy cancellation management</li>
          </ul>
        </div>

        {/* Form Section */}
        <div className="form-section">
          {/* Success Message */}
          {successMessage && (
            <div className="success-msg">{successMessage}</div>
          )}

          {/* Tabs */}
          <div className="form-tabs">
            <button
              className={`tab-button ${activeTab === "signin" ? "active" : ""}`}
              onClick={() => switchTab("signin")}
            >
              🔐 Sign In
            </button>
            <button
              className={`tab-button ${activeTab === "signup" ? "active" : ""}`}
              onClick={() => switchTab("signup")}
            >
              📝 Register
            </button>
          </div>

          {/* Sign In Panel */}
          {activeTab === "signin" && (
            <div className="form-panel">
              <h2 className="form-title">Welcome Back</h2>
              <p className="form-subtitle">
                Sign in to manage your subscriptions.
              </p>

              {loginError && (
                <div className="error-msg auth-error" role="alert">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-primary">
                  Sign In
                </button>
              </form>

              <div className="form-footer">
                Don't have an account?{" "}
                <a onClick={() => switchTab("signup")}>Register here</a>
              </div>
            </div>
          )}

          {/* Sign Up Panel */}
          {activeTab === "signup" && (
            <div className="form-panel">
              <h2 className="form-title">Create Account</h2>
              <p className="form-subtitle">
                Start tracking your subscriptions today.
              </p>

              {registerError && (
                <div className="error-msg auth-error" role="alert">
                  {registerError}
                </div>
              )}

              <form onSubmit={handleRegister}>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="Min 6 characters"
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    required
                    minLength="6"
                  />
                </div>

                <div className="form-group">
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  {passwordError && (
                    <div className="error-msg">{passwordError}</div>
                  )}
                </div>

                <button type="submit" className="btn-primary">
                  Create Account
                </button>
              </form>

              <div className="form-footer">
                Already have an account?{" "}
                <a onClick={() => switchTab("signin")}>Sign In</a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SubscriptionLogin;
