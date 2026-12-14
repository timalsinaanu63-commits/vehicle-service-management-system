
import { useState } from "react";
import "./AdminStaffDashboard.css";

import CustomerManagement from "./sections/Staff/CustomerManagement";
import VehicleManagement from "./sections/Staff/VehicleManagement";
import BookingManagement from "./sections/Staff/BookingManagement";
import ServiceRecords from "./sections/Staff/ServiceRecords";
import ServiceReminders from "./sections/Staff/ServiceReminders";
import StaffManagement from "./sections/Staff/StaffManagement";
import SystemSettings from "./sections/Staff/SystemSettings";

type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "staff" | "customer";
};

type Props = {
  user: User;
  onLogout: () => void;
};

type IconName =
  | "customers"
  | "vehicles"
  | "bookings"
  | "services"
  | "calendar"
  | "plus"
  | "arrow"
  | "chart"
  | "wrench";

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, string> = {
    customers:
      "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 8v6 M23 11h-6",
    vehicles:
      "M5 17h14l1.5-6-2-5h-13l-2 5 1.5 6z M3.5 11h17 M7 17v3 M17 17v3 M6 17h.01 M18 17h.01",
    bookings:
      "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z",
    services:
      "M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 3-3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 13l-3-3 3.7-3.7z",
    calendar:
      "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z",
    plus: "M12 5v14 M5 12h14",
    arrow: "M5 12h14 M13 6l6 6-6 6",
    chart: "M3 3v18h18 M18 17V9 M13 17V5 M8 17v-3",
    wrench:
      "M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 3-3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 13l-3-3 3.7-3.7z",
  };

  return (
    <svg
      className="admin-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

function AdminStaffDashboard({ user, onLogout }: Props) {
  const [activePage, setActivePage] = useState("Dashboard");

  // Admin and Staff use the same dashboard and modules.
  const menuItems = [
    { name: "Dashboard" },
    { name: "Customer Management" },
    { name: "Vehicle Management" },
    { name: "Booking Management" },
    { name: "Service Records" },
    { name: "Service Reminders" },
    { name: "Staff Management" },
    { name: "System Settings" },
  ];

  const summaryCards = [
    {
      title: "Total Customers",
      value: "--",
      description: "Registered customers",
      icon: "customers" as IconName,
      color: "blue",
    },
    {
      title: "Registered Vehicles",
      value: "--",
      description: "Vehicles in the system",
      icon: "vehicles" as IconName,
      color: "purple",
    },
    {
      title: "Total Bookings",
      value: "--",
      description: "Customer appointments",
      icon: "bookings" as IconName,
      color: "orange",
    },
    {
      title: "Service Records",
      value: "--",
      description: "Completed service records",
      icon: "services" as IconName,
      color: "green",
    },
  ];

  const quickActions = [
    {
      title: "Add Customer",
      description: "Register a new customer",
      icon: "customers" as IconName,
      page: "Customer Management",
    },
    {
      title: "Add Vehicle",
      description: "Register a customer vehicle",
      icon: "vehicles" as IconName,
      page: "Vehicle Management",
    },
    {
      title: "Manage Bookings",
      description: "View appointments and availability",
      icon: "calendar" as IconName,
      page: "Booking Management",
    },
    {
      title: "Add Service Record",
      description: "Record completed services",
      icon: "wrench" as IconName,
      page: "Service Records",
    },
  ];

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <nav className="admin-navigation">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`admin-menu-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              {item.name}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-user-info">
            <div className="admin-user-avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>

            <div className="admin-user-details">
              <h4>{user.name}</h4>
              <p>{user.role === "admin" ? "Administrator" : "Staff"}</p>
            </div>
          </div>

          <button className="admin-logout" onClick={onLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h2>{activePage}</h2>
            <p>Vehicle Maintenance and Service Tracking System</p>
          </div>

          <div className="admin-topbar-right">
            <div className="admin-date">
              <Icon name="calendar" />
              <span>{currentDate}</span>
            </div>

            <div className="admin-topbar-user">
              {user.role === "admin" ? "Admin" : "Staff"}
            </div>
          </div>
        </header>

        <section className="admin-content">
          {activePage === "Dashboard" ? (
            <>
              <div className="admin-welcome">
                <div>
                  <span className="admin-welcome-label">
                    MANAGEMENT OVERVIEW
                  </span>
                  <h1>Welcome back, {user.name}!</h1>
                  <p>
                    Here's an overview of your vehicle service center.
                    Manage daily activities from one place.
                  </p>
                </div>

                <div className="admin-welcome-icon">
                  <Icon name="chart" />
                </div>
              </div>

              <div className="admin-section-heading">
                <div>
                  <h3>Business Overview</h3>
                  <p>Summary of your service center activities</p>
                </div>
              </div>

              <div className="admin-summary-grid">
                {summaryCards.map((card) => (
                  <div className="admin-summary-card" key={card.title}>
                    <div className="admin-card-top">
                      <div className={`admin-card-icon ${card.color}`}>
                        <Icon name={card.icon} />
                      </div>
                      <span className="admin-card-indicator">Overview</span>
                    </div>

                    <h2>{card.value}</h2>
                    <h4>{card.title}</h4>
                    <p>{card.description}</p>
                  </div>
                ))}
              </div>

              <div className="admin-dashboard-grid">
                <div className="admin-panel admin-booking-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h3>Booking Overview</h3>
                      <p>Current appointment status</p>
                    </div>
                    <Icon name="bookings" />
                  </div>

                  <div className="admin-booking-status">
                    <div className="admin-status-item">
                      <span className="status-dot pending"></span>
                      <div>
                        <h4>Pending</h4>
                        <p>Awaiting confirmation</p>
                      </div>
                      <strong>--</strong>
                    </div>

                    <div className="admin-status-item">
                      <span className="status-dot confirmed"></span>
                      <div>
                        <h4>Confirmed</h4>
                        <p>Approved appointments</p>
                      </div>
                      <strong>--</strong>
                    </div>

                    <div className="admin-status-item">
                      <span className="status-dot completed"></span>
                      <div>
                        <h4>Completed</h4>
                        <p>Finished appointments</p>
                      </div>
                      <strong>--</strong>
                    </div>

                    <div className="admin-status-item">
                      <span className="status-dot cancelled"></span>
                      <div>
                        <h4>Cancelled</h4>
                        <p>Cancelled appointments</p>
                      </div>
                      <strong>--</strong>
                    </div>
                  </div>

                  <button
                    className="admin-text-button"
                    onClick={() => setActivePage("Booking Management")}
                  >
                    View all bookings
                    <Icon name="arrow" />
                  </button>
                </div>

                <div className="admin-panel admin-quick-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h3>Quick Actions</h3>
                      <p>Frequently used functions</p>
                    </div>
                    <Icon name="plus" />
                  </div>

                  <div className="admin-quick-actions">
                    {quickActions.map((action) => (
                      <button
                        className="admin-quick-action"
                        key={action.title}
                        onClick={() => setActivePage(action.page)}
                      >
                        <div className="admin-quick-icon">
                          <Icon name={action.icon} />
                        </div>

                        <div>
                          <h4>{action.title}</h4>
                          <p>{action.description}</p>
                        </div>

                        <Icon name="arrow" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="admin-panel admin-recent-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h3>Recent Bookings</h3>
                    <p>Latest customer service appointments</p>
                  </div>

                  <button
                    className="admin-text-button"
                    onClick={() => setActivePage("Booking Management")}
                  >
                    View all
                    <Icon name="arrow" />
                  </button>
                </div>

                <div className="admin-table-wrapper">
                  <table className="admin-booking-table">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Vehicle Number</th>
                        <th>Service Type</th>
                        <th>Booking Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      <tr>
                        <td colSpan={5}>
                          <div className="admin-empty-state">
                            <div className="admin-empty-icon">
                              <Icon name="calendar" />
                            </div>

                            <h4>No booking information available</h4>
                            <p>
                              Customer bookings will appear here once
                              the system is connected to the database.
                            </p>

                            <button
                              onClick={() =>
                                setActivePage("Booking Management")
                              }
                            >
                              Go to Booking Management
                            </button>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="admin-dashboard-footer">
                <span>
                  Vehicle Maintenance and Service Tracking System
                </span>
                <span>
                  Logged in as{" "}
                  {user.role === "admin" ? "Administrator" : "Staff"}
                </span>
              </div>
            </>
          ) : activePage === "Customer Management" ? (
            <CustomerManagement />
          ) : activePage === "Vehicle Management" ? (
            <VehicleManagement />
          ) : activePage === "Booking Management" ? (
            <BookingManagement />
          ) : activePage === "Service Records" ? (
            <ServiceRecords />
          ) : activePage === "Service Reminders" ? (
            <ServiceReminders />
          ) : activePage === "Staff Management" ? (
            <StaffManagement />
          ) : activePage === "System Settings" ? (
            <SystemSettings />
          ) : (
            <div className="admin-panel admin-placeholder">
              <h3>{activePage}</h3>
              <p>This section is not available.</p>

              <button
                className="admin-back-button"
                onClick={() => setActivePage("Dashboard")}
              >
                Back to Dashboard
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminStaffDashboard;
