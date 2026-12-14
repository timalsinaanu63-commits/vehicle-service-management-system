
import { useEffect, useState, type ChangeEvent } from "react";
import "./Profile.css";

type CustomerInfo = {
  name?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  phoneNumber?: string;
  address?: string;
  vehicleNumber?: string;
  registrationNumber?: string;
  vehicleModel?: string;
  model?: string;
  manufacturingYear?: string | number;
};

type EditSection = "customer" | "vehicle" | null;

function Profile() {
  const [profile, setProfile] = useState<CustomerInfo>({});
  const [originalProfile, setOriginalProfile] = useState<CustomerInfo>({});
  const [editSection, setEditSection] = useState<EditSection>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("loggedInUser");

    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);

        const data: CustomerInfo = {
          ...user,
          name: user.name || user.fullName || "",
          email: user.email || "",
          phone: user.phone || user.phoneNumber || "",
          address: user.address || "",
          vehicleNumber: user.vehicleNumber || user.registrationNumber || "",
          vehicleModel: user.vehicleModel || user.model || "",
          manufacturingYear: user.manufacturingYear || "",
        };

        setProfile(data);
        setOriginalProfile(data);
      } catch {
        setProfile({});
        setOriginalProfile({});
      }
    }
  }, []);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setProfile((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleEdit = (section: "customer" | "vehicle") => {
    setOriginalProfile(profile);
    setEditSection(section);
  };

  const handleCancel = () => {
    setProfile(originalProfile);
    setEditSection(null);
  };

  const handleSave = () => {
    const savedUser = localStorage.getItem("loggedInUser");

    if (!savedUser) {
      alert("Please log in again.");
      return;
    }

    try {
      const oldUser = JSON.parse(savedUser);

      const updatedUser = {
        ...oldUser,
        ...(editSection === "customer"
          ? {
              name: profile.name || "",
              phone: profile.phone || "",
              address: profile.address || "",
            }
          : {
              vehicleNumber: profile.vehicleNumber || "",
              registrationNumber: profile.vehicleNumber || "",
              vehicleModel: profile.vehicleModel || "",
              model: profile.vehicleModel || "",
              manufacturingYear: profile.manufacturingYear || "",
            }),
      };

      localStorage.setItem("loggedInUser", JSON.stringify(updatedUser));

      setOriginalProfile(profile);
      setEditSection(null);

      alert("Information updated successfully.");
    } catch {
      alert("Unable to save information.");
    }
  };

  const showValue = (value: string | number | undefined) =>
    value || "Not available";

  return (
    <div className="profile-page">

      {editSection === null ? (
        <>
          <div className="profile-header">
            <span className="profile-eyebrow">CUSTOMER ACCOUNT</span>
            <h1>My Profile</h1>
            <p>View and manage your personal and vehicle information.</p>
          </div>

          {/* Customer Information */}
          <div className="profile-card">
            <div className="profile-section-top">
              <div>
                <h2>Customer Information</h2>
                <p>Your registered personal details.</p>
              </div>

              <button
                className="profile-edit-button"
                onClick={() => handleEdit("customer")}
              >
                Edit
              </button>
            </div>

            <div className="profile-details-grid">
              <div className="profile-detail">
                <label>Full Name</label>
                <p>{showValue(profile.name)}</p>
              </div>

              <div className="profile-detail">
                <label>Email Address</label>
                <p>{showValue(profile.email)}</p>
              </div>

              <div className="profile-detail">
                <label>Phone Number</label>
                <p>{showValue(profile.phone)}</p>
              </div>

              <div className="profile-detail">
                <label>Address</label>
                <p>{showValue(profile.address)}</p>
              </div>
            </div>
          </div>

          {/* Vehicle Information */}
          <div className="profile-card">
            <div className="profile-section-top">
              <div>
                <h2>Vehicle Information</h2>
                <p>Your registered vehicle details.</p>
              </div>

              <button
                className="profile-edit-button"
                onClick={() => handleEdit("vehicle")}
              >
                Edit
              </button>
            </div>

            <div className="profile-details-grid">
              <div className="profile-detail">
                <label>Vehicle Registration Number</label>
                <p>{showValue(profile.vehicleNumber)}</p>
              </div>

              <div className="profile-detail">
                <label>Vehicle Model</label>
                <p>{showValue(profile.vehicleModel)}</p>
              </div>

              <div className="profile-detail">
                <label>Manufacturing Year</label>
                <p>{showValue(profile.manufacturingYear)}</p>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="profile-header">
            <span className="profile-eyebrow">CUSTOMER ACCOUNT</span>
            <h1>
              {editSection === "customer"
                ? "Edit Profile"
                : "Edit Vehicle Information"}
            </h1>
            <p>
              Update your{" "}
              {editSection === "customer"
                ? "personal information."
                : "vehicle details."}
            </p>
          </div>

          <div className="profile-card">
            <div className="profile-section-heading">
              <h2>
                {editSection === "customer"
                  ? "Customer Information"
                  : "Vehicle Information"}
              </h2>
              <p>Enter your updated details below.</p>
            </div>

            <div className="profile-fields-grid">
              {editSection === "customer" ? (
                <>
                  <div className="profile-field">
                    <label>Full Name</label>
                    <input
                      name="name"
                      value={profile.name || ""}
                      onChange={handleChange}
                      placeholder="Enter full name"
                    />
                  </div>

                  <div className="profile-field">
                    <label>Email Address</label>
                    <input value={profile.email || ""} readOnly />
                    <span className="profile-hint">
                      Email address cannot be changed here.
                    </span>
                  </div>

                  <div className="profile-field">
                    <label>Phone Number</label>
                    <input
                      name="phone"
                      value={profile.phone || ""}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div className="profile-field profile-field-full">
                    <label>Address</label>
                    <textarea
                      name="address"
                      value={profile.address || ""}
                      onChange={handleChange}
                      placeholder="Enter your address"
                      rows={3}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="profile-field">
                    <label>Vehicle Registration Number</label>
                    <input
                      name="vehicleNumber"
                      value={profile.vehicleNumber || ""}
                      onChange={handleChange}
                      placeholder="Enter registration number"
                    />
                  </div>

                  <div className="profile-field">
                    <label>Vehicle Model</label>
                    <input
                      name="vehicleModel"
                      value={profile.vehicleModel || ""}
                      onChange={handleChange}
                      placeholder="Enter vehicle model"
                    />
                  </div>

                  <div className="profile-field">
                    <label>Manufacturing Year</label>
                    <input
                      name="manufacturingYear"
                      value={profile.manufacturingYear || ""}
                      onChange={handleChange}
                      placeholder="Enter manufacturing year"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="profile-card-footer">
              <button
                className="profile-cancel-button"
                onClick={handleCancel}
              >
                Cancel
              </button>

              <button
                className="profile-save-button"
                onClick={handleSave}
              >
                Save Changes
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Profile;
