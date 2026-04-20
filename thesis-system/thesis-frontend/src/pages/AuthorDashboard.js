import { useState, useEffect, useCallback } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function AuthorDashboard() {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [myTheses, setMyTheses] = useState([]);

  const fetchMyTheses = useCallback(async () => {
    try {
      const res = await API.get(`/thesis/author/${user.id}`);
      setMyTheses(res.data);
    } catch (err) {
      console.error("Error fetching theses:", err);
    }
  }, [user.id]);

  useEffect(() => {
    fetchMyTheses();
  }, [fetchMyTheses]);

  const submit = async () => {
    if (!file) {
      alert("Please select a file first.");
      return;
    }

    setLoading(true);
    setStatusMessage("Creating thesis entry...");
    try {
      // 1. Create Thesis
      const res = await API.post("/thesis/create", {
        title,
        description,
        authorId: user.id,
      });
      const thesisId = res.data.id;

      // 2. Upload Document
      setStatusMessage("Uploading PDF document...");
      const formData = new FormData();
      formData.append("file", file);
      await API.post(`/thesis/${thesisId}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // 3. Final Submit
      setStatusMessage("Finalizing submission...");
      await API.post(`/thesis/submit/${thesisId}`);

      alert("Thesis submitted successfully!");
      setTitle("");
      setDescription("");
      setFile(null);
      setStatusMessage("");
      fetchMyTheses();
    } catch (err) {
      console.error(err);
      alert("Failed to submit thesis: " + (err.response?.data?.message || err.message));
      setStatusMessage("");
    } finally {
      setLoading(false);
    }
  };

  const downloadLatestDoc = async (thesisId) => {
    try {
      const docsRes = await API.get(`/thesis/${thesisId}/documents`);
      if (docsRes.data && docsRes.data.length > 0) {
        const latestDoc = docsRes.data[0];
        window.open(`http://localhost:8081/api/thesis/document/${latestDoc.id}/view`, "_blank");
      } else {
        alert("No documents found for this thesis.");
      }
    } catch (err) {
      alert("Error opening document: " + err.message);
    }
  };

  return (
    <div className="main-content">
      <h2 className="page-title">Author Dashboard</h2>

      <div className="card glass-panel">
        <h3 className="mb-4 text-xl">Submit New Thesis</h3>
        <div className="form-group">
          <label>Thesis Title</label>
          <input
            className="input-field"
            placeholder="Enter title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Short Description</label>
          <textarea
            className="input-field"
            placeholder="Enter description"
            style={{ minHeight: '100px' }}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="block text-sm font-medium text-gray-400">Upload Thesis (PDF only)</label>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files[0])}
            className="input-field"
          />
        </div>

        {statusMessage && (
          <div className="mb-4 text-accent-primary animate-pulse">
            {statusMessage}
          </div>
        )}

        <button
          onClick={submit}
          disabled={loading}
          className="btn-primary"
          style={{ width: 'auto', minWidth: '200px' }}
        >
          {loading ? "Processing..." : "Create & Submit Thesis"}
        </button>
      </div>

      <div className="data-table-container card">
        <h3 className="mb-4">Your Submissions</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {myTheses.length === 0 ? (
              <tr><td colSpan="3" style={{textAlign: 'center'}}>No submissions yet.</td></tr>
            ) : (
              myTheses.map((t) => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td><span className={`badge badge-${t.status === 'PUBLISHED' ? 'success' : 'info'}`}>{t.status}</span></td>
                  <td>
                    <button className="btn-secondary" onClick={() => downloadLatestDoc(t.id)}>View PDF</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}