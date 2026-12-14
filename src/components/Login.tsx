
import { useState } from "react";
import type { FormEvent } from "react";
import "./Login.css";
import brezza from "../assets/Brezza.jpg";
import { loginUser, forgotPassword } from "../services/authService";

type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "staff" | "customer";
};

type LoginProps = {
  onLogin: (user: User) => void;
};

type LoginResponse = {
  success: boolean;
  message?: string;
  access_token?: string;
  user?: User;
};

function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showForgot, setShowForgot] = useState(false);

  const [error, setError] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  const [resetEmail, setResetEmail] = useState("");

  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const isValidEmail = (value: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }

    if (!isValidEmail(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await loginUser({
        email: email.trim(),
        password,
      });

      const loginResponse = response as LoginResponse;

      if (
        loginResponse.success &&
        loginResponse.user &&
        loginResponse.access_token
      ) {
        localStorage.setItem(
          "accessToken",
          loginResponse.access_token
        );

        onLogin(loginResponse.user);
      } else {
        setError(
          loginResponse.message ||
          "Login failed. Authentication token was not received."
        );
      }
    } catch {
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setResetMessage("");

    if (!resetEmail.trim()) {
      setResetMessage("Please enter your email.");
      return;
    }

    if (!isValidEmail(resetEmail.trim())) {
      setResetMessage("Please enter a valid email address.");
      return;
    }

    try {
      setResetLoading(true);

      const response = await forgotPassword(resetEmail.trim());

      if (response.success) {
        setResetMessage(
          "If an account exists with this email, a password reset link has been sent. Please check your inbox."
        );
      } else {
        setResetMessage(
          response.message || "Unable to send reset link. Please try again."
        );
      }
    } catch {
      setResetMessage(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setResetLoading(false);
    }
  };

  const background = (
    <>
      <div
        className="moving-background"
        style={{
          backgroundImage: `url(${brezza})`,
        }}
      ></div>

      <div className="background-overlay"></div>
    </>
  );

  if (showForgot) {
    return (
      <div className="login-page">
        {background}

        <div className="login-box forgot-box">
          <h2>Forgot Password?</h2>

          <p className="forgot-text">
            Enter your registered email address and we will send you a secure password reset link.
          </p>

          <form onSubmit={handleForgotPassword}>
            <div className="input-group">
              <label>Email</label>

              <input
                type="email"
                placeholder="Enter your registered email"
                value={resetEmail}
                onChange={(e) => {
                  setResetEmail(e.target.value);
                  setResetMessage("");
                }}
                disabled={resetLoading}
              />
            </div>

            {resetMessage && (
              <p
                className="reset-message"
                role="status"
                style={{
                  color:
                    resetMessage.startsWith("Unable") ||
                    resetMessage.startsWith("Please")
                      ? "#c0392b"
                      : "#168653",
                }}
              >
                {resetMessage}
              </p>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={resetLoading}
            >
              {resetLoading ? "Sending Reset Link..." : "Send Reset Link"}
            </button>
          </form>

          <button
            type="button"
            className="back-button"
            onClick={() => {
              setShowForgot(false);
              setResetEmail("");
              setResetMessage("");
            }}
          >
            Back to Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      {background}

      <div className="login-box">
        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label className="login-main-label">Email</label>

            <input
              type="email"
              className="login-input-field"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
            />
          </div>

          <div className="input-group">
            <label className="login-main-label">Password</label>

            <input
              type="password"
              className="login-input-field"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <div className="login-options">
            <button
              type="button"
              className="forgot-button"
              onClick={() => {
                setShowForgot(true);
                setError("");
                setResetMessage("");
              }}
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
