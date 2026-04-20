import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:8081/api';

const AdminDashboard = () => {
    const [theses, setTheses] = useState([]);
    const [users, setUsers] = useState([]);
    
    // Assignment state
    const [selectedThesisId, setSelectedThesisId] = useState('');
    const [selectedReviewerId, setSelectedReviewerId] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const tRes = await axios.get(`${API_BASE}/thesis`);
            console.log('Fetched theses:', tRes.data);
            setTheses(tRes.data);
            const uRes = await axios.get(`${API_BASE}/users`);
            setUsers(uRes.data);
        } catch (error) {
            console.error('Error fetching admin data:', error);
        }
    };

    const handleAssignReviewer = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_BASE}/reviewers/assign`, {
                thesisId: parseInt(selectedThesisId),
                reviewerId: parseInt(selectedReviewerId)
            });
            alert('Reviewer assigned successfully');
            fetchData();
        } catch(error) {
            alert('Error assigning reviewer: ' + (error.response?.data?.error || error.message));
        }
    };

    const handlePublish = async (id) => {
        try {
            await axios.post(`${API_BASE}/publications/publish/${id}`);
            alert('Thesis Published with DOI');
            fetchData();
        } catch(error) {
            alert('Publishing error: ' + (error.response?.data?.error || error.message));
        }
    };

    const downloadLatestDoc = async (thesisId) => {
        try {
            const docsRes = await axios.get(`${API_BASE}/thesis/${thesisId}/documents`);
            if (docsRes.data && docsRes.data.length > 0) {
                const latestDoc = docsRes.data[0];
                window.open(`${API_BASE}/thesis/document/${latestDoc.id}/view`, "_blank");
            } else {
                alert("No documents found for this thesis.");
            }
        } catch (err) {
            alert("Error opening document: " + err.message);
        }
    };

    return (
        <div className="main-content">
            <h2 className="page-title">Admin Dashboard</h2>

            <div className="card glass-panel" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div>
                    <h3>Assign Reviewer</h3>
                    <form onSubmit={handleAssignReviewer} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Select Thesis (Requires Review)</label>
                            <select className="input-field" required value={selectedThesisId} onChange={e => setSelectedThesisId(e.target.value)}>
                                <option value="">-- Choose Thesis --</option>
                                {theses.filter(t => t.status === 'DRAFT' || t.status === 'SUBMITTED' || t.status === 'REVISION_REQUIRED' || t.status === 'UNDER_REVIEW').map(t => (
                                    <option key={t.id} value={t.id}>{t.title} ({t.status})</option>
                                ))}

                            </select>
                        </div>
                        <div className="form-group">
                            <label>Select Reviewer</label>
                            <select className="input-field" required value={selectedReviewerId} onChange={e => setSelectedReviewerId(e.target.value)}>
                                <option value="">-- Choose Reviewer --</option>
                                {users.filter(u => u.role === 'REVIEWER').map(u => (
                                    <option key={u.id} value={u.id}>{u.name}</option>
                                ))}
                            </select>
                        </div>
                        <button type="submit" className="btn-primary" style={{ width: 'auto' }}>Assign</button>
                    </form>
                </div>
            </div>

            <div className="data-table-container card">
                <h3>Global Thesis Overview</h3>
                <table className="data-table" style={{ marginTop: '1rem' }}>
                    <thead>
                        <tr>
                            <th>Thesis Title</th>
                            <th>Author</th>
                            <th>Status</th>
                            <th>Documents</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {theses.map(t => (
                            <tr key={t.id}>
                                <td>{t.title}</td>
                                <td>{t.author?.name || 'Unknown'}</td>
                                <td><span className="badge badge-info">{t.status}</span></td>
                                <td>
                                    <button className="btn-secondary" onClick={() => downloadLatestDoc(t.id)}>View File</button>
                                </td>
                                <td>
                                    {t.status === 'APPROVED' && (
                                        <button className="btn-primary" style={{ background: 'var(--success)', padding: '0.4rem 0.8rem', width: 'auto' }} onClick={() => handlePublish(t.id)}>Publish</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


export default AdminDashboard;
