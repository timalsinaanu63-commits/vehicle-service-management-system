
import { useState } from "react";
import "./Feedback.css";

function Feedback() {
  const [rating, setRating] = useState(0);
  const [serviceType, setServiceType] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (rating === 0 || !serviceType || !message.trim()) {
      return;
    }

    setSubmitted(true);
  };

  const handleNewFeedback = () => {
    setRating(0);
    setServiceType("");
    setMessage("");
    setSubmitted(false);
  };

  return (
    <div className="feedback-page">
      <div className="feedback-header">
        <div>
          <span className="feedback-eyebrow">FEEDBACK</span>
          <h1>Customer Feedback</h1>
          <p>
            We value your experience. Share your feedback to help us improve
            our services.
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="feedback-success">
          <div className="feedback-success-icon">✓</div>
          <h2>Thank You for Your Feedback!</h2>
          <p>
            Your feedback has been submitted successfully.
            We appreciate your time and support.
          </p>
          <button
            className="feedback-submit-button"
            onClick={handleNewFeedback}
          >
            Submit Another Feedback
          </button>
        </div>
      ) : (
        <div className="feedback-content">
          <form className="feedback-form" onSubmit={handleSubmit}>
            <div className="feedback-form-heading">
              <h2>Service Feedback</h2>
              <p>Please complete the details below.</p>
            </div>

            <div className="feedback-field">
              <label>
                Service Type <span>*</span>
              </label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                required
              >
                <option value="">Select service type</option>
                <option value="General Servicing">General Servicing</option>
                <option value="Running Repairs">Running Repairs</option>
                <option value="Engine Repair">Engine Repair</option>
                <option value="Brake Service">Brake Service</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="feedback-field">
              <label>
                Rate Your Experience <span>*</span>
              </label>

              <div className="feedback-rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={rating >= star ? "selected" : ""}
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} out of 5`}
                  >
                    ★
                  </button>
                ))}
              </div>

              <small className="feedback-rating-hint">
                {rating === 0
                  ? "Select a rating from 1 to 5 stars"
                  : rating === 5
                  ? "Excellent"
                  : rating === 4
                  ? "Very Good"
                  : rating === 3
                  ? "Good"
                  : rating === 2
                  ? "Fair"
                  : "Poor"}
              </small>
            </div>

            <div className="feedback-field">
              <label>
                Comments and Suggestions <span>*</span>
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your experience with our service center..."
                rows={5}
                required
                maxLength={1000}
              />
              <small className="feedback-character-count">
                {message.length}/1000 characters
              </small>
            </div>

            <div className="feedback-form-footer">
              <p><span>*</span> Required fields</p>
              <button
                type="submit"
                className="feedback-submit-button"
                disabled={rating === 0 || !serviceType || !message.trim()}
              >
                Submit Feedback <span>→</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Feedback;
