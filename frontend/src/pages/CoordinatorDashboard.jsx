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

const STAT_ACCENT = ["#0EA5E9", "#059669", "#0EA5E9", "#D97706", "#DC2626", "#0F172A"];

const CoordinatorDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [stats, setStats] = useState(null);
    const [beds, setBeds] = useState([]);

    const fetchStats = async () => { const r = await API.get("/analytics/dashboard"); setStats(r.data.stats); };
    const fetchBeds = async () => { const r = await API.get("/beds"); setBeds(r.data.beds); };
    const refresh = () => { fetchStats(); fetchBeds(); };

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

    const updateBedStatus = async (bedId, status) => {
        await API.put(`/beds/${bedId}/status`, { status, details: `Coordinator changed status to ${status}` });
        refresh();
    };

    const handleLogout = () => { logout(); navigate("/login"); };

    const cards = [
        ["Total Beds", stats?.totalBeds],
        ["Available", stats?.availableBeds],
        ["Occupied", stats?.occupiedBeds],
        ["Cleaning Required", stats?.cleaningRequiredBeds],
        ["Blocked", stats?.blockedBeds],
        ["Occupancy Rate", `${stats?.occupancyRate || 0}%`],
    ];

    const initials = user?.name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "BC";

    return (
        <DashboardLayout>
            <div style={{ minHeight: "100vh", background: "var(--bg)" }}>

                {/* ── Nav ── */}
                <nav className="mf-nav">
                    <div className="mf-nav-brand">
                        <div className="mf-nav-logo">🗂️</div>
                        <div>
                            <div className="mf-nav-title">MediFlow BedOps</div>
                            <div className="mf-nav-subtitle">
                                <span className="mf-live-dot" />
                                Bed Coordinator · Real-time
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
                        <h2 className="mf-page-title">Bed Coordinator Dashboard</h2>
                        <p className="mf-page-caption">Manage bed availability and patient flow across all wards</p>
                    </div>

                    {/* ── Stat Cards ── */}
                    <div className="mf-stats-grid">
                        {cards.map(([label, value], i) => (
                            <div key={label} className="mf-stat-card" style={{ borderTopColor: STAT_ACCENT[i] }}>
                                <div className="mf-stat-label">{label}</div>
                                <div className="mf-stat-value">{value ?? 0}</div>
                            </div>
                        ))}
                    </div>

                    {/* ── Bed Allocation Table ── */}
                    <div className="mf-card mf-section-gap">
                        <div className="mf-card-header">
                            <span className="mf-card-title">
                                <span className="mf-card-title-icon">📡</span>
                                Bed Allocation Control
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
                                                    <button onClick={() => updateBedStatus(bed.id, "AVAILABLE")} className="mf-btn mf-btn-success mf-btn-sm">
                                                        Available
                                                    </button>
                                                    <button onClick={() => updateBedStatus(bed.id, "BLOCKED")} className="mf-btn mf-btn-sm" style={{ background: "var(--status-blocked)", color: "white" }}>
                                                        Block
                                                    </button>
                                                    <button onClick={() => updateBedStatus(bed.id, "CLEANING_REQUIRED")} className="mf-btn mf-btn-warning mf-btn-sm">
                                                        Cleaning
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {beds.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="mf-table-empty">No beds available.</td>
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

export default CoordinatorDashboard;