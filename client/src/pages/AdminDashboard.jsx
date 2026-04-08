import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import Navbar from '../components/Navbar';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const AdminDashboard = () => {
    const [complaints, setComplaints] = useState([]);
    const [insights, setInsights] = useState([]);
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [userInfo, setUserInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (user) {
            setUserInfo(user);
            fetchAll(user.token, user.role);
        }
    }, []);

    const fetchAll = async (token, role = userInfo?.role) => {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        try {
            const requests = [
                axios.get(`${API}/complaints`, config),
                axios.get(`${API}/admin/insights`, config),
                axios.get(`${API}/admin/stats`, config),
            ];

            if (role === 'SuperAdmin') {
                requests.push(axios.get(`${API}/admin/users`, config));
            }

            const [complaintsRes, insightsRes, statsRes, usersRes] = await Promise.allSettled(requests);
            if (complaintsRes.status === 'fulfilled') setComplaints(complaintsRes.value.data);
            if (insightsRes.status === 'fulfilled') setInsights(insightsRes.value.data);
            if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
            if (usersRes?.status === 'fulfilled') setUsers(usersRes.value.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const exportDashboardPdf = async () => {
        try {
            const target = document.getElementById('admin-dashboard-report');
            if (!target) return;
            const canvas = await html2canvas(target, { scale: 2, backgroundColor: '#0b1020' });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = pageWidth;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
            while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }
            pdf.save(`civiclens-admin-report-${new Date().toISOString().slice(0, 10)}.pdf`);
        } catch (error) {
            console.error('PDF export failed:', error);
        }
    };

    const updateStatus = async (id, status) => {
        setUpdatingId(id);
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await axios.put(`${API}/complaints/${id}/status`, { status }, config);
            fetchAll(userInfo.token, userInfo.role);
        } catch (error) {
            console.error(error);
        } finally {
            setUpdatingId(null);
        }
    };

    const updateUserRole = async (userId, role) => {
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await axios.put(`${API}/admin/users/${userId}/role`, { role }, config);
            fetchAll(userInfo.token, userInfo.role);
        } catch (error) {
            console.error(error);
        }
    };

    const tabs = [
        { id: 'overview', label: '📊 Overview' },
        { id: 'complaints', label: '📋 Complaints' },
        { id: 'insights', label: '🤖 AI Insights' }
    ];

    if (userInfo?.role === 'SuperAdmin') {
        tabs.push({ id: 'users', label: '👥 Users' });
    }

    if (loading) {
        return (
            <div className="min-h-screen gradient-bg flex items-center justify-center">
                <Navbar />
                <div className="text-center">
                    <div className="spinner mx-auto mb-4" style={{ width: 40, height: 40 }} />
                    <p className="text-white/40">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen gradient-bg">
            <Navbar />

            <div id="admin-dashboard-report" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl font-bold">Admin <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Dashboard</span></h1>
                    <p className="text-white/40 mt-1">AI-Powered Policy Insights & Complaint Management</p>
                </motion.div>

                <div className="flex justify-between items-center mb-8 gap-3 flex-wrap">
                    {/* Tabs */}
                    <div className="flex gap-1 glass-card-light p-1 rounded-xl w-fit">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                                    activeTab === tab.id
                                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                                        : 'text-white/50 hover:text-white hover:bg-white/5'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={exportDashboardPdf}
                        className="px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm hover:bg-white/10 transition-colors"
                    >
                        Export PDF Report
                    </button>
                </div>

                {/* Tab Content */}
                <AnimatePresence mode="wait">
                    {activeTab === 'overview' && (
                        <OverviewTab key="overview" stats={stats} complaints={complaints} />
                    )}
                    {activeTab === 'complaints' && (
                        <ComplaintsTab key="complaints" complaints={complaints} updateStatus={updateStatus} updatingId={updatingId} />
                    )}
                    {activeTab === 'insights' && (
                        <InsightsTab key="insights" insights={insights} />
                    )}
                    {activeTab === 'users' && (
                        <UsersTab key="users" users={users} updateUserRole={updateUserRole} currentUserId={userInfo?._id} />
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

/* ========== OVERVIEW TAB ========== */
const OverviewTab = ({ stats, complaints }) => {
    if (!stats) return null;

    const categoryData = stats.categoryBreakdown || {};
    const categoryColors = {
        Road: '#3b82f6', Water: '#06b6d4', Electricity: '#f59e0b',
        Garbage: '#10b981', Other: '#8b5cf6'
    };
    const maxCategoryValue = Math.max(...Object.values(categoryData), 1);

    const severityData = stats.severityBreakdown || {};
    const severityColors = {
        Critical: '#ef4444', High: '#f97316', Medium: '#eab308', Low: '#22c55e'
    };
    const maxSeverityValue = Math.max(...Object.values(severityData), 1);

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
                <BigStatCard label="Total Complaints" value={stats.totalComplaints} icon="📋" />
                <BigStatCard label="Pending" value={stats.statusBreakdown?.Pending || 0} icon="⏳" color="yellow" />
                <BigStatCard label="In Progress" value={stats.statusBreakdown?.['In Progress'] || 0} icon="🔄" color="blue" />
                <BigStatCard label="Resolved" value={stats.statusBreakdown?.Resolved || 0} icon="✅" color="green" />
                <BigStatCard label="Resolution Rate" value={`${stats.resolutionRate}%`} icon="📈" color="teal" />
                <BigStatCard label="SLA Breached" value={stats.slaBreachedCount || 0} icon="⏰" color="yellow" />
                <BigStatCard label="Avg Sentiment" value={stats.avgSentiment} icon="🧠" color="purple" />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Category Breakdown Bar Chart */}
                <div className="glass-card p-6">
                    <h3 className="text-lg font-bold mb-1">Category Distribution</h3>
                    <p className="text-xs text-white/40 mb-6">Complaints by category</p>
                    <div className="space-y-4">
                        {Object.entries(categoryData).map(([cat, count], i) => (
                            <div key={cat} className="flex items-center gap-3">
                                <span className="text-sm text-white/60 w-24 shrink-0">{cat}</span>
                                <div className="flex-1 h-8 bg-white/5 rounded-lg overflow-hidden relative">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(count / maxCategoryValue) * 100}%` }}
                                        transition={{ duration: 0.8, delay: i * 0.1 }}
                                        className="h-full rounded-lg"
                                        style={{ background: `linear-gradient(90deg, ${categoryColors[cat]}80, ${categoryColors[cat]})` }}
                                    />
                                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-white/80">{count}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Severity Breakdown */}
                <div className="glass-card p-6">
                    <h3 className="text-lg font-bold mb-1">Severity Breakdown</h3>
                    <p className="text-xs text-white/40 mb-6">Issue severity analysis</p>
                    <div className="space-y-4">
                        {Object.entries(severityData).map(([sev, count], i) => (
                            <div key={sev} className="flex items-center gap-3">
                                <span className="text-sm text-white/60 w-24 shrink-0">{sev}</span>
                                <div className="flex-1 h-8 bg-white/5 rounded-lg overflow-hidden relative">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(count / maxSeverityValue) * 100}%` }}
                                        transition={{ duration: 0.8, delay: i * 0.1 }}
                                        className="h-full rounded-lg"
                                        style={{ background: `linear-gradient(90deg, ${severityColors[sev]}80, ${severityColors[sev]})` }}
                                    />
                                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-white/80">{count}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Donut Summary */}
                    <div className="mt-6 flex items-center justify-center">
                        <DonutChart data={severityData} colors={severityColors} />
                    </div>
                </div>
            </div>

            {/* Status Breakdown */}
            <div className="glass-card p-6 mb-8">
                <h3 className="text-lg font-bold mb-1">Status Overview</h3>
                <p className="text-xs text-white/40 mb-6">Current status distribution of all complaints</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(stats.statusBreakdown || {}).map(([status, count]) => {
                        const statusIcons = { 'Pending': '⏳', 'In Progress': '🔄', 'Resolved': '✅', 'Rejected': '❌' };
                        const pct = stats.totalComplaints ? ((count / stats.totalComplaints) * 100).toFixed(0) : 0;
                        return (
                            <div key={status} className="glass-card-light p-4 rounded-xl text-center">
                                <span className="text-2xl">{statusIcons[status]}</span>
                                <p className="text-2xl font-bold mt-2">{count}</p>
                                <p className="text-xs text-white/40 mt-1">{status}</p>
                                <div className="mt-2 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${pct}%` }}
                                        transition={{ duration: 1 }}
                                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                                    />
                                </div>
                                <p className="text-xs text-white/30 mt-1">{pct}%</p>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Recent Complaints */}
            <div className="glass-card overflow-hidden">
                <div className="p-6 border-b border-white/5">
                    <h3 className="text-lg font-bold">Recent Complaints</h3>
                </div>
                <div className="divide-y divide-white/5">
                    {complaints.slice(0, 5).map(c => (
                        <div key={c._id} className="px-6 py-4 flex items-center justify-between gap-4">
                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{c.title}</p>
                                <p className="text-xs text-white/40 mt-0.5">{c.user?.name || 'Unknown'} • {new Date(c.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div className="flex gap-2 shrink-0">
                                <StatusBadge status={c.status} />
                                <SeverityBadge severity={c.severity} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
};

/* ========== COMPLAINTS TAB ========== */
const ComplaintsTab = ({ complaints, updateStatus, updatingId }) => {
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');

    const filtered = complaints.filter(c => {
        const matchesFilter = filter === 'all' || c.status === filter || c.severity === filter || c.category === filter;
        const matchesSearch = !search || c.title.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-6">
                <input
                    type="text"
                    placeholder="Search complaints..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/25 text-sm w-64"
                />
                <select
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm"
                >
                    <option value="all">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                </select>
            </div>

            {/* Complaints Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full data-table">
                        <thead>
                            <tr>
                                <th>Complaint</th>
                                <th>Category</th>
                                <th>Department</th>
                                <th>Severity</th>
                                <th>SLA</th>
                                <th>Sentiment</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(c => (
                                <tr key={c._id}>
                                    <td>
                                        <div className="max-w-xs">
                                            <p className="font-medium text-white/90 truncate">{c.title}</p>
                                            <p className="text-xs text-white/40 truncate mt-0.5">{c.user?.name || 'Unknown'}</p>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="text-xs px-2.5 py-1 rounded-lg bg-white/5 text-white/60 font-medium">
                                            {c.category}
                                        </span>
                                    </td>
                                    <td className="text-xs text-white/60">{c.assignedDepartment || 'N/A'}</td>
                                    <td><SeverityBadge severity={c.severity} /></td>
                                    <td className="text-xs">
                                        {c.slaDueAt ? (
                                            <span className={new Date(c.slaDueAt) < new Date() && c.status !== 'Resolved' && c.status !== 'Rejected'
                                                ? 'text-red-400'
                                                : 'text-white/50'}>
                                                {new Date(c.slaDueAt).toLocaleDateString()}
                                            </span>
                                        ) : 'N/A'}
                                    </td>
                                    <td>
                                        <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${
                                            c.aiAnalysis?.sentimentLabel === 'Positive' ? 'sentiment-positive' :
                                            c.aiAnalysis?.sentimentLabel === 'Negative' ? 'sentiment-negative' : 'sentiment-neutral'
                                        }`}>
                                            {c.aiAnalysis?.sentimentLabel || 'N/A'}
                                        </span>
                                    </td>
                                    <td><StatusBadge status={c.status} /></td>
                                    <td className="text-xs text-white/40">{new Date(c.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <select
                                            value={c.status}
                                            onChange={e => updateStatus(c._id, e.target.value)}
                                            disabled={updatingId === c._id}
                                            className="px-2 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs disabled:opacity-50"
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Resolved">Resolved</option>
                                            <option value="Rejected">Rejected</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filtered.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-white/40">No complaints match your filters.</p>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

/* ========== INSIGHTS TAB ========== */
const InsightsTab = ({ insights }) => {
    const categoryIcons = { Road: '🛣️', Water: '💧', Electricity: '⚡', Garbage: '🗑️', Other: '📌' };
    const categoryGradients = {
        Road: 'from-blue-500/10 to-blue-500/5',
        Water: 'from-cyan-500/10 to-cyan-500/5',
        Electricity: 'from-amber-500/10 to-amber-500/5',
        Garbage: 'from-emerald-500/10 to-emerald-500/5',
        Other: 'from-purple-500/10 to-purple-500/5'
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">🤖</span>
                    <h2 className="text-xl font-bold">AI-Generated Policy Insights</h2>
                </div>
                <p className="text-white/40 text-sm">Automated policy recommendations based on complaint patterns and sentiment analysis</p>
            </div>

            {insights.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <p className="text-4xl mb-4">📊</p>
                    <p className="text-white/40">No insights available yet. Insights are generated when complaints exist.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {insights.map((insight, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className={`glass-card p-6 bg-gradient-to-r ${categoryGradients[insight.category] || 'from-white/5 to-white/0'}`}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <span className="text-3xl">{categoryIcons[insight.category] || '📌'}</span>
                                    <div>
                                        <h3 className="text-lg font-bold">{insight.category}</h3>
                                        <p className="text-xs text-white/40">{insight.count} active complaints</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <span className="text-xs px-3 py-1.5 rounded-lg bg-white/5 text-white/60 font-medium">
                                        Sentiment: {insight.avgSentiment}
                                    </span>
                                </div>
                            </div>

                            <div className="glass-card-light p-4 rounded-xl">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Policy Recommendation</span>
                                </div>
                                <p className="text-sm text-white/70 leading-relaxed">{insight.policyInsight}</p>
                            </div>

                            {/* Sentiment Gauge */}
                            <div className="mt-4 flex items-center gap-3">
                                <span className="text-xs text-white/40">Citizen Sentiment</span>
                                <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(parseFloat(insight.avgSentiment) || 0.5) * 100}%` }}
                                        transition={{ duration: 1, delay: 0.3 }}
                                        className={`h-full rounded-full ${
                                            parseFloat(insight.avgSentiment) < 0.4 ? 'bg-gradient-to-r from-red-500 to-orange-500' :
                                            parseFloat(insight.avgSentiment) < 0.6 ? 'bg-gradient-to-r from-yellow-500 to-amber-500' :
                                            'bg-gradient-to-r from-green-500 to-emerald-500'
                                        }`}
                                    />
                                </div>
                                <span className="text-xs text-white/60 font-medium">{((parseFloat(insight.avgSentiment) || 0.5) * 100).toFixed(0)}%</span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </motion.div>
    );
};

/* ========== USERS TAB ========== */
const UsersTab = ({ users, updateUserRole, currentUserId }) => {
    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold">User Management</h2>
                    <p className="text-white/40 text-sm">{users.length} registered users</p>
                </div>
            </div>

            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full data-table">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Joined</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u._id}>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                                {u.name?.charAt(0)?.toUpperCase()}
                                            </div>
                                            <span className="font-medium">{u.name}</span>
                                        </div>
                                    </td>
                                    <td className="text-white/60">{u.email}</td>
                                    <td>
                                        <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${
                                            u.role === 'Admin' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30' :
                                            u.role === 'SuperAdmin' ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30' :
                                            'bg-white/5 text-white/50'
                                        }`}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="text-xs text-white/40">
                                        {new Date(u.createdAt).toLocaleDateString()}
                                    </td>
                                    <td>
                                        {u._id !== currentUserId ? (
                                            <select
                                                value={u.role}
                                                onChange={e => updateUserRole(u._id, e.target.value)}
                                                className="px-2 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs"
                                            >
                                                <option value="Citizen">Citizen</option>
                                                <option value="Admin">Admin</option>
                                                <option value="SuperAdmin">SuperAdmin</option>
                                            </select>
                                        ) : (
                                            <span className="text-xs text-white/30">Current user</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </motion.div>
    );
};

/* ========== SHARED COMPONENTS ========== */
const BigStatCard = ({ label, value, icon, color }) => {
    const glowClasses = {
        yellow: 'glow-blue',
        blue: 'glow-blue',
        green: 'glow-teal',
        teal: 'glow-teal',
        purple: 'glow-purple'
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`glass-card p-5 stat-card ${glowClasses[color] || ''}`}
        >
            <span className="text-xl">{icon}</span>
            <p className="text-2xl font-bold mt-2">{value}</p>
            <p className="text-xs text-white/40 mt-1">{label}</p>
        </motion.div>
    );
};

const StatusBadge = ({ status }) => {
    const map = {
        'Pending': 'badge-pending',
        'In Progress': 'badge-progress',
        'Resolved': 'badge-resolved',
        'Rejected': 'badge-rejected'
    };
    return (
        <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${map[status] || 'badge-pending'}`}>
            {status}
        </span>
    );
};

const SeverityBadge = ({ severity }) => {
    const map = {
        'Critical': 'severity-critical',
        'High': 'severity-high',
        'Medium': 'severity-medium',
        'Low': 'severity-low'
    };
    return (
        <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${map[severity] || 'severity-low'}`}>
            {severity}
        </span>
    );
};

const DonutChart = ({ data, colors }) => {
    const total = Object.values(data).reduce((a, b) => a + b, 0);
    if (total === 0) return null;

    const size = 120;
    const strokeWidth = 14;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90">
                {Object.entries(data).map(([key, value]) => {
                    const pct = value / total;
                    const dash = pct * circumference;
                    const currentOffset = offset;
                    offset += dash;

                    return (
                        <circle
                            key={key}
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke={colors[key] || '#666'}
                            strokeWidth={strokeWidth}
                            strokeDasharray={`${dash} ${circumference - dash}`}
                            strokeDashoffset={-currentOffset}
                            strokeLinecap="round"
                            opacity={0.8}
                        />
                    );
                })}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-lg font-bold">{total}</p>
                    <p className="text-[10px] text-white/40">Total</p>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
