
import { useEffect, useRef, useState } from "react";
import { verifyEmail } from "../../services/authService";

type Status = "loading" | "success" | "error";

function VerifyEmail() {
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState(
    "Please wait while we verify your email address."
  );

  const verificationStarted = useRef(false);

  useEffect(() => {
    if (verificationStarted.current) return;
    verificationStarted.current = true;

    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (!token) {
      setStatus("error");
      setMessage(
        "The verification link is invalid or incomplete. Please check your email and try again."
      );
      return;
    }

    verifyEmail(token)
      .then((response) => {
        if (response.success) {
          setStatus("success");
          setMessage(
            "Your email address has been successfully verified. Your account is now active, and you can sign in to access our services."
          );
        } else {
          setStatus("error");
          setMessage(
            response.message ||
              "This verification link is invalid or has already been used. Please request a new verification email."
          );
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage(
          "We could not complete your email verification. Please check your internet connection and try again."
        );
      });
  }, []);

  const goToLogin = () => {
    window.location.href = "/";
  };

  return (
    <div className="verification-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .verification-page {
          min-height: 100vh;
          background: #f3f6fb;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 30px 16px;
          font-family: Arial, sans-serif;
        }

        .verification-card {
          width: 100%;
          max-width: 490px;
          background: white;
          border-radius: 18px;
          padding: 42px 38px;
          text-align: center;
          box-shadow: 0 12px 40px rgba(20, 48, 80, 0.09);
        }

        .verification-brand {
          color: #183b61;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          margin-bottom: 30px;
        }

        .verification-icon {
          width: 76px;
          height: 76px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
        }

        .verification-icon.success {
          background: #e4f5ec;
          color: #168653;
        }

        .verification-icon.error {
          background: #fff0ed;
          color: #d45b45;
        }

        .verification-icon.loading {
          background: #eaf1fa;
          color: #24558b;
        }

        .verification-icon svg {
          width: 38px;
          height: 38px;
        }

        .verification-title {
          color: #183b61;
          font-size: 27px;
          font-weight: 700;
          margin: 0 0 12px;
        }

        .verification-subtitle {
          color: #718096;
          font-size: 14px;
          line-height: 1.7;
          margin: 0 0 28px;
        }

        .verification-message {
          background: #f7f9fc;
          border: 1px solid #e8edf4;
          border-radius: 12px;
          padding: 19px;
          margin-bottom: 25px;
          color: #536477;
          font-size: 14px;
          line-height: 1.7;
        }

        .verification-status {
          color: #183b61;
          font-weight: 700;
          margin-bottom: 7px;
          display: block;
        }

        .verification-button {
          width: 100%;
          background: #183f69;
          color: white;
          border: none;
          border-radius: 9px;
          padding: 15px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .verification-button:hover {
          background: #24588d;
        }

        .verification-footer {
          color: #98a4b3;
          font-size: 12px;
          margin-top: 28px;
        }

        .verification-spinner {
          width: 35px;
          height: 35px;
          border: 4px solid #d5e2f0;
          border-top-color: #24558b;
          border-radius: 50%;
          animation: verify-spin 0.8s linear infinite;
        }

        @keyframes verify-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 480px) {
          .verification-card {
            padding: 35px 23px;
          }

          .verification-title {
            font-size: 23px;
          }
        }
      `}</style>

      <div className="verification-card">

        <div className="verification-brand">
          Shree Krishna Auto Service Center
        </div>

        <div className={`verification-icon ${status}`}>
          {status === "loading" && (
            <div className="verification-spinner" />
          )}

          {status === "success" && (
            <svg viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6L9 17l-5-5" />
              <circle cx="12" cy="12" r="10" />
            </svg>
          )}

          {status === "error" && (
            <svg viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2"
              strokeLinecap="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4" />
              <path d="M12 16h.01" />
            </svg>
          )}
        </div>

        <h1 className="verification-title">
          {status === "loading"
            ? "Email Verification"
            : status === "success"
            ? "Email Verified Successfully!"
            : "Verification Unsuccessful"}
        </h1>

        <p className="verification-subtitle">
          {status === "loading"
            ? "We are securely verifying your email address."
            : status === "success"
            ? "Thank you for choosing Shree Krishna Auto Service Center."
            : "We were unable to verify your email address."}
        </p>

        <div className="verification-message">
          <span className="verification-status">
            {status === "loading"
              ? "Verifying your account..."
              : status === "success"
              ? "Your account is now active."
              : "Verification could not be completed."}
          </span>

          {message}
        </div>

        {status !== "loading" && (
          <button
            className="verification-button"
            onClick={goToLogin}
          >
            {status === "success"
              ? "Proceed to Login →"
              : "Back to Login"}
          </button>
        )}

        <div className="verification-footer">
          Secure Account Verification
          <br />
          © Shree Krishna Auto Service Center
        </div>

      </div>
    </div>
  );
}

export default VerifyEmail;
