
import { useEffect, useMemo, useState } from "react";
import "./BookingManagement.css";

const API_URL = "http://localhost:5001/api";

type BookingStatus =
  | "Pending"
  | "Approved"
  | "Completed"
  | "Cancelled"
  | "Rejected";

type Booking = {
  id: number;
  customer: string;
  customer_email: string;
  customer_phone: string;
  vehicleNumber: string;
  serviceType: string;
  date: string;
  time: string;
  description: string;
  status: BookingStatus;
};

const TIME_SLOTS = [
  "09:00", "10:00", "11:00", "12:00",
  "13:00", "14:00", "15:00", "16:00",
];

function getToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function formatDate(date: string) {
  if (!date) return "—";

  return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
    "en-GB",
    { day: "2-digit", month: "short", year: "numeric" }
  );
}

function formatTime(time: string) {
  if (!time) return "—";

  const [hours, minutes] = time.slice(0, 5).split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes));

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function normalizeBooking(item: any): Booking {
  const rawStatus = String(item.status || "Pending");
  const status = (
    rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1).toLowerCase()
  ) as BookingStatus;

  return {
    id: Number(item.id),
    customer: item.customer || item.customer_name || "—",
    customer_email: item.customer_email || "",
    customer_phone: item.customer_phone || "",
    vehicleNumber:
      item.vehicleNumber ||
      item.registration_number ||
      item.registration ||
      "—",
    serviceType: item.service_type || item.serviceType || "",
    date: String(item.booking_date || item.date || "").slice(0, 10),
    time: String(item.booking_time || item.time || "").slice(0, 5),
    description: item.description || "",
    status,
  };
}

function BookingManagement() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedDate, setSelectedDate] = useState(getToday());

  async function apiRequest(endpoint: string, options: RequestInit = {}) {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      throw new Error("Your session has expired. Please log in again.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || data.error || "Something went wrong.");
    }

    return data;
  }

  async function loadBookings() {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await apiRequest("/bookings");
      setBookings((data.bookings || []).map(normalizeBooking));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load bookings."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function updateBookingStatus(id: number, status: BookingStatus) {
    const actionText =
      status === "Approved"
        ? "approve"
        : status === "Rejected"
        ? "reject"
        : status === "Completed"
        ? "mark this booking as completed"
        : "cancel";

    if (!window.confirm(`Are you sure you want to ${actionText} this booking?`)) {
      return;
    }

    setUpdatingId(id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const data = await apiRequest(`/bookings/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });

      setSuccessMessage(
        data.message || `Booking ${status.toLowerCase()} successfully.`
      );

      await loadBookings();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to update booking status."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const totalCount = bookings.length;
  const pendingCount = bookings.filter(b => b.status === "Pending").length;
  const approvedCount = bookings.filter(b => b.status === "Approved").length;
  const completedCount = bookings.filter(b => b.status === "Completed").length;

  const filteredBookings = useMemo(() => {
    return bookings.filter(booking => {
      const matchesFilter =
        activeFilter === "All" || booking.status === activeFilter;

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        booking.customer.toLowerCase().includes(searchText) ||
        booking.vehicleNumber.toLowerCase().includes(searchText) ||
        booking.serviceType.toLowerCase().includes(searchText) ||
        booking.customer_email.toLowerCase().includes(searchText) ||
        booking.customer_phone.toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [bookings, activeFilter, search]);

  const dailyBookings = useMemo(() => {
    return bookings
      .filter(
        booking =>
          booking.date === selectedDate &&
          booking.status !== "Cancelled" &&
          booking.status !== "Rejected"
      )
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [bookings, selectedDate]);

  const bookedTimes = dailyBookings
    .filter(
      booking =>
        booking.status === "Pending" || booking.status === "Approved"
    )
    .map(booking => booking.time);

  const availableSlots = TIME_SLOTS.filter(
    slot => !bookedTimes.includes(slot)
  );

  return (
    <div className="booking-management">

      <div className="booking-header">
        <div>
          <span className="booking-eyebrow">SERVICE OPERATIONS</span>
          <h2>Booking Management</h2>
          <p>Manage customer appointments and service availability.</p>
        </div>

        <button
          type="button"
          className="booking-refresh-button"
          onClick={loadBookings}
          disabled={loading}
        >
          <span className="refresh-symbol">↻</span>
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {errorMessage && (
        <div className="booking-alert booking-alert-error" role="alert">
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage("")} aria-label="Close error">×</button>
        </div>
      )}

      {successMessage && (
        <div className="booking-alert booking-alert-success" role="status">
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage("")} aria-label="Close message">×</button>
        </div>
      )}

      <div className="booking-summary">
        <div className="booking-summary-card">
          <div className="booking-summary-top">
            <span>Total Bookings</span>
            <span className="booking-card-icon navy-icon">▤</span>
          </div>
          <h2>{totalCount}</h2>
          <p>All appointments</p>
        </div>

        <div className="booking-summary-card">
          <div className="booking-summary-top">
            <span>Pending</span>
            <span className="booking-card-icon amber-icon">◷</span>
          </div>
          <h2>{pendingCount}</h2>
          <p>Awaiting approval</p>
        </div>

        <div className="booking-summary-card">
          <div className="booking-summary-top">
            <span>Approved</span>
            <span className="booking-card-icon blue-icon">✓</span>
          </div>
          <h2>{approvedCount}</h2>
          <p>Confirmed appointments</p>
        </div>

        <div className="booking-summary-card">
          <div className="booking-summary-top">
            <span>Completed</span>
            <span className="booking-card-icon purple-icon">✓</span>
          </div>
          <h2>{completedCount}</h2>
          <p>Finished services</p>
        </div>
      </div>

      <div className="booking-panel">
        <div className="booking-section-header">
          <div>
            <span className="booking-section-label">APPOINTMENT CALENDAR</span>
            <h3>Daily Schedule</h3>
            <p>Check booked appointments and available time slots.</p>
          </div>

          <div className="booking-form-group booking-date-control">
            <label htmlFor="booking-schedule-date">Select Date</label>
            <input
              id="booking-schedule-date"
              type="date"
              value={selectedDate}
              onChange={event => setSelectedDate(event.target.value)}
            />
          </div>
        </div>

        <div className="booking-schedule-summary">
          <div className="schedule-summary-item">
            <span className="schedule-dot available-dot"></span>
            <div>
              <strong>{availableSlots.length}</strong>
              <span>Available Slots</span>
            </div>
          </div>

          <div className="schedule-summary-item">
            <span className="schedule-dot booked-dot"></span>
            <div>
              <strong>{bookedTimes.length}</strong>
              <span>Booked Slots</span>
            </div>
          </div>
        </div>

        <div className="booking-time-slots">
          {TIME_SLOTS.map(slot => {
            const isBooked = bookedTimes.includes(slot);

            return (
              <div
                key={slot}
                className={`booking-time-slot ${isBooked ? "booked" : "available"}`}
              >
                <strong>{formatTime(slot)}</strong>
                <span>{isBooked ? "Booked" : "Available"}</span>
              </div>
            );
          })}
        </div>

        <div className="booking-daily-list">
          <div className="booking-daily-heading">
            <h4>Appointments for {formatDate(selectedDate)}</h4>
            <span>{dailyBookings.length} appointments</span>
          </div>

          {dailyBookings.length === 0 ? (
            <div className="booking-schedule-empty">
              No appointments scheduled for this date.
            </div>
          ) : (
            dailyBookings.map(booking => (
              <div className="booking-daily-item" key={booking.id}>
                <div className="booking-daily-time">
                  <strong>{formatTime(booking.time)}</strong>
                  <span>{booking.customer} · {booking.vehicleNumber}</span>
                </div>

                <span className={`booking-status ${booking.status.toLowerCase()}`}>
                  {booking.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="booking-panel booking-list-panel">
        <div className="booking-section-header booking-list-title">
          <div>
            <span className="booking-section-label">CUSTOMER APPOINTMENTS</span>
            <h3>Booking List</h3>
            <p>View and manage all customer service appointments.</p>
          </div>
          <span className="booking-total-label">
            {filteredBookings.length} records
          </span>
        </div>

        <div className="booking-controls">
          <div className="booking-search-wrapper">
            <span className="booking-search-icon">⌕</span>
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search customer, vehicle, phone or service..."
              aria-label="Search bookings"
            />
          </div>

          <select
            value={activeFilter}
            onChange={event => setActiveFilter(event.target.value)}
            aria-label="Filter bookings by status"
          >
            <option value="All">All Bookings</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <div className="booking-empty">Loading customer bookings...</div>
        ) : filteredBookings.length === 0 ? (
          <div className="booking-empty">
            <span className="booking-empty-icon">▤</span>
            <strong>No bookings found</strong>
            <p>Try changing your search or status filter.</p>
          </div>
        ) : (
          <div className="booking-table-wrapper">
            <table className="booking-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Vehicle Number</th>
                  <th>Service Type</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.map(booking => (
                  <tr key={booking.id}>
                    <td>
                      <div className="booking-customer-cell">
                        <strong>{booking.customer}</strong>
                        {booking.customer_phone && (
                          <span>{booking.customer_phone}</span>
                        )}
                      </div>
                    </td>

                    <td>
                      <span className="booking-vehicle-number">
                        {booking.vehicleNumber}
                      </span>
                    </td>

                    <td>{booking.serviceType || "—"}</td>
                    <td>{formatDate(booking.date)}</td>
                    <td>{formatTime(booking.time)}</td>

                    <td>
                      <span className={`booking-status ${booking.status.toLowerCase()}`}>
                        {booking.status}
                      </span>
                    </td>

                    <td>
                      <div className="booking-actions">
                        {booking.status === "Pending" && (
                          <>
                            <button
                              type="button"
                              className="booking-approve-button"
                              disabled={updatingId === booking.id}
                              onClick={() => updateBookingStatus(booking.id, "Approved")}
                            >
                              Approve
                            </button>

                            <button
                              type="button"
                              className="booking-reject-button"
                              disabled={updatingId === booking.id}
                              onClick={() => updateBookingStatus(booking.id, "Rejected")}
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {booking.status === "Approved" && (
                          <>
                            <button
                              type="button"
                              className="booking-approve-button"
                              disabled={updatingId === booking.id}
                              onClick={() => updateBookingStatus(booking.id, "Completed")}
                            >
                              Complete
                            </button>

                            <button
                              type="button"
                              className="booking-reject-button"
                              disabled={updatingId === booking.id}
                              onClick={() => updateBookingStatus(booking.id, "Cancelled")}
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {updatingId === booking.id && (
                          <span className="booking-updating">Updating...</span>
                        )}

                        {booking.status !== "Pending" &&
                          booking.status !== "Approved" && (
                            <span className="booking-no-action">—</span>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingManagement;
