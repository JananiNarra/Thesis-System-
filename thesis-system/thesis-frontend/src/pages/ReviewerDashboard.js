import { useEffect, useState } from "react";
import API from "../services/api";

export default function ReviewerDashboard() {
  const [reviews, setReviews] = useState([]);

  const load = async () => {
    const res = await API.get("/reviews");
    setReviews(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const submitReview = async (id) => {
    await API.put(`/reviews/${id}?comments=Good Work`);
    load();
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Reviewer Dashboard</h2>

      {reviews.map((r) => (
        <div key={r.id} className="border p-3 mb-2">
          <p><b>Thesis:</b> {r.thesis?.title}</p>

          <button
            onClick={() => submitReview(r.id)}
            className="bg-blue-600 text-white px-3 py-1 mt-2 rounded"
          >
            Submit Review
          </button>
        </div>
      ))}
    </div>
  );
}