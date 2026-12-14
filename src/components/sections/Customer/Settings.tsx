
import { useState, type FormEvent } from "react";
import "./Settings.css";

function Settings() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage("Please complete all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setMessage("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("New password and confirm password do not match.");
      return;
    }

    setMessage(
      "Password form validated. Connect the backend to securely update your password."
    );
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <span className="settings-eyebrow">ACCOUNT PREFERENCES</span>
        <h1>Settings</h1>
        <p>Manage your account security and preferences.</p>
      </div>

      <div className="settings-card">
        <div className="settings-section-heading">
          <h2>Security Settings</h2>
          <p>Keep your account secure by updating your password.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="settings-fields">
            <div className="settings-field">
              <label htmlFor="current-password">Current Password</label>
              <input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                autoComplete="current-password"
                required
              />
            </div>

            <div className="settings-field">
              <label htmlFor="new-password">New Password</label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                autoComplete="new-password"
                required
              />
            </div>

            <div className="settings-field">
              <label htmlFor="confirm-password">Confirm New Password</label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          {message && <p className="settings-message">{message}</p>}

          <div className="settings-footer">
            <button type="submit" className="settings-button">
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Settings;
