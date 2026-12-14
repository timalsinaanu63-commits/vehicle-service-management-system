
import { useState } from "react";
import "./ServiceReminders.css";

type Reminder = {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  dueKm: string;
  status: "Upcoming" | "Due Soon" | "Overdue";
  icon: string;
};

const initialReminders: Reminder[] = [
  {
    id: 1,
    title: "General Servicing",
    description: "Engine oil, filters and overall vehicle inspection",
    dueDate: "20 December 2026",
    dueKm: "25,000 KM",
    status: "Upcoming",
    icon: "⚙",
  },
  {
    id: 2,
    title: "Engine Oil Replacement",
    description: "Replace engine oil for better engine performance",
    dueDate: "25 November 2026",
    dueKm: "22,000 KM",
    status: "Due Soon",
    icon: "◉",
  },
  {
    id: 3,
    title: "Brake Inspection",
    description: "Check brake pads and braking system condition",
    dueDate: "10 November 2026",
    dueKm: "21,000 KM",
    status: "Overdue",
    icon: "◈",
  },
];

function ServiceReminders() {
  const [reminders, setReminders] = useState(initialReminders);
  const [filter, setFilter] = useState("All");

  const filteredReminders =
    filter === "All"
      ? reminders
      : reminders.filter((reminder) => reminder.status === filter);

  const upcomingCount = reminders.filter(
    (item) => item.status === "Upcoming"
  ).length;

  const dueSoonCount = reminders.filter(
    (item) => item.status === "Due Soon"
  ).length;

  const overdueCount = reminders.filter(
    (item) => item.status === "Overdue"
  ).length;

  const markCompleted = (id: number) => {
    setReminders((previous) =>
      previous.filter((reminder) => reminder.id !== id)
    );
  };

  return (
    <div className="service-reminders-page">
      <div className="reminders-header">
        <div>
          <span className="reminders-eyebrow">VEHICLE CARE</span>
          <h1>Service Reminders</h1>
          <p>Stay updated and keep your vehicle in its best condition.</p>
        </div>

        <div className="reminder-vehicle-tag">
          <span className="vehicle-tag-icon">🚘</span>
          <div>
            <strong>Suzuki Swift</strong>
            <small>BA XX PA XXXX</small>
          </div>
        </div>
      </div>

      <div className="reminder-highlight">
        <div className="highlight-content">
          <span className="highlight-label">YOUR NEXT SERVICE</span>
          <h2>Keep your vehicle running smoothly</h2>
          <p>
            Your next general servicing is scheduled for 20 December 2026.
            Plan your visit in advance.
          </p>
          <div className="highlight-details">
            <span>📅 20 December 2026</span>
            <span>🛣 25,000 KM</span>
          </div>
        </div>

        <div className="highlight-decoration">
          <div className="highlight-circle">
            <span>⚙</span>
          </div>
        </div>
      </div>

      <div className="reminder-stats">
        <div className="reminder-stat-card upcoming-stat">
          <div className="stat-icon">◷</div>
          <div>
            <span>Upcoming</span>
            <h2>{upcomingCount}</h2>
            <small>Scheduled reminders</small>
          </div>
        </div>

        <div className="reminder-stat-card due-stat">
          <div className="stat-icon">!</div>
          <div>
            <span>Due Soon</span>
            <h2>{dueSoonCount}</h2>
            <small>Needs your attention</small>
          </div>
        </div>

        <div className="reminder-stat-card overdue-stat">
          <div className="stat-icon">⌛</div>
          <div>
            <span>Overdue</span>
            <h2>{overdueCount}</h2>
            <small>Past scheduled date</small>
          </div>
        </div>
      </div>

      <div className="reminders-list-section">
        <div className="reminders-list-header">
          <div>
            <h2>Maintenance Schedule</h2>
            <p>Track your upcoming vehicle maintenance activities.</p>
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="All">All Reminders</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Due Soon">Due Soon</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>

        <div className="reminders-list">
          {filteredReminders.length > 0 ? (
            filteredReminders.map((reminder) => (
              <div className="reminder-item" key={reminder.id}>
                <div className="reminder-item-icon">
                  {reminder.icon}
                </div>

                <div className="reminder-item-content">
                  <div className="reminder-item-title">
                    <h3>{reminder.title}</h3>
                    <span className={`reminder-status ${reminder.status
                      .toLowerCase()
                      .replace(" ", "-")}`}>
                      {reminder.status}
                    </span>
                  </div>

                  <p>{reminder.description}</p>

                  <div className="reminder-item-details">
                    <span>📅 {reminder.dueDate}</span>
                    <span>🛣 {reminder.dueKm}</span>
                  </div>
                </div>

                <button
                  className="reminder-complete-btn"
                  onClick={() => markCompleted(reminder.id)}
                >
                  Mark Done
                </button>
              </div>
            ))
          ) : (
            <div className="reminders-empty">
              <span>✓</span>
              <h3>No reminders found</h3>
              <p>There are no reminders in this category.</p>
            </div>
          )}
        </div>
      </div>

      <div className="reminder-tip">
        <div className="tip-icon">✦</div>
        <div>
          <h3>Vehicle Care Tip</h3>
          <p>
            Regular servicing helps improve vehicle performance, fuel
            efficiency and road safety. Do not ignore scheduled maintenance.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ServiceReminders;
