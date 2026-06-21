import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS_BY_ROLE = {
  ADMIN: [
    { to: "/dashboard", label: "Dashboard", icon: "🏥" },
    { to: "/beds", label: "Bed Management", icon: "🛏" },
    { to: "/patients", label: "Patients", icon: "🧑‍⚕️" },
    { to: "/housekeeping", label: "Housekeeping", icon: "🧹" },
    { to: "/analytics", label: "Analytics", icon: "📊" },
    { to: "/audit-logs", label: "Audit Logs", icon: "📋" },
  ],
  NURSE: [
    { to: "/dashboard", label: "Dashboard", icon: "🩺" },
    { to: "/patients", label: "Patients", icon: "🧑‍⚕️" },
  ],
  BED_COORDINATOR: [
    { to: "/dashboard", label: "Dashboard", icon: "🏥" },
    { to: "/beds", label: "Bed Management", icon: "🛏" },
    { to: "/analytics", label: "Analytics", icon: "📊" },
  ],
  HOUSEKEEPING: [
    { to: "/dashboard", label: "Dashboard", icon: "🧹" },
    { to: "/housekeeping", label: "Housekeeping", icon: "🧹" },
  ],
};

const ROLE_COLORS = {
  ADMIN: "#0EA5E9",
  NURSE: "#059669",
  BED_COORDINATOR: "#7C3AED",
  HOUSEKEEPING: "#D97706",
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const NAV_LINKS = NAV_LINKS_BY_ROLE[user?.role] || [];
  const roleColor = ROLE_COLORS[user?.role] || "#0EA5E9";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initials =
    user?.name
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "??";

  return (
    <aside
      style={{
        width: 240,
        minHeight: "100vh",
        background: "var(--navy)",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          padding: "20px 20px 16px",
          borderBottom: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              background: "var(--teal)",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
            }}
          >
            🏥
          </div>

          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "white" }}>
              MediFlow
            </div>
            <div
              style={{
                fontSize: 10,
                color: "var(--text-muted)",
                textTransform: "uppercase",
              }}
            >
              BedOps
            </div>
          </div>
        </div>
      </div>

      <nav style={{ padding: "12px 10px", flex: 1 }}>
        {NAV_LINKS.map(({ to, label, icon }) => {
          const active = location.pathname === to;

          return (
            <Link
              key={to}
              to={to}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "9px 12px",
                borderRadius: 7,
                marginBottom: 2,
                textDecoration: "none",
                fontSize: 13,
                fontWeight: active ? 600 : 400,
                color: active ? "white" : "rgba(255,255,255,0.55)",
                background: active ? "rgba(14,165,233,0.15)" : "transparent",
                borderLeft: active
                  ? "3px solid var(--teal)"
                  : "3px solid transparent",
              }}
            >
              <span style={{ width: 20, textAlign: "center" }}>{icon}</span>
              {label}
            </Link>
          );
        })}
      </nav>

      <div
        style={{
          padding: "14px 16px",
          borderTop: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              border: `2px solid ${roleColor}`,
              color: roleColor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
            }}
          >
            {initials}
          </div>

          <div>
            <div style={{ color: "white", fontSize: 13, fontWeight: 600 }}>
              {user?.name}
            </div>
            <div style={{ color: roleColor, fontSize: 10 }}>
              {user?.role?.replaceAll("_", " ")}
            </div>
          </div>
        </div>

        <button onClick={handleLogout} className="mf-btn mf-btn-danger">
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;