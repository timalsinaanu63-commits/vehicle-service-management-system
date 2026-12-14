
import { useEffect, useMemo, useState } from "react";
import "./ServiceReminders.css";

const API_URL = "http://localhost:5001/api";

interface Reminder {
  id: number;
  vehicle_id: number;
  reminder_type: string;
  title: string;
  scheduled_date: string;
  email_sent: boolean;
  registration_number: string;
  brand: string;
  model: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  last_service_date: string | null;
  last_service_mileage: number;
  expected_service_date: string | null;
  expected_service_mileage: number;
}

function ServiceReminders() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sendingId, setSendingId] = useState<number | null>(null);

  const token = localStorage.getItem("accessToken");

  const loadReminders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/reminders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load reminders.");
      }

      const serviceReminders = (data.reminders || []).filter(
        (item: Reminder) => !item.reminder_type.startsWith("free_coupon")
      );

      setReminders(serviceReminders);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReminders();
  }, []);

  const getStatus = (type: string) => {
    if (type === "overdue") return "Overdue";
    if (type === "due" || type === "mileage_due") return "Due";
    return "Upcoming";
  };

  const getStatusClass = (type: string) => {
    if (type === "overdue") return "overdue";
    if (type === "due" || type === "mileage_due") return "due";
    return "upcoming";
  };

  const formatDate = (date: string | null | undefined) => {
    if (!date) return "N/A";

    const parts = date.split("-");
    if (parts.length !== 3) return date;

    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  const formatMileage = (value: number | null | undefined) => {
    return `${Number(value || 0).toLocaleString("en-US")} KM`;
  };

  const counts = useMemo(() => ({
    total: reminders.length,
    upcoming: reminders.filter(
      item => item.reminder_type === "upcoming"
    ).length,
    due: reminders.filter(
      item =>
        item.reminder_type === "due" ||
        item.reminder_type === "mileage_due"
    ).length,
    overdue: reminders.filter(
      item => item.reminder_type === "overdue"
    ).length,
  }), [reminders]);

  const filteredReminders = useMemo(() => {
    return reminders.filter(reminder => {
      const type = reminder.reminder_type;

      const matchesFilter =
        filter === "all" ||
        (filter === "due"
          ? type === "due" || type === "mileage_due"
          : type === filter);

      const searchText = search.toLowerCase();

      const matchesSearch =
        !searchText ||
        `${reminder.customer_name} ${reminder.customer_phone} ${reminder.registration_number} ${reminder.brand} ${reminder.model} ${reminder.title}`
          .toLowerCase()
          .includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [reminders, filter, search]);

  const sendReminder = async (id: number) => {
    try {
      setSendingId(id);

      const response = await fetch(
        `${API_URL}/reminders/${id}/send`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send email.");
      }

      alert(data.message || "Reminder email sent successfully.");
      await loadReminders();
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Unable to send email."
      );
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div className="service-reminders-page">
      <div className="reminders-header">
        <div>
          <h2>Service Reminders</h2>
          <p>Manage vehicle service schedules and customer reminders.</p>
        </div>

        <button
          className="refresh-reminders"
          onClick={loadReminders}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="reminder-summary">
        <div className="summary-item">
          <span>Total Reminders</span>
          <strong>{counts.total}</strong>
        </div>

        <div className="summary-item">
          <span>Upcoming</span>
          <strong>{counts.upcoming}</strong>
        </div>

        <div className="summary-item">
          <span>Due</span>
          <strong>{counts.due}</strong>
        </div>

        <div className="summary-item">
          <span>Overdue</span>
          <strong>{counts.overdue}</strong>
        </div>
      </div>

      <div className="reminder-rule">
        <strong>Service Reminder Rule:</strong>
        <span>Every 5 months or 4,500 KM, whichever comes first.</span>
      </div>

      {error && <div className="reminder-error">{error}</div>}

      <section className="reminder-management">
        <div className="management-heading">
          <div>
            <h3>Reminder Records</h3>
            <p>Vehicle, customer and service information.</p>
          </div>

          <span>{filteredReminders.length} Records</span>
        </div>

        <div className="reminder-toolbar">
          <input
            type="text"
            className="reminder-search"
            placeholder="Search vehicle, customer or phone number..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <div className="reminder-filters">
            {[
              ["all", "All"],
              ["upcoming", "Upcoming"],
              ["due", "Due"],
              ["overdue", "Overdue"],
            ].map(([value, label]) => (
              <button
                key={value}
                className={filter === value ? "active" : ""}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="reminder-empty">Loading reminders...</div>
        ) : filteredReminders.length === 0 ? (
          <div className="reminder-empty">
            <h4>No reminders found</h4>
            <p>No service reminders match your search.</p>
          </div>
        ) : (
          <div className="reminder-list">
            {filteredReminders.map(reminder => (
              <div className="reminder-card" key={reminder.id}>
                <div className="reminder-card-header">
                  <div>
                    <h4>{reminder.title}</h4>
                    <span className="reminder-date">
                      Reminder Date: {formatDate(reminder.scheduled_date)}
                    </span>
                  </div>

                  <span
                    className={`reminder-status ${getStatusClass(
                      reminder.reminder_type
                    )}`}
                  >
                    {getStatus(reminder.reminder_type)}
                  </span>
                </div>

                <div className="reminder-details">
                  <div className="detail-column">
                    <span className="detail-heading">VEHICLE DETAILS</span>

                    <strong>
                      {reminder.brand} {reminder.model}
                    </strong>

                    <p>
                      Registration Number: {reminder.registration_number || "N/A"}
                    </p>
                  </div>

                  <div className="detail-column">
                    <span className="detail-heading">CUSTOMER DETAILS</span>

                    <strong>{reminder.customer_name || "N/A"}</strong>

                    <p>Phone: {reminder.customer_phone || "N/A"}</p>
                    <p>Email: {reminder.customer_email || "N/A"}</p>
                  </div>
                </div>

                <div className="service-information">
                  <h5>Service Information</h5>

                  <div className="service-information-grid">
                    <div>
                      <span>Last Service Date</span>
                      <strong>
                        {formatDate(reminder.last_service_date)}
                      </strong>
                    </div>

                    <div>
                      <span>Last Service KM</span>
                      <strong>
                        {formatMileage(reminder.last_service_mileage)}
                      </strong>
                    </div>

                    <div>
                      <span>Expected Service Date</span>
                      <strong>
                        {formatDate(reminder.expected_service_date)}
                      </strong>
                    </div>

                    <div>
                      <span>Expected Service KM</span>
                      <strong>
                        {formatMileage(reminder.expected_service_mileage)}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="reminder-card-footer">
                  <span
                    className={
                      reminder.email_sent ? "email-sent" : "email-pending"
                    }
                  >
                    {reminder.email_sent
                      ? "Email Sent"
                      : "Email Not Sent"}
                  </span>

                  {!reminder.email_sent && (
                    <button
                      className="send-reminder-button"
                      onClick={() => sendReminder(reminder.id)}
                      disabled={sendingId === reminder.id}
                    >
                      {sendingId === reminder.id
                        ? "Sending..."
                        : "Send Email"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ServiceReminders;
