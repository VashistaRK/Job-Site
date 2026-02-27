import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { companiesAPI, jobsAPI } from '../api/client';

const inputCls = "w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition";
const labelCls = "block text-sm font-medium text-gray-700 mb-1";

export default function PostJob() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    role: '',
    location: '',
    employment_type: 'full_time',
    salary_min: '',
    salary_max: '',
    required_skills: '',
    company_id: '',
  });

  const [responsibilities, setResponsibilities] = useState(['']);
  const [requirements, setRequirements] = useState(['']);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [companiesRes, jobsRes] = await Promise.all([
        companiesAPI.getMy(),
        jobsAPI.search({ limit: 100 })
      ]);
      setCompanies(companiesRes.data);
      if (companiesRes.data.length > 0) {
        setFormData(prev => ({ ...prev, company_id: companiesRes.data[0].id }));
      }
      const myCompanyIds = companiesRes.data.map(c => c.id);
      setMyJobs(jobsRes.data.filter(job => myCompanyIds.includes(job.company_id)));
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  /* ---- Dynamic list helpers ---- */
  const addListItem = (setter) => setter(prev => [...prev, '']);
  const removeListItem = (setter, index) => setter(prev => prev.filter((_, i) => i !== index));
  const updateListItem = (setter, index, value) =>
    setter(prev => prev.map((item, i) => (i === index ? value : item)));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setSubmitting(true);

    if (!formData.company_id) { setError('Please select a company'); setSubmitting(false); return; }

    try {
      const cleanList = (arr) => arr.map(s => s.trim()).filter(Boolean);

      const jobData = {
        title: formData.title,
        description: formData.description,
        role: formData.role || null,
        responsibilities: cleanList(responsibilities).length > 0 ? cleanList(responsibilities) : null,
        requirements: cleanList(requirements).length > 0 ? cleanList(requirements) : null,
        location: formData.location || null,
        employment_type: formData.employment_type,
        salary_min: formData.salary_min ? parseFloat(formData.salary_min) : null,
        salary_max: formData.salary_max ? parseFloat(formData.salary_max) : null,
        required_skills: formData.required_skills || null,
        company_id: parseInt(formData.company_id),
      };

      await jobsAPI.create(jobData);
      setSuccess('Job posted successfully! Redirecting...');

      // Reset form
      setFormData({
        title: '', description: '', role: '', location: '', employment_type: 'full_time',
        salary_min: '', salary_max: '', required_skills: '',
        company_id: companies.length > 0 ? companies[0].id : ''
      });
      setResponsibilities(['']);
      setRequirements(['']);

      fetchData();
      setTimeout(() => navigate('/employer/applications'), 2000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to post job');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJobStatusToggle = async (jobId, currentStatus) => {
    try {
      await jobsAPI.update(jobId, { status: currentStatus === 'open' ? 'closed' : 'open' });
      fetchData();
    } catch { setError('Failed to update job status'); }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job? This will also delete all applications.')) return;
    try {
      await jobsAPI.delete(jobId);
      fetchData();
    } catch { setError('Failed to delete job'); }
  };

  if (loading) {
    return <div className="flex-center min-h-screen"><div className="spinner"></div></div>;
  }

  if (companies.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex-center font-mulish">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-blue-100 flex-center mx-auto mb-5 text-4xl">🏢</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Company Found</h3>
          <p className="text-sm text-gray-500 mb-6">You need to create a company before posting jobs</p>
          <button
            onClick={() => navigate('/employer/companies')}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
          >
            Create Company
          </button>
        </div>
      </div>
    );
  }

  /* ---- Reusable dynamic-list renderer ---- */
  const renderListInputs = (label, items, setter, placeholder) => (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex gap-2">
            <input
              type="text"
              value={item}
              onChange={(e) => updateListItem(setter, idx, e.target.value)}
              placeholder={placeholder}
              className={inputCls}
            />
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => removeListItem(setter, idx)}
                className="shrink-0 p-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                title="Remove"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => addListItem(setter)}
        className="mt-2 flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 transition"
      >
        <Plus size={14} /> Add another
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-mulish">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Post a New Job</h1>
          <p className="text-gray-500 mt-1 text-sm">Fill in the details below to create a complete job listing</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {error && (
          <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</div>
        )}
        {success && (
          <div className="mb-5 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700">{success}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ========== FORM ========== */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* ---- Basic Info Section ---- */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <h2 className="text-xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">Basic Information</h2>
                <div className="space-y-5">
                  {/* Company */}
                  <div>
                    <label className={labelCls}>Company <span className="text-red-500">*</span></label>
                    <select
                      value={formData.company_id}
                      onChange={(e) => handleChange('company_id', e.target.value)}
                      required className={inputCls}
                    >
                      {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>

                  {/* Title */}
                  <div>
                    <label className={labelCls}>Job Title <span className="text-red-500">*</span></label>
                    <input
                      type="text" value={formData.title}
                      onChange={(e) => handleChange('title', e.target.value)}
                      placeholder="e.g., Senior Software Engineer" required className={inputCls}
                    />
                  </div>

                  {/* Location & Employment Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Location <span className="text-red-500">*</span></label>
                      <input
                        type="text" value={formData.location}
                        onChange={(e) => handleChange('location', e.target.value)}
                        placeholder="e.g., Mumbai, India" required className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Employment Type <span className="text-red-500">*</span></label>
                      <select
                        value={formData.employment_type}
                        onChange={(e) => handleChange('employment_type', e.target.value)}
                        required className={inputCls}
                      >
                        <option value="full_time">Full Time</option>
                        <option value="part_time">Part Time</option>
                        <option value="contract">Contract</option>
                        <option value="internship">Internship</option>
                      </select>
                    </div>
                  </div>

                  {/* Salary */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Min Salary (₹)</label>
                      <input
                        type="number" value={formData.salary_min}
                        onChange={(e) => handleChange('salary_min', e.target.value)}
                        placeholder="e.g., 500000" min="0" step="10000" className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Max Salary (₹)</label>
                      <input
                        type="number" value={formData.salary_max}
                        onChange={(e) => handleChange('salary_max', e.target.value)}
                        placeholder="e.g., 800000" min="0" step="10000" className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* ---- Role & Description Section ---- */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <h2 className="text-xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">Role Details</h2>
                <div className="space-y-5">
                  {/* Role Summary */}
                  <div>
                    <label className={labelCls}>Role Summary</label>
                    <textarea
                      value={formData.role}
                      onChange={(e) => handleChange('role', e.target.value)}
                      placeholder="Brief overview of what this role involves (shown as 'The Role' on the job page)"
                      rows={3} className={`${inputCls} resize-y`}
                    />
                    <p className="text-xs text-gray-400 mt-1">Displayed under "The Role" heading</p>
                  </div>

                  {/* Description */}
                  <div>
                    <label className={labelCls}>Full Description <span className="text-red-500">*</span></label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => handleChange('description', e.target.value)}
                      placeholder="Detailed job description. You can use **bold** for headings and - for bullet points."
                      rows={6} required className={`${inputCls} resize-y`}
                    />
                    <p className="text-xs text-gray-400 mt-1">Supports basic formatting: **bold headings**, - bullet points</p>
                  </div>
                </div>
              </div>

              {/* ---- Responsibilities & Requirements Section ---- */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <h2 className="text-xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">Responsibilities & Requirements</h2>
                <div className="space-y-6">
                  {/* Responsibilities */}
                  {renderListInputs(
                    'Responsibilities (What they\'ll do)',
                    responsibilities,
                    setResponsibilities,
                    'e.g., Lead design initiatives for core product features'
                  )}

                  {/* Requirements */}
                  {renderListInputs(
                    'Requirements (What they need)',
                    requirements,
                    setRequirements,
                    'e.g., 5+ years of product design experience'
                  )}
                </div>
              </div>

              {/* ---- Skills Section ---- */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <h2 className="text-xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">Skills & Tags</h2>
                <div>
                  <label className={labelCls}>Required Skills</label>
                  <textarea
                    value={formData.required_skills}
                    onChange={(e) => handleChange('required_skills', e.target.value)}
                    placeholder="e.g., JavaScript, React, Node.js (comma-separated)"
                    rows={3} className={`${inputCls} resize-y`}
                  />
                  <p className="text-xs text-gray-400 mt-1">Comma-separated. Used for search filtering.</p>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit" disabled={submitting}
                className={`w-full py-3.5 rounded-xl text-sm font-semibold transition ${
                  submitting ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                {submitting ? 'Posting...' : 'Post Job →'}
              </button>
            </form>
          </div>

          {/* ========== MY JOBS SIDEBAR ========== */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              My Posted Jobs <span className="text-gray-400 font-normal text-sm">({myJobs.length})</span>
            </h2>

            {myJobs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-8 text-center">
                <p className="text-3xl mb-2">💼</p>
                <p className="text-sm text-gray-500">No jobs posted yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {myJobs.map(job => (
                  <div key={job.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-gray-900 leading-snug">{job.title}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold shrink-0 ${
                        job.status === 'open' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                      }`}>
                        {job.status === 'open' ? 'Open' : 'Closed'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mb-3">{job.location}</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleJobStatusToggle(job.id, job.status)}
                        className={`flex-1 py-1.5 text-xs rounded-lg font-medium transition ${
                          job.status === 'open'
                            ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {job.status === 'open' ? 'Close' : 'Reopen'}
                      </button>
                      <button
                        onClick={() => handleDeleteJob(job.id)}
                        className="flex-1 py-1.5 text-xs rounded-lg font-medium bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
