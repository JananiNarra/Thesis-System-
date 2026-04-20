import { useEffect, useState } from "react";
import API from "../services/api";
import StatusBadge from "../components/StatusBadge";

export default function AdminDashboard() {
  const [thesis, setThesis] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [selectedReviewers, setSelectedReviewers] = useState({});

  const load = async () => {
    try {
      const res = await API.get("/thesis");
      setThesis(res.data);
      
      const resRev = await API.get("/users/role/REVIEWER");
      setReviewers(resRev.data);
    } catch (err) {
      console.error("Failed to load data", err);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const assign = async (thesisId) => {
    const reviewerId = selectedReviewers[thesisId];
    if (!reviewerId) {
      alert("Please select a reviewer.");
      return;
    }

    try {
      await API.post("/reviewers/assign", {
        thesisId,
        reviewerId: parseInt(reviewerId),
      });
      alert("Reviewer assigned successfully!");
      load();
    } catch (err) {
      alert("Failed to assign reviewer: " + (err.response?.data?.message || err.message));
    }
  };

  const approve = async (id) => {
    await API.put(`/thesis/${id}?status=APPROVED`);
    load();
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>

      <table className="w-full border text-left">
        <thead className="bg-gray-200">
          <tr>
            <th className="p-2 border">Title</th>
            <th className="p-2 border">Status</th>
            <th className="p-2 border">Action</th>
          </tr>
        </thead>

        <tbody>
          {thesis.map((t) => (
            <tr key={t.id} className="border hover:bg-gray-50">
              <td className="p-2 border">{t.title}</td>
              <td className="p-2 border">
                <StatusBadge status={t.status} />
              </td>
              <td className="p-2 border">
                {t.status === "SUBMITTED" && (
                  <div className="flex items-center space-x-2">
                    <select
                      className="border p-1 rounded text-sm"
                      value={selectedReviewers[t.id] || ""}
                      onChange={(e) =>
                        setSelectedReviewers({
                          ...selectedReviewers,
                          [t.id]: e.target.value,
                        })
                      }
                    >
                      <option value="">Select Reviewer</option>
                      {reviewers.map((rev) => (
                        <option key={rev.id} value={rev.id}>
                          {rev.name}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => assign(t.id)}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                    >
                      Assign
                    </button>
                  </div>
                )}

                {t.status === "UNDER_REVIEW" && (
                   <span className="text-gray-500 text-sm italic">Under Peer Review</span>
                )}

                {t.status === "REVISION_REQUIRED" && (
                   <span className="text-yellow-600 text-sm font-semibold">Awaiting Author Revisions</span>
                )}

                {(t.status === "APPROVED" || t.status === "REJECTED") && (
                   <span className="text-gray-400 text-sm">Completed</span>
                )}

                {/* Legacy approve button if status is just approved manually (or from previous logic) */}
                {t.status === "DRAFT" && (
                   <span className="text-gray-400 text-sm">Awaiting Submission</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}