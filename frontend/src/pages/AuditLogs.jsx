import { useEffect, useState } from "react";
import API from "../services/api";
import DashboardLayout from "../components/DashboardLayout";

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);

  const fetchLogs = async () => {
    const res = await API.get("/audit-logs");
    setLogs(res.data.logs);
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <DashboardLayout>
      <main className="mf-main">
        <div className="mf-page-header">
          <h2 className="mf-page-title">Audit Logs</h2>
          <p className="mf-page-caption">
            Track every bed, patient, and housekeeping action
          </p>
        </div>

        <div className="mf-card">
          <div className="mf-card-header">
            <span className="mf-card-title">📋 Recent Activity</span>
          </div>

          {logs.length === 0 ? (
            <div className="mf-card-body">No audit logs found.</div>
          ) : (
            <div className="mf-log-scroll">
              {logs.map((log) => (
                <div key={log.id} className="mf-log-item">
                  <span className="mf-log-action">
                    {log.action?.replaceAll("_", " ")}
                  </span>

                  <span className="mf-log-time">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>

                  <span className="mf-log-meta">
                    {log.user?.name} · {log.user?.role?.replaceAll("_", " ")} ·
                    Bed {log.bed?.bedNumber || "—"}
                  </span>

                  <div className="mf-log-transition">
                    <span>{log.oldStatus || "—"}</span>
                    <span className="mf-log-arrow">→</span>
                    <span>{log.newStatus || "—"}</span>
                  </div>

                  {log.details && (
                    <span className="mf-log-meta">{log.details}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </DashboardLayout>
  );
};

export default AuditLogs;