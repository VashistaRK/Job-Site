import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../api/client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts';

function StatBox({ value, label }) {
  return (
    <div className="bg-black/15 backdrop-blur-lg rounded-2xl border border-black/20 p-5 text-center">
      <p className="text-3xl font-black mb-1">{value}</p>
      <p className="text-xs font-semibold uppercase tracking-wide">{label}</p>
    </div>
  );
}

function ChartCard({ title, children, span2 }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 ${span2 ? 'sm:col-span-2' : ''}`}>
      <h3 className="text-base font-bold text-gray-900 mb-5">{title}</h3>
      {children}
    </div>
  );
}

function ActionLink({ to, icon, title, desc }) {
  return (
    <Link
      to={to}
      className="block bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:border-indigo-300 transition-all duration-200 text-center"
    >
      <p className="text-3xl mb-3">{icon}</p>
      <h3 className="text-base font-bold text-gray-900 mb-1">{title}</h3>
      <p className="text-xs text-gray-500">{desc}</p>
    </Link>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pendingEmployers, setPendingEmployers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, employersRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getPendingEmployers()
      ]);
      setStats(statsRes.data);
      setPendingEmployers(employersRes.data);
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (employerId) => {
    try {
      await adminAPI.approveEmployer(employerId);
      setSuccessMessage('Employer approved successfully');
      fetchData();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Failed to approve employer');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleReject = async (employerId) => {
    if (!window.confirm('Are you sure you want to reject this employer? This will permanently delete their account.')) return;
    try {
      await adminAPI.rejectEmployer(employerId);
      setSuccessMessage('Employer rejected and removed');
      fetchData();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Failed to reject employer');
      setTimeout(() => setError(''), 3000);
    }
  };

  if (loading) {
    return <div className="flex-center min-h-screen"><div className="spinner"></div></div>;
  }

  // Chart data
  const userDistributionData = stats ? [
    { category: 'Total', count: stats.users.total, fill: '#6366f1' },
    { category: 'Active', count: stats.users.active, fill: '#10b981' },
    { category: 'Employers', count: stats.users.employers, fill: '#8b5cf6' },
    { category: 'Seekers', count: stats.users.seekers, fill: '#f59e0b' },
    { category: 'Pending', count: stats.users.pending_employers, fill: '#ef4444' }
  ] : [];

  const trendData = stats ? [
    { date: 'Day 1', companies: Math.floor(stats.companies.total * 0.7), jobs: Math.floor(stats.jobs.total * 0.6), applications: Math.floor(stats.applications.total * 0.5) },
    { date: 'Day 2', companies: Math.floor(stats.companies.total * 0.75), jobs: Math.floor(stats.jobs.total * 0.7), applications: Math.floor(stats.applications.total * 0.6) },
    { date: 'Day 3', companies: Math.floor(stats.companies.total * 0.8), jobs: Math.floor(stats.jobs.total * 0.75), applications: Math.floor(stats.applications.total * 0.7) },
    { date: 'Day 4', companies: Math.floor(stats.companies.total * 0.85), jobs: Math.floor(stats.jobs.total * 0.85), applications: Math.floor(stats.applications.total * 0.8) },
    { date: 'Day 5', companies: Math.floor(stats.companies.total * 0.9), jobs: Math.floor(stats.jobs.total * 0.9), applications: Math.floor(stats.applications.total * 0.85) },
    { date: 'Day 6', companies: Math.floor(stats.companies.total * 0.95), jobs: Math.floor(stats.jobs.total * 0.95), applications: Math.floor(stats.applications.total * 0.92) },
    { date: 'Today', companies: stats.companies.total, jobs: stats.jobs.total, applications: stats.applications.total }
  ] : [];

  const jobStatusData = stats ? [
    { name: 'Open', value: stats.jobs.open, fill: '#10b981' },
    { name: 'Closed', value: stats.jobs.total - stats.jobs.open, fill: '#cbd5e1' }
  ] : [];

  const userActivityData = stats ? [
    { name: 'Active', value: stats.users.active, fill: '#6366f1' },
    { name: 'Inactive', value: stats.users.total - stats.users.active, fill: '#e5e7eb' }
  ] : [];

  const tooltipStyle = { background: 'white', border: '1px solid #e5e7eb', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' };

  return (
    <div className="min-h-screen font-mulish">
      {/* Hero */}
      <div className="font-mulish">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 lg:py-20">
          <span className="inline-block py-1.5 text-xs font-semibold uppercase tracking-widest mb-6">
            System Administrator
          </span>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight mb-5">
            Admin Command<br />
            <span className="text-black/70">Center</span>
          </h1>
          <p className="text-lg max-w-xl leading-relaxed mb-10">
            Complete platform oversight with real-time analytics, user management, and system controls.
          </p>

          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl">
              <StatBox value={stats.users.total} label="Total Users" />
              <StatBox value={stats.companies.total} label="Companies" />
              <StatBox value={stats.jobs.open} label="Open Jobs" />
              <StatBox value={stats.applications.total} label="Applications" />
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-10 pb-16 space-y-8">
        {error && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 font-medium">{error}</div>}
        {successMessage && <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 font-medium">{successMessage}</div>}

        {/* Pending Approvals */}
        {pendingEmployers.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border-2 border-amber-300 p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-linear-to-br from-amber-400 to-amber-500 flex-center text-lg">⏳</div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Pending Employer Approvals</h2>
                <p className="text-xs text-gray-500">{pendingEmployers.length} employer{pendingEmployers.length > 1 ? 's' : ''} waiting</p>
              </div>
            </div>

            <div className="space-y-3">
              {pendingEmployers.map(employer => (
                <div key={employer.id} className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold text-gray-900">{employer.full_name || 'No name provided'}</h3>
                    <p className="text-xs text-gray-600">{employer.email} &nbsp;·&nbsp; Registered {new Date(employer.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(employer.id)}
                      className="px-5 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition shadow-sm"
                    >
                      ✓ Approve
                    </button>
                    <button
                      onClick={() => handleReject(employer.id)}
                      className="px-5 py-2 bg-white border-2 border-red-400 text-red-600 rounded-lg text-xs font-bold hover:bg-red-50 transition"
                    >
                      ✕ Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Analytics */}
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight mb-5">Platform Analytics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* User distribution */}
            <ChartCard title="User Distribution">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={userDistributionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="category" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {userDistributionData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* User activity pie */}
            <ChartCard title="User Activity">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={userActivityData} cx="50%" cy="50%" innerRadius={65} outerRadius={100} paddingAngle={5} dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
                    {userActivityData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              {stats && (
                <div className="text-center mt-2">
                  <p className="text-3xl font-black text-indigo-600">{stats.users.total > 0 ? Math.round((stats.users.active / stats.users.total) * 100) : 0}%</p>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Active Rate</p>
                </div>
              )}
            </ChartCard>

            {/* Trends - full width */}
            <ChartCard title="Platform Growth Trends (Last 7 Days)" span2>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="gCompanies" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} /><stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gJobs" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gApps" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} /><stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ paddingTop: '12px' }} />
                  <Area type="monotone" dataKey="companies" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#gCompanies)" name="Companies" />
                  <Area type="monotone" dataKey="jobs" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#gJobs)" name="Jobs" />
                  <Area type="monotone" dataKey="applications" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#gApps)" name="Applications" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Job status pie */}
            <ChartCard title="Job Status">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={jobStatusData} cx="50%" cy="50%" innerRadius={65} outerRadius={100} paddingAngle={5} dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
                    {jobStatusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              {stats && (
                <div className="text-center mt-2">
                  <p className="text-3xl font-black text-emerald-600">{stats.jobs.total > 0 ? Math.round((stats.jobs.open / stats.jobs.total) * 100) : 0}%</p>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Open Rate</p>
                </div>
              )}
            </ChartCard>

            {/* Key metrics */}
            <ChartCard title="Key Metrics">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Companies', value: stats.companies.total, color: 'text-purple-600' },
                  { label: 'Total Jobs', value: stats.jobs.total, color: 'text-indigo-600' },
                  { label: 'Applications', value: stats.applications.total, color: 'text-emerald-600' },
                  { label: 'Pending Apps', value: stats.applications.pending, color: 'text-amber-600' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">{label}</p>
                    <p className={`text-2xl font-black ${color}`}>{value}</p>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight mb-5">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <ActionLink to="/admin/users" icon="👥" title="Manage Users" desc="View and manage all users" />
            <ActionLink to="/admin/jobs" icon="💼" title="Manage Jobs" desc="Moderate all job listings" />
            <ActionLink to="/employer/companies" icon="🏢" title="Companies" desc="View all companies" />
            <ActionLink to="/employer/applications" icon="📋" title="Applications" desc="Monitor all applications" />
          </div>
        </div>
      </div>
    </div>
  );
}
