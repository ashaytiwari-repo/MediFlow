import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import API from "../services/api";
import DashboardLayout from "../components/DashboardLayout";

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [patients, setPatients] = useState([]);

  const fetchStats = async () => {
    const res = await API.get("/analytics/dashboard");
    setStats(res.data.stats);
  };

  const fetchForecast = async () => {
    const res = await API.get("/analytics/forecast");
    setForecast(res.data.forecast);
  };

  const fetchPatients = async () => {
    const res = await API.get("/patients");
    setPatients(res.data.patients);
  };

  useEffect(() => {
    fetchStats();
    fetchForecast();
    fetchPatients();
  }, []);

  const highRiskPatients = patients.filter(
    (p) =>
      p.dischargeProbability !== null &&
      p.dischargeProbability !== undefined &&
      p.dischargeProbability < 30
  ).length;

  const mediumRiskPatients = patients.filter(
    (p) =>
      p.dischargeProbability !== null &&
      p.dischargeProbability !== undefined &&
      p.dischargeProbability >= 30 &&
      p.dischargeProbability < 70
  ).length;

  const lowRiskPatients = patients.filter(
    (p) =>
      p.dischargeProbability !== null &&
      p.dischargeProbability !== undefined &&
      p.dischargeProbability >= 70
  ).length;

  const likelyDischargesSoon = patients.filter(
    (p) =>
      p.predictedDaysRemaining !== null &&
      p.predictedDaysRemaining !== undefined &&
      Number(p.predictedDaysRemaining) <= 1 &&
      p.status !== "DISCHARGED"
  ).length;

  const cards = [
    ["Total Beds", stats?.totalBeds],
    ["Available Beds", stats?.availableBeds],
    ["Occupied Beds", stats?.occupiedBeds],
    ["Cleaning Required", stats?.cleaningRequiredBeds],
    ["Blocked Beds", stats?.blockedBeds],
    ["Discharge Pending", stats?.dischargePendingBeds],
    ["Active Patients", stats?.activePatients],
    ["Occupancy Rate", `${stats?.occupancyRate || 0}%`],
  ];

  const aiCards = [
    ["High Risk Patients", highRiskPatients],
    ["Medium Risk Patients", mediumRiskPatients],
    ["Low Risk Patients", lowRiskPatients],
    ["Likely Discharges Soon", likelyDischargesSoon],
  ];

  return (
    <DashboardLayout>
      <main className="mf-main">
        <div className="mf-page-header">
          <h2 className="mf-page-title">Analytics</h2>
          <p className="mf-page-caption">
            Hospital utilization metrics and AI-powered discharge insights
          </p>
        </div>

        <div className="mf-stats-grid">
          {cards.map(([label, value]) => (
            <div key={label} className="mf-stat-card">
              <div className="mf-stat-label">{label}</div>
              <div className="mf-stat-value">{value ?? 0}</div>
            </div>
          ))}
        </div>

        <div className="mf-card mf-section-gap">
          <div className="mf-card-header">
            <span className="mf-card-title">🤖 AI Patient Insights</span>
          </div>

          <div className="mf-stats-grid">
            {aiCards.map(([label, value]) => (
              <div key={label} className="mf-stat-card">
                <div className="mf-stat-label">{label}</div>
                <div className="mf-stat-value">{value ?? 0}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mf-card mf-section-gap">
          <div className="mf-card-header">
            <span className="mf-card-title">📈 ML Occupancy Forecast</span>
          </div>

          <div className="mf-card-body" style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecast}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Line
                  type="monotone"
                  dataKey="occupancy"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </DashboardLayout>
  );
};

export default Analytics;