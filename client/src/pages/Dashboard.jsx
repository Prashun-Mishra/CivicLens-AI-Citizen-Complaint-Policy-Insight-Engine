import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Dashboard = () => {
    const [complaints, setComplaints] = useState([]);
    const [userInfo, setUserInfo] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [expandedId, setExpandedId] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Other',
        address: '',
        location: [0, 0]
    });
    const [files, setFiles] = useState({ images: [], audio: null });

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (user) {
            setUserInfo(user);
            fetchComplaints(user.token);
        }
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((pos) => {
                setFormData(prev => ({ ...prev, location: [pos.coords.longitude, pos.coords.latitude] }));
            });
        }
    }, []);

    const fetchComplaints = async (token) => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const { data } = await axios.get(`${API}/complaints/my`, config);
            setComplaints(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.name === 'images') {
            setFiles(prev => ({ ...prev, images: e.target.files }));
        } else {
            setFiles(prev => ({ ...prev, audio: e.target.files[0] }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        const data = new FormData();
        data.append('title', formData.title);
        data.append('description', formData.description);
        data.append('category', formData.category);
        data.append('address', formData.address);
        data.append('location', JSON.stringify(formData.location));

        for (let i = 0; i < files.images.length; i++) {
            data.append('images', files.images[i]);
        }
        if (files.audio) data.append('audio', files.audio);

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'multipart/form-data'
                }
            };
            await axios.post(`${API}/complaints`, data, config);
            setShowForm(false);
            fetchComplaints(userInfo.token);
            setFormData({ title: '', description: '', category: 'Other', address: '', location: formData.location });
            setFiles({ images: [], audio: null });
        } catch (error) {
            console.error(error);
        } finally {
            setSubmitting(false);
        }
    };

    const stats = {
        total: complaints.length,
        pending: complaints.filter(c => c.status === 'Pending').length,
        resolved: complaints.filter(c => c.status === 'Resolved').length,
        inProgress: complaints.filter(c => c.status === 'In Progress').length,
    };

    const getStatusBadge = (status) => {
        const map = {
            'Pending': 'badge-pending',
            'In Progress': 'badge-progress',
            'Resolved': 'badge-resolved',
            'Rejected': 'badge-rejected'
        };
        return map[status] || 'badge-pending';
    };

    const getSeverityBadge = (severity) => {
        const map = {
            'Critical': 'severity-critical',
            'High': 'severity-high',
            'Medium': 'severity-medium',
            'Low': 'severity-low'
        };
        return map[severity] || 'severity-low';
    };

    return (
        <div className="min-h-screen gradient-bg">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl font-bold">Welcome back, <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{userInfo?.name}</span></h1>
                    <p className="text-white/40 mt-1">Track your complaints and submit new issues</p>
                </motion.div>

                {/* Stats Cards */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
                >
                    <StatCard label="Total" value={stats.total} icon="📋" color="blue" />
                    <StatCard label="Pending" value={stats.pending} icon="⏳" color="yellow" />
                    <StatCard label="In Progress" value={stats.inProgress} icon="🔄" color="blue" />
                    <StatCard label="Resolved" value={stats.resolved} icon="✅" color="green" />
                </motion.div>

                {/* Action Button */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-8"
                >
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-blue-500/25 flex items-center gap-2"
                    >
                        {showForm ? (
                            <><span>✕</span> Cancel</>
                        ) : (
                            <><span>+</span> Submit New Complaint</>
                        )}
                    </button>
                </motion.div>

                {/* Complaint Form */}
                <AnimatePresence>
                    {showForm && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mb-8 overflow-hidden"
                        >
                            <div className="glass-card p-8 glow-blue">
                                <h2 className="text-xl font-bold mb-1">Report an Issue</h2>
                                <p className="text-white/40 text-sm mb-6">AI will analyze your complaint for severity and routing</p>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className="block text-sm font-medium text-white/70 mb-2">Title</label>
                                            <input
                                                value={formData.title}
                                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                                placeholder="Brief title of the issue"
                                                required
                                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/25 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-white/70 mb-2">Category</label>
                                            <select
                                                value={formData.category}
                                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm"
                                            >
                                                <option value="Road">🛣️ Road</option>
                                                <option value="Water">💧 Water</option>
                                                <option value="Electricity">⚡ Electricity</option>
                                                <option value="Garbage">🗑️ Garbage</option>
                                                <option value="Other">📌 Other</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-white/70 mb-2">Description</label>
                                        <textarea
                                            value={formData.description}
                                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Describe the issue in detail. AI will analyze this for sentiment and severity..."
                                            required
                                            rows="4"
                                            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/25 text-sm resize-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-white/70 mb-2">Address (Optional)</label>
                                        <input
                                            value={formData.address}
                                            onChange={e => setFormData({ ...formData, address: e.target.value })}
                                            placeholder="Location address"
                                            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/25 text-sm"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className="block text-sm font-medium text-white/70 mb-2">Images (Optional)</label>
                                            <input
                                                type="file"
                                                name="images"
                                                multiple
                                                accept="image/*"
                                                onChange={handleFileChange}
                                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-blue-500/20 file:text-blue-300"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-white/70 mb-2">Audio (Optional)</label>
                                            <input
                                                type="file"
                                                name="audio"
                                                accept="audio/*"
                                                onChange={handleFileChange}
                                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-purple-500/20 file:text-purple-300"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex gap-4 pt-2">
                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 flex items-center gap-2"
                                        >
                                            {submitting ? <><div className="spinner" /> Analyzing...</> : '🤖 Submit & Analyze'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowForm(false)}
                                            className="px-6 py-3 rounded-xl glass-card-light text-white/60 hover:text-white transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Complaints List */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <div className="glass-card overflow-hidden">
                        <div className="p-6 border-b border-white/5">
                            <h2 className="text-xl font-bold">My Complaints</h2>
                            <p className="text-white/40 text-sm mt-1">Track the status of your submitted issues</p>
                        </div>

                        {loading ? (
                            <div className="flex items-center justify-center py-16">
                                <div className="spinner" />
                                <span className="ml-3 text-white/40">Loading complaints...</span>
                            </div>
                        ) : complaints.length === 0 ? (
                            <div className="text-center py-16">
                                <p className="text-4xl mb-4">📋</p>
                                <p className="text-white/40">No complaints submitted yet.</p>
                                <p className="text-white/30 text-sm mt-1">Click "Submit New Complaint" to get started.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-white/5">
                                {complaints.map((c, idx) => (
                                    <motion.div
                                        key={c._id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="p-5 hover:bg-white/[0.02] transition-colors cursor-pointer"
                                        onClick={() => setExpandedId(expandedId === c._id ? null : c._id)}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-white/90 truncate">{c.title}</h3>
                                                <p className="text-sm text-white/40 mt-1 line-clamp-1">{c.description}</p>
                                                <div className="flex flex-wrap gap-2 mt-3">
                                                    <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${getStatusBadge(c.status)}`}>
                                                        {c.status}
                                                    </span>
                                                    <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${getSeverityBadge(c.severity)}`}>
                                                        {c.severity}
                                                    </span>
                                                    <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-white/5 text-white/50">
                                                        {c.category}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="text-xs text-white/30 whitespace-nowrap">
                                                {new Date(c.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>

                                        {/* Expanded AI Analysis */}
                                        <AnimatePresence>
                                            {expandedId === c._id && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="mt-4 pt-4 border-t border-white/5"
                                                >
                                                    <p className="text-sm text-white/60 mb-4">{c.description}</p>

                                                    {c.aiAnalysis && (
                                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                            <div className="glass-card-light p-3 rounded-lg">
                                                                <p className="text-xs text-white/40 mb-1">Sentiment</p>
                                                                <p className={`text-sm font-semibold ${
                                                                    c.aiAnalysis.sentimentLabel === 'Positive' ? 'text-green-400' :
                                                                    c.aiAnalysis.sentimentLabel === 'Negative' ? 'text-red-400' : 'text-white/60'
                                                                }`}>
                                                                    {c.aiAnalysis.sentimentLabel === 'Positive' ? '😊' :
                                                                     c.aiAnalysis.sentimentLabel === 'Negative' ? '😟' : '😐'} {c.aiAnalysis.sentimentLabel}
                                                                </p>
                                                            </div>
                                                            <div className="glass-card-light p-3 rounded-lg">
                                                                <p className="text-xs text-white/40 mb-1">Sentiment Score</p>
                                                                <p className="text-sm font-semibold text-blue-400">
                                                                    {(c.aiAnalysis.sentimentScore * 100).toFixed(0)}%
                                                                </p>
                                                            </div>
                                                            <div className="glass-card-light p-3 rounded-lg">
                                                                <p className="text-xs text-white/40 mb-1">Cluster ID</p>
                                                                <p className="text-sm font-semibold text-purple-400">
                                                                    #{c.aiAnalysis.clusterId}
                                                                </p>
                                                            </div>
                                                            <div className="glass-card-light p-3 rounded-lg">
                                                                <p className="text-xs text-white/40 mb-1">Auto-Severity</p>
                                                                <p className={`text-sm font-semibold ${
                                                                    c.severity === 'Critical' ? 'text-red-400' :
                                                                    c.severity === 'High' ? 'text-orange-400' :
                                                                    c.severity === 'Medium' ? 'text-yellow-400' : 'text-green-400'
                                                                }`}>{c.severity}</p>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {c.location?.address && (
                                                        <p className="text-xs text-white/30 mt-3">📍 {c.location.address}</p>
                                                    )}

                                                    {c.approvedBy && (
                                                        <div className="mt-3 text-xs text-white/40">
                                                            <p>
                                                                ✅ Final decision by {c.approvedBy.name} ({c.approvedBy.role})
                                                                {c.approvedAt ? ` on ${new Date(c.approvedAt).toLocaleString()}` : ''}
                                                            </p>
                                                            {c.approvalNote && <p className="mt-1">Note: {c.approvalNote}</p>}
                                                        </div>
                                                    )}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

const StatCard = ({ label, value, icon, color }) => {
    const borderColors = {
        blue: 'border-blue-500/20',
        yellow: 'border-yellow-500/20',
        green: 'border-green-500/20',
    };

    return (
        <div className={`glass-card p-5 stat-card border ${borderColors[color] || 'border-white/10'}`}>
            <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{icon}</span>
            </div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-white/40 mt-1">{label}</p>
        </div>
    );
};

export default Dashboard;
