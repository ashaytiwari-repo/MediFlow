import { useEffect, useState } from "react";
import API from "../services/api";
import DashboardLayout from "../components/DashboardLayout";

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");

  const fetchPatients = async () => {
    const res = await API.get("/patients");
    setPatients(res.data.patients);
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const getRiskLevel = (probability) => {
    if (probability === null || probability === undefined) return "Unknown";
    if (probability < 30) return "High Risk";
    if (probability < 70) return "Medium Risk";
    return "Low Risk";
  };

  const getRiskBadge = (probability) => {
    if (probability === null || probability === undefined) return "mf-badge";
    if (probability < 30) return "mf-badge mf-badge-blocked";
    if (probability < 70) return "mf-badge mf-badge-cleaning-req";
    return "mf-badge mf-badge-available";
  };

  const filteredPatients = patients.filter((patient) => {
    const q = search.toLowerCase();

    return (
      patient.name?.toLowerCase().includes(q) ||
      patient.gender?.toLowerCase().includes(q) ||
      patient.status?.toLowerCase().includes(q) ||
      patient.diagnosis?.toLowerCase().includes(q) ||
      patient.bed?.bedNumber?.toLowerCase().includes(q) ||
      patient.bed?.ward?.name?.toLowerCase().includes(q)
    );
  });

  return (
    <DashboardLayout>
      <main className="mf-main">
        <div className="mf-page-header">
          <h2 className="mf-page-title">Patients</h2>
          <p className="mf-page-caption">
            Search patients and view AI discharge insights
          </p>
        </div>

        <div className="mf-card">
          <div className="mf-card-header">
            <span className="mf-card-title">👥 Patient Records</span>

            <input
              placeholder="Search patient, bed, ward, status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="mf-input"
              style={{ maxWidth: 320 }}
            />
          </div>

          <div className="mf-table-wrap">
            <table className="mf-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Diagnosis</th>
                  <th>Bed</th>
                  <th>Ward</th>
                  <th>Status</th>
                  <th>Risk</th>
                  <th>Discharge Probability</th>
                  <th>Days Remaining</th>
                </tr>
              </thead>

              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient.id}>
                    <td className="mf-table-bed-num">{patient.name}</td>
                    <td>{patient.age}</td>
                    <td>{patient.gender}</td>
                    <td>{patient.diagnosis || "—"}</td>
                    <td>{patient.bed?.bedNumber || "—"}</td>
                    <td>{patient.bed?.ward?.name || "—"}</td>
                    <td>{patient.status?.replaceAll("_", " ")}</td>

                    <td>
                      <span className={getRiskBadge(patient.dischargeProbability)}>
                        {getRiskLevel(patient.dischargeProbability)}
                      </span>
                    </td>

                    <td>
                      {patient.dischargeProbability !== null &&
                      patient.dischargeProbability !== undefined ? (
                        <span className="mf-badge mf-badge-available">
                          {patient.dischargeProbability}%
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>

                    <td>
                      {patient.predictedDaysRemaining !== null &&
                      patient.predictedDaysRemaining !== undefined
                        ? patient.predictedDaysRemaining
                        : "—"}
                    </td>
                  </tr>
                ))}

                {filteredPatients.length === 0 && (
                  <tr>
                    <td colSpan="10" className="mf-table-empty">
                      No patients found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </DashboardLayout>
  );
};

export default Patients;