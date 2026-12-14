
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import "./MyVehicle.css";

type Vehicle = {
  id: number;
  brand: string;
  model: string;
  registration: string;
  vehicleType: string;
  manufacturingYear: string;
  color: string;
  fuel: string;
  mileage: string;
  chassisNumber: string;
  engineNumber: string;
  lastService: string;
};

const emptyVehicle: Omit<Vehicle, "id"> = {
  brand: "",
  model: "",
  registration: "",
  vehicleType: "",
  manufacturingYear: "",
  color: "",
  fuel: "",
  mileage: "",
  chassisNumber: "",
  engineNumber: "",
  lastService: "",
};

function formatDate(date: string) {
  if (!date) return "Not provided";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function VehicleIcon() {
  return (
    <svg viewBox="0 0 64 40" className="vehicle-icon" fill="none" aria-hidden="true">
      <path
        d="M8 25L12 15C13 12 15 10 19 10H44C47 10 49 12 51 15L56 25"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 25C5 22 7 20 10 20H54C57 20 59 22 59 25V32H5V25Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M17 12L13 23H51L46 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="32" r="5" fill="currentColor" />
      <circle cx="48" cy="32" r="5" fill="currentColor" />
    </svg>
  );
}

function MyVehicle() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([
    {
      id: 1,
      brand: "Suzuki",
      model: "Swift",
      registration: "BA XX PA XXXX",
      vehicleType: "Hatchback",
      manufacturingYear: "2022",
      color: "White",
      fuel: "Petrol",
      mileage: "25000",
      chassisNumber: "",
      engineNumber: "",
      lastService: "2026-08-12",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [formData, setFormData] = useState<Omit<Vehicle, "id">>(emptyVehicle);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredVehicles = vehicles.filter((vehicle) =>
    vehicle.registration.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Demo service records: Suzuki Swift has two service records.
  const getServiceCount = (vehicle: Vehicle) => {
    if (vehicle.registration.trim().toUpperCase() === "BA XX PA XXXX") {
      return 2;
    }
    return 0;
  };

  const totalServices = vehicles.reduce(
    (total, vehicle) => total + getServiceCount(vehicle),
    0
  );

  const latestServiceDate = vehicles
    .filter((vehicle) => vehicle.lastService)
    .map((vehicle) => vehicle.lastService)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyVehicle);
    setShowForm(true);
  };

  const openEditForm = (vehicle: Vehicle) => {
    setEditingId(vehicle.id);
    const { id, ...vehicleData } = vehicle;
    setFormData(vehicleData);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyVehicle);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (editingId !== null) {
      setVehicles((previous) =>
        previous.map((vehicle) =>
          vehicle.id === editingId
            ? { ...formData, id: editingId }
            : vehicle
        )
      );

      if (selectedVehicle?.id === editingId) {
        setSelectedVehicle({ ...formData, id: editingId });
      }
    } else {
      const newVehicle: Vehicle = {
        ...formData,
        id: Date.now(),
      };

      setVehicles((previous) => [...previous, newVehicle]);
    }

    closeForm();
  };

  const handleDelete = (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this vehicle?"
    );

    if (confirmed) {
      setVehicles((previous) =>
        previous.filter((vehicle) => vehicle.id !== id)
      );

      if (selectedVehicle?.id === id) {
        setSelectedVehicle(null);
      }
    }
  };

  return (
    <div className="my-vehicle-page">
      <div className="my-vehicle-header">
        <div>
          <span className="my-vehicle-eyebrow">VEHICLE MANAGEMENT</span>
          <h1>My Vehicles</h1>
          <p>View and manage your registered vehicles.</p>
        </div>

        <button className="add-vehicle-btn" onClick={openAddForm}>
          <span>+</span> Add New Vehicle
        </button>
      </div>

      <div className="vehicle-search">
        <span className="vehicle-search-icon">⌕</span>
        <input
          type="text"
          placeholder="Search by vehicle registration number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {searchTerm && (
          <button
            className="clear-search-btn"
            onClick={() => setSearchTerm("")}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      <div className="vehicle-summary-grid">
        <div className="vehicle-summary-card">
          <div className="vehicle-summary-icon">
            <VehicleIcon />
          </div>
          <div>
            <span>Total Registered Vehicles</span>
            <h2>{vehicles.length}</h2>
            <small>Vehicles in your account</small>
          </div>
        </div>

        <div className="vehicle-summary-card">
          <div className="vehicle-summary-icon summary-number-icon">
            <span>SR</span>
          </div>
          <div>
            <span>Total Services</span>
            <h2>{totalServices}</h2>
            <small>Recorded service visits</small>
          </div>
        </div>

        <div className="vehicle-summary-card">
          <div className="vehicle-summary-icon summary-date-icon">
            <span>DATE</span>
          </div>
          <div>
            <span>Last Service Date</span>
            <h2 className="summary-date-value">
              {latestServiceDate ? formatDate(latestServiceDate) : "Not available"}
            </h2>
            <small>Most recent service record</small>
          </div>
        </div>
      </div>

      {vehicles.length === 0 ? (
        <div className="empty-vehicles">
          <div className="empty-vehicle-icon">
            <VehicleIcon />
          </div>
          <h3>No Vehicles Registered</h3>
          <p>
            You have not added any vehicles yet. Add your vehicle to manage
            its service information easily.
          </p>
          <button className="add-vehicle-btn" onClick={openAddForm}>
            + Add Your First Vehicle
          </button>
        </div>
      ) : filteredVehicles.length === 0 ? (
        <div className="empty-vehicles">
          <div className="empty-vehicle-icon">
            <VehicleIcon />
          </div>
          <h3>No Matching Vehicle Found</h3>
          <p>
            We could not find a vehicle with that registration number.
            Please check the number and try again.
          </p>
          <button
            className="add-vehicle-btn"
            onClick={() => setSearchTerm("")}
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="vehicle-list">
          {filteredVehicles.map((vehicle) => (
            <div className="vehicle-card" key={vehicle.id}>
              <div className="vehicle-card-top">
                <div className="vehicle-card-icon">
                  <VehicleIcon />
                </div>

                <div className="vehicle-card-title">
                  <h2>
                    {vehicle.brand} {vehicle.model}
                  </h2>
                  <span>Your Registered Vehicle</span>
                </div>

                <span className="vehicle-status">Registered</span>
              </div>

              <div className="vehicle-basic-info">
                <div className="vehicle-info-item">
                  <span>Brand</span>
                  <strong>{vehicle.brand || "Not provided"}</strong>
                </div>

                <div className="vehicle-info-item">
                  <span>Model</span>
                  <strong>{vehicle.model || "Not provided"}</strong>
                </div>

                <div className="vehicle-info-item">
                  <span>Manufacturing Year</span>
                  <strong>{vehicle.manufacturingYear || "Not provided"}</strong>
                </div>

                <div className="vehicle-info-item">
                  <span>Color</span>
                  <strong>{vehicle.color || "Not provided"}</strong>
                </div>

                <div className="vehicle-info-item">
                  <span>Fuel Type</span>
                  <strong>{vehicle.fuel || "Not provided"}</strong>
                </div>
              </div>

              <div className="vehicle-number-section">
                <div>
                  <span>Vehicle Registration Number</span>
                  <strong>{vehicle.registration}</strong>
                </div>
                <div className="vehicle-card-last-service">
                  <span>Last Service</span>
                  <strong>
                    {vehicle.lastService
                      ? formatDate(vehicle.lastService)
                      : "Not provided"}
                  </strong>
                </div>
              </div>

              <div className="vehicle-card-footer">
                <button
                  className="view-details-btn"
                  onClick={() => setSelectedVehicle(vehicle)}
                >
                  View Details <span>→</span>
                </button>

                <div className="vehicle-actions">
                  <button
                    className="edit-vehicle-btn"
                    onClick={() => openEditForm(vehicle)}
                  >
                    Edit
                  </button>
                  <button
                    className="delete-vehicle-btn"
                    onClick={() => handleDelete(vehicle.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedVehicle && (
        <div
          className="vehicle-details-overlay"
          onClick={() => setSelectedVehicle(null)}
        >
          <div
            className="vehicle-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="details-modal-header">
              <div>
                <span className="details-subtitle">VEHICLE INFORMATION</span>
                <h2>
                  {selectedVehicle.brand} {selectedVehicle.model}
                </h2>
                <p>{selectedVehicle.registration}</p>
              </div>

              <button
                className="details-close"
                onClick={() => setSelectedVehicle(null)}
                aria-label="Close vehicle details"
              >
                ×
              </button>
            </div>

            <div className="details-modal-content">
              <section className="details-section">
                <h3>Basic Vehicle Information</h3>
                <div className="details-grid">
                  <div>
                    <span>Brand</span>
                    <strong>{selectedVehicle.brand || "Not provided"}</strong>
                  </div>
                  <div>
                    <span>Model</span>
                    <strong>{selectedVehicle.model || "Not provided"}</strong>
                  </div>
                  <div>
                    <span>Registration Number</span>
                    <strong>{selectedVehicle.registration || "Not provided"}</strong>
                  </div>
                  <div>
                    <span>Vehicle Type</span>
                    <strong>{selectedVehicle.vehicleType || "Not provided"}</strong>
                  </div>
                  <div>
                    <span>Manufacturing Year</span>
                    <strong>{selectedVehicle.manufacturingYear || "Not provided"}</strong>
                  </div>
                  <div>
                    <span>Color</span>
                    <strong>{selectedVehicle.color || "Not provided"}</strong>
                  </div>
                </div>
              </section>

              <section className="details-section">
                <h3>Technical Information</h3>
                <div className="details-grid">
                  <div>
                    <span>Fuel Type</span>
                    <strong>{selectedVehicle.fuel || "Not provided"}</strong>
                  </div>
                  <div>
                    <span>Current Mileage</span>
                    <strong>
                      {selectedVehicle.mileage
                        ? `${Number(selectedVehicle.mileage).toLocaleString()} km`
                        : "Not provided"}
                    </strong>
                  </div>
                  <div>
                    <span>Chassis Number</span>
                    <strong>{selectedVehicle.chassisNumber || "Not provided"}</strong>
                  </div>
                  <div>
                    <span>Engine Number</span>
                    <strong>{selectedVehicle.engineNumber || "Not provided"}</strong>
                  </div>
                </div>
              </section>

              <section className="details-section">
                <h3>Service Information</h3>
                <div className="details-grid">
                  <div>
                    <span>Total Services</span>
                    <strong>{getServiceCount(selectedVehicle)}</strong>
                  </div>
                  <div>
                    <span>Last Service Date</span>
                    <strong>{formatDate(selectedVehicle.lastService)}</strong>
                  </div>
                </div>
              </section>
            </div>

            <div className="details-modal-footer">
              <button
                className="details-done-btn"
                onClick={() => setSelectedVehicle(null)}
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="vehicle-modal-overlay" onClick={closeForm}>
          <div className="vehicle-modal" onClick={(e) => e.stopPropagation()}>
            <div className="vehicle-modal-header">
              <div>
                <h2>
                  {editingId !== null ? "Edit Vehicle" : "Add New Vehicle"}
                </h2>
                <p>
                  {editingId !== null
                    ? "Update your vehicle information."
                    : "Enter your vehicle details below."}
                </p>
              </div>
              <button className="modal-close-btn" onClick={closeForm}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-section">
                <h3>Basic Vehicle Information</h3>
                <div className="vehicle-form-grid">
                  <label>
                    Brand
                    <input
                      name="brand"
                      value={formData.brand}
                      onChange={handleChange}
                      placeholder="e.g. Suzuki"
                      required
                    />
                  </label>

                  <label>
                    Model
                    <input
                      name="model"
                      value={formData.model}
                      onChange={handleChange}
                      placeholder="e.g. Swift"
                      required
                    />
                  </label>

                  <label>
                    Registration Number
                    <input
                      name="registration"
                      value={formData.registration}
                      onChange={handleChange}
                      placeholder="e.g. BA XX PA XXXX"
                      required
                    />
                  </label>

                  <label>
                    Vehicle Type
                    <select
                      name="vehicleType"
                      value={formData.vehicleType}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select vehicle type</option>
                      <option value="Hatchback">Hatchback</option>
                      <option value="Sedan">Sedan</option>
                      <option value="SUV">SUV</option>
                      <option value="MUV">MUV</option>
                      <option value="Pickup">Pickup</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>

                  <label>
                    Manufacturing Year
                    <input
                      type="number"
                      name="manufacturingYear"
                      value={formData.manufacturingYear}
                      onChange={handleChange}
                      placeholder="e.g. 2022"
                      min="1900"
                      max="2100"
                      required
                    />
                  </label>

                  <label>
                    Color
                    <input
                      name="color"
                      value={formData.color}
                      onChange={handleChange}
                      placeholder="e.g. White"
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Technical Information</h3>
                <div className="vehicle-form-grid">
                  <label>
                    Fuel Type
                    <select
                      name="fuel"
                      value={formData.fuel}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select fuel type</option>
                      <option value="Petrol">Petrol</option>
                      <option value="Diesel">Diesel</option>
                      <option value="Electric">Electric</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                  </label>

                  <label>
                    Current Mileage (km)
                    <input
                      type="number"
                      name="mileage"
                      value={formData.mileage}
                      onChange={handleChange}
                      placeholder="e.g. 25000"
                      min="0"
                    />
                  </label>

                  <label>
                    Chassis Number
                    <input
                      name="chassisNumber"
                      value={formData.chassisNumber}
                      onChange={handleChange}
                      placeholder="Enter chassis number"
                    />
                  </label>

                  <label>
                    Engine Number
                    <input
                      name="engineNumber"
                      value={formData.engineNumber}
                      onChange={handleChange}
                      placeholder="Enter engine number"
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Service Information</h3>
                <div className="vehicle-form-grid">
                  <label>
                    Last Service Date
                    <input
                      type="date"
                      name="lastService"
                      value={formData.lastService}
                      onChange={handleChange}
                    />
                  </label>
                </div>
              </div>

              <div className="vehicle-form-actions">
                <button
                  type="button"
                  className="cancel-vehicle-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>
                <button type="submit" className="save-vehicle-btn">
                  {editingId !== null ? "Update Vehicle" : "Save Vehicle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyVehicle;
