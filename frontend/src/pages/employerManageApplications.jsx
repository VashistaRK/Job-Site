import React, { useState, useEffect } from 'react';
import { applicationsAPI, jobsAPI, companiesAPI } from '../api/client';

const STATUS_CONFIG = {
  applied: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'New', border: 'border-blue-200' },
  reviewed: { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Reviewed', border: 'border-amber-200' },
  accepted: { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'Accepted', border: 'border-emerald-200' },
  rejected: { bg: 'bg-red-100', text: 'text-red-600', label: 'Rejected', border: 'border-red-200' },
};

function StatusPill({ status }) {
  const c = STATUS_CONFIG[status] || STATUS_CONFIG.applied;
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${c.bg} ${c.text} ${c.border}`}>
      {c.label}
    </span>
  );
}

export default function ManageApplications() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedJob, setSelectedJob] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [expandedApp, setExpandedApp] = useState(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [appsRes, jobsRes, companiesRes] = await Promise.all([
        applicationsAPI.getForEmployer(),
        jobsAPI.search({ limit: 100 }),
        companiesAPI.getMy()
      ]);
      const myCompanyIds = companiesRes.data.map(c => c.id);
      setApplications(appsRes.data);
      setJobs(jobsRes.data.filter(j => myCompanyIds.includes(j.company_id)));
    } catch (err) {
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (appId, newStatus) => {
    try {
      await applicationsAPI.updateStatus(appId, { status: newStatus });
      setSuccess(`Application marked as ${newStatus}`);
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update status');
      setTimeout(() => setError(''), 3000);
    }
  };

  const filtered = applications.filter(app => {
    if (selectedJob !== 'all' && app.job_id !== parseInt(selectedJob)) return false;
    if (selectedStatus !== 'all' && app.status !== selectedStatus) return false;
    return true;
  });

  const stats = {
    total: applications.length,
    applied: applications.filter(a => a.status === 'applied').length,
    reviewed: applications.filter(a => a.status === 'reviewed').length,
    accepted: applications.filter(a => a.status === 'accepted').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  };

  const selectCls = "w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white";

  if (loading) {
    return <div className="flex-center min-h-screen"><div className="spinner"></div></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 font-mulish">
      {/* Header */}
      <div className="bg-white">
        <div className="max-w-5xl mx-auto px-6 pt-12 pb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
            Applications
          </h1>
          <p className="text-gray-500 mt-2 text-sm">
            Review and manage candidates across your job listings.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {error && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</div>}
        {success && <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700">{success}</div>}

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { label: 'Total', value: stats.total },
            { label: 'New', value: stats.applied },
            { label: 'Reviewed', value: stats.reviewed },
            { label: 'Accepted', value: stats.accepted },
            { label: 'Rejected', value: stats.rejected },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="bg-white rounded-2xl px-5 py-6 shadow-sm hover:shadow-md transition"
            >
              <p className="text-2xl font-semibold text-gray-900">{value}</p>
              <p className="text-xs uppercase tracking-wide text-gray-400 mt-1">
                {label}
              </p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Filters</h3>
          <div className="bg-white rounded-3xl shadow-sm p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">
                  Job
                </label>
                <select
                  value={selectedJob}
                  onChange={(e) => setSelectedJob(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                >
                  <option value="all">All Jobs ({applications.length})</option>
                  {jobs.map(job => {
                    const count = applications.filter(a => a.job_id === job.id).length;
                    return (
                      <option key={job.id} value={job.id}>
                        {job.title} ({count})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">
                  Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                >
                  <option value="all">All Statuses ({applications.length})</option>
                  <option value="applied">New ({stats.applied})</option>
                  <option value="reviewed">Reviewed ({stats.reviewed})</option>
                  <option value="accepted">Accepted ({stats.accepted})</option>
                  <option value="rejected">Rejected ({stats.rejected})</option>
                </select>
              </div>
            </div>
          </div>
          {(selectedJob !== 'all' || selectedStatus !== 'all') && (
            <button
              onClick={() => { setSelectedJob('all'); setSelectedStatus('all'); }}
              className="mt-3 text-xs text-indigo-600 hover:underline font-medium"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Applications list */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center">
            <p className="text-4xl mb-3">📋</p>
            <h3 className="text-lg font-semibold text-gray-700 mb-1">No applications found</h3>
            <p className="text-sm text-gray-400">
              {selectedJob !== 'all' || selectedStatus !== 'all'
                ? 'Try adjusting your filters'
                : 'Applications will appear here when candidates apply to your jobs'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(app => {
              const job = jobs.find(j => j.id === app.job_id);
              const isExpanded = expandedApp === app.id;

              return (
                <div
                  key={app.id}
                  className="group bg-white rounded-3xl px-6 py-5 
             shadow-sm hover:shadow-md hover:-translate-y-0.5
             transition-all duration-200"
                >
                  {/* Card header */}
                  <div className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-base font-semibold text-gray-900">
                            {app.applicant_name || 'Candidate'}
                          </h3>
                          <StatusPill status={app.status} />
                        </div>

                        <p className="text-sm text-gray-600">
                          {job?.title || 'Unknown Position'}
                        </p>

                        <p className="text-xs text-gray-400">
                          {app.applicant_email || 'No email'} ·{" "}
                          {new Date(app.applied_at).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      </div>

                      <button
                        onClick={() => setExpandedApp(isExpanded ? null : app.id)}
                        className="text-sm font-medium text-gray-600 hover:text-gray-900 transition"
                      >
                        {isExpanded ? "Hide" : "Details"}
                      </button>
                    </div>
                  </div>

                  {/* Expanded section */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 px-5 pb-5 pt-4 bg-gray-50/50 space-y-4">
                      {app.cover_letter && (
                        <div>
                          <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Cover Letter</h4>
                          <div className="bg-white rounded-xl border border-gray-200 p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                            {app.cover_letter}
                          </div>
                        </div>
                      )}

                      {app.resume_file_url && (
                        <div>
                          <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Resume</h4>
                          <a
                            href={app.resume_file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 transition"
                          >
                            Download Resume ↓
                          </a>
                        </div>
                      )}

                      <div>
                        <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Update Status</h4>
                        <div className="flex flex-wrap gap-2">
                          {app.status !== 'reviewed' && (
                            <button
                              onClick={() => handleStatusUpdate(app.id, 'reviewed')}
                              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium transition"
                            >
                              Mark Reviewed
                            </button>
                          )}
                          {app.status !== 'accepted' && (
                            <button
                              onClick={() => handleStatusUpdate(app.id, 'accepted')}
                              className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-medium transition"
                            >
                              Accept
                            </button>
                          )}
                          {app.status !== 'rejected' && (
                            <button
                              onClick={() => handleStatusUpdate(app.id, 'rejected')}
                              className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-medium transition"
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
