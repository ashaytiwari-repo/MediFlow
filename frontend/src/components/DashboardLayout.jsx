import Sidebar from "./Sidebar";

const DashboardLayout = ({ children }) => {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />

      <div style={{
        flex: 1,
        background: "var(--bg)",
        minHeight: "100vh",
        overflow: "auto",
      }}>
        {children}
      </div>
    </div>
  );
};

export default DashboardLayout;