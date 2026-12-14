
import { useEffect, useState, type FormEvent } from "react";
import "./Appointment.css";

const API_URL = "http://localhost:5001/api";
const BOOKING_CAPACITY = 2;

const TIME_SLOTS = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
];

type AppointmentStatus =
  | "Pending"
  | "Approved"
  | "Completed"
  | "Cancelled"
  | "Rejected";

type Vehicle = {
  id: number;
  brand: string;
  model: string;
  registration_number: string;
};

type Appointment = {
  id: number;
  vehicle: string;
  registration: string;
  serviceType: string;
  date: string;
  time: string;
  description: string;
  status: AppointmentStatus;
  bookedOn: string;
};

type SlotAvailability = {
  time: string;
  booked_count: number;
  remaining_capacity: number | null;
  is_full: boolean;
  is_blocked: boolean;
  available: boolean;
  capacity_known: boolean;
};

const SERVICE_TYPES = [
  "Servicing",
  "Running Repairs",
  "Denting",
  "Painting",
  "Denting and Painting",
];

function getToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(date: string) {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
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

function getToken() {
  return localStorage.getItem("accessToken");
}

function toBoolean(value: any, fallback = false) {
  if (value === undefined || value === null) return fallback;
  if (typeof value === "string") {
    return value.toLowerCase() === "true" || value === "1";
  }
  return Boolean(value);
}

function getSlotTime(slot: any): string {
  return String(
    typeof slot === "object" && slot !== null ? slot.time || "" : slot || ""
  ).slice(0, 5);
}

async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = getToken();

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
    throw new Error(
      data.message || data.error || "Something went wrong. Please try again."
    );
  }

  return data;
}

function normalizeAppointment(item: any): Appointment {
  const vehicleName =
    item.vehicle ||
    [item.brand, item.model].filter(Boolean).join(" ") ||
    "Vehicle";

  return {
    id: Number(item.id),
    vehicle: vehicleName,
    registration:
      item.registration ||
      item.registration_number ||
      item.vehicleNumber ||
      "—",
    serviceType: item.service_type || item.serviceType || "",
    date: String(item.booking_date || item.date || "").slice(0, 10),
    time: String(item.booking_time || item.time || "").slice(0, 5),
    description: item.description || "",
    status: item.status || "Pending",
    bookedOn: String(item.created_at || item.bookedOn || "").slice(0, 10),
  };
}

export default function Appointment() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [vehicleId, setVehicleId] = useState("");
  const [serviceType, setServiceType] = useState("Servicing");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [description, setDescription] = useState("");

  const [slotAvailability, setSlotAvailability] = useState<
    SlotAvailability[]
  >([]);
  const [dateBlocked, setDateBlocked] = useState(false);
  const [totalAvailable, setTotalAvailable] = useState(0);

  const [activeFilter, setActiveFilter] = useState("All");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState<number | null>(null);

  const today = getToday();

  const selectedVehicle = vehicles.find(
    (item) => String(item.id) === vehicleId
  );

  const selectedSlot = slotAvailability.find(
    (slot) => slot.time === time
  );

  const filteredAppointments =
    activeFilter === "All"
      ? appointments
      : appointments.filter(
          (appointment) => appointment.status === activeFilter
        );

  const pendingCount = appointments.filter(
    (appointment) => appointment.status === "Pending"
  ).length;

  const approvedCount = appointments.filter(
    (appointment) => appointment.status === "Approved"
  ).length;

  const completedCount = appointments.filter(
    (appointment) => appointment.status === "Completed"
  ).length;

  async function loadVehicles() {
    const data = await apiRequest("/customer/vehicles");

    const vehicleList: Vehicle[] = (data.vehicles || []).map((item: any) => ({
      id: Number(item.id),
      brand: item.brand || "",
      model: item.model || "",
      registration_number: item.registration_number || "",
    }));

    setVehicles(vehicleList);

    if (vehicleList.length > 0) {
      setVehicleId((current) =>
        current && vehicleList.some((item) => String(item.id) === current)
          ? current
          : String(vehicleList[0].id)
      );
    }
  }

  async function loadAppointments() {
    const data = await apiRequest("/customer/bookings");

    setAppointments(
      (data.bookings || []).map((item: any) =>
        normalizeAppointment(item)
      )
    );
  }

  async function loadAvailability(selectedDate: string) {
    if (!selectedDate) {
      setSlotAvailability([]);
      setDateBlocked(false);
      setTotalAvailable(0);
      return;
    }

    setAvailabilityLoading(true);
    setTime("");

    try {
      const data = await apiRequest(
        `/bookings/availability?date=${encodeURIComponent(selectedDate)}`
      );

      const blockedDate = toBoolean(data.date_blocked);
      setDateBlocked(blockedDate);

      const availableList = Array.isArray(data.available_slots)
        ? data.available_slots
        : Array.isArray(data.available)
        ? data.available
        : [];

      const bookedList = Array.isArray(data.booked_slots)
        ? data.booked_slots
        : [];

      const blockedList = Array.isArray(data.blocked_slots)
        ? data.blocked_slots
        : [];

      const availableTimes = availableList.map(getSlotTime);
      const bookedTimes = bookedList.map(getSlotTime);
      const blockedTimes = blockedList.map(getSlotTime);

      const detailedSlots = Array.isArray(data.slot_availability)
        ? data.slot_availability
        : [];

      const normalizedSlots: SlotAvailability[] = TIME_SLOTS.map(
        (slotTime) => {
          const detail = detailedSlots.find(
            (item: any) => getSlotTime(item) === slotTime
          );

          if (detail) {
            const bookedCount = Number(detail.booked_count ?? 0);
            const remainingCapacity = Number(
              detail.remaining_capacity ??
                Math.max(0, BOOKING_CAPACITY - bookedCount)
            );

            const isBlocked = toBoolean(detail.is_blocked);
            const isFull = toBoolean(
              detail.is_full,
              remainingCapacity <= 0
            );

            return {
              time: slotTime,
              booked_count: bookedCount,
              remaining_capacity: remainingCapacity,
              is_full: isFull,
              is_blocked: isBlocked,
              available:
                !blockedDate &&
                toBoolean(
                  detail.available,
                  !isFull && !isBlocked
                ),
              capacity_known: true,
            };
          }

          const isBlocked = blockedTimes.includes(slotTime);
          const isAvailable = availableTimes.includes(slotTime);
          const isFull = bookedTimes.includes(slotTime);

          return {
            time: slotTime,
            booked_count: 0,
            remaining_capacity: null,
            is_full: isFull,
            is_blocked: isBlocked,
            available:
              !blockedDate && !isBlocked && isAvailable && !isFull,
            capacity_known: false,
          };
        }
      );

      setSlotAvailability(normalizedSlots);

      const availableCount = normalizedSlots.filter(
        (slot) => slot.available
      ).length;

      setTotalAvailable(
        Number.isFinite(Number(data.total_available))
          ? Number(data.total_available)
          : availableCount
      );
    } catch (error) {
      setSlotAvailability([]);
      setDateBlocked(false);
      setTotalAvailable(0);

      throw error;
    } finally {
      setAvailabilityLoading(false);
    }
  }

  async function loadPageData() {
    setLoading(true);
    setErrorMessage("");

    try {
      await Promise.all([loadVehicles(), loadAppointments()]);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to load appointments."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPageData();
  }, []);

  useEffect(() => {
    setSlotAvailability([]);
    setTime("");
    setDateBlocked(false);
    setTotalAvailable(0);

    if (!date) return;

    let active = true;

    async function checkAvailability() {
      setAvailabilityLoading(true);
      setErrorMessage("");

      try {
        const data = await apiRequest(
          `/bookings/availability?date=${encodeURIComponent(date)}`
        );

        if (!active) return;

        const blockedDate = toBoolean(data.date_blocked);
        setDateBlocked(blockedDate);

        const availableList = Array.isArray(data.available_slots)
          ? data.available_slots
          : Array.isArray(data.available)
          ? data.available
          : [];

        const bookedList = Array.isArray(data.booked_slots)
          ? data.booked_slots
          : [];

        const blockedList = Array.isArray(data.blocked_slots)
          ? data.blocked_slots
          : [];

        const availableTimes = availableList.map(getSlotTime);
        const bookedTimes = bookedList.map(getSlotTime);
        const blockedTimes = blockedList.map(getSlotTime);

        const detailedSlots = Array.isArray(data.slot_availability)
          ? data.slot_availability
          : [];

        const normalizedSlots: SlotAvailability[] = TIME_SLOTS.map(
          (slotTime) => {
            const detail = detailedSlots.find(
              (item: any) => getSlotTime(item) === slotTime
            );

            if (detail) {
              const bookedCount = Number(detail.booked_count ?? 0);
              const remainingCapacity = Number(
                detail.remaining_capacity ??
                  Math.max(0, BOOKING_CAPACITY - bookedCount)
              );

              const isBlocked = toBoolean(detail.is_blocked);
              const isFull = toBoolean(
                detail.is_full,
                remainingCapacity <= 0
              );

              return {
                time: slotTime,
                booked_count: bookedCount,
                remaining_capacity: remainingCapacity,
                is_full: isFull,
                is_blocked: isBlocked,
                available:
                  !blockedDate &&
                  toBoolean(
                    detail.available,
                    !isFull && !isBlocked
                  ),
                capacity_known: true,
              };
            }

            const isBlocked = blockedTimes.includes(slotTime);
            const isAvailable = availableTimes.includes(slotTime);
            const isFull = bookedTimes.includes(slotTime);

            return {
              time: slotTime,
              booked_count: 0,
              remaining_capacity: null,
              is_full: isFull,
              is_blocked: isBlocked,
              available:
                !blockedDate && !isBlocked && isAvailable && !isFull,
              capacity_known: false,
            };
          }
        );

        setSlotAvailability(normalizedSlots);

        setTotalAvailable(
          Number.isFinite(Number(data.total_available))
            ? Number(data.total_available)
            : normalizedSlots.filter((slot) => slot.available).length
        );
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to check available time slots."
          );
        }
      } finally {
        if (active) setAvailabilityLoading(false);
      }
    }

    checkAvailability();

    return () => {
      active = false;
    };
  }, [date]);

  async function handleBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    if (!vehicleId) {
      setErrorMessage("Please select a registered vehicle.");
      return;
    }

    if (!date || date < today) {
      setErrorMessage("Please select a valid appointment date.");
      return;
    }

    if (dateBlocked) {
      setErrorMessage("Bookings are not available on this date.");
      return;
    }

    const currentSlot = slotAvailability.find(
      (slot) => slot.time === time
    );

    if (!currentSlot || !currentSlot.available) {
      setErrorMessage(
        "This time slot is no longer available. Please select another time."
      );
      return;
    }

    setBookingLoading(true);

    try {
      const data = await apiRequest("/customer/bookings", {
        method: "POST",
        body: JSON.stringify({
          vehicle_id: Number(vehicleId),
          service_type: serviceType,
          date,
          time,
          description: description.trim(),
        }),
      });

      setSuccessMessage(
        data.message || "Your appointment request has been submitted."
      );

      setTime("");
      setDescription("");
      setActiveFilter("All");

      await Promise.all([
        loadAppointments(),
        loadAvailability(date),
      ]);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to submit your appointment."
      );

      // Refresh availability in case another customer booked the slot.
      if (date) {
        try {
          await loadAvailability(date);
        } catch {
          // The original booking error is already displayed.
        }
      }
    } finally {
      setBookingLoading(false);
    }
  }

  async function cancelAppointment(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    setErrorMessage("");
    setSuccessMessage("");
    setCancelLoading(id);

    try {
      const data = await apiRequest(`/customer/bookings/${id}/cancel`, {
        method: "PUT",
      });

      setSuccessMessage(
        data.message || "Appointment cancelled successfully."
      );

      await loadAppointments();

      if (date) {
        await loadAvailability(date);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to cancel this appointment."
      );
    } finally {
      setCancelLoading(null);
    }
  }

  function getSlotLabel(slot: SlotAvailability) {
    if (dateBlocked) return "Date unavailable";
    if (slot.is_blocked) return "Blocked";
    if (slot.is_full) return "Fully booked";

    if (slot.capacity_known) {
      return `${slot.booked_count}/${BOOKING_CAPACITY} booked · ${slot.remaining_capacity} space(s) left`;
    }

    return "Available";
  }

  return (
    <div className="appointment-page">
      <div className="appointment-header">
        <div>
          <span className="appointment-eyebrow">CUSTOMER SERVICES</span>
          <h1>Appointments</h1>
          <p>
            Book your vehicle service and keep track of your appointments.
          </p>
        </div>

        <div className="appointment-header-icon">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect
              x="3"
              y="5"
              width="18"
              height="16"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <path
              d="M7 3V7M17 3V7M3 10H21"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path
              d="M8 14H10M14 14H16M8 17H10"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {errorMessage && (
        <div className="appointment-error-message" role="alert">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="appointment-success-message" role="status">
          <span className="appointment-success-check">✓</span>
          {successMessage}
        </div>
      )}

      <div className="appointment-stats">
        <div className="appointment-stat-card">
          <div className="appointment-stat-icon navy">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M8 3V7M16 3V7M4 9H20M5 5H19C19.55 5 20 5.45 20 6V20H4V6C4 5.45 4.45 5 5 5Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <span>Total Appointments</span>
            <strong>{appointments.length}</strong>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="appointment-stat-icon amber">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="1.7"
              />
              <path
                d="M12 7V12L15 14"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <span>Pending</span>
            <strong>{pendingCount}</strong>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="appointment-stat-icon blue">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 12.5L9.5 17L19 7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="1.7"
              />
            </svg>
          </div>
          <div>
            <span>Approved</span>
            <strong>{approvedCount}</strong>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="appointment-stat-icon slate">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 12L9 16L19 6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M21 12A9 9 0 1 1 12 3"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
        </div>
      </div>

      <section className="appointment-booking-card">
        <div className="appointment-section-heading">
          <div>
            <span className="appointment-section-label">NEW REQUEST</span>
            <h2>Book an Appointment</h2>
            <p>Enter your details to request a service appointment.</p>
          </div>
          <span className="appointment-step-number">01</span>
        </div>

        <form onSubmit={handleBooking} className="appointment-form">
          <div className="appointment-form-grid">
            <div className="appointment-field">
              <label htmlFor="appointment-vehicle">Select Vehicle</label>
              <select
                id="appointment-vehicle"
                value={vehicleId}
                onChange={(event) => setVehicleId(event.target.value)}
                required
                disabled={loading || vehicles.length === 0}
              >
                {vehicles.length === 0 && (
                  <option value="">No registered vehicles found</option>
                )}

                {vehicles.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.brand} {item.model}
                  </option>
                ))}
              </select>
            </div>

            <div className="appointment-field">
              <label htmlFor="appointment-registration">
                Registration Number
              </label>
              <input
                id="appointment-registration"
                type="text"
                value={selectedVehicle?.registration_number || ""}
                placeholder="Vehicle registration number"
                readOnly
              />
            </div>

            <div className="appointment-field">
              <label htmlFor="appointment-service-type">Service Type</label>
              <select
                id="appointment-service-type"
                value={serviceType}
                onChange={(event) => setServiceType(event.target.value)}
                required
              >
                {SERVICE_TYPES.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
              <span className="appointment-field-hint">
                Choose the type of work your vehicle needs.
              </span>
            </div>

            <div className="appointment-field">
              <label htmlFor="appointment-date">Preferred Date</label>
              <input
                id="appointment-date"
                type="date"
                value={date}
                min={today}
                onChange={(event) => setDate(event.target.value)}
                required
              />
              <span className="appointment-field-hint">
                Select a date to check available appointment times.
              </span>
            </div>

            <div className="appointment-field">
              <label htmlFor="appointment-time">Available Time Slots</label>
              <select
                id="appointment-time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
                required
                disabled={
                  !date ||
                  availabilityLoading ||
                  slotAvailability.length === 0 ||
                  dateBlocked
                }
              >
                <option value="">
                  {!date
                    ? "Select a date first"
                    : availabilityLoading
                    ? "Checking availability..."
                    : dateBlocked
                    ? "Bookings unavailable on this date"
                    : "Select an available time"}
                </option>

                {slotAvailability.map((slot) => (
                  <option
                    key={slot.time}
                    value={slot.time}
                    disabled={!slot.available}
                  >
                    {formatTime(slot.time)} — {getSlotLabel(slot)}
                  </option>
                ))}
              </select>

              {date && !availabilityLoading && (
                <span className="appointment-field-hint">
                  {dateBlocked
                    ? "Bookings are not available on this date."
                    : totalAvailable > 0
                    ? `${totalAvailable} time slot(s) currently have space. Each time slot can accommodate up to 2 vehicles.`
                    : "No available time slots for this date."}
                </span>
              )}

              {selectedSlot && selectedSlot.capacity_known && (
                <span className="appointment-field-hint">
                  This time: {selectedSlot.booked_count}/{BOOKING_CAPACITY}{" "}
                  bookings · {selectedSlot.remaining_capacity} space(s)
                  remaining.
                </span>
              )}
            </div>

            <div className="appointment-field appointment-field-full">
              <label htmlFor="appointment-description">
                Problem Description / Additional Details
              </label>
              <textarea
                id="appointment-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the service required or any problem with your vehicle..."
                rows={4}
                maxLength={500}
                required
              />
              <span className="appointment-character-count">
                {description.length}/500 characters
              </span>
            </div>
          </div>

          <div className="appointment-form-footer">
            <p>
              <span className="appointment-required">*</span> Required fields
            </p>
            <button
              type="submit"
              className="appointment-submit-button"
              disabled={
                bookingLoading ||
                loading ||
                availabilityLoading ||
                !vehicleId ||
                !date ||
                !time ||
                !selectedSlot?.available
              }
            >
              {bookingLoading ? "Submitting..." : "Book Appointment"}
              {!bookingLoading && <span aria-hidden="true">→</span>}
            </button>
          </div>
        </form>
      </section>

      <section className="appointment-list-section">
        <div className="appointment-list-heading">
          <div>
            <span className="appointment-section-label">BOOKING OVERVIEW</span>
            <h2>My Appointments</h2>
            <p>View and manage your service appointment requests.</p>
          </div>
          <span className="appointment-total-badge">
            {appointments.length}{" "}
            {appointments.length === 1 ? "Booking" : "Bookings"}
          </span>
        </div>

        <div className="appointment-filter-bar">
          {[
            "All",
            "Pending",
            "Approved",
            "Completed",
            "Cancelled",
            "Rejected",
          ].map((filter) => (
            <button
              type="button"
              key={filter}
              className={`appointment-filter-button ${
                activeFilter === filter ? "active" : ""
              }`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
              {filter === "All" && <span>{appointments.length}</span>}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="appointment-empty-state">
            <h3>Loading appointments...</h3>
            <p>Please wait while we load your booking information.</p>
          </div>
        ) : filteredAppointments.length > 0 ? (
          <div className="appointment-table-wrapper">
            <table className="appointment-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Service Type</th>
                  <th>Appointment Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>
                      <div className="appointment-vehicle-cell">
                        <div className="appointment-car-icon">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M5 11L6.5 6.8C6.8 6 7.5 5.5 8.3 5.5H15.7C16.5 5.5 17.2 6 17.5 6.8L19 11M4 11H20C20.6 11 21 11.4 21 12V17H3V12C3 11.4 3.4 11 4 11Z"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M6 17V19M18 17V19M6 14H8M16 14H18"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                        <div>
                          <strong>{appointment.vehicle}</strong>
                          <span>{appointment.registration}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="appointment-service-name">
                        {appointment.serviceType}
                      </span>
                    </td>
                    <td>{formatDate(appointment.date)}</td>
                    <td>{formatTime(appointment.time)}</td>
                    <td>
                      <span
                        className={`appointment-status ${appointment.status.toLowerCase()}`}
                      >
                        <span className="appointment-status-dot" />
                        {appointment.status}
                      </span>
                    </td>
                    <td>
                      {appointment.status === "Pending" ? (
                        <button
                          type="button"
                          className="appointment-cancel-button"
                          onClick={() => cancelAppointment(appointment.id)}
                          disabled={cancelLoading === appointment.id}
                        >
                          {cancelLoading === appointment.id
                            ? "Cancelling..."
                            : "Cancel"}
                        </button>
                      ) : (
                        <span className="appointment-no-action">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="appointment-mobile-list">
              {filteredAppointments.map((appointment) => (
                <div
                  className="appointment-mobile-card"
                  key={appointment.id}
                >
                  <div className="appointment-mobile-card-top">
                    <div>
                      <strong>{appointment.vehicle}</strong>
                      <span>{appointment.registration}</span>
                    </div>
                    <span
                      className={`appointment-status ${appointment.status.toLowerCase()}`}
                    >
                      <span className="appointment-status-dot" />
                      {appointment.status}
                    </span>
                  </div>

                  <div className="appointment-mobile-details">
                    <div>
                      <span>Service Type</span>
                      <strong>{appointment.serviceType}</strong>
                    </div>
                    <div>
                      <span>Date & Time</span>
                      <strong>
                        {formatDate(appointment.date)} ·{" "}
                        {formatTime(appointment.time)}
                      </strong>
                    </div>
                  </div>

                  {appointment.status === "Pending" && (
                    <button
                      type="button"
                      className="appointment-cancel-button"
                      onClick={() => cancelAppointment(appointment.id)}
                      disabled={cancelLoading === appointment.id}
                    >
                      {cancelLoading === appointment.id
                        ? "Cancelling..."
                        : "Cancel Appointment"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="appointment-empty-state">
            <div className="appointment-empty-icon">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect
                  x="3"
                  y="5"
                  width="18"
                  height="16"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M7 3V7M17 3V7M3 10H21M8 14H16"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <h3>No appointments found</h3>
            <p>
              {activeFilter === "All"
                ? "Your appointment bookings will appear here."
                : `You don't have any ${activeFilter.toLowerCase()} appointments.`}
            </p>
            {activeFilter !== "All" && (
              <button
                type="button"
                className="appointment-show-all-button"
                onClick={() => setActiveFilter("All")}
              >
                Show all appointments
              </button>
            )}
          </div>
        )}
      </section>

      <div className="appointment-information-note">
        <div className="appointment-note-icon">i</div>
        <p>
          <strong>Appointment information:</strong> Your booking request will
          remain Pending until it is reviewed by the service center. Only
          pending appointments can be cancelled from this page.
        </p>
      </div>
    </div>
  );
}
