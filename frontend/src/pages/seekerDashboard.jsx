import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationsAPI, companiesAPI, jobsAPI } from '../api/client';
import { format } from 'date-fns';
import {
  Search,
  ArrowUpRight,
  Clock,
  ChevronRight,
  Inbox,
} from 'lucide-react';

/* ─────────────────────────── Status Config ─────────────────────────── */
const STATUS_CONFIG = {
  applied: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
    label: 'Applied',
  },
  reviewed: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
    label: 'Reviewed',
  },
  accepted: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
    label: 'Accepted',
  },
  rejected: {
    bg: 'bg-red-50',
    text: 'text-red-600',
    border: 'border-red-200',
    dot: 'bg-red-500',
    label: 'Rejected',
  },
};

/* ─────────────────────────── Sub-components ─────────────────────────── */

const StatusPill = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || {
    bg: 'bg-gray-50',
    text: 'text-gray-600',
    border: 'border-gray-200',
    dot: 'bg-gray-400',
    label: status,
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide border ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

const StatCard = ({ label, value, emoji, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`
      group relative flex flex-col items-start rounded-2xl p-4 sm:p-5
      transition-all duration-300 cursor-pointer text-left w-full
      ${isActive
        ? 'bg-gray-900 text-white shadow-xl shadow-gray-900/15 ring-1 ring-gray-900'
        : 'bg-white text-gray-800 ring-1 ring-gray-200/80 hover:ring-gray-300 hover:shadow-lg hover:shadow-gray-200/40'
      }
    `}
  >
    <span className="text-lg mb-2 leading-none">{emoji}</span>
    <p
      className={`text-3xl sm:text-4xl font-black tracking-tight leading-none ${isActive ? 'text-white' : 'text-gray-900'
        }`}
    >
      {value}
    </p>
    <p
      className={`mt-1.5 text-[11px] font-bold uppercase tracking-widest ${isActive ? 'text-gray-400' : 'text-gray-400'
        }`}
    >
      {label}
    </p>
  </button>
);

const SkeletonCard = ({ i }) => (
  <div
    className="rounded-2xl bg-white ring-1 ring-gray-100 p-5 animate-pulse"
    style={{ animationDelay: `${i * 100}ms` }}
  >
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1 space-y-3">
        <div className="h-4 bg-gray-100 rounded-lg w-3/5" />
        <div className="h-3 bg-gray-50 rounded-lg w-2/5" />
        <div className="h-3 bg-gray-50 rounded-lg w-1/4" />
      </div>
      <div className="h-6 w-20 bg-gray-100 rounded-full shrink-0" />
    </div>
  </div>
);

const ApplicationCard = ({ app, index }) => (
  <div
    className="group rounded-2xl bg-white ring-1 ring-gray-200/80 p-4 sm:p-5
               hover:ring-gray-300 hover:shadow-lg hover:shadow-gray-200/40
               transition-all duration-300"
    style={{
      animationDelay: `${index * 50}ms`,
      animation: 'cardIn 0.4s ease-out both',
    }}
  >
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
      {/* Left — Job Info */}
      <div className="flex-1 min-w-0">
        <Link
          to={`/jobs/${app.job_id}`}
          className="inline-flex items-center gap-1 text-[15px] font-bold text-gray-900
                     hover:text-blue-600 transition-colors group/title"
        >
          <span className="truncate">{app.job_title}</span>
          <ArrowUpRight
            className="w-3.5 h-3.5 shrink-0 opacity-0 -translate-y-0.5
                       group-hover/title:opacity-100 group-hover/title:translate-y-0
                       transition-all duration-200"
          />
        </Link>

        <p className="mt-0.5 text-sm text-gray-500 truncate">{app.company_name}</p>

        <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-gray-400">
          <Clock className="w-3 h-3 shrink-0" />
          <span>{format(new Date(app.applied_at), 'MMM dd, yyyy')}</span>
        </div>
      </div>

      {/* Right — Status + CTA */}
      <div className="flex items-center sm:flex-col sm:items-end gap-3 sm:gap-2.5 shrink-0">
        <StatusPill status={app.status} />
        <Link
          to={`/jobs/${app.job_id}`}
          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold
                     text-gray-600 ring-1 ring-gray-200
                     hover:bg-gray-50 hover:ring-gray-300 hover:text-gray-800
                     transition-all duration-200"
        >
          Details
          <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  </div>
);

/* ─────────────────────────── Main Component ─────────────────────────── */

export default function SeekerDashboard() {
  const [applications, setApplications] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [appsRes, companiesRes, jobsRes] = await Promise.all([
        applicationsAPI.getMy(),
        companiesAPI.getAll(),
        jobsAPI.search({}),
      ]);
      setApplications(appsRes.data);
      setCompanies(companiesRes.data);
      setJobs(jobsRes.data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /* ── Derived state ── */
  const stats = {
    all: applications.length,
    applied: applications.filter((a) => a.status === 'applied').length,
    reviewed: applications.filter((a) => a.status === 'reviewed').length,
    accepted: applications.filter((a) => a.status === 'accepted').length,
    rejected: applications.filter((a) => a.status === 'rejected').length,
  };

  const filteredApplications = applications.filter((app) =>
    filterStatus === 'all' ? true : app.status === filterStatus
  );

  const filterTabs = [
    { key: 'all', label: 'All' },
    { key: 'applied', label: 'Applied' },
    { key: 'reviewed', label: 'Reviewed' },
    { key: 'accepted', label: 'Accepted' },
    { key: 'rejected', label: 'Rejected' },
  ];

  /* ── Render ── */
  return (
    <div className="min-h-screen bg-[#f8f8f7]">
      {/* Keyframes */}
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes cardIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes wave {
          0%, 100% { transform: rotate(0deg); }
          15%  { transform: rotate(14deg); }
          30%  { transform: rotate(-8deg); }
          40%  { transform: rotate(14deg); }
          50%  { transform: rotate(-4deg); }
          60%  { transform: rotate(10deg); }
          70%  { transform: rotate(0deg); }
        }
        .anim-fade-up { animation: fadeUp 0.5s ease-out both; }
      `}</style>

      {/* ─── Header ─── */}
      <header className="bg-white border-b border-gray-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 xl:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 anim-fade-up">
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-3">
                Dashboard
              </p>
              <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black text-gray-900 tracking-tight leading-[1.1]">
                Welcome back
                <span
                  className="inline-block ml-2 origin-[70%_70%]"
                  style={{ animation: 'wave 1.8s ease-in-out infinite' }}
                >
                  👋
                </span>
              </h1>
              <p className="mt-2 text-gray-400 text-sm sm:text-base max-w-lg">
                Track your applications and discover new opportunities
              </p>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl
                         bg-gray-900 text-white text-sm font-bold
                         hover:bg-gray-800 active:scale-[0.98]
                         shadow-lg shadow-gray-900/10
                         transition-all duration-200 self-start sm:self-auto shrink-0"
            >
              <Search className="w-4 h-4" />
              Browse Jobs
            </Link>
          </div>
        </div>
      </header>

      {/* ─── Main ─── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 xl:py-12 space-y-8">
        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 px-5 py-3.5 bg-red-50 border border-red-200 rounded-2xl text-sm text-red-600 font-semibold">
            <span className="shrink-0 w-2 h-2 rounded-full bg-red-500" />
            {error}
          </div>
        )}

        {/* ─── Stat Cards ─── */}
        <section className="anim-fade-up" style={{ animationDelay: '80ms' }}>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {filterTabs.map(({ key, label, emoji }) => (
              <StatCard
                key={key}
                label={label}
                value={stats[key]}
                emoji={emoji}
                isActive={filterStatus === key}
                onClick={() => setFilterStatus(key)}
              />
            ))}
          </div>
        </section>

        {/* ─── Applications List ─── */}
        <section className="anim-fade-up" style={{ animationDelay: '160ms' }}>
          {/* Section header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-lg font-black text-gray-900">
                {filterStatus === 'all'
                  ? 'All Applications'
                  : STATUS_CONFIG[filterStatus]?.label || filterStatus}
              </h2>
              <span className="text-sm font-semibold text-gray-300">
                {filteredApplications.length}
              </span>
            </div>

            {filterStatus !== 'all' && (
              <button
                onClick={() => setFilterStatus('all')}
                className="text-xs font-bold text-gray-400 hover:text-gray-600 transition-colors"
              >
                Clear filter
              </button>
            )}
          </div>

          {/* List content */}
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <SkeletonCard key={i} i={i} />
              ))}
            </div>
          ) : filteredApplications.length === 0 ? (
            /* ── Empty State ── */
            <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-white/60 py-16 sm:py-20 px-6 text-center">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-5">
                <Inbox className="w-7 h-7 text-gray-400" />
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-1">
                {filterStatus === 'all'
                  ? 'No applications yet'
                  : `No ${filterStatus} applications`}
              </h3>
              <p className="text-sm text-gray-400 mb-7 max-w-xs mx-auto leading-relaxed">
                {filterStatus === 'all'
                  ? 'Start exploring open positions and submit your first application.'
                  : `You don't have any applications with "${filterStatus}" status right now.`}
              </p>
              {filterStatus === 'all' ? (
                <Link
                  to="/"
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl
                             bg-gray-900 text-white text-sm font-bold
                             hover:bg-gray-800 active:scale-[0.98]
                             shadow-lg shadow-gray-900/10 transition-all duration-200"
                >
                  <Search className="w-4 h-4" />
                  Browse Jobs
                </Link>
              ) : (
                <button
                  onClick={() => setFilterStatus('all')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl
                             text-sm font-bold text-gray-600
                             ring-1 ring-gray-200 hover:ring-gray-300 hover:bg-white
                             transition-all duration-200"
                >
                  View all applications
                </button>
              )}
            </div>
          ) : (
            /* ── Application Cards ── */
            <div className="space-y-2.5">
              {filteredApplications.map((app, index) => (
                <ApplicationCard key={app.id} app={app} index={index} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}