
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import "./StaffManagement.css";

const API_URL = "http://127.0.0.1:5001/api";

type Staff = {
  id: number;
  name: string;
  email: string;
  phone: string;
  address?: string;
  gender?: string;
  date_of_birth?: string;
  joining_date?: string;
  position?: string;
  role?: string;
  created_at?: string;
};

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
  gender: "",
  date_of_birth: "",
  joining_date: "",
  position: "",
};

function StaffManagement() {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    "Content-Type": "application/json",
  });

  const fetchStaff = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/staff`, {
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load staff details.");
      }

      setStaffList(data.staff || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (staff: Staff) => {
    setEditingId(staff.id);

    setForm({
      name: staff.name || "",
      email: staff.email || "",
      phone: staff.phone || "",
      address: staff.address || "",
      gender: staff.gender || "",
      date_of_birth: staff.date_of_birth?.slice(0, 10) || "",
      joining_date: staff.joining_date?.slice(0, 10) || "",
      position: staff.position || "",
    });

    setError("");
    setSelectedStaff(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const url = editingId
        ? `${API_URL}/staff/${editingId}`
        : `${API_URL}/staff`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          gender: form.gender,
          date_of_birth: form.date_of_birth || null,
          joining_date: form.joining_date,
          position: form.position,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save staff.");
      }

      closeForm();
      await fetchStaff();

      if (data.email_sent === false) {
        window.alert(
          "Staff details saved, but the password setup email could not be sent. Please check email settings."
        );
      } else {
        window.alert(
          editingId
            ? "Staff details updated successfully."
            : "Staff details added successfully."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (staff: Staff) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${staff.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await fetch(`${API_URL}/staff/${staff.id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete staff.");
      }

      if (selectedStaff?.id === staff.id) {
        setSelectedStaff(null);
      }

      await fetchStaff();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  const filteredStaff = staffList.filter((staff) =>
    `${staff.id} ${staff.name} ${staff.email} ${staff.phone} ${staff.position || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatDate = (date?: string) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString();
  };

  return (
    <div className="staff-management">
      <div className="staff-page-header">
        <div>
          <h2>Staff Management</h2>
          <p>Manage employee information, positions and joining details.</p>
        </div>

        <button className="staff-add-button" onClick={openAddForm}>
          + Add Staff
        </button>
      </div>

      <div className="staff-summary">
        <div className="staff-summary-card">
          <div className="staff-summary-icon">👥</div>
          <div>
            <span>Total Staff Members</span>
            <h3>{staffList.length}</h3>
          </div>
        </div>
      </div>

      {error && !showForm && (
        <div className="staff-error">{error}</div>
      )}

      <div className="staff-list-card">
        <div className="staff-list-header">
          <div>
            <h3>Staff Details</h3>
            <p>Registered employees and their information.</p>
          </div>

          <input
            type="text"
            className="staff-search"
            placeholder="Search staff..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="staff-message">Loading staff details...</div>
        ) : filteredStaff.length === 0 ? (
          <div className="staff-message">
            {search
              ? "No matching staff found."
              : "No staff members registered yet."}
          </div>
        ) : (
          <div className="staff-table-wrapper">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Staff ID</th>
                  <th>Full Name</th>
                  <th>Position</th>
                  <th>Email Address</th>
                  <th>Phone Number</th>
                  <th>Joining Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStaff.map((staff) => (
                  <tr key={staff.id}>
                    <td>STF-{String(staff.id).padStart(3, "0")}</td>
                    <td className="staff-name">{staff.name}</td>
                    <td>{staff.position || "Not specified"}</td>
                    <td>{staff.email}</td>
                    <td>{staff.phone}</td>
                    <td>{formatDate(staff.joining_date)}</td>
                    <td>
                      <div className="staff-actions">
                        <button
                          className="staff-view-button"
                          onClick={() => setSelectedStaff(staff)}
                        >
                          View
                        </button>

                        <button
                          className="staff-edit-button"
                          onClick={() => openEditForm(staff)}
                        >
                          Edit
                        </button>

                        <button
                          className="staff-delete-button"
                          onClick={() => handleDelete(staff)}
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

      {showForm && (
        <div className="staff-modal-overlay">
          <div className="staff-modal">
            <div className="staff-modal-header">
              <div>
                <h3>{editingId ? "Edit Staff Details" : "Add New Staff"}</h3>
                <p>
                  Enter the employee's personal and job information.
                </p>
              </div>

              <button
                className="staff-close-button"
                onClick={closeForm}
                type="button"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="staff-form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter full name"
                  value={form.name}
                  onChange={handleChange}
                  maxLength={100}
                  required
                />
              </div>

              <div className="staff-form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter email address"
                  value={form.email}
                  onChange={handleChange}
                  maxLength={100}
                  required
                />
              </div>

              <div className="staff-form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter phone number"
                  value={form.phone}
                  onChange={handleChange}
                  maxLength={20}
                  required
                />
              </div>

              <div className="staff-form-group">
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  placeholder="Enter address"
                  value={form.address}
                  onChange={handleChange}
                  maxLength={255}
                />
              </div>

              <div className="staff-form-group">
                <label>Gender</label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="staff-form-group">
                <label>Date of Birth</label>
                <input
                  type="date"
                  name="date_of_birth"
                  value={form.date_of_birth}
                  onChange={handleChange}
                />
              </div>

              <div className="staff-form-group">
                <label>Joining Date</label>
                <input
                  type="date"
                  name="joining_date"
                  value={form.joining_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="staff-form-group">
                <label>Position / Post</label>
                <select
                  name="position"
                  value={form.position}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Position</option>
                  <option value="Service Manager">Service Manager</option>
                  <option value="Service Advisor">Service Advisor</option>
                  <option value="Mechanic">Mechanic</option>
                  <option value="Technician">Technician</option>
                  <option value="Receptionist">Receptionist</option>
                  <option value="Accountant">Accountant</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {error && <div className="staff-error">{error}</div>}

              <div className="staff-form-actions">
                <button
                  type="button"
                  className="staff-cancel-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="staff-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Staff"
                    : "Add Staff"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedStaff && (
        <div className="staff-modal-overlay">
          <div className="staff-modal staff-details-modal">
            <div className="staff-modal-header">
              <div>
                <h3>Staff Information</h3>
                <p>Complete employee details.</p>
              </div>

              <button
                className="staff-close-button"
                onClick={() => setSelectedStaff(null)}
                type="button"
              >
                ×
              </button>
            </div>

            <div className="staff-detail-list">
              <div>
                <span>Staff ID</span>
                <strong>STF-{String(selectedStaff.id).padStart(3, "0")}</strong>
              </div>

              <div>
                <span>Full Name</span>
                <strong>{selectedStaff.name}</strong>
              </div>

              <div>
                <span>Email Address</span>
                <strong>{selectedStaff.email}</strong>
              </div>

              <div>
                <span>Phone Number</span>
                <strong>{selectedStaff.phone}</strong>
              </div>

              <div>
                <span>Address</span>
                <strong>{selectedStaff.address || "Not available"}</strong>
              </div>

              <div>
                <span>Gender</span>
                <strong>{selectedStaff.gender || "Not available"}</strong>
              </div>

              <div>
                <span>Date of Birth</span>
                <strong>{formatDate(selectedStaff.date_of_birth)}</strong>
              </div>

              <div>
                <span>Joining Date</span>
                <strong>{formatDate(selectedStaff.joining_date)}</strong>
              </div>

              <div>
                <span>Position / Post</span>
                <strong>{selectedStaff.position || "Not specified"}</strong>
              </div>

              <div>
                <span>Account Role</span>
                <strong>Staff</strong>
              </div>
            </div>

            <div className="staff-form-actions">
              <button
                className="staff-cancel-button"
                onClick={() => setSelectedStaff(null)}
              >
                Close
              </button>

              <button
                className="staff-save-button"
                onClick={() => openEditForm(selectedStaff)}
              >
                Edit Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StaffManagement;
