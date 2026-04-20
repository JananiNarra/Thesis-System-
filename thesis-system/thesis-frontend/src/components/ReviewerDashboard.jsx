import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_BASE = 'http://localhost:8081/api';

const ReviewerDashboard = () => {
    const { user } = useAuth();
    const [reviews, setReviews] = useState([]);
    const [selectedReview, setSelectedReview] = useState(null);
    const [feedback, setFeedback] = useState({ comments: '', recommendation: 'APPROVE' });

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        const res = await axios.get(`${API_BASE}/reviewers`);
        const myReviews = res.data.filter(r => r.reviewer?.id === user.id);
        setReviews(myReviews);
    };

    const handleFeedbackSubmit = async (e) => {
        e.preventDefault();
        await axios.post(`${API_BASE}/reviewers/${selectedReview.id}/feedback`, feedback);
        setSelectedReview(null);
        setFeedback({ comments: '', recommendation: 'APPROVE' });
        fetchReviews();
    };

    return (
        <div className="main-content">
            <h2 className="page-title">My Assigned Reviews</h2>
            
            <div className="data-table-container card">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Thesis Title</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reviews.map(r => (
                            <tr key={r.id}>
                                <td>{r.thesis?.title}</td>
                                <td><span className="badge badge-info">{r.status}</span></td>
                                <td>
                                    {r.status === 'ASSIGNED' && (
                                        <button className="btn-primary" style={{ width: 'auto', padding: '0.5rem 1rem' }} onClick={() => setSelectedReview(r)}>
                                            Write Review
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {selectedReview && (
                <div className="card glass-panel">
                    <h3>Review: {selectedReview.thesis?.title}</h3>
                    <form onSubmit={handleFeedbackSubmit} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Recommendation</label>
                            <select className="input-field" value={feedback.recommendation} onChange={e => setFeedback({...feedback, recommendation: e.target.value})}>
                                <option value="APPROVE">Approve</option>
                                <option value="MINOR_REVISION">Minor Revision</option>
                                <option value="MAJOR_REVISION">Major Revision</option>
                                <option value="REJECT">Reject</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Comments</label>
                            <textarea className="input-field" rows="5" required value={feedback.comments} onChange={e => setFeedback({...feedback, comments: e.target.value})}></textarea>
                        </div>
                        <button type="submit" className="btn-primary" style={{ width: 'auto' }}>Submit Review</button>
                        <button type="button" className="btn-secondary" style={{ marginLeft: '1rem' }} onClick={() => setSelectedReview(null)}>Cancel</button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default ReviewerDashboard;
