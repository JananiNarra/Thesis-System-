import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { PlusCircle, Upload, CheckCircle, Clock } from 'lucide-react';

const API_BASE = 'http://localhost:8081/api';

const AuthorDashboard = () => {
    const { user } = useAuth();
    const [theses, setTheses] = useState([]);
    const [showNewModal, setShowNewModal] = useState(false);
    const [newThesis, setNewThesis] = useState({ title: '', description: '' });
    const [uploadFile, setUploadFile] = useState(null);
    const [selectedThesisId, setSelectedThesisId] = useState(null);

    useEffect(() => {
        fetchTheses();
    }, []);

    const fetchTheses = async () => {
        const res = await axios.get(`${API_BASE}/thesis`);
        // Filter theses for this author
        const authorTheses = res.data.filter(t => t.author?.id === user.id);
        setTheses(authorTheses);
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        const res = await axios.post(`${API_BASE}/thesis/create`, {
            title: newThesis.title,
            description: newThesis.description,
            authorId: user.id
        });
        setShowNewModal(false);
        setNewThesis({ title: '', description: '' });
        fetchTheses();
    };

    const handleUpload = async (id, e) => {
        e.preventDefault();
        if (!uploadFile) return;
        const formData = new FormData();
        formData.append('file', uploadFile);
        await axios.post(`${API_BASE}/thesis/${id}/upload`, formData);
        setUploadFile(null);
        setSelectedThesisId(null);
        fetchTheses();
    };

    const handleSubmitForReview = async (id) => {
        await axios.post(`${API_BASE}/thesis/submit/${id}`);
        fetchTheses();
    };

    const getStatusBadge = (status) => {
        const colorMap = {
            DRAFT: 'badge-info',
            SUBMITTED: 'badge-info',
            UNDER_REVIEW: 'badge-warning',
            REVISION_REQUIRED: 'badge-danger',
            APPROVED: 'badge-success',
            PUBLISHED: 'badge-success',
            REJECTED: 'badge-danger'
        };
        return <span className={`badge ${colorMap[status]}`}>{status}</span>;
    };

    return (
        <div className="main-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="page-title">My Theses</h2>
                <button className="btn-primary" style={{ width: 'auto' }} onClick={() => setShowNewModal(true)}>
                    <PlusCircle size={18} style={{ display: 'inline', marginRight: '8px', verticalAlign: '-3px' }}/>
                    Create New Thesis
                </button>
            </div>

            {showNewModal && (
                <div className="card glass-panel" style={{ marginBottom: '2rem' }}>
                    <h3>Create Concept</h3>
                    <form onSubmit={handleCreate} style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Title</label>
                            <input className="input-field" value={newThesis.title} onChange={e => setNewThesis({...newThesis, title: e.target.value})} required/>
                        </div>
                        <div className="form-group">
                            <label>Abstract / Description</label>
                            <textarea className="input-field" rows="4" value={newThesis.description} onChange={e => setNewThesis({...newThesis, description: e.target.value})} required/>
                        </div>
                        <button type="submit" className="btn-primary" style={{ width: 'auto' }}>Create Draft</button>
                        <button type="button" className="btn-secondary" style={{ marginLeft: '1rem' }} onClick={() => setShowNewModal(false)}>Cancel</button>
                    </form>
                </div>
            )}

            <div className="data-table-container card">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {theses.map(t => (
                            <tr key={t.id}>
                                <td>
                                    <div style={{ fontWeight: '600' }}>{t.title}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t.description}</div>
                                </td>
                                <td>{getStatusBadge(t.status)}</td>
                                <td style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    {(t.status === 'DRAFT' || t.status === 'REVISION_REQUIRED') && (
                                        <>
                                            <input type="file" onChange={e => { setUploadFile(e.target.files[0]); setSelectedThesisId(t.id); }} style={{ display: 'none' }} id={`upload-${t.id}`} />
                                            <label htmlFor={`upload-${t.id}`} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                                                <Upload size={16}/> Choose PDF
                                            </label>
                                            {selectedThesisId === t.id && uploadFile && (
                                                <button onClick={(e) => handleUpload(t.id, e)} className="btn-primary" style={{ width: 'auto', padding: '0.5rem 1rem' }}>Upload</button>
                                            )}
                                        </>
                                    )}
                                    {t.status === 'DRAFT' && t.documents?.length > 0 && (
                                        <button onClick={() => handleSubmitForReview(t.id)} className="btn-success" style={{ background: 'var(--success)', color: '#fff', padding: '0.5rem 1rem', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Submit to Review</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {theses.length === 0 && (
                            <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No theses found. Create one to begin.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AuthorDashboard;
