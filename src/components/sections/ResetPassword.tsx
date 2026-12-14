
import { useState } from "react";
import { resetPassword } from "../../services/authService";

function ResetPassword() {
  const token = new URLSearchParams(window.location.search).get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const passwordRules = {
    minLength: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>_\-+=]/.test(password),
  };

  const isStrongPassword = Object.values(passwordRules).every(Boolean);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    if (!token) {
      setMessage("Invalid or missing password reset link.");
      return;
    }

    if (!isStrongPassword) {
      setMessage("Please meet all password requirements.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const result = await resetPassword(token, password);

      if (result.success) {
        setSuccess(true);
        setMessage("Your password has been reset successfully.");
      } else {
        setMessage(result.message || "Unable to reset your password.");
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const Rule = ({ valid, label }: { valid: boolean; label: string }) => (
    <p style={{ color: valid ? "#16803c" : "#777", margin: "6px 0" }}>
      {valid ? "✓" : "○"} {label}
    </p>
  );

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>
          {success ? "Password Updated" : "Reset Your Password"}
        </h1>

        <p style={styles.subtitle}>
          {success
            ? "Your password has been changed successfully."
            : "Create a strong new password for your account."}
        </p>

        {!success && (
          <form onSubmit={handleSubmit}>
            <label style={styles.label}>New Password</label>
            <input
              style={styles.input}
              type="password"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div style={styles.rules}>
              <Rule valid={passwordRules.minLength} label="At least 8 characters" />
              <Rule valid={passwordRules.uppercase} label="One uppercase letter (A–Z)" />
              <Rule valid={passwordRules.lowercase} label="One lowercase letter (a–z)" />
              <Rule valid={passwordRules.number} label="One number (0–9)" />
              <Rule valid={passwordRules.special} label="One special character (!@#$...)" />
            </div>

            <label style={styles.label}>Confirm New Password</label>
            <input
              style={styles.input}
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            {confirmPassword && (
              <p style={{ color: password === confirmPassword ? "#16803c" : "#dc2626" }}>
                {password === confirmPassword
                  ? "✓ Passwords match"
                  : "Passwords do not match"}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !isStrongPassword || password !== confirmPassword}
              style={styles.button}
            >
              {loading ? "Updating Password..." : "Reset Password"}
            </button>
          </form>
        )}

        {message && (
          <p style={{ color: success ? "#16803c" : "#dc2626", marginTop: 18 }}>
            {message}
          </p>
        )}

        {success && (
          <button
            style={styles.button}
            onClick={() => {
              window.location.href = "/";
            }}
          >
            Return to Login
          </button>
        )}
      </div>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f3f6fb",
    padding: 20,
    boxSizing: "border-box",
  },
  card: {
    width: "100%",
    maxWidth: 450,
    background: "#ffffff",
    padding: 35,
    borderRadius: 14,
    boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
    boxSizing: "border-box",
  },
  title: {
    color: "#142b4a",
    fontSize: 26,
    marginBottom: 10,
  },
  subtitle: {
    color: "#687386",
    marginBottom: 25,
    lineHeight: 1.5,
  },
  label: {
    display: "block",
    fontWeight: 600,
    color: "#26364a",
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    width: "100%",
    padding: 13,
    border: "1px solid #d5dce5",
    borderRadius: 7,
    fontSize: 15,
    boxSizing: "border-box",
  },
  rules: {
    background: "#f8fafc",
    padding: "10px 14px",
    borderRadius: 8,
    marginTop: 12,
    fontSize: 13,
  },
  button: {
    width: "100%",
    padding: 14,
    marginTop: 22,
    background: "#173b67",
    color: "#ffffff",
    border: "none",
    borderRadius: 7,
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
  },
};

export default ResetPassword;
