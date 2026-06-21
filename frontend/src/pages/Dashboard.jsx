import { useAuth } from "../context/AuthContext";
import AdminDashboard from "./AdminDashboard";
import NurseDashboard from "./NurseDashboard";
import CoordinatorDashboard from "./CoordinatorDashboard";
import HousekeepingDashboard from "./HousekeepingDashboard";

const Dashboard = () => {
  const { user } = useAuth();

  if (!user) {
    return <div className="p-6">Loading dashboard...</div>;
  }

  if (user.role === "ADMIN") return <AdminDashboard />;
  if (user.role === "NURSE") return <NurseDashboard />;
  if (user.role === "BED_COORDINATOR") return <CoordinatorDashboard />;
  if (user.role === "HOUSEKEEPING") return <HousekeepingDashboard />;

  return <div className="p-6">Invalid role: {user.role}</div>;
};

export default Dashboard;