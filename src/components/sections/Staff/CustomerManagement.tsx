
import { useCallback, useEffect, useMemo, useState } from "react";
import "./CustomerManagement.css";

type Customer = {
  id: number;
  name: string;
  email: string;
  phone: string;
  address?: string;
  role?: string;
  is_verified?: number | boolean;
  created_at?: string;
};

type Vehicle = {
  id: number;
  customer_id: number;
  registration_number: string;
  brand?: string;
  model?: string;
  vehicle_type?: string;
  fuel_type?: string;
  manufacturing_year?: string | number;
  color?: string;
  current_mileage?: number;
};

type CustomerStats = {
  total?: number;
  verified?: number;
  unverified?: number;
  new_customers?: number;
};

type CustomerResponse = {
  success?: boolean;
  customers?: Customer[];
  stats?: CustomerStats;
  message?: string;
  email_sent?: boolean;
};

type NewCustomer = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

const API_URL = "http://localhost:5001/api";

const emptyCustomer: NewCustomer = {
  name: "",
  email: "",
  phone: "",
  address: "",
};

function CustomerManagement() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [stats, setStats] = useState<CustomerStats>({});
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");
  const [vehicleError, setVehicleError] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCustomer, setNewCustomer] = useState<NewCustomer>(emptyCustomer);
  const [saving, setSaving] = useState(false);
  const [adding, setAdding] = useState(false);

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
  });

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/customers`, {
        headers: getHeaders(),
      });

      const data: CustomerResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load customers.");
      }

      setCustomers(Array.isArray(data.customers) ? data.customers : []);
      setStats(data.stats || {});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadVehicles = useCallback(async () => {
    setVehicleError("");

    try {
      const response = await fetch(`${API_URL}/vehicles`, {
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load vehicle records.");
      }

      const vehicleList = Array.isArray(data.vehicles)
        ? data.vehicles
        : Array.isArray(data.data)
        ? data.data
        : [];

      setVehicles(vehicleList);
    } catch (err) {
      setVehicleError(
        err instanceof Error ? err.message : "Unable to load vehicles."
      );
    }
  }, []);

  const refreshData = useCallback(async () => {
    await Promise.all([loadCustomers(), loadVehicles()]);
  }, [loadCustomers, loadVehicles]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        customer.name?.toLowerCase().includes(query) ||
        customer.email?.toLowerCase().includes(query) ||
        customer.phone?.toLowerCase().includes(query);

      const verified =
        customer.is_verified === true || Number(customer.is_verified) === 1;

      const matchesFilter =
        filter === "all" ||
        (filter === "verified" && verified) ||
        (filter === "unverified" && !verified);

      return matchesSearch && matchesFilter;
    });
  }, [customers, search, filter]);

  const getCustomerVehicles = (customerId: number) =>
    vehicles.filter(
      (vehicle) => Number(vehicle.customer_id) === Number(customerId)
    );

  const handleAddCustomer = async () => {
    if (
      !newCustomer.name.trim() ||
      !newCustomer.email.trim() ||
      !newCustomer.phone.trim()
    ) {
      setError("Please enter the customer's name, email and phone number.");
      return;
    }

    setAdding(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`${API_URL}/customers`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          name: newCustomer.name.trim(),
          email: newCustomer.email.trim(),
          phone: newCustomer.phone.trim(),
          address: newCustomer.address.trim(),
        }),
      });

      const data: CustomerResponse = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Unable to add customer.");
      }

      setShowAddForm(false);
      setNewCustomer(emptyCustomer);

      if (data.email_sent === false) {
        setNoticeType("warning");
        setNotice(
          "Customer added, but the password setup email could not be sent."
        );
      } else {
        setNoticeType("success");
        setNotice(
          "Customer added successfully. Password setup email sent!"
        );
      }

      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add customer.");
    } finally {
      setAdding(false);
    }
  };

  const handleSave = async () => {
    if (!editingCustomer) return;

    if (!editingCustomer.name.trim() || !editingCustomer.email.trim()) {
      setError("Customer name and email are required.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `${API_URL}/customers/${editingCustomer.id}`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify({
            name: editingCustomer.name.trim(),
            email: editingCustomer.email.trim(),
            phone: editingCustomer.phone.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update customer.");
      }

      setEditingCustomer(null);
      setNoticeType("success");
      setNotice("Customer information updated successfully.");
      await loadCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (customer: Customer) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.name}'s account? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      const response = await fetch(`${API_URL}/customers/${customer.id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete customer.");
      }

      setSelectedCustomer(null);
      setNoticeType("success");
      setNotice("Customer deleted successfully.");
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const isVerified = (customer: Customer) =>
    customer.is_verified === true || Number(customer.is_verified) === 1;

  const formatDate = (date?: string) => {
    if (!date) return "—";

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
      ? date
      : parsed.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  return (
    <div className="customer-management">
      <div className="cm-heading">
        <div>
          <span className="cm-eyebrow">CUSTOMER DIRECTORY</span>
          <h1>Customer Management</h1>
          <p>View, manage and maintain your registered customers.</p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button className="cm-refresh-button" onClick={refreshData}>
            <span>↻</span> Refresh
          </button>

          <button
            className="cm-primary-button"
            onClick={() => {
              setError("");
              setNotice("");
              setNewCustomer(emptyCustomer);
              setShowAddForm(true);
            }}
          >
            + Add Customer
          </button>
        </div>
      </div>

      {notice && (
        <div className={`cm-notification ${noticeType}`} role="status">
          <span className="cm-notification-icon">
            {noticeType === "success" ? "✓" : "!"}
          </span>
          <p>{notice}</p>
          <button
            type="button"
            aria-label="Close notification"
            onClick={() => setNotice("")}
          >
            ×
          </button>
        </div>
      )}

      <div className="cm-stats-grid">
        <div className="cm-stat-card">
          <span className="cm-stat-label">Total Customers</span>
          <strong>{stats.total ?? customers.length}</strong>
          <span className="cm-stat-note">Registered accounts</span>
        </div>

        <div className="cm-stat-card">
          <span className="cm-stat-label">Verified Customers</span>
          <strong>{stats.verified ?? customers.filter(isVerified).length}</strong>
          <span className="cm-stat-note">Email verified</span>
        </div>

        <div className="cm-stat-card">
          <span className="cm-stat-label">Unverified Customers</span>
          <strong>
            {stats.unverified ??
              customers.filter((customer) => !isVerified(customer)).length}
          </strong>
          <span className="cm-stat-note">Pending verification</span>
        </div>

        <div className="cm-stat-card">
          <span className="cm-stat-label">New Customers</span>
          <strong>{stats.new_customers ?? 0}</strong>
          <span className="cm-stat-note">Recently registered</span>
        </div>
      </div>

      <div className="cm-table-card">
        <div className="cm-table-heading">
          <div>
            <h2>All Customers</h2>
            <p>Manage customer accounts and information</p>
          </div>
          <span className="cm-count">{filteredCustomers.length} customers</span>
        </div>

        <div className="cm-toolbar">
          <div className="cm-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search by name, email or phone..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="cm-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter customers by verification status"
          >
            <option value="all">All Customers</option>
            <option value="verified">Verified</option>
            <option value="unverified">Unverified</option>
          </select>
        </div>

        {error && <div className="cm-error">{error}</div>}

        {loading ? (
          <div className="cm-message">Loading customer records...</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="cm-message">
            <div className="cm-empty-icon">◎</div>
            <h3>No customers found</h3>
            <p>
              {search || filter !== "all"
                ? "Try changing your search or filter."
                : "Registered customers will appear here."}
            </p>
          </div>
        ) : (
          <div className="cm-table-scroll">
            <table className="cm-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone Number</th>
                  <th>Registration Date</th>
                  <th>Verification</th>
                  <th className="cm-actions-heading">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="cm-customer-cell">
                        <div className="cm-avatar">
                          {customer.name?.charAt(0).toUpperCase() || "C"}
                        </div>
                        <div>
                          <strong>{customer.name}</strong>
                          <span>{customer.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{customer.phone || "—"}</td>
                    <td>{formatDate(customer.created_at)}</td>

                    <td>
                      <span
                        className={`cm-status ${
                          isVerified(customer) ? "verified" : "unverified"
                        }`}
                      >
                        <span />
                        {isVerified(customer) ? "Verified" : "Unverified"}
                      </span>
                    </td>

                    <td>
                      <div className="cm-row-actions">
                        <button
                          className="cm-action-button"
                          onClick={() => setSelectedCustomer(customer)}
                        >
                          View
                        </button>
                        <button
                          className="cm-action-button edit"
                          onClick={() => setEditingCustomer({ ...customer })}
                        >
                          Edit
                        </button>
                        <button
                          className="cm-action-button delete"
                          onClick={() => handleDelete(customer)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAddForm && (
        <div
          className="cm-modal-overlay"
          onClick={() => !adding && setShowAddForm(false)}
        >
          <div className="cm-modal" onClick={(event) => event.stopPropagation()}>
            <div className="cm-modal-heading">
              <div>
                <span className="cm-eyebrow">NEW CUSTOMER</span>
                <h2>Add Customer</h2>
              </div>
              <button
                onClick={() => !adding && setShowAddForm(false)}
                disabled={adding}
              >
                ×
              </button>
            </div>

            <div className="cm-edit-form">
              <label>
                Full Name *
                <input
                  type="text"
                  placeholder="Enter customer's full name"
                  value={newCustomer.name}
                  onChange={(event) =>
                    setNewCustomer({
                      ...newCustomer,
                      name: event.target.value,
                    })
                  }
                />
              </label>

              <label>
                Email Address *
                <input
                  type="email"
                  placeholder="Enter customer's email"
                  value={newCustomer.email}
                  onChange={(event) =>
                    setNewCustomer({
                      ...newCustomer,
                      email: event.target.value,
                    })
                  }
                />
              </label>

              <label>
                Phone Number *
                <input
                  type="tel"
                  placeholder="Enter phone number"
                  value={newCustomer.phone}
                  onChange={(event) =>
                    setNewCustomer({
                      ...newCustomer,
                      phone: event.target.value,
                    })
                  }
                />
              </label>

              <label>
                Address
                <input
                  type="text"
                  placeholder="Enter customer's address"
                  value={newCustomer.address}
                  onChange={(event) =>
                    setNewCustomer({
                      ...newCustomer,
                      address: event.target.value,
                    })
                  }
                />
              </label>
            </div>

            <div className="cm-modal-actions">
              <button
                className="cm-cancel-button"
                onClick={() => setShowAddForm(false)}
                disabled={adding}
              >
                Cancel
              </button>
              <button
                className="cm-primary-button"
                onClick={handleAddCustomer}
                disabled={adding}
              >
                {adding ? "Adding Customer..." : "Add Customer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedCustomer && (
        <div
          className="cm-modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >
          <div className="cm-modal" onClick={(event) => event.stopPropagation()}>
            <div className="cm-modal-heading">
              <div>
                <span className="cm-eyebrow">CUSTOMER INFORMATION</span>
                <h2>Customer Details</h2>
              </div>
              <button onClick={() => setSelectedCustomer(null)}>×</button>
            </div>

            <div className="cm-detail-profile">
              <div className="cm-detail-avatar">
                {selectedCustomer.name?.charAt(0).toUpperCase() || "C"}
              </div>
              <div>
                <h3>{selectedCustomer.name}</h3>
                <span>Customer ID: #{selectedCustomer.id}</span>
              </div>
            </div>

            <div className="cm-detail-list">
              <div>
                <span>Email Address</span>
                <strong>{selectedCustomer.email}</strong>
              </div>
              <div>
                <span>Phone Number</span>
                <strong>{selectedCustomer.phone || "—"}</strong>
              </div>
              <div>
                <span>Address</span>
                <strong>{selectedCustomer.address || "—"}</strong>
              </div>
              <div>
                <span>Registration Date</span>
                <strong>{formatDate(selectedCustomer.created_at)}</strong>
              </div>
              <div>
                <span>Email Status</span>
                <strong>
                  {isVerified(selectedCustomer) ? "Verified" : "Unverified"}
                </strong>
              </div>
            </div>

            <div className="cm-customer-vehicles">
              <div className="cm-vehicles-heading">
                <div>
                  <h3>Registered Vehicles</h3>
                  <p>Vehicles linked to this customer account</p>
                </div>
                <span>
                  {getCustomerVehicles(selectedCustomer.id).length}
                </span>
              </div>

              {vehicleError ? (
                <div className="cm-vehicle-empty">{vehicleError}</div>
              ) : getCustomerVehicles(selectedCustomer.id).length === 0 ? (
                <div className="cm-vehicle-empty">
                  No vehicles are registered under this customer.
                </div>
              ) : (
                <div className="cm-vehicle-list">
                  {getCustomerVehicles(selectedCustomer.id).map((vehicle) => (
                    <div className="cm-vehicle-item" key={vehicle.id}>
                      <div className="cm-vehicle-icon">V</div>
                      <div className="cm-vehicle-info">
                        <strong>
                          {[vehicle.brand, vehicle.model]
                            .filter(Boolean)
                            .join(" ") || "Vehicle"}
                        </strong>
                        <span>{vehicle.registration_number}</span>
                        <small>
                          {[
                            vehicle.vehicle_type,
                            vehicle.fuel_type,
                            vehicle.manufacturing_year,
                            vehicle.color,
                          ]
                            .filter(Boolean)
                            .join(" • ") || "Vehicle details"}
                        </small>
                        {vehicle.current_mileage !== undefined && (
                          <small>
                            Mileage: {vehicle.current_mileage.toLocaleString()} km
                          </small>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              className="cm-primary-button"
              onClick={() => {
                setEditingCustomer({ ...selectedCustomer });
                setSelectedCustomer(null);
              }}
            >
              Edit Customer
            </button>
          </div>
        </div>
      )}

      {editingCustomer && (
        <div
          className="cm-modal-overlay"
          onClick={() => !saving && setEditingCustomer(null)}
        >
          <div className="cm-modal" onClick={(event) => event.stopPropagation()}>
            <div className="cm-modal-heading">
              <div>
                <span className="cm-eyebrow">CUSTOMER ACCOUNT</span>
                <h2>Edit Customer</h2>
              </div>
              <button onClick={() => !saving && setEditingCustomer(null)}>
                ×
              </button>
            </div>

            <div className="cm-edit-form">
              <label>
                Full Name
                <input
                  value={editingCustomer.name}
                  onChange={(event) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      name: event.target.value,
                    })
                  }
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  value={editingCustomer.email}
                  onChange={(event) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      email: event.target.value,
                    })
                  }
                />
              </label>

              <label>
                Phone Number
                <input
                  value={editingCustomer.phone || ""}
                  onChange={(event) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      phone: event.target.value,
                    })
                  }
                />
              </label>
            </div>

            <div className="cm-modal-actions">
              <button
                className="cm-cancel-button"
                onClick={() => setEditingCustomer(null)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                className="cm-primary-button"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerManagement;
