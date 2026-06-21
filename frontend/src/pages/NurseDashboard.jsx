import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import socket from "../services/socket";
import DashboardLayout from "../components/DashboardLayout";

const STATUS_BADGE = {
  AVAILABLE: "mf-badge mf-badge-available",
  OCCUPIED: "mf-badge mf-badge-occupied",
  DISCHARGE_PENDING: "mf-badge mf-badge-discharge",
  CLEANING_REQUIRED: "mf-badge mf-badge-cleaning-req",
  CLEANING_IN_PROGRESS: "mf-badge mf-badge-cleaning-prog",
  BLOCKED: "mf-badge mf-badge-blocked",
};

const STAT_ACCENT = ["#059669", "#0EA5E9", "#7C3AED", "#0F172A"];

const NurseDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [beds, setBeds] = useState([]);
  const [patients, setPatients] = useState([]);
  const [patientSearch, setPatientSearch] = useState("");
  const [lastPrediction, setLastPrediction] = useState(null);

  const [patientForm, setPatientForm] = useState({
    name: "",
    age: "",
    gender: "Male",
    diagnosis: "",
    expectedStay: "",
    bedId: "",
  });

  const fetchStats = async () => {
    const r = await API.get("/analytics/dashboard");
    setStats(r.data.stats);
  };

  const fetchBeds = async () => {
    const r = await API.get("/beds");
    setBeds(r.data.beds);
  };

  const fetchPatients = async () => {
    const r = await API.get("/patients");
    setPatients(r.data.patients);
  };

  const refresh = () => {
    fetchStats();
    fetchBeds();
    fetchPatients();
  };

  useEffect(() => {
    refresh();

    socket.connect();
    socket.on("bedStatusUpdated", refresh);
    socket.on("patientAdmitted", refresh);
    socket.on("patientDischarged", refresh);

    return () => {
      socket.off("bedStatusUpdated");
      socket.off("patientAdmitted");
      socket.off("patientDischarged");
      socket.disconnect();
    };
  }, []);

  const admitPatient = async (e) => {
    e.preventDefault();

    const res = await API.post("/patients/admit", patientForm);
    setLastPrediction(res.data.prediction);

    setPatientForm({
      name: "",
      age: "",
      gender: "Male",
      diagnosis: "",
      expectedStay: "",
      bedId: "",
    });

    refresh();
  };

  const markDischargePending = async (patientId) => {
    await API.put(`/patients/${patientId}/discharge-pending`);
    refresh();
  };

  const dischargePatient = async (patientId) => {
    await API.put(`/patients/${patientId}/discharge`);
    refresh();
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const cards = [
    ["Available Beds", stats?.availableBeds],
    ["Occupied Beds", stats?.occupiedBeds],
    ["Discharge Pending", stats?.dischargePendingBeds],
    ["Active Patients", stats?.activePatients],
  ];

  const availableBeds = beds.filter((bed) => bed.status === "AVAILABLE");

  const filteredPatients = patients.filter((patient) => {
    const search = patientSearch.toLowerCase();

    return (
      patient.name?.toLowerCase().includes(search) ||
      patient.gender?.toLowerCase().includes(search) ||
      patient.status?.toLowerCase().includes(search) ||
      patient.diagnosis?.toLowerCase().includes(search) ||
      patient.bed?.bedNumber?.toLowerCase().includes(search) ||
      patient.bed?.ward?.name?.toLowerCase().includes(search)
    );
  });

  const initials =
    user?.name
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "RN";

  return (
    <DashboardLayout>
      <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
        <nav className="mf-nav">
          <div className="mf-nav-brand">
            <div className="mf-nav-logo">🩺</div>
            <div>
              <div className="mf-nav-title">MediFlow BedOps</div>
              <div className="mf-nav-subtitle">
                <span className="mf-live-dot" />
                Nurse Station · Real-time
              </div>
            </div>
          </div>

          <div className="mf-nav-user">
            <div className="mf-nav-user-info">
              <div className="mf-nav-user-name">{user?.name}</div>
              <div className="mf-nav-user-role">
                {user?.role?.replaceAll("_", " ")}
              </div>
            </div>

            <div className="mf-avatar">{initials}</div>

            <button onClick={handleLogout} className="mf-btn mf-btn-danger">
              Sign Out
            </button>
          </div>
        </nav>

        <main className="mf-main">
          <div className="mf-page-header">
            <h2 className="mf-page-title">Nurse Dashboard</h2>
            <p className="mf-page-caption">
              Patient admission, discharge workflow, and ML discharge prediction
            </p>
          </div>

          <div
            className="mf-stats-grid"
            style={{ gridTemplateColumns: "repeat(4, 1fr)" }}
          >
            {cards.map(([label, value], i) => (
              <div
                key={label}
                className="mf-stat-card"
                style={{ borderTopColor: STAT_ACCENT[i] }}
              >
                <div className="mf-stat-label">{label}</div>
                <div className="mf-stat-value">{value ?? 0}</div>
              </div>
            ))}
          </div>

          <div className="mf-card mf-section-gap">
            <div className="mf-card-header">
              <span className="mf-card-title">
                <span className="mf-card-title-icon">🧑‍⚕️</span>
                Admit Patient
              </span>
            </div>

            <div className="mf-card-body">
              <form
                onSubmit={admitPatient}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
                  gap: 12,
                  alignItems: "end",
                }}
              >
                <div>
                  <label className="mf-label">Patient Name</label>
                  <input
                    required
                    placeholder="Full name"
                    value={patientForm.name}
                    onChange={(e) =>
                      setPatientForm({
                        ...patientForm,
                        name: e.target.value,
                      })
                    }
                    className="mf-input"
                  />
                </div>

                <div>
                  <label className="mf-label">Age</label>
                  <input
                    required
                    type="number"
                    placeholder="Years"
                    value={patientForm.age}
                    onChange={(e) =>
                      setPatientForm({
                        ...patientForm,
                        age: e.target.value,
                      })
                    }
                    className="mf-input"
                  />
                </div>

                <div>
                  <label className="mf-label">Gender</label>
                  <select
                    value={patientForm.gender}
                    onChange={(e) =>
                      setPatientForm({
                        ...patientForm,
                        gender: e.target.value,
                      })
                    }
                    className="mf-input"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="mf-label">Diagnosis</label>
                  <input
                    placeholder="Primary diagnosis"
                    value={patientForm.diagnosis}
                    onChange={(e) =>
                      setPatientForm({
                        ...patientForm,
                        diagnosis: e.target.value,
                      })
                    }
                    className="mf-input"
                  />
                </div>

                <div>
                  <label className="mf-label">Expected Stay</label>
                  <input
                    type="number"
                    placeholder="Days"
                    value={patientForm.expectedStay}
                    onChange={(e) =>
                      setPatientForm({
                        ...patientForm,
                        expectedStay: e.target.value,
                      })
                    }
                    className="mf-input"
                  />
                </div>

                <div>
                  <label className="mf-label">Assign Bed</label>
                  <select
                    required
                    value={patientForm.bedId}
                    onChange={(e) =>
                      setPatientForm({
                        ...patientForm,
                        bedId: e.target.value,
                      })
                    }
                    className="mf-input"
                  >
                    <option value="">
                      {availableBeds.length === 0
                        ? "No available beds"
                        : "Select available bed"}
                    </option>

                    {availableBeds.map((bed) => (
                      <option key={bed.id} value={bed.id}>
                        {bed.bedNumber} — {bed.ward?.name}
                      </option>
                    ))}
                  </select>

                  <div style={{ fontSize: 12, color: "gray", marginTop: 6 }}>
                    Total Beds: {beds.length} | Available Beds:{" "}
                    {availableBeds.length}
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={availableBeds.length === 0}
                    className="mf-btn mf-btn-primary"
                    style={{
                      width: "100%",
                      opacity: availableBeds.length === 0 ? 0.6 : 1,
                      cursor:
                        availableBeds.length === 0
                          ? "not-allowed"
                          : "pointer",
                    }}
                  >
                    Admit Patient
                  </button>
                </div>
              </form>
            </div>

            {lastPrediction && (
              <div className="mf-card-body">
                <div className="mf-alert-item">
                  <div>
                    <div className="mf-alert-msg">ML Discharge Prediction</div>
                    <div className="mf-alert-sub">
                      Discharge Probability:{" "}
                      <strong>{lastPrediction.dischargeProbability}%</strong> ·
                      Predicted Days Remaining:{" "}
                      <strong>{lastPrediction.predictedDaysRemaining}</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mf-card mf-section-gap">
            <div className="mf-card-header">
              <span className="mf-card-title">
                <span className="mf-card-title-icon">👥</span>
                Patient List
              </span>

              <input
                placeholder="Search patient, bed, ward, status..."
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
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
                    <th>ML Probability</th>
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
                      <td>
                        <span className="mf-badge mf-badge-occupied">
                          {patient.status?.replaceAll("_", " ")}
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
                      <td colSpan="9" className="mf-table-empty">
                        No patients found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mf-card mf-section-gap">
            <div className="mf-card-header">
              <span className="mf-card-title">
                <span className="mf-card-title-icon">📋</span>
                Patient Bed Status
              </span>

              <span className="mf-nav-subtitle">
                <span className="mf-live-dot" />
                Real-time
              </span>
            </div>

            <div className="mf-table-wrap">
              <table className="mf-table">
                <thead>
                  <tr>
                    <th>Bed</th>
                    <th>Ward</th>
                    <th>Patient</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {beds.map((bed) => (
                    <tr key={bed.id}>
                      <td className="mf-table-bed-num">{bed.bedNumber}</td>
                      <td>{bed.ward?.name}</td>
                      <td>
                        {bed.patient?.name || (
                          <span style={{ color: "var(--text-muted)" }}>—</span>
                        )}
                      </td>
                      <td>
                        <span
                          className={STATUS_BADGE[bed.status] || "mf-badge"}
                        >
                          {bed.status.replaceAll("_", " ")}
                        </span>
                      </td>
                      <td>
                        {bed.patient && bed.status === "OCCUPIED" && (
                          <button
                            onClick={() =>
                              markDischargePending(bed.patient.id)
                            }
                            className="mf-btn mf-btn-purple mf-btn-sm"
                          >
                            Discharge Pending
                          </button>
                        )}

                        {bed.patient && bed.status === "DISCHARGE_PENDING" && (
                          <button
                            onClick={() => dischargePatient(bed.patient.id)}
                            className="mf-btn mf-btn-indigo mf-btn-sm"
                          >
                            Discharge
                          </button>
                        )}

                        {!bed.patient && (
                          <span
                            style={{
                              color: "var(--text-muted)",
                              fontSize: 12,
                            }}
                          >
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {beds.length === 0 && (
                    <tr>
                      <td colSpan="5" className="mf-table-empty">
                        No beds found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </DashboardLayout>
  );
};

export default NurseDashboard;