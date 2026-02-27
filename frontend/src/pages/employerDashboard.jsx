import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { companiesAPI, jobsAPI, applicationsAPI } from '../api/client';

export default function EmployerDashboard() {
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [cRes, jRes, aRes] = await Promise.all([
        companiesAPI.getMy(),
        jobsAPI.search({ limit: 50 }),
        applicationsAPI.getForEmployer()
      ]);
      setCompanies(cRes.data);
      setJobs(jRes.data);
      setApplications(aRes.data);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { label: 'Managed Companies', value: companies.length },
    { label: 'Total Jobs Posted', value: jobs.length },
    { label: 'Active Openings', value: jobs.filter(j => j.status === 'open').length },
    { label: 'Total Applications', value: applications.length },
    { label: 'Pending Reviews', value: applications.filter(a => a.status === 'applied').length },
  ];

  return (
    <div className="min-h-screen bg-gray-50 font-mulish max-w-7xl mx-auto">

      {/* Main */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

        {/* Hero */}
        <div className="bg-linear-to-br from-slate-900 via-slate-800 to-slate-700 text-white rounded-2xl sm:rounded-3xl p-6 sm:p-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-10">
          <div>
            <span className="inline-block text-xs font-bold bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full mb-4">
              Employer Console
            </span>
            <h1 className="text-3xl font-extrabold mb-2">Welcome back 👋</h1>
            <p className="text-slate-300 text-sm mb-6">
              Your hiring pipeline is active and growing.
            </p>
            <div className="flex gap-3">
              <Link
                to="/employer/post-job"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-bold"
              >
                + Post a New Job
              </Link>
              <Link
                to="/employer/applications"
                className="px-5 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm font-bold"
              >
                View Applications
              </Link>
            </div>
          </div>
          <div className="hidden md:block opacity-20 text-8xl">📋</div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-5 mb-6 sm:mb-10">
          {stats.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-6">
              <p className="text-2xl font-extrabold text-gray-900">{loading ? '—' : s.value}</p>
              <p className="text-xs uppercase text-gray-500 mt-1 font-semibold">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mb-10">
          <h2 className="text-lg font-extrabold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Action to="/employer/post-job" title="Post a New Job" desc="Create and publish a job listing" icon="✏️" />
            <Action to="/employer/companies" title="Add Company Profile" desc="Manage your brand presence" icon="🏢" />
            <Action to="/employer/applications" title="Review Applications" desc="Process incoming candidates" icon="📄" />
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Recent Jobs */}
          <div className="lg:col-span-2 bg-white rounded-2xl border p-4 sm:p-6">
            <h3 className="font-bold mb-4">Recent Job Performance</h3>
            <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-gray-400 text-xs uppercase">
                <tr>
                  <th className="text-left py-2">Role</th>
                  <th className="text-right py-2">Applications</th>
                  <th className="text-center py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {jobs.slice(0, 4).map(job => (
                  <tr key={job.id} className="border-t">
                    <td className="py-3 font-medium">{job.title}</td>
                    <td className="text-right">{applications.filter(a => a.job_id === job.id).length}</td>
                    <td className="text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${job.status === 'open'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-gray-100 text-gray-500'
                        }`}>
                        {job.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>

          {/* Pending */}
          <div className="bg-white rounded-2xl border p-6 text-center">
            <div className="text-4xl mb-3">⏳</div>
            <h3 className="font-bold mb-1">Pending Approvals</h3>
            <p className="text-sm text-gray-500 mb-6">
              Company verification in progress
            </p>
            <button className="px-5 py-2 border rounded-lg text-sm font-semibold hover:bg-gray-50">
              Check Status
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}

function Action({ to, title, desc, icon }) {
  return (
    <Link to={to} className="bg-white rounded-2xl p-6 hover:shadow-md transition">
      <div className="text-3xl mb-4">{icon}</div>
      <h3 className="font-bold mb-1">{title}</h3>
      <p className="text-sm text-gray-500">{desc}</p>
    </Link>
  );
}