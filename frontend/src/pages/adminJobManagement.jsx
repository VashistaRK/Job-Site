import { useState, useEffect } from 'react';
import { adminAPI, jobsAPI, companiesAPI } from '../api/client';
import { useNavigate } from 'react-router-dom';

const selectCls = "px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white";

const TYPE_LABELS = { full_time: 'Full Time', part_time: 'Part Time', contract: 'Contract', internship: 'Internship' };

export default function AdminJobManagement() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filters, setFilters] = useState({ search: '', job_status: '', company_id: '' });
  const [page, setPage] = useState(1);
  const [limit] = useState(20);

  useEffect(() => { fetchJobs(); }, [filters, page]);
  useEffect(() => { fetchCompanies(); }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = {
        skip: (page - 1) * limit,
        limit,
        ...(filters.search && { search: filters.search }),
        ...(filters.job_status && { job_status: filters.job_status }),
        ...(filters.company_id && { company_id: parseInt(filters.company_id) }),
      };
      const res = await adminAPI.getJobs(params);
      setJobs(res.data);
    } catch {
      setError('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const res = await companiesAPI.getAll({ limit: 200 });
      setCompanies(res.data);
    } catch { /* ignore */ }
  };

  const handleStatusToggle = async (jobId, currentStatus) => {
    const newStatus = currentStatus === 'open' ? 'closed' : 'open';
    try {
      await jobsAPI.update(jobId, { status: newStatus });
      setSuccess(`Job ${newStatus === 'open' ? 'reopened' : 'closed'} successfully`);
      fetchJobs();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update job status');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDelete = async (jobId, jobTitle) => {
    if (!window.confirm(`Permanently delete "${jobTitle}"?\n\nThis will also delete all applications for this job.`)) return;
    try {
      await jobsAPI.delete(jobId);
      setSuccess('Job deleted successfully');
      fetchJobs();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete job');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ search: '', job_status: '', company_id: '' });
    setPage(1);
  };

  const hasFilters = filters.search || filters.job_status || filters.company_id;

  const formatSalary = (min, max) => {
    const fmt = (n) => Number(n).toLocaleString('en-IN');
    if (min && max) return `₹${fmt(min)} – ₹${fmt(max)}`;
    if (min) return `From ₹${fmt(min)}`;
    if (max) return `Up to ₹${fmt(max)}`;
    return '—';
  };

  return (
    <div className="min-h-screen bg-gray-50 font-mulish">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Job Management</h1>
            <p className="text-gray-500 mt-1 text-sm">
              View, moderate, and manage all job listings across the platform
            </p>
          </div>

          <button
            onClick={() => navigate('/employer/post-job')}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition shadow-sm shrink-0 self-start sm:self-auto"
          >
            + Post New Job
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {error && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</div>}
        {success && <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700">{success}</div>}

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Filters</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Search</label>
              <input
                type="text" name="search" value={filters.search} onChange={handleFilterChange}
                placeholder="Search by job title..."
                className={`w-full ${selectCls}`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
              <select name="job_status" value={filters.job_status} onChange={handleFilterChange} className={`w-full ${selectCls}`}>
                <option value="">All Statuses</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Company</label>
              <select name="company_id" value={filters.company_id} onChange={handleFilterChange} className={`w-full ${selectCls}`}>
                <option value="">All Companies</option>
                {companies.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          {hasFilters && (
            <button onClick={clearFilters} className="mt-3 text-xs text-indigo-600 hover:underline font-medium">
              Clear filters
            </button>
          )}
        </div>

        {/* Count */}
        <p className="text-sm text-gray-500">
          Showing <strong>{jobs.length}</strong> job{jobs.length !== 1 ? 's' : ''}
        </p>

        {/* Table */}
        {loading ? (
          <div className="flex-center min-h-48"><div className="spinner"></div></div>
        ) : jobs.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center">
            <p className="text-4xl mb-3">💼</p>
            <h3 className="text-lg font-semibold text-gray-700 mb-1">No jobs found</h3>
            <p className="text-sm text-gray-400">
              {hasFilters ? 'Try adjusting your filters' : 'No jobs have been posted yet'}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b-2 border-gray-100">
                    <th className="px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide text-left">ID</th>
                    <th className="px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide text-left">Title</th>
                    <th className="px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide text-left">Company</th>
                    <th className="px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide text-left">Location</th>
                    <th className="px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide text-center">Type</th>
                    <th className="px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide text-right">Salary</th>
                    <th className="px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide text-center">Status</th>
                    <th className="px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide text-center">Posted</th>
                    <th className="px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {jobs.map((job, i) => (
                    <tr key={job.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                      <td className="px-5 py-3.5 text-sm text-gray-400">#{job.id}</td>
                      <td className="px-5 py-3.5 text-sm font-medium text-gray-900 max-w-48 truncate">{job.title}</td>
                      <td className="px-5 py-3.5 text-sm text-gray-600">{job.company?.name || '—'}</td>
                      <td className="px-5 py-3.5 text-sm text-gray-500">{job.location || '—'}</td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium">
                          {TYPE_LABELS[job.employment_type] || job.employment_type}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-600 text-right whitespace-nowrap">
                        {formatSalary(job.salary_min, job.salary_max)}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          onClick={() => handleStatusToggle(job.id, job.status)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition ${job.status === 'open'
                              ? 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200'
                              : 'bg-red-100 text-red-600 border-red-200 hover:bg-red-200'
                            }`}
                        >
                          {job.status === 'open' ? 'Open' : 'Closed'}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-500 text-center whitespace-nowrap">
                        {new Date(job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          onClick={() => handleDelete(job.id, job.title)}
                          className="px-3 py-1.5 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {!loading && jobs.length >= limit && (
          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition ${page === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
            >
              ← Previous
            </button>
            <span className="text-sm font-semibold text-gray-600">Page {page}</span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={jobs.length < limit}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition ${jobs.length < limit
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
