
import { useState } from "react";
import "./CustomerDashboard.css";
import MyVehicle from "./sections/Customer/MyVehicle";
import ServiceHistory from "./sections/Customer/ServiceHistory";
import Appointment from "./sections/Customer/Appointment";
import ServiceReminders from "./sections/Customer/ServiceReminders";
import Feedback from "./sections/Customer/Feedback";
import Profile from "./sections/Customer/Profile";
import Settings from "./sections/Customer/Settings";

type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "staff" | "customer";
};

type CustomerDashboardProps = {
  user: User;
  onLogout: () => void;
};

function CustomerDashboard({ user, onLogout }: CustomerDashboardProps) {
  const [activePage, setActivePage] = useState("Dashboard");

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <nav className="sidebar-menu">
          <a
            href="#"
            className={activePage === "Dashboard" ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              setActivePage("Dashboard");
            }}
          >
            Dashboard
          </a>

          <a
            href="#"
            className={activePage === "My Vehicle" ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              setActivePage("My Vehicle");
            }}
          >
            My Vehicle
          </a>

          <a
            href="#"
            className={activePage === "Service History" ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              setActivePage("Service History");
            }}
          >
            Service History
          </a>

          <a
            href="#"
            className={activePage === "Appointments" ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              setActivePage("Appointments");
            }}
          >
            Appointments
          </a>

          <a
            href="#"
            className={activePage === "Service Reminders" ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              setActivePage("Service Reminders");
            }}
          >
            Service Reminders
          </a>

          <a
            href="#"
            className={activePage === "Feedback" ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              setActivePage("Feedback");
            }}
          >
            Feedback
          </a>

          <a
            href="#"
            className={activePage === "Profile" ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              setActivePage("Profile");
            }}
          >
            Profile
          </a>

          <a
            href="#"
            className={activePage === "Settings" ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              setActivePage("Settings");
            }}
          >
            Settings
          </a>
        </nav>

        <button className="logout-button" onClick={onLogout}>
          Logout
        </button>
      </aside>

      <main className="main-content">
        {activePage === "My Vehicle" ? (
          <MyVehicle />
        ) : activePage === "Service History" ? (
          <ServiceHistory />
        ) : activePage === "Appointments" ? (
          <Appointment />
        ) : activePage === "Service Reminders" ? (
          <ServiceReminders />
        ) : activePage === "Feedback" ? (
          <Feedback />
        ) : activePage === "Profile" ? (
          <Profile />
        ) : activePage === "Settings" ? (
          <Settings />
        ) : (
          <>
            <header className="dashboard-header">
              <div>
                <h1>Customer Dashboard</h1>
                <p>Manage your vehicle service information easily.</p>
              </div>

              <div className="customer-info">
                <div className="profile-circle blue-circle">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span>{user.name}</span>
              </div>
            </header>

            <section className="welcome-banner">
              <h2>Welcome back, {user.name}!</h2>
              <p>
                Here you can view your vehicle information, service history,
                appointments, and service reminders.
              </p>
            </section>

            <section className="summary-cards">
              <div className="dashboard-card">
                <div className="card-header-icon">
                  <h3>My Vehicle</h3>
                  <span className="icon-badge">🚗</span>
                </div>
                <p className="card-value">Suzuki Swift</p>
                <p className="card-sub">BA XX PA XXXX</p>
              </div>

              <div className="dashboard-card">
                <div className="card-header-icon">
                  <h3>Last Service</h3>
                  <span className="icon-badge">🔧</span>
                </div>
                <p className="card-value">12 Aug 2026</p>
                <p className="card-sub">25,000 KM</p>
              </div>

              <div className="dashboard-card">
                <div className="card-header-icon">
                  <h3>Next Service</h3>
                  <span className="icon-badge">⏱️</span>
                  <span className="status-badge-inline">Due Soon</span>
                </div>
                <p className="card-value">Due Soon</p>
                <p className="card-sub">25,000 KM</p>
              </div>
            </section>

            <section className="reminder-section">
              <div>
                <div className="reminder-title-row">
                  <span className="icon-badge-large">📅</span>
                  <h2>Service Reminder</h2>
                </div>
                <p>
                  Your vehicle is due for regular service, schedule your
                  service to keep your vehicle in good condition.
                </p>
              </div>

              <button
                className="primary-button"
                onClick={() => setActivePage("Appointments")}
              >
                Book Appointment
              </button>
            </section>

            <section className="history-section">
              <div className="section-heading">
                <h2>Recent Service History</h2>
                <button className="view-button">View All</button>
              </div>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Service Type</th>
                      <th>Status</th>
                      <th>Cost</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr>
                      <td>28/02/2026</td>
                      <td>Periodic Maintenance</td>
                      <td>
                        <span className="status completed">Completed</span>
                      </td>
                      <td>12,500</td>
                      <td>
                        <a href="#" className="table-link">View Details</a>
                      </td>
                    </tr>

                    <tr>
                      <td>12 Aug 2026</td>
                      <td>General Service</td>
                      <td>
                        <span className="status due">Due Soon</span>
                      </td>
                      <td>45,000</td>
                      <td>
                        <a href="#" className="table-link">View Details</a>
                      </td>
                    </tr>

                    <tr>
                      <td>28 Aug 2026</td>
                      <td>Engine Check</td>
                      <td>
                        <span className="status completed">Completed</span>
                      </td>
                      <td>18,000</td>
                      <td>
                        <a href="#" className="table-link">View Details</a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default CustomerDashboard;
