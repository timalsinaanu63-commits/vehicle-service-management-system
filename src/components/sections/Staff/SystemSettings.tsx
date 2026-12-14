
import { useState, type FormEvent } from "react";
import "./SystemSettings.css";

const API_URL = "http://localhost:5001/api";

function SystemSettings() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("error");

  const handlePasswordChange = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage("Please fill in all password fields.");
      setMessageType("error");
      return;
    }

    // Password length validation
    if (newPassword.length < 8) {
      setMessage("New password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    // Password strength validation
    const hasUppercase = /[A-Z]/.test(newPassword);
    const hasLowercase = /[a-z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);
    const hasSpecialCharacter = /[!@#$%^&*(),.?":{}|<>_\-+=]/.test(
      newPassword
    );

    if (
      !hasUppercase ||
      !hasLowercase ||
      !hasNumber ||
      !hasSpecialCharacter
    ) {
      setMessage(
        "Password must include uppercase, lowercase, number and special character."
      );
      setMessageType("error");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("New password and confirm password do not match.");
      setMessageType("error");
      return;
    }

    if (currentPassword === newPassword) {
      setMessage("New password must be different from your current password.");
      setMessageType("error");
      return;
    }

    const token = localStorage.getItem("accessToken");

    if (!token) {
      setMessage("Please log in again to change your password.");
      setMessageType("error");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API_URL}/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to change password.");
      }

      setMessage(data.message || "Password changed successfully.");
      setMessageType("success");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  const renderPasswordInput = (
    label: string,
    value: string,
    setter: (value: string) => void,
    visible: boolean,
    toggle: () => void,
    placeholder: string,
    autoComplete: string
  ) => (
    <div className="settings-field">
      <label>{label}</label>

      <div className="settings-password-wrapper">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => setter(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
        />

        <button
          type="button"
          className="settings-show-password"
          onClick={toggle}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="system-settings">
      <div className="settings-page-header">
        <div>
          <h2>System Settings</h2>
          <p>Manage your account password.</p>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-heading-icon">🔒</div>

          <div>
            <h3>Change Password</h3>
            <p>Update your password to keep your account secure.</p>
          </div>
        </div>

        <form
          className="settings-password-form"
          onSubmit={handlePasswordChange}
        >
          {renderPasswordInput(
            "Current Password",
            currentPassword,
            setCurrentPassword,
            showCurrent,
            () => setShowCurrent((previous) => !previous),
            "Enter current password",
            "current-password"
          )}

          {renderPasswordInput(
            "New Password",
            newPassword,
            setNewPassword,
            showNew,
            () => setShowNew((previous) => !previous),
            "Enter new password",
            "new-password"
          )}

          {renderPasswordInput(
            "Confirm New Password",
            confirmPassword,
            setConfirmPassword,
            showConfirm,
            () => setShowConfirm((previous) => !previous),
            "Confirm new password",
            "new-password"
          )}

          <p className="settings-password-hint">
            Password must contain at least 8 characters, including uppercase,
            lowercase, number and special character.
          </p>

          {message && (
            <div
              className={`settings-message ${messageType}`}
              role="alert"
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            className="settings-save-button"
            disabled={saving}
          >
            {saving ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SystemSettings;
