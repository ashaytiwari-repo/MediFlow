import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import socket from "../services/socket";
import DashboardLayout from "../components/DashboardLayout";

const HousekeepingDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [alerts, setAlerts] = useState([]);
  const [beds, setBeds] = useState([]);

  const fetchAlerts = async () => {
    const res = await API.get("/housekeeping/alerts");
    setAlerts(res.data.alerts);
  };

  const fetchBeds = async () => {
    const res = await API.get("/beds");
    setBeds(res.data.beds);
  };

  const refresh = () => { fetchAlerts(); fetchBeds(); };

  useEffect(() => {
    refresh();
    socket.connect();
    socket.on("housekeepingAlert", refresh);
    socket.on("bedStatusUpdated", refresh);
    socket.on("patientDischarged", refresh);
    return () => {
      socket.off("housekeepingAlert");
      socket.off("bedStatusUpdated");
      socket.off("patientDischarged");
      socket.disconnect();
    };
  }, []);

  const markCleaningProgress = async (bedId) => { await API.put(`/housekeeping/beds/${bedId}/cleaning-progress`); refresh(); };
  const markBedCleaned       = async (bedId) => { await API.put(`/housekeeping/beds/${bedId}/cleaned`); refresh(); };
  const handleLogout = () => { logout(); navigate("/login"); };

  const activeAlerts  = alerts.filter((a) => !a.isRead);
  const cleaningBeds  = beds.filter((b) => b.status === "CLEANING_REQUIRED" || b.status === "CLEANING_IN_PROGRESS");
  const reqCount      = beds.filter((b) => b.status === "CLEANING_REQUIRED").length;
  const inProgCount   = beds.filter((b) => b.status === "CLEANING_IN_PROGRESS").length;
  const initials      = user?.name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "HK";

  const STATUS_BADGE = {
    CLEANING_REQUIRED:    "mf-badge mf-badge-cleaning-req",
    CLEANING_IN_PROGRESS: "mf-badge mf-badge-cleaning-prog",
  };

  return (
    <DashboardLayout>
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>

      {/* ── Nav ── */}
      <nav className="mf-nav">
        <div className="mf-nav-brand">
          <div className="mf-nav-logo">🧹</div>
          <div>
            <div className="mf-nav-title">MediFlow BedOps</div>
            <div className="mf-nav-subtitle">
              <span className="mf-live-dot" />
              Housekeeping · Real-time
            </div>
          </div>
        </div>

        <div className="mf-nav-user">
          <div className="mf-nav-user-info">
            <div className="mf-nav-user-name">{user?.name}</div>
            <div className="mf-nav-user-role">{user?.role?.replaceAll("_", " ")}</div>
          </div>
          <div className="mf-avatar">{initials}</div>
          <button onClick={handleLogout} className="mf-btn mf-btn-danger">Sign Out</button>
        </div>
      </nav>

      <main className="mf-main">

        {/* Page header */}
        <div className="mf-page-header">
          <h2 className="mf-page-title">Housekeeping Dashboard</h2>
          <p className="mf-page-caption">Manage cleaning tasks and bed readiness in real time</p>
        </div>

        {/* ── Stat cards ── */}
        <div className="mf-stats-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", maxWidth: 560 }}>
          <div className="mf-stat-card" style={{ borderTopColor: "#DC2626" }}>
            <div className="mf-stat-label">Active Alerts</div>
            <div className="mf-stat-value">{activeAlerts.length}</div>
          </div>
          <div className="mf-stat-card" style={{ borderTopColor: "#D97706" }}>
            <div className="mf-stat-label">Needs Cleaning</div>
            <div className="mf-stat-value">{reqCount}</div>
          </div>
          <div className="mf-stat-card" style={{ borderTopColor: "#EA580C" }}>
            <div className="mf-stat-label">In Progress</div>
            <div className="mf-stat-value">{inProgCount}</div>
          </div>
        </div>

        {/* ── Housekeeping Alerts ── */}
        <div className="mf-card mf-section-gap">
          <div className="mf-card-header">
            <span className="mf-card-title">
              <span className="mf-card-title-icon">⚠️</span>
              Housekeeping Alerts
            </span>
            {activeAlerts.length > 0 && (
              <span className="mf-badge mf-badge-cleaning-req">{activeAlerts.length} pending</span>
            )}
          </div>
          <div className="mf-card-body">
            {activeAlerts.length === 0 ? (
              <div className="mf-alert-empty">
                <span>✓</span> All clear — no active housekeeping alerts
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
                    <button onClick={() => markCleaningProgress(alert.bedId)} className="mf-btn mf-btn-warning mf-btn-sm">
                      Start Cleaning
                    </button>
                    <button onClick={() => markBedCleaned(alert.bedId)} className="mf-btn mf-btn-success mf-btn-sm">
                      Mark Cleaned
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── Cleaning Queue ── */}
        <div className="mf-card mf-section-gap">
          <div className="mf-card-header">
            <span className="mf-card-title">
              <span className="mf-card-title-icon">🛏</span>
              Cleaning Queue
            </span>
            {cleaningBeds.length > 0 && (
              <span className="mf-badge mf-badge-cleaning-prog">{cleaningBeds.length} beds</span>
            )}
          </div>
          <div className="mf-table-wrap">
            <table className="mf-table">
              <thead>
                <tr>
                  <th>Bed</th>
                  <th>Ward</th>
                  <th>Floor</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {cleaningBeds.map((bed) => (
                  <tr key={bed.id}>
                    <td className="mf-table-bed-num">{bed.bedNumber}</td>
                    <td>{bed.ward?.name}</td>
                    <td>{bed.ward?.floor}</td>
                    <td>
                      <span className={STATUS_BADGE[bed.status] || "mf-badge"}>
                        {bed.status.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        {bed.status === "CLEANING_REQUIRED" && (
                          <button onClick={() => markCleaningProgress(bed.id)} className="mf-btn mf-btn-warning mf-btn-sm">
                            Start Cleaning
                          </button>
                        )}
                        <button onClick={() => markBedCleaned(bed.id)} className="mf-btn mf-btn-success mf-btn-sm">
                          Mark Cleaned
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {cleaningBeds.length === 0 && (
                  <tr>
                    <td colSpan="5" className="mf-table-empty">
                      ✓ No beds in cleaning queue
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

export default HousekeepingDashboard;