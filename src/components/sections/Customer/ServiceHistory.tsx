
import { useState } from "react";
import "./ServiceHistory.css";

type ServiceRecord = {
  id: number;
  serviceType: string;
  date: string;
  vehicle: string;
  registration: string;
  odometer: string;
  chassisNumber: string;
  engineNumber: string;
  fuel: string;
  technician: string;
  workPerformed: string[];
  partsReplaced: { name: string; quantity: number }[];
  remarks: string;
};

const serviceRecords: ServiceRecord[] = [
  {
    id: 1,
    serviceType: "Servicing",
    date: "12 August 2026",
    vehicle: "Suzuki Swift",
    registration: "BA XX PA XXXX",
    odometer: "25,000 km",
    chassisNumber: "CHS-123456789",
    engineNumber: "ENG-987654321",
    fuel: "Petrol",
    technician: "Ram Sharma",
    workPerformed: [
      "Engine oil changed",
      "Brake system checked",
      "Battery inspected",
      "Air filter inspected",
      "Tyre pressure checked",
      "General vehicle inspection",
    ],
    partsReplaced: [
      { name: "Engine Oil", quantity: 1 },
      { name: "Oil Filter", quantity: 1 },
      { name: "Air Filter", quantity: 1 },
      { name: "Fuel Filter", quantity: 1 },
    ],
    remarks:
      "Regular servicing completed successfully. The vehicle was inspected and found in good condition.",
  },
  {
    id: 2,
    serviceType: "Running Repairs",
    date: "15 April 2026",
    vehicle: "Suzuki Swift",
    registration: "BA XX PA XXXX",
    odometer: "20,000 km",
    chassisNumber: "CHS-123456789",
    engineNumber: "ENG-987654321",
    fuel: "Petrol",
    technician: "Ram Sharma",
    workPerformed: [
      "Brake pads inspected and replaced",
      "Brake system repaired",
      "Clutch adjustment completed",
      "Battery connection repaired",
    ],
    partsReplaced: [
      { name: "Brake Pad", quantity: 2 },
      { name: "Brake Fluid", quantity: 1 },
    ],
    remarks:
      "Brake system and clutch checked. Required repairs completed successfully.",
  },
];

function ServiceHistory() {
  const [selectedRecord, setSelectedRecord] =
    useState<ServiceRecord | null>(null);

  const latestRecord = serviceRecords.reduce((latest, record) => {
    return new Date(record.date).getTime() > new Date(latest.date).getTime()
      ? record
      : latest;
  }, serviceRecords[0]);

  const totalParts = selectedRecord
    ? selectedRecord.partsReplaced.reduce(
        (total, part) => total + part.quantity,
        0
      )
    : 0;

  if (selectedRecord) {
    return (
      <div className="service-history-page">
        <div className="service-detail-header">
          <button
            className="back-button"
            onClick={() => setSelectedRecord(null)}
          >
            ← Back to Service History
          </button>

          <h1>Service Details</h1>
          <p>Complete information about this service record</p>
        </div>

        <div className="service-detail-banner">
          <div>
            <span className="service-detail-label">SERVICE TYPE</span>
            <h2>{selectedRecord.serviceType}</h2>
            <p>{selectedRecord.date}</p>
          </div>
          <span className="service-status">Completed</span>
        </div>

        <section className="detail-section">
          <div className="detail-section-heading">
            <h2>Vehicle Information</h2>
          </div>

          <div className="vehicle-info-grid">
            <div className="vehicle-info-item">
              <span>Vehicle Model</span>
              <strong>{selectedRecord.vehicle}</strong>
            </div>
            <div className="vehicle-info-item">
              <span>Registration Number</span>
              <strong>{selectedRecord.registration}</strong>
            </div>
            <div className="vehicle-info-item">
              <span>Odometer Reading</span>
              <strong>{selectedRecord.odometer}</strong>
            </div>
            <div className="vehicle-info-item">
              <span>Fuel Type</span>
              <strong>{selectedRecord.fuel}</strong>
            </div>
            <div className="vehicle-info-item">
              <span>Chassis Number</span>
              <strong>{selectedRecord.chassisNumber}</strong>
            </div>
            <div className="vehicle-info-item">
              <span>Engine Number</span>
              <strong>{selectedRecord.engineNumber}</strong>
            </div>
            <div className="vehicle-info-item">
              <span>Technician</span>
              <strong>{selectedRecord.technician}</strong>
            </div>
            <div className="vehicle-info-item">
              <span>Service Date</span>
              <strong>{selectedRecord.date}</strong>
            </div>
          </div>
        </section>

        <section className="detail-section">
          <div className="detail-section-heading">
            <h2>Service Details</h2>
          </div>

          <div className="service-table-section">
            <h3>Work Performed</h3>
            <div className="table-wrapper">
              <table className="service-detail-table">
                <thead>
                  <tr>
                    <th>S.N.</th>
                    <th>Work Description</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedRecord.workPerformed.map((work, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{work}</td>
                      <td>
                        <span className="completed-label">Completed</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="service-table-section">
            <h3>Parts Replaced</h3>
            <div className="table-wrapper">
              <table className="service-detail-table">
                <thead>
                  <tr>
                    <th>S.N.</th>
                    <th>Part Name</th>
                    <th>Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedRecord.partsReplaced.map((part, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{part.name}</td>
                      <td>{part.quantity}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2}>Total Parts Replaced</td>
                    <td>{totalParts}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="technician-remarks">
            <h3>Technician Remarks</h3>
            <p>{selectedRecord.remarks}</p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="service-history-page">
      <div className="service-history-header">
        <div>
          <span className="service-history-eyebrow">
            VEHICLE CARE RECORDS
          </span>
          <h1>Service History</h1>
          <p>View your vehicle's previous service records.</p>
        </div>
      </div>

      <div className="service-summary">
        <div className="summary-card total-services-card">
          <div className="summary-icon">
            <span>01</span>
          </div>
          <div>
            <span>Total Services</span>
            <h2>{serviceRecords.length}</h2>
          </div>
        </div>

        <div className="summary-card last-service-card">
          <div className="summary-icon">
            <span>02</span>
          </div>
          <div>
            <span>Last Service Date</span>
            <h2>{latestRecord?.date || "Not available"}</h2>
          </div>
        </div>
      </div>

      <section className="service-records-section">
        <div className="service-records-header">
          <h2>Previous Service Records</h2>
          <span>{serviceRecords.length} Records</span>
        </div>

        <div className="service-record-list">
          {serviceRecords.map((record) => (
            <div className="service-record-card" key={record.id}>
              <div className="service-record-top">
                <div className="service-record-info">
                  <span className="service-record-date">{record.date}</span>
                  <h3>{record.serviceType}</h3>
                  <p className="service-record-description">
                    {record.vehicle} · {record.registration}
                  </p>
                  <p className="service-record-odometer">
                    Odometer: {record.odometer}
                  </p>
                </div>
                <span className="service-status">Completed</span>
              </div>

              <div className="service-record-bottom">
                <button
                  className="view-details-button"
                  onClick={() => setSelectedRecord(record)}
                >
                  View Details →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default ServiceHistory;
