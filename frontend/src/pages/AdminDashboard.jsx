import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import socket from "../services/socket";
import DashboardLayout from "../components/DashboardLayout";

const STATUS_BADGE = {
  AVAILABLE:           "mf-badge mf-badge-available",
  OCCUPIED:            "mf-badge mf-badge-occupied",
  DISCHARGE_PENDING:   "mf-badge mf-badge-discharge",
  CLEANING_REQUIRED:   "mf-badge mf-badge-cleaning-req",
  CLEANING_IN_PROGRESS:"mf-badge mf-badge-cleaning-prog",
  BLOCKED:             "mf-badge mf-badge-blocked",
};

const STAT_ACCENT = [
  "#0EA5E9", // Total Beds     — teal
  "#059669", // Available      — emerald
  "#0EA5E9", // Occupied       — sky
  "#D97706", // Cleaning Req   — amber
  "#DC2626", // Blocked        — rose
  "#7C3AED", // Discharge Pend — violet
  "#0EA5E9", // Active Patients
  "#0F172A", // Occupancy Rate — navy
];

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats]         = useState(null);
  const [beds, setBeds]           = useState([]);
  const [alerts, setAlerts]       = useState([]);
  const [wards, setWards]         = useState([]);
  const [logs, setLogs]           = useState([]);

  const [wardForm, setWardForm]   = useState({ name: "", floor: "", type: "ICU" });
  const [bedForm, setBedForm]     = useState({ bedNumber: "", wardId: "" });
  const [patientForm, setPatientForm] = useState({
    name: "", age: "", gender: "Male", diagnosis: "", expectedStay: "", bedId: "",
  });

  const fetchStats   = async () => { const r = await API.get("/analytics/dashboard"); setStats(r.data.stats); };
  const fetchBeds    = async () => { const r = await API.get("/beds"); setBeds(r.data.beds); };
  const fetchAlerts  = async () => { const r = await API.get("/housekeeping/alerts"); setAlerts(r.data.alerts); };
  const fetchWards   = async () => { const r = await API.get("/wards"); setWards(r.data.wards); };
  const fetchLogs    = async () => { const r = await API.get("/audit-logs"); setLogs(r.data.logs); };

  const refreshAll = () => { fetchStats(); fetchBeds(); fetchAlerts(); fetchWards(); fetchLogs(); };

  useEffect(() => {
    refreshAll();
    socket.connect();
    socket.on("bedStatusUpdated", refreshAll);
    socket.on("patientAdmitted", refreshAll);
    socket.on("patientDischarged", refreshAll);
    socket.on("housekeepingAlert", refreshAll);
    return () => {
      socket.off("bedStatusUpdated");
      socket.off("patientAdmitted");
      socket.off("patientDischarged");
      socket.off("housekeepingAlert");
      socket.disconnect();
    };
  }, []);

  const createWard = async (e) => {
    e.preventDefault();
    await API.post("/wards", wardForm);
    setWardForm({ name: "", floor: "", type: "ICU" });
    refreshAll();
  };

  const createBed = async (e) => {
    e.preventDefault();
    await API.post("/beds", bedForm);
    setBedForm({ bedNumber: "", wardId: "" });
    refreshAll();
  };

  const updateBedStatus = async (bedId, status) => {
    await API.put(`/beds/${bedId}/status`, { status, details: `Status changed to ${status} from dashboard` });
    refreshAll();
  };

  const admitPatient = async (e) => {
    e.preventDefault();
    await API.post("/patients/admit", patientForm);
    setPatientForm({ name: "", age: "", gender: "Male", diagnosis: "", expectedStay: "", bedId: "" });
    refreshAll();
  };

  const markDischargePending = async (patientId) => { await API.put(`/patients/${patientId}/discharge-pending`); refreshAll(); };
  const dischargePatient     = async (patientId) => { await API.put(`/patients/${patientId}/discharge`); refreshAll(); };
  const markCleaningProgress = async (bedId)     => { await API.put(`/housekeeping/beds/${bedId}/cleaning-progress`); refreshAll(); };
  const markBedCleaned       = async (bedId)     => { await API.put(`/housekeeping/beds/${bedId}/cleaned`); refreshAll(); };

  const handleLogout = () => { logout(); navigate("/login"); };

  const cards = [
    ["Total Beds",        stats?.totalBeds],
    ["Available",         stats?.availableBeds],
    ["Occupied",          stats?.occupiedBeds],
    ["Cleaning Required", stats?.cleaningRequiredBeds],
    ["Blocked",           stats?.blockedBeds],
    ["Discharge Pending", stats?.dischargePendingBeds],
    ["Active Patients",   stats?.activePatients],
    ["Occupancy Rate",    `${stats?.occupancyRate || 0}%`],
  ];

  const activeAlerts = alerts.filter((a) => !a.isRead);
  const initials = user?.name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "??";

  return (
    <DashboardLayout>
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>

      {/* ── Navigation ── */}
      <nav className="mf-nav">
        <div className="mf-nav-brand">
          <div className="mf-nav-logo">🏥</div>
          <div>
            <div className="mf-nav-title">MediFlow BedOps</div>
            <div className="mf-nav-subtitle">
              <span className="mf-live-dot" />
              Live · Real-time bed management
            </div>
          </div>
        </div>

        <div className="mf-nav-user">
          <div className="mf-nav-user-info">
            <div className="mf-nav-user-name">{user?.name}</div>
            <div className="mf-nav-user-role">{user?.role?.replaceAll("_", " ")}</div>
          </div>
          <div className="mf-avatar">{initials}</div>
          <button onClick={handleLogout} className="mf-btn mf-btn-danger">
            Sign Out
          </button>
        </div>
      </nav>

      {/* ── Main ── */}
      <main className="mf-main">

        {/* Page header */}
        <div className="mf-page-header">
          <h2 className="mf-page-title">Bed Operations Dashboard</h2>
          <p className="mf-page-caption">Monitor and manage bed status, patients, and housekeeping in real time</p>
        </div>

        {/* ── Stat Cards ── */}
        <div className="mf-stats-grid">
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

        {/* ── Ward + Bed Forms ── */}
        <div className="mf-forms-row">
          <div className="mf-card">
            <div className="mf-card-header">
              <span className="mf-card-title">
                <span className="mf-card-title-icon">🏨</span>
                Create Ward
              </span>
            </div>
            <div className="mf-card-body">
              <form onSubmit={createWard} className="mf-form-grid">
                <div>
                  <label className="mf-label">Ward Name</label>
                  <input
                    required
                    placeholder="e.g. North Wing ICU"
                    value={wardForm.name}
                    onChange={(e) => setWardForm({ ...wardForm, name: e.target.value })}
                    className="mf-input"
                  />
                </div>
                <div>
                  <label className="mf-label">Floor</label>
                  <input
                    required
                    type="number"
                    placeholder="Floor number"
                    value={wardForm.floor}
                    onChange={(e) => setWardForm({ ...wardForm, floor: e.target.value })}
                    className="mf-input"
                  />
                </div>
                <div>
                  <label className="mf-label">Ward Type</label>
                  <select
                    value={wardForm.type}
                    onChange={(e) => setWardForm({ ...wardForm, type: e.target.value })}
                    className="mf-input"
                  >
                    <option value="ICU">ICU</option>
                    <option value="GENERAL">General</option>
                    <option value="EMERGENCY">Emergency</option>
                    <option value="PEDIATRIC">Pediatric</option>
                  </select>
                </div>
                <button type="submit" className="mf-btn mf-btn-primary" style={{ marginTop: 4 }}>
                  Create Ward
                </button>
              </form>
            </div>
          </div>

          <div className="mf-card">
            <div className="mf-card-header">
              <span className="mf-card-title">
                <span className="mf-card-title-icon">🛏</span>
                Add Bed
              </span>
            </div>
            <div className="mf-card-body">
              <form onSubmit={createBed} className="mf-form-grid">
                <div>
                  <label className="mf-label">Bed Number</label>
                  <input
                    required
                    placeholder="e.g. ICU-101"
                    value={bedForm.bedNumber}
                    onChange={(e) => setBedForm({ ...bedForm, bedNumber: e.target.value })}
                    className="mf-input"
                  />
                </div>
                <div>
                  <label className="mf-label">Ward</label>
                  <select
                    required
                    value={bedForm.wardId}
                    onChange={(e) => setBedForm({ ...bedForm, wardId: e.target.value })}
                    className="mf-input"
                  >
                    <option value="">Select ward</option>
                    {wards.map((ward) => (
                      <option key={ward.id} value={ward.id}>
                        {ward.name} — Floor {ward.floor}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="mf-btn mf-btn-success" style={{ marginTop: 4 }}>
                  Add Bed
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* ── Admit Patient ── */}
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
              style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12, alignItems: "end" }}
            >
              <div>
                <label className="mf-label">Patient Name</label>
                <input required placeholder="Full name" value={patientForm.name}
                  onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })}
                  className="mf-input" />
              </div>
              <div>
                <label className="mf-label">Age</label>
                <input required type="number" placeholder="Years" value={patientForm.age}
                  onChange={(e) => setPatientForm({ ...patientForm, age: e.target.value })}
                  className="mf-input" />
              </div>
              <div>
                <label className="mf-label">Gender</label>
                <select value={patientForm.gender}
                  onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}
                  className="mf-input">
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="mf-label">Diagnosis</label>
                <input placeholder="Primary diagnosis" value={patientForm.diagnosis}
                  onChange={(e) => setPatientForm({ ...patientForm, diagnosis: e.target.value })}
                  className="mf-input" />
              </div>
              <div>
                <label className="mf-label">Expected Stay (days)</label>
                <input type="number" placeholder="Days" value={patientForm.expectedStay}
                  onChange={(e) => setPatientForm({ ...patientForm, expectedStay: e.target.value })}
                  className="mf-input" />
              </div>
              <div>
                <label className="mf-label">Assign Bed</label>
                <select required value={patientForm.bedId}
                  onChange={(e) => setPatientForm({ ...patientForm, bedId: e.target.value })}
                  className="mf-input">
                  <option value="">Select bed</option>
                  {beds.filter((b) => b.status === "AVAILABLE").map((bed) => (
                    <option key={bed.id} value={bed.id}>
                      {bed.bedNumber} — {bed.ward?.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <button type="submit" className="mf-btn mf-btn-primary" style={{ width: "100%" }}>
                  Admit Patient
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* ── Housekeeping Alerts ── */}
        <div className="mf-card mf-section-gap">
          <div className="mf-card-header">
            <span className="mf-card-title">
              <span className="mf-card-title-icon">🧹</span>
              Housekeeping Alerts
            </span>
            {activeAlerts.length > 0 && (
              <span className="mf-badge mf-badge-cleaning-req">
                {activeAlerts.length} pending
              </span>
            )}
          </div>
          <div className="mf-card-body">
            {activeAlerts.length === 0 ? (
              <div className="mf-alert-empty">
                <span>✓</span> All clear — no pending housekeeping alerts
              </div>
            ) : (
              activeAlerts.map((alert) => (
                <div key={alert.id} className="mf-alert-item">
                  <div>
                    <div className="mf-alert-msg">{alert.message}</div>
                    <div className="mf-alert-sub">
                      Bed {alert.bed?.bedNumber} · {alert.bed?.ward?.name}
                    </div>
                  </div>
                  <div className="mf-alert-actions">
                    <button
                      onClick={() => markCleaningProgress(alert.bedId)}
                      className="mf-btn mf-btn-warning mf-btn-sm"
                    >
                      Start Cleaning
                    </button>
                    <button
                      onClick={() => markBedCleaned(alert.bedId)}
                      className="mf-btn mf-btn-success mf-btn-sm"
                    >
                      Mark Cleaned
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── Audit Logs ── */}
        <div className="mf-card mf-section-gap">
          <div className="mf-card-header">
            <span className="mf-card-title">
              <span className="mf-card-title-icon">📋</span>
              Recent Audit Logs
            </span>
          </div>
          {logs.length === 0 ? (
            <div className="mf-card-body" style={{ color: "var(--text-muted)", fontSize: 13 }}>
              No audit logs found.
            </div>
          ) : (
            <div className="mf-log-scroll">
              {logs.slice(0, 15).map((log) => (
                <div key={log.id} className="mf-log-item">
                  <span className="mf-log-action">{log.action?.replaceAll("_", " ")}</span>
                  <span className="mf-log-time">{new Date(log.createdAt).toLocaleString()}</span>
                  <span className="mf-log-meta">
                    {log.user?.name} · {log.user?.role?.replaceAll("_", " ")} · Bed {log.bed?.bedNumber || "—"}
                  </span>
                  {(log.oldStatus || log.newStatus) && (
                    <div className="mf-log-transition">
                      <span>{log.oldStatus || "—"}</span>
                      <span className="mf-log-arrow">→</span>
                      <span>{log.newStatus || "—"}</span>
                    </div>
                  )}
                  {log.details && (
                    <span className="mf-log-meta" style={{ color: "var(--text-muted)", fontSize: 12 }}>
                      {log.details}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Live Bed Status Table ── */}
        <div className="mf-card mf-section-gap">
          <div className="mf-card-header">
            <span className="mf-card-title">
              <span className="mf-card-title-icon">📡</span>
              Live Bed Status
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
                  <th>Floor</th>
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
                    <td>{bed.ward?.floor}</td>
                    <td>{bed.patient?.name || <span style={{ color: "var(--text-muted)" }}>—</span>}</td>
                    <td>
                      <span className={STATUS_BADGE[bed.status] || "mf-badge"}>
                        {bed.status.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          onClick={() => updateBedStatus(bed.id, "AVAILABLE")}
                          className="mf-btn mf-btn-success mf-btn-sm"
                        >
                          Available
                        </button>
                        <button
                          onClick={() => updateBedStatus(bed.id, "BLOCKED")}
                          className="mf-btn mf-btn-sm"
                          style={{ background: "var(--status-blocked)", color: "white" }}
                        >
                          Block
                        </button>
                        <button
                          onClick={() => updateBedStatus(bed.id, "CLEANING_REQUIRED")}
                          className="mf-btn mf-btn-warning mf-btn-sm"
                        >
                          Cleaning
                        </button>
                        {bed.patient && bed.status === "OCCUPIED" && (
                          <button
                            onClick={() => markDischargePending(bed.patient.id)}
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
                      </div>
                    </td>
                  </tr>
                ))}
                {beds.length === 0 && (
                  <tr>
                    <td colSpan="6" className="mf-table-empty">
                      No beds found. Create wards and beds from the backend first.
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

export default AdminDashboard;