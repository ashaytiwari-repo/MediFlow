import { useEffect, useState } from "react";
import API from "../services/api";
import DashboardLayout from "../components/DashboardLayout";

const Beds = () => {
  const [beds, setBeds] = useState([]);
  const [search, setSearch] = useState("");

  const fetchBeds = async () => {
    const res = await API.get("/beds");
    setBeds(res.data.beds);
  };

  useEffect(() => {
    fetchBeds();
  }, []);

  const updateBedStatus = async (bedId, status) => {
    await API.put(`/beds/${bedId}/status`, {
      status,
      details: `Status changed to ${status} from Beds page`,
    });

    fetchBeds();
  };

  const filteredBeds = beds.filter((bed) => {
    const q = search.toLowerCase();

    return (
      bed.bedNumber?.toLowerCase().includes(q) ||
      bed.status?.toLowerCase().includes(q) ||
      bed.ward?.name?.toLowerCase().includes(q) ||
      bed.patient?.name?.toLowerCase().includes(q)
    );
  });

  return (
    <DashboardLayout>
      <main className="mf-main">
        <div className="mf-page-header">
          <h2 className="mf-page-title">Bed Management</h2>
          <p className="mf-page-caption">
            Search, monitor, and update hospital bed status
          </p>
        </div>

        <div className="mf-card">
          <div className="mf-card-header">
            <span className="mf-card-title">🛏 Bed Records</span>

            <input
              placeholder="Search bed, ward, patient, status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="mf-input"
              style={{ maxWidth: 320 }}
            />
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
                {filteredBeds.map((bed) => (
                  <tr key={bed.id}>
                    <td className="mf-table-bed-num">{bed.bedNumber}</td>
                    <td>{bed.ward?.name}</td>
                    <td>{bed.ward?.floor}</td>
                    <td>{bed.patient?.name || "—"}</td>
                    <td>{bed.status?.replaceAll("_", " ")}</td>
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
                          className="mf-btn mf-btn-danger mf-btn-sm"
                        >
                          Block
                        </button>

                        <button
                          onClick={() =>
                            updateBedStatus(bed.id, "CLEANING_REQUIRED")
                          }
                          className="mf-btn mf-btn-warning mf-btn-sm"
                        >
                          Cleaning
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredBeds.length === 0 && (
                  <tr>
                    <td colSpan="6" className="mf-table-empty">
                      No beds found.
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

export default Beds;