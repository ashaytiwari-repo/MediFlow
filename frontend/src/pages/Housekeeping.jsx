import { useEffect, useState } from "react";
import API from "../services/api";
import DashboardLayout from "../components/DashboardLayout";

const Housekeeping = () => {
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

  const refresh = () => {
    fetchAlerts();
    fetchBeds();
  };

  useEffect(() => {
    refresh();
  }, []);

  const markCleaningProgress = async (bedId) => {
    await API.put(`/housekeeping/beds/${bedId}/cleaning-progress`);
    refresh();
  };

  const markBedCleaned = async (bedId) => {
    await API.put(`/housekeeping/beds/${bedId}/cleaned`);
    refresh();
  };

  const activeAlerts = alerts.filter((alert) => !alert.isRead);

  const cleaningBeds = beds.filter(
    (bed) =>
      bed.status === "CLEANING_REQUIRED" ||
      bed.status === "CLEANING_IN_PROGRESS"
  );

  return (
    <DashboardLayout>
      <main className="mf-main">
        <div className="mf-page-header">
          <h2 className="mf-page-title">Housekeeping</h2>
          <p className="mf-page-caption">
            Manage cleaning alerts and bed readiness
          </p>
        </div>

        <div className="mf-stats-grid">
          <div className="mf-stat-card">
            <div className="mf-stat-label">Active Alerts</div>
            <div className="mf-stat-value">{activeAlerts.length}</div>
          </div>

          <div className="mf-stat-card">
            <div className="mf-stat-label">Cleaning Required</div>
            <div className="mf-stat-value">
              {beds.filter((bed) => bed.status === "CLEANING_REQUIRED").length}
            </div>
          </div>

          <div className="mf-stat-card">
            <div className="mf-stat-label">Cleaning In Progress</div>
            <div className="mf-stat-value">
              {
                beds.filter((bed) => bed.status === "CLEANING_IN_PROGRESS")
                  .length
              }
            </div>
          </div>
        </div>

        <div className="mf-card mf-section-gap">
          <div className="mf-card-header">
            <span className="mf-card-title">🧹 Housekeeping Alerts</span>
          </div>

          <div className="mf-card-body">
            {activeAlerts.length === 0 ? (
              <p>No active housekeeping alerts.</p>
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

        <div className="mf-card mf-section-gap">
          <div className="mf-card-header">
            <span className="mf-card-title">Cleaning Queue</span>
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
                    <td>{bed.status.replaceAll("_", " ")}</td>
                    <td>
                      {bed.status === "CLEANING_REQUIRED" && (
                        <button
                          onClick={() => markCleaningProgress(bed.id)}
                          className="mf-btn mf-btn-warning mf-btn-sm"
                        >
                          Start Cleaning
                        </button>
                      )}

                      <button
                        onClick={() => markBedCleaned(bed.id)}
                        className="mf-btn mf-btn-success mf-btn-sm"
                      >
                        Mark Cleaned
                      </button>
                    </td>
                  </tr>
                ))}

                {cleaningBeds.length === 0 && (
                  <tr>
                    <td colSpan="5" className="mf-table-empty">
                      No beds in cleaning queue.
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

export default Housekeeping;