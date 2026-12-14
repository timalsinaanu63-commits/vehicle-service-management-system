
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import "./ServiceRecords.css";

const API_URL = "http://127.0.0.1:5001/api";

type Vehicle = {
  id: number;
  registration_number: string;
  brand: string;
  model: string;
  customer_name: string;
};

type ServiceRecord = {
  id: number;
  vehicle_id: number;
  coupon_number: string;
  coupon_type: string;
  service_date: string;
  service_kilometre: number;
  work_performed: string;
  parts_replaced: string;
  labour_charge: number;
  parts_cost: number;
  total_cost: number;
  next_service_date: string | null;
  remarks: string;
};

type ServiceForm = {
  vehicle_id: string;
  coupon_number: string;
  coupon_type: string;
  service_date: string;
  service_kilometre: string;
  work_performed: string;
  parts_replaced: string;
  labour_charge: string;
  parts_cost: string;
  next_service_date: string;
  remarks: string;
};

const emptyForm: ServiceForm = {
  vehicle_id: "",
  coupon_number: "",
  coupon_type: "",
  service_date: new Date().toISOString().split("T")[0],
  service_kilometre: "0",
  work_performed: "",
  parts_replaced: "",
  labour_charge: "0",
  parts_cost: "0",
  next_service_date: "",
  remarks: "",
};

function ServiceRecords() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [records, setRecords] = useState<ServiceRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ServiceForm>(emptyForm);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("accessToken");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      if (!token) {
        throw new Error("Please log in again. Your session was not found.");
      }

      const vehicleResponse = await fetch(`${API_URL}/vehicles`, {
        headers,
      });
      const vehicleData = await vehicleResponse.json();

      if (!vehicleResponse.ok || !vehicleData.success) {
        throw new Error(vehicleData.message || "Unable to load vehicles.");
      }

      const vehicleList: Vehicle[] = vehicleData.vehicles || [];
      setVehicles(vehicleList);

      const serviceLists = await Promise.all(
        vehicleList.map(async (vehicle) => {
          const response = await fetch(
            `${API_URL}/vehicles/${vehicle.id}/services`,
            { headers }
          );

          const data = await response.json();

          if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load service records.");
          }

          return (data.services || []).map((service: ServiceRecord) => ({
            ...service,
            vehicle_id: vehicle.id,
          }));
        })
      );

      setRecords(
        serviceLists
          .flat()
          .sort(
            (a, b) =>
              new Date(b.service_date).getTime() -
              new Date(a.service_date).getTime()
          )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Load records when the component opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      vehicle_id: vehicles.length ? String(vehicles[0].id) : "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (record: ServiceRecord) => {
    setEditingId(record.id);
    setForm({
      vehicle_id: String(record.vehicle_id),
      coupon_number: record.coupon_number || "",
      coupon_type: record.coupon_type,
      service_date: record.service_date,
      service_kilometre: String(record.service_kilometre ?? 0),
      work_performed: record.work_performed || "",
      parts_replaced: record.parts_replaced || "",
      labour_charge: String(record.labour_charge ?? 0),
      parts_cost: String(record.parts_cost ?? 0),
      next_service_date: record.next_service_date || "",
      remarks: record.remarks || "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.vehicle_id) {
      setError("Please select a vehicle.");
      return;
    }

    setSaving(true);

    const payload = {
      coupon_number: form.coupon_number.trim(),
      coupon_type: form.coupon_type,
      service_date: form.service_date,
      service_kilometre: Number(form.service_kilometre || 0),
      work_performed: form.work_performed.trim(),
      parts_replaced: form.parts_replaced.trim(),
      labour_charge: Number(form.labour_charge || 0),
      parts_cost: Number(form.parts_cost || 0),
      next_service_date: form.next_service_date || null,
      remarks: form.remarks.trim(),
    };

    try {
      const url = editingId
        ? `${API_URL}/services/${editingId}`
        : `${API_URL}/vehicles/${form.vehicle_id}/services`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save service record.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      setSuccess(
        editingId
          ? "Service record updated successfully."
          : "Service record added successfully."
      );

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save service record."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (recordId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service record?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/services/${recordId}`, {
        method: "DELETE",
        headers,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete service record.");
      }

      setSuccess("Service record deleted successfully.");
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete service record."
      );
    }
  };

  const getVehicle = (vehicleId: number) =>
    vehicles.find((vehicle) => vehicle.id === vehicleId);

  const filteredRecords = records.filter((record) => {
    const vehicle = getVehicle(record.vehicle_id);
    const keyword = search.toLowerCase();

    return (
      (vehicle?.registration_number || "").toLowerCase().includes(keyword) ||
      (vehicle?.customer_name || "").toLowerCase().includes(keyword) ||
      (record.coupon_number || "").toLowerCase().includes(keyword) ||
      (record.work_performed || "").toLowerCase().includes(keyword)
    );
  });

  const totalRevenue = records.reduce(
    (total, record) => total + Number(record.total_cost || 0),
    0
  );

  const paidRecords = records.filter(
    (record) => record.coupon_type !== "Free"
  ).length;

  const freeRecords = records.filter(
    (record) => record.coupon_type === "Free"
  ).length;

  const labour = form.coupon_type === "Free" ? 0 : Number(form.labour_charge || 0);
  const parts = Number(form.parts_cost || 0);

  return (
    <div className="service-records">
      <div className="service-records-header">
        <div>
          <h2>Service Records</h2>
          <p>Manage vehicle servicing details and service history.</p>
        </div>

        <button
          className="service-add-button"
          onClick={openAddForm}
          disabled={vehicles.length === 0}
        >
          + Add Service Record
        </button>
      </div>

      <div className="service-summary">
        <div className="service-summary-card">
          <span>Total Records</span>
          <h2>{records.length}</h2>
        </div>

        <div className="service-summary-card">
          <span>Paid Services</span>
          <h2>{paidRecords}</h2>
        </div>

        <div className="service-summary-card">
          <span>Free Services</span>
          <h2>{freeRecords}</h2>
        </div>

        <div className="service-summary-card">
          <span>Total Revenue</span>
          <h2>Rs. {totalRevenue.toLocaleString("en-IN")}</h2>
        </div>
      </div>

      {error && <div className="service-alert error">{error}</div>}
      {success && <div className="service-alert success">{success}</div>}

      <div className="service-panel">
        <div className="service-list-heading">
          <div>
            <h3>Service History</h3>
            <p>All recorded vehicle service details.</p>
          </div>

          <input
            className="service-search"
            type="search"
            placeholder="Search vehicle, customer or coupon..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <div className="service-empty">Loading service records...</div>
        ) : vehicles.length === 0 ? (
          <div className="service-empty">
            No vehicles found. Add a vehicle first in Vehicle Management.
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="service-empty">
            No service records found.
          </div>
        ) : (
          <div className="service-table-wrapper">
            <table className="service-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Coupon No.</th>
                  <th>Coupon Type</th>
                  <th>Service Date</th>
                  <th>Work Performed</th>
                  <th>Total Cost</th>
                  <th>Next Service</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => {
                  const vehicle = getVehicle(record.vehicle_id);

                  return (
                    <tr key={record.id}>
                      <td>
                        <strong>{vehicle?.registration_number || "—"}</strong>
                        <small>
                          {vehicle?.customer_name || "Unknown customer"}
                        </small>
                      </td>
                      <td>{record.coupon_number || "—"}</td>
                      <td>
                        <span className="service-type-label">
                          {record.coupon_type}
                        </span>
                      </td>
                      <td>{record.service_date}</td>
                      <td>{record.work_performed || "—"}</td>
                      <td>
                        Rs. {Number(record.total_cost || 0).toLocaleString("en-IN")}
                      </td>
                      <td>{record.next_service_date || "—"}</td>
                      <td>
                        <div className="service-actions">
                          <button
                            className="service-edit-button"
                            onClick={() => openEditForm(record)}
                          >
                            Edit
                          </button>
                          <button
                            className="service-delete-button"
                            onClick={() => handleDelete(record.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="service-modal-overlay">
          <div className="service-modal">
            <div className="service-modal-header">
              <div>
                <h3>
                  {editingId ? "Edit Service Record" : "Add Service Record"}
                </h3>
                <p>Enter the vehicle service information.</p>
              </div>

              <button
                type="button"
                className="service-close-button"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="service-form-grid">
                <div className="service-form-group full">
                  <label>Vehicle</label>
                  <select
                    name="vehicle_id"
                    value={form.vehicle_id}
                    onChange={handleChange}
                    required
                    disabled={Boolean(editingId)}
                  >
                    <option value="">Select vehicle</option>
                    {vehicles.map((vehicle) => (
                      <option key={vehicle.id} value={vehicle.id}>
                        {vehicle.registration_number} — {vehicle.brand}{" "}
                        {vehicle.model} ({vehicle.customer_name})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="service-form-group">
                  <label>Coupon Number</label>
                  <input
                    name="coupon_number"
                    value={form.coupon_number}
                    onChange={handleChange}
                    placeholder="Enter coupon number"
                  />
                </div>

                <div className="service-form-group">
                  <label>Coupon Type</label>
                  <select
                    name="coupon_type"
                    value={form.coupon_type}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select coupon type</option>
                    <option value="Paid A/W">Paid A/W</option>
                    <option value="Paid U/W">Paid U/W</option>
                    <option value="Free">Free</option>
                  </select>
                </div>

                <div className="service-form-group">
                  <label>Service Date</label>
                  <input
                    type="date"
                    name="service_date"
                    value={form.service_date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="service-form-group">
                  <label>Service Kilometre</label>
                  <input
                    type="number"
                    name="service_kilometre"
                    value={form.service_kilometre}
                    onChange={handleChange}
                    min="0"
                    required
                  />
                </div>

                <div className="service-form-group">
                  <label>Next Service Date</label>
                  <input
                    type="date"
                    name="next_service_date"
                    value={form.next_service_date}
                    onChange={handleChange}
                  />
                </div>

                <div className="service-form-group full">
                  <label>Work Performed</label>
                  <textarea
                    name="work_performed"
                    value={form.work_performed}
                    onChange={handleChange}
                    placeholder="Describe the service work performed"
                    rows={3}
                  />
                </div>

                <div className="service-form-group full">
                  <label>Parts Replaced</label>
                  <textarea
                    name="parts_replaced"
                    value={form.parts_replaced}
                    onChange={handleChange}
                    placeholder="Enter replaced parts"
                    rows={2}
                  />
                </div>

                <div className="service-form-group">
                  <label>Labour Charge (Rs.)</label>
                  <input
                    type="number"
                    name="labour_charge"
                    value={form.coupon_type === "Free" ? "0" : form.labour_charge}
                    onChange={handleChange}
                    disabled={form.coupon_type === "Free"}
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="service-form-group">
                  <label>Parts Cost (Rs.)</label>
                  <input
                    type="number"
                    name="parts_cost"
                    value={form.parts_cost}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="service-total-cost">
                  <span>Total Cost</span>
                  <strong>
                    Rs. {(labour + parts).toLocaleString("en-IN")}
                  </strong>
                </div>

                <div className="service-form-group full">
                  <label>Remarks</label>
                  <textarea
                    name="remarks"
                    value={form.remarks}
                    onChange={handleChange}
                    placeholder="Additional remarks (optional)"
                    rows={2}
                  />
                </div>
              </div>

              <div className="service-form-actions">
                <button
                  type="button"
                  className="service-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="service-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Record"
                    : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ServiceRecords;
