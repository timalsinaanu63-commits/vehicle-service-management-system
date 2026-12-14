
import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import "./VehicleManagement.css";

const API_URL = "http://localhost:5001/api";

const getHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
});

type Customer = {
  id: number;
  name: string;
  email: string;
  phone: string;
  address?: string;
};

type Vehicle = {
  id: number;
  customer_id: number;
  registration_number: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  fuel_type: string;
  vehicle_type?: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_email: string;
  chassis_number: string;
  engine_number: string;
  current_mileage: number;
  created_at?: string;
};

type VehicleForm = Omit<
  Vehicle,
  "id" | "created_at" | "vehicle_type"
>;

type ServiceRecord = {
  id: number;
  vehicle_id: number;
  coupon_number: string;
  coupon_type: "Paid A/W" | "Paid U/W" | "Free";
  service_date: string;
  service_kilometre: number;
  work_performed: string;
  parts_replaced: string;
  labour_charge: number;
  parts_cost: number;
  total_cost: number;
  next_service_date: string;
  remarks: string;
};

type ServiceForm = Omit<ServiceRecord, "id" | "vehicle_id">;

const emptyForm: VehicleForm = {
  customer_id: 0,
  registration_number: "",
  brand: "Suzuki",
  model: "",
  year: new Date().getFullYear(),
  color: "",
  fuel_type: "Petrol",
  customer_name: "",
  customer_phone: "",
  customer_address: "",
  customer_email: "",
  chassis_number: "",
  engine_number: "",
  current_mileage: 0,
};

const emptyServiceForm: ServiceForm = {
  coupon_number: "",
  coupon_type: "Paid A/W",
  service_date: new Date().toISOString().slice(0, 10),
  service_kilometre: 0,
  work_performed: "",
  parts_replaced: "",
  labour_charge: 0,
  parts_cost: 0,
  total_cost: 0,
  next_service_date: "",
  remarks: "",
};

function VehicleManagement() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customersLoading, setCustomersLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [form, setForm] = useState<VehicleForm>(emptyForm);

  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingService, setEditingService] = useState<ServiceRecord | null>(null);
  const [serviceForm, setServiceForm] = useState<ServiceForm>(emptyServiceForm);

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/vehicles`, {
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load vehicles.");
      }

      const records = Array.isArray(data) ? data : data.vehicles;

      if (!Array.isArray(records)) {
        throw new Error("Invalid vehicle list returned by server.");
      }

      setVehicles(
        records.map((vehicle: Vehicle) => ({
          ...vehicle,
          customer_id: Number(vehicle.customer_id || 0),
          current_mileage: Number(vehicle.current_mileage || 0),
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCustomers = useCallback(async () => {
    setCustomersLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/customers?page=1&per_page=500`,
        { headers: getHeaders() }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load customers.");
      }

      const records = Array.isArray(data)
        ? data
        : data.customers || data.data || [];

      if (!Array.isArray(records)) {
        throw new Error("Invalid customer list returned by server.");
      }

      setCustomers(
        records.map((customer: Customer) => ({
          ...customer,
          id: Number(customer.id),
        }))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load customers."
      );
    } finally {
      setCustomersLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadVehicles();
    void loadCustomers();
  }, [loadVehicles, loadCustomers]);

  const loadServices = async (vehicleId: number) => {
    setServicesLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/vehicles/${vehicleId}/services`,
        { headers: getHeaders() }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load service history.");
      }

      const records = Array.isArray(data) ? data : data.services;

      setServices(
        Array.isArray(records)
          ? records.map((service: ServiceRecord) => ({
              ...service,
              service_kilometre: Number(service.service_kilometre || 0),
            }))
          : []
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load service history.");
      setServices([]);
    } finally {
      setServicesLoading(false);
    }
  };

  const openVehicleDetails = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setServices([]);
    setShowServiceForm(false);
    setEditingService(null);
    void loadServices(vehicle.id);
  };

  const filteredVehicles = useMemo(() => {
    const term = search.toLowerCase().trim();

    return vehicles.filter((vehicle) => {
      const matchesSearch = [
        vehicle.registration_number,
        vehicle.brand,
        vehicle.model,
        vehicle.customer_name,
        vehicle.customer_phone,
      ].join(" ").toLowerCase().includes(term);

      const matchesFilter =
        filter === "All" ||
        vehicle.fuel_type?.toLowerCase() === filter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [vehicles, search, filter]);

  const openAddForm = () => {
    setEditingVehicle(null);
    setForm({ ...emptyForm });
    setError("");
    setSuccess("");
    setShowForm(true);

    if (customers.length === 0) {
      void loadCustomers();
    }
  };

  const openEditForm = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);

    setForm({
      customer_id: Number(vehicle.customer_id || 0),
      registration_number: vehicle.registration_number || "",
      brand: vehicle.brand || "Suzuki",
      model: vehicle.model || "",
      year: vehicle.year || new Date().getFullYear(),
      color: vehicle.color || "",
      fuel_type: vehicle.fuel_type || "Petrol",
      customer_name: vehicle.customer_name || "",
      customer_phone: vehicle.customer_phone || "",
      customer_address: vehicle.customer_address || "",
      customer_email: vehicle.customer_email || "",
      chassis_number: vehicle.chassis_number || "",
      engine_number: vehicle.engine_number || "",
      current_mileage: Number(vehicle.current_mileage || 0),
    });

    setError("");
    setSuccess("");
    setShowForm(true);

    if (customers.length === 0) {
      void loadCustomers();
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingVehicle(null);
    setForm({ ...emptyForm });
  };

  const updateField = (
    field: keyof VehicleForm,
    value: string | number
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleCustomerChange = (customerId: number) => {
    const customer = customers.find((item) => item.id === customerId);

    if (!customer) {
      setForm((previous) => ({
        ...previous,
        customer_id: 0,
        customer_name: "",
        customer_phone: "",
        customer_email: "",
        customer_address: "",
      }));
      return;
    }

    setForm((previous) => ({
      ...previous,
      customer_id: customer.id,
      customer_name: customer.name || "",
      customer_phone: customer.phone || "",
      customer_email: customer.email || "",
      customer_address: customer.address || "",
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.customer_id) {
      setError("Please select a registered customer.");
      return;
    }

    const chassis = form.chassis_number.trim().toUpperCase();
    const engine = form.engine_number.trim().toUpperCase();

    if (chassis && !/^[A-HJ-NPR-Z0-9]{17}$/.test(chassis)) {
      setError(
        "Chassis Number must contain exactly 17 characters (letters and numbers)."
      );
      return;
    }

    if (engine && !/^[A-Z0-9]{12}$/.test(engine)) {
      setError(
        "Engine Number must contain exactly 12 letters or numbers."
      );
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const url = editingVehicle
      ? `${API_URL}/vehicles/${editingVehicle.id}`
      : `${API_URL}/vehicles`;

    try {
      const response = await fetch(url, {
        method: editingVehicle ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          ...form,
          chassis_number: chassis,
          engine_number: engine,
          customer_id: Number(form.customer_id),
          current_mileage: Number(form.current_mileage),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save vehicle.");
      }

      closeForm();

      setSuccess(
        editingVehicle
          ? "Vehicle information updated successfully."
          : "New vehicle registered successfully."
      );

      await loadVehicles();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save vehicle.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (vehicle: Vehicle) => {
    if (!window.confirm(`Are you sure you want to delete ${vehicle.registration_number}?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/vehicles/${vehicle.id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete vehicle.");
      }

      setVehicles((previous) => previous.filter((item) => item.id !== vehicle.id));
      setSuccess("Vehicle deleted successfully.");
      setSelectedVehicle(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete vehicle.");
    }
  };

  const openAddServiceForm = () => {
    setEditingService(null);
    setServiceForm({
      ...emptyServiceForm,
      service_kilometre: Number(selectedVehicle?.current_mileage || 0),
    });
    setError("");
    setShowServiceForm(true);
  };

  const openEditServiceForm = (service: ServiceRecord) => {
    setEditingService(service);

    setServiceForm({
      coupon_number: service.coupon_number || "",
      coupon_type: service.coupon_type || "Paid A/W",
      service_date: service.service_date?.slice(0, 10) || "",
      service_kilometre: Number(service.service_kilometre || 0),
      work_performed: service.work_performed || "",
      parts_replaced: service.parts_replaced || "",
      labour_charge: Number(service.labour_charge) || 0,
      parts_cost: Number(service.parts_cost) || 0,
      total_cost: Number(service.total_cost) || 0,
      next_service_date: service.next_service_date?.slice(0, 10) || "",
      remarks: service.remarks || "",
    });

    setError("");
    setShowServiceForm(true);
  };

  const updateServiceField = (
    field: keyof ServiceForm,
    value: string | number
  ) => {
    setServiceForm((previous) => {
      const updated = { ...previous, [field]: value };

      if (field === "labour_charge" || field === "parts_cost") {
        updated.total_cost =
          Number(updated.labour_charge) + Number(updated.parts_cost);
      }

      return updated;
    });
  };

  const handleServiceSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedVehicle) return;

    setSaving(true);
    setError("");
    setSuccess("");

    const url = editingService
      ? `${API_URL}/services/${editingService.id}`
      : `${API_URL}/vehicles/${selectedVehicle.id}/services`;

    try {
      const response = await fetch(url, {
        method: editingService ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          ...serviceForm,
          service_kilometre: Number(serviceForm.service_kilometre),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save service record.");
      }

      setShowServiceForm(false);
      setEditingService(null);
      setServiceForm({ ...emptyServiceForm });

      setSuccess(
        editingService
          ? "Service record updated successfully."
          : "Service record added successfully."
      );

      await loadServices(selectedVehicle.id);
      await loadVehicles();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save service record.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (service: ServiceRecord) => {
    if (!window.confirm("Are you sure you want to delete this service record?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/services/${service.id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete service record.");
      }

      if (selectedVehicle) {
        await loadServices(selectedVehicle.id);
      }

      setSuccess("Service record deleted successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete service record.");
    }
  };

  const totalVehicles = vehicles.length;
  const petrolVehicles = vehicles.filter((v) => v.fuel_type?.toLowerCase() === "petrol").length;
  const dieselVehicles = vehicles.filter((v) => v.fuel_type?.toLowerCase() === "diesel").length;
  const electricVehicles = vehicles.filter((v) => v.fuel_type?.toLowerCase() === "electric").length;

  return (
    <div className="vehicle-management">
      <div className="vehicle-page-header">
        <div>
          <span className="vehicle-eyebrow">MANAGEMENT</span>
          <h1>Vehicle Management</h1>
          <p>Manage registered vehicles, owner information and service history.</p>
        </div>
        <button className="vehicle-primary-btn" onClick={openAddForm}>
          <span>+</span> Add New Vehicle
        </button>
      </div>

      {error && (
        <div className="vehicle-alert vehicle-alert-error">
          <span>{error}</span>
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div className="vehicle-alert vehicle-alert-success">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      <div className="vehicle-stat-grid">
        <div className="vehicle-stat-card">
          <div className="vehicle-stat-icon stat-blue">V</div>
          <div><span>Total Vehicles</span><h2>{totalVehicles}</h2><small>Registered vehicles</small></div>
        </div>
        <div className="vehicle-stat-card">
          <div className="vehicle-stat-icon stat-green">P</div>
          <div><span>Petrol Vehicles</span><h2>{petrolVehicles}</h2><small>Petrol fuel type</small></div>
        </div>
        <div className="vehicle-stat-card">
          <div className="vehicle-stat-icon stat-orange">D</div>
          <div><span>Diesel Vehicles</span><h2>{dieselVehicles}</h2><small>Diesel fuel type</small></div>
        </div>
        <div className="vehicle-stat-card">
          <div className="vehicle-stat-icon stat-purple">E</div>
          <div><span>Electric Vehicles</span><h2>{electricVehicles}</h2><small>Electric fuel type</small></div>
        </div>
      </div>

      <div className="vehicle-list-card">
        <div className="vehicle-list-heading">
          <div><h2>Registered Vehicles</h2><p>View and manage all customer vehicles.</p></div>
          <span className="vehicle-count">{filteredVehicles.length} vehicles</span>
        </div>

        <div className="vehicle-toolbar">
          <div className="vehicle-search">
            <span>⌕</span>
            <input
              placeholder="Search registration, model or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by fuel type">
            <option value="All">All Fuel Types</option>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
            <option value="Electric">Electric</option>
            <option value="Hybrid">Hybrid</option>
          </select>
          <button className="vehicle-refresh-btn" onClick={() => void loadVehicles()} title="Refresh vehicles">↻</button>
        </div>

        <div className="vehicle-table-wrapper">
          <table className="vehicle-table">
            <thead>
              <tr>
                <th>VEHICLE</th><th>REGISTRATION NO.</th><th>OWNER</th>
                <th>YEAR</th><th>CURRENT KM</th><th>FUEL TYPE</th><th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="vehicle-empty">Loading vehicles...</td></tr>
              ) : filteredVehicles.length === 0 ? (
                <tr>
                  <td colSpan={7} className="vehicle-empty">
                    <div className="vehicle-empty-icon">V</div>
                    <strong>No vehicles found</strong>
                    <p>{search ? "Try another search term." : "Add your first vehicle to get started."}</p>
                  </td>
                </tr>
              ) : filteredVehicles.map((vehicle) => (
                <tr key={vehicle.id}>
                  <td>
                    <div className="vehicle-name-cell">
                      <div className="vehicle-mini-icon">V</div>
                      <div><strong>{vehicle.brand} {vehicle.model}</strong></div>
                    </div>
                  </td>
                  <td><span className="vehicle-registration">{vehicle.registration_number}</span></td>
                  <td><div className="vehicle-owner-cell"><strong>{vehicle.customer_name}</strong><small>{vehicle.customer_phone}</small></div></td>
                  <td>{vehicle.year}</td>
                  <td>{Number(vehicle.current_mileage || 0).toLocaleString()} KM</td>
                  <td><span className="vehicle-fuel-badge">{vehicle.fuel_type}</span></td>
                  <td>
                    <div className="vehicle-actions">
                      <button className="vehicle-action view-action" onClick={() => openVehicleDetails(vehicle)}>View</button>
                      <button className="vehicle-action edit-action" onClick={() => openEditForm(vehicle)}>Edit</button>
                      <button className="vehicle-action delete-action" onClick={() => void handleDelete(vehicle)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="vehicle-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeForm(); }}>
          <div className="vehicle-modal">
            <div className="vehicle-modal-header">
              <div>
                <span className="vehicle-eyebrow">VEHICLE INFORMATION</span>
                <h2>{editingVehicle ? "Edit Vehicle" : "Register New Vehicle"}</h2>
                <p>Enter vehicle information and select its registered owner.</p>
              </div>
              <button className="vehicle-modal-close" onClick={closeForm} type="button">×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="vehicle-form-section">
                <h3>Vehicle Details</h3>
                <div className="vehicle-form-grid">
                  <label>Registration Number *
                    <input required value={form.registration_number} onChange={(e) => updateField("registration_number", e.target.value)} placeholder="e.g. BA 01 PA 1234" />
                  </label>
                  <label>Brand *
                    <input required value={form.brand} onChange={(e) => updateField("brand", e.target.value)} placeholder="e.g. Suzuki" />
                  </label>
                  <label>Model *
                    <input required value={form.model} onChange={(e) => updateField("model", e.target.value)} placeholder="e.g. Swift" />
                  </label>
                  <label>Manufacturing Year *
                    <input required type="number" min="1900" max={new Date().getFullYear() + 1} value={form.year} onChange={(e) => updateField("year", Number(e.target.value))} />
                  </label>
                  <label>Fuel Type *
                    <select value={form.fuel_type} onChange={(e) => updateField("fuel_type", e.target.value)}>
                      <option>Petrol</option><option>Diesel</option><option>Electric</option><option>Hybrid</option><option>CNG</option>
                    </select>
                  </label>
                  <label>Color
                    <input value={form.color} onChange={(e) => updateField("color", e.target.value)} placeholder="e.g. White" />
                  </label>
                  <label>Current Mileage (KM) *
                    <input required type="number" min="0" value={form.current_mileage} onChange={(e) => updateField("current_mileage", Number(e.target.value))} placeholder="e.g. 25000" />
                  </label>
                  <label>Chassis Number
                    <input
                      value={form.chassis_number}
                      maxLength={17}
                      onChange={(e) => updateField("chassis_number", e.target.value.toUpperCase())}
                      placeholder="Enter 17-character chassis number"
                    />
                    <small>Exactly 17 characters if provided.</small>
                  </label>
                  <label className="vehicle-full-width">Engine Number
                    <input
                      value={form.engine_number}
                      maxLength={12}
                      onChange={(e) => updateField("engine_number", e.target.value.toUpperCase())}
                      placeholder="Enter 12-character engine number"
                    />
                    <small>Exactly 12 characters if provided.</small>
                  </label>
                </div>
              </div>

              <div className="vehicle-form-section">
                <h3>Customer / Owner Details</h3>
                <div className="vehicle-form-grid">
                  <label className="vehicle-full-width">Select Registered Customer *
                    <select
                      required
                      value={form.customer_id || ""}
                      disabled={customersLoading}
                      onChange={(e) => handleCustomerChange(Number(e.target.value))}
                    >
                      <option value="">
                        {customersLoading ? "Loading customers..." : "Select a customer"}
                      </option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name} — {customer.email}
                        </option>
                      ))}
                    </select>
                    {!customersLoading && customers.length === 0 && (
                      <small>No registered customers found. Register a customer first.</small>
                    )}
                  </label>

                  <label>Customer Name
                    <input readOnly value={form.customer_name} placeholder="Automatically filled" />
                  </label>
                  <label>Contact Number
                    <input readOnly value={form.customer_phone} placeholder="Automatically filled" />
                  </label>
                  <label>Email Address
                    <input readOnly value={form.customer_email} placeholder="Automatically filled" />
                  </label>
                  <label>Address
                    <input readOnly value={form.customer_address} placeholder="Automatically filled" />
                  </label>
                </div>
              </div>

              <div className="vehicle-form-footer">
                <button type="button" className="vehicle-cancel-btn" onClick={closeForm}>Cancel</button>
                <button type="submit" className="vehicle-primary-btn" disabled={saving || customersLoading}>
                  {saving ? "Saving..." : editingVehicle ? "Save Changes" : "Register Vehicle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedVehicle && (
        <div className="vehicle-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedVehicle(null); }}>
          <div className="vehicle-modal vehicle-details-modal">
            <div className="vehicle-modal-header">
              <div><span className="vehicle-eyebrow">VEHICLE PROFILE</span><h2>Vehicle Details</h2><p>Vehicle, owner and complete service information.</p></div>
              <button className="vehicle-modal-close" onClick={() => setSelectedVehicle(null)} type="button">×</button>
            </div>

            <div className="vehicle-detail-banner">
              <div className="vehicle-detail-icon">V</div>
              <div><h3>{selectedVehicle.brand} {selectedVehicle.model}</h3><span>{selectedVehicle.registration_number}</span></div>
            </div>

            <div className="vehicle-detail-section">
              <h3>Vehicle Information</h3>
              <div className="vehicle-detail-grid">
                <div><small>Brand</small><strong>{selectedVehicle.brand}</strong></div>
                <div><small>Model</small><strong>{selectedVehicle.model}</strong></div>
                <div><small>Manufacturing Year</small><strong>{selectedVehicle.year}</strong></div>
                <div><small>Fuel Type</small><strong>{selectedVehicle.fuel_type}</strong></div>
                <div><small>Current Mileage</small><strong>{Number(selectedVehicle.current_mileage || 0).toLocaleString()} KM</strong></div>
                <div><small>Color</small><strong>{selectedVehicle.color || "Not provided"}</strong></div>
                <div><small>Chassis Number</small><strong>{selectedVehicle.chassis_number || "Not provided"}</strong></div>
                <div><small>Engine Number</small><strong>{selectedVehicle.engine_number || "Not provided"}</strong></div>
              </div>
            </div>

            <div className="vehicle-detail-section">
              <h3>Owner Information</h3>
              <div className="vehicle-detail-grid">
                <div><small>Customer Name</small><strong>{selectedVehicle.customer_name}</strong></div>
                <div><small>Contact Number</small><strong>{selectedVehicle.customer_phone}</strong></div>
                <div><small>Email Address</small><strong>{selectedVehicle.customer_email || "Not provided"}</strong></div>
                <div><small>Address</small><strong>{selectedVehicle.customer_address || "Not provided"}</strong></div>
              </div>
            </div>

            <div className="vehicle-detail-section vehicle-service-section">
              <div className="vehicle-service-heading">
                <div><h3>Service History</h3><p>All service visits for this vehicle.</p></div>
                <button className="vehicle-primary-btn" onClick={openAddServiceForm}>+ Add Service Record</button>
              </div>

              {servicesLoading ? (
                <p className="vehicle-empty">Loading service history...</p>
              ) : services.length === 0 ? (
                <div className="vehicle-empty"><strong>No service records yet</strong><p>Add the first service visit for this vehicle.</p></div>
              ) : (
                <div className="vehicle-service-list">
                  {services.map((service) => (
                    <div className="vehicle-service-card" key={service.id}>
                      <div className="vehicle-service-card-header">
                        <div><strong>{service.coupon_number || "Service Record"}</strong><span className="vehicle-fuel-badge">{service.coupon_type}</span></div>
                        <div className="vehicle-actions">
                          <button className="vehicle-action edit-action" onClick={() => openEditServiceForm(service)}>Edit</button>
                          <button className="vehicle-action delete-action" onClick={() => void handleDeleteService(service)}>Delete</button>
                        </div>
                      </div>
                      <div className="vehicle-detail-grid">
                        <div><small>Service Date</small><strong>{service.service_date || "—"}</strong></div>
                        <div><small>Service Mileage</small><strong>{Number(service.service_kilometre || 0).toLocaleString()} KM</strong></div>
                        <div><small>Next Service Date</small><strong>{service.next_service_date || "Not scheduled"}</strong></div>
                        <div><small>Work Performed</small><strong>{service.work_performed || "—"}</strong></div>
                        <div><small>Parts Replaced</small><strong>{service.parts_replaced || "—"}</strong></div>
                        <div><small>Labour Charge</small><strong>Rs. {Number(service.labour_charge || 0).toLocaleString()}</strong></div>
                        <div><small>Parts Cost</small><strong>Rs. {Number(service.parts_cost || 0).toLocaleString()}</strong></div>
                        <div><small>Total Cost</small><strong>Rs. {Number(service.total_cost || 0).toLocaleString()}</strong></div>
                        <div><small>Remarks</small><strong>{service.remarks || "—"}</strong></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="vehicle-form-footer">
              <button className="vehicle-cancel-btn" onClick={() => setSelectedVehicle(null)}>Close</button>
              <button className="vehicle-primary-btn" onClick={() => { const vehicle = selectedVehicle; setSelectedVehicle(null); openEditForm(vehicle); }}>Edit Vehicle</button>
            </div>
          </div>
        </div>
      )}

      {showServiceForm && selectedVehicle && (
        <div className="vehicle-modal-overlay vehicle-service-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowServiceForm(false); }}>
          <div className="vehicle-modal">
            <div className="vehicle-modal-header">
              <div>
                <span className="vehicle-eyebrow">SERVICE INFORMATION</span>
                <h2>{editingService ? "Edit Service Record" : "Add Service Record"}</h2>
                <p>{selectedVehicle.registration_number} · {selectedVehicle.brand} {selectedVehicle.model}</p>
              </div>
              <button className="vehicle-modal-close" onClick={() => setShowServiceForm(false)} type="button">×</button>
            </div>

            <form onSubmit={handleServiceSubmit}>
              <div className="vehicle-form-section">
                <h3>Service Details</h3>
                <div className="vehicle-form-grid">
                  <label>Coupon Number
                    <input value={serviceForm.coupon_number} onChange={(e) => updateServiceField("coupon_number", e.target.value)} placeholder="Enter coupon number" />
                  </label>
                  <label>Coupon Type *
                    <select required value={serviceForm.coupon_type} onChange={(e) => updateServiceField("coupon_type", e.target.value)}>
                      <option value="Paid A/W">Paid A/W</option><option value="Paid U/W">Paid U/W</option><option value="Free">Free</option>
                    </select>
                  </label>
                  <label>Service Date *
                    <input required type="date" value={serviceForm.service_date} onChange={(e) => updateServiceField("service_date", e.target.value)} />
                  </label>
                  <label>Service Mileage (KM) *
                    <input required type="number" min="0" value={serviceForm.service_kilometre} onChange={(e) => updateServiceField("service_kilometre", Number(e.target.value))} placeholder="Enter odometer reading" />
                  </label>
                  <label>Next Service Date
                    <input type="date" value={serviceForm.next_service_date} onChange={(e) => updateServiceField("next_service_date", e.target.value)} />
                  </label>
                  <label className="vehicle-full-width">Work Performed
                    <textarea rows={3} value={serviceForm.work_performed} onChange={(e) => updateServiceField("work_performed", e.target.value)} placeholder="Describe the work performed" />
                  </label>
                  <label className="vehicle-full-width">Parts Replaced
                    <textarea rows={2} value={serviceForm.parts_replaced} onChange={(e) => updateServiceField("parts_replaced", e.target.value)} placeholder="List replaced parts" />
                  </label>
                </div>
              </div>

              <div className="vehicle-form-section">
                <h3>Service Cost</h3>
                <div className="vehicle-form-grid">
                  <label>Labour Charge (Rs.)
                    <input type="number" min="0" step="0.01" value={serviceForm.labour_charge} onChange={(e) => updateServiceField("labour_charge", Number(e.target.value))} />
                  </label>
                  <label>Parts Cost (Rs.)
                    <input type="number" min="0" step="0.01" value={serviceForm.parts_cost} onChange={(e) => updateServiceField("parts_cost", Number(e.target.value))} />
                  </label>
                  <label>Total Cost (Rs.)
                    <input type="number" value={serviceForm.total_cost} readOnly />
                  </label>
                  <label className="vehicle-full-width">Remarks
                    <textarea rows={2} value={serviceForm.remarks} onChange={(e) => updateServiceField("remarks", e.target.value)} placeholder="Additional notes" />
                  </label>
                </div>
              </div>

              <div className="vehicle-form-footer">
                <button type="button" className="vehicle-cancel-btn" onClick={() => setShowServiceForm(false)}>Cancel</button>
                <button type="submit" className="vehicle-primary-btn" disabled={saving}>
                  {saving ? "Saving..." : editingService ? "Update Service" : "Save Service Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default VehicleManagement;
