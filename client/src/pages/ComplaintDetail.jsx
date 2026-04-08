import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const ComplaintDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [complaint, setComplaint] = useState(null);
    const [loading, setLoading] = useState(true);
    const [userInfo, setUserInfo] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (user) {
            setUserInfo(user);
            fetchComplaint(user.token);
        }
    }, [id]);

    const fetchComplaint = async (token) => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const { data } = await axios.get(`${API}/complaints/${id}`, config);
            setComplaint(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (status) => {
        setUpdatingStatus(true);
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await axios.put(`${API}/complaints/${id}/status`, { status }, config);
            fetchComplaint(userInfo.token);
        } catch (error) {
            console.error(error);
        } finally {
            setUpdatingStatus(false);
        }
    };

    const isAdmin = userInfo?.role === 'Admin' || userInfo?.role === 'SuperAdmin';

    if (loading) {
        return (
            <div className="min-h-screen gradient-bg flex items-center justify-center">
                <Navbar />
                <div className="spinner" style={{ width: 40, height: 40 }} />
            </div>
        );
    }

    if (!complaint) {
        return (
            <div className="min-h-screen gradient-bg">
                <Navbar />
                <div className="max-w-4xl mx-auto px-4 pt-24">
                    <p className="text-white/40 text-center">Complaint not found.</p>
                </div>
            </div>
        );
    }

    const sentimentPct = ((complaint.aiAnalysis?.sentimentScore || 0.5) * 100).toFixed(0);

    return (
        <div className="min-h-screen gradient-bg">
            <Navbar />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
                {/* Back button */}
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-white/40 hover:text-white text-sm mb-6 transition-colors"
                >
                    ← Back
                </button>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    {/* Header */}
                    <div className="glass-card p-8 mb-6">
                        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                            <div>
                                <h1 className="text-2xl font-bold">{complaint.title}</h1>
                                <p className="text-white/40 text-sm mt-1">
                                    Submitted by {complaint.user?.name || 'Unknown'} • {new Date(complaint.createdAt).toLocaleString()}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <StatusBadge status={complaint.status} />
                                <SeverityBadge severity={complaint.severity} />
                            </div>
                        </div>

                        <p className="text-white/70 leading-relaxed mb-6">{complaint.description}</p>

                        <div className="flex flex-wrap gap-3">
                            <span className="text-xs px-3 py-1.5 rounded-lg bg-white/5 text-white/50 font-medium">
                                📂 {complaint.category}
                            </span>
                            {complaint.location?.address && (
                                <span className="text-xs px-3 py-1.5 rounded-lg bg-white/5 text-white/50 font-medium">
                                    📍 {complaint.location.address}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* AI Analysis */}
                    <div className="glass-card p-8 mb-6">
                        <h2 className="text-lg font-bold mb-1 flex items-center gap-2">
                            <span>🤖</span> AI Analysis
                        </h2>
                        <p className="text-xs text-white/40 mb-6">Automated analysis performed on submission</p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <AnalysisCard
                                label="Sentiment"
                                value={complaint.aiAnalysis?.sentimentLabel || 'N/A'}
                                icon={complaint.aiAnalysis?.sentimentLabel === 'Positive' ? '😊' :
                                      complaint.aiAnalysis?.sentimentLabel === 'Negative' ? '😟' : '😐'}
                                color={complaint.aiAnalysis?.sentimentLabel === 'Positive' ? 'green' :
                                       complaint.aiAnalysis?.sentimentLabel === 'Negative' ? 'red' : 'gray'}
                            />
                            <AnalysisCard
                                label="Sentiment Score"
                                value={`${sentimentPct}%`}
                                icon="📊"
                                color="blue"
                            />
                            <AnalysisCard
                                label="Severity"
                                value={complaint.severity}
                                icon="⚠️"
                                color={complaint.severity === 'Critical' ? 'red' :
                                       complaint.severity === 'High' ? 'orange' :
                                       complaint.severity === 'Medium' ? 'yellow' : 'green'}
                            />
                            <AnalysisCard
                                label="Cluster ID"
                                value={`#${complaint.aiAnalysis?.clusterId || 0}`}
                                icon="🔗"
                                color="purple"
                            />
                        </div>

                        {/* Sentiment Bar */}
                        <div className="glass-card-light p-4 rounded-xl">
                            <p className="text-xs text-white/40 mb-2">Sentiment Gauge</p>
                            <div className="flex items-center gap-3">
                                <span className="text-xs text-red-400">Negative</span>
                                <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${sentimentPct}%` }}
                                        transition={{ duration: 1, delay: 0.3 }}
                                        className={`h-full rounded-full ${
                                            parseInt(sentimentPct) < 40 ? 'bg-gradient-to-r from-red-500 to-orange-500' :
                                            parseInt(sentimentPct) < 60 ? 'bg-gradient-to-r from-yellow-500 to-amber-500' :
                                            'bg-gradient-to-r from-green-500 to-emerald-500'
                                        }`}
                                    />
                                </div>
                                <span className="text-xs text-green-400">Positive</span>
                            </div>
                        </div>
                    </div>

                    {/* Images */}
                    {complaint.images && complaint.images.length > 0 && (
                        <div className="glass-card p-8 mb-6">
                            <h2 className="text-lg font-bold mb-4">📷 Attached Images</h2>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {complaint.images.map((img, idx) => (
                                    <div key={idx} className="rounded-xl overflow-hidden bg-white/5 aspect-video flex items-center justify-center">
                                        <img
                                            src={`${import.meta.env.VITE_SERVER_URL || 'http://localhost:5000'}/${img}`}
                                            alt={`Attachment ${idx + 1}`}
                                            className="w-full h-full object-cover"
                                            onError={(e) => { e.target.style.display = 'none'; }}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Admin Status Update */}
                    {isAdmin && (
                        <div className="glass-card p-8">
                            <h2 className="text-lg font-bold mb-4">⚙️ Admin Actions</h2>
                            <div className="flex flex-wrap gap-3">
                                {['Pending', 'In Progress', 'Resolved', 'Rejected'].map(status => (
                                    <button
                                        key={status}
                                        onClick={() => updateStatus(status)}
                                        disabled={updatingStatus || complaint.status === status}
                                        className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-30 ${
                                            complaint.status === status
                                                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                                                : 'glass-card-light text-white/60 hover:text-white hover:bg-white/10'
                                        }`}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

const AnalysisCard = ({ label, value, icon, color }) => {
    const colorClasses = {
        green: 'border-green-500/20',
        red: 'border-red-500/20',
        blue: 'border-blue-500/20',
        orange: 'border-orange-500/20',
        yellow: 'border-yellow-500/20',
        purple: 'border-purple-500/20',
        gray: 'border-white/10'
    };

    return (
        <div className={`glass-card-light p-4 rounded-xl border ${colorClasses[color] || 'border-white/10'}`}>
            <span className="text-xl">{icon}</span>
            <p className="text-lg font-bold mt-2">{value}</p>
            <p className="text-xs text-white/40 mt-1">{label}</p>
        </div>
    );
};

const StatusBadge = ({ status }) => {
    const map = {
        'Pending': 'badge-pending',
        'In Progress': 'badge-progress',
        'Resolved': 'badge-resolved',
        'Rejected': 'badge-rejected'
    };
    return <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${map[status]}`}>{status}</span>;
};

const SeverityBadge = ({ severity }) => {
    const map = {
        'Critical': 'severity-critical',
        'High': 'severity-high',
        'Medium': 'severity-medium',
        'Low': 'severity-low'
    };
    return <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${map[severity]}`}>{severity}</span>;
};

export default ComplaintDetail;
