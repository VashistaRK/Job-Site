import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { jobsAPI } from "../api/client";
import { format } from "date-fns";

const JOB_COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];

const getJobBgColor = (index) => JOB_COLORS[index % JOB_COLORS.length];

const getEmploymentTypeBadgeClass = (type) => {
    switch (type) {
        case 'full_time': return 'bg-blue-100 text-blue-700';
        case 'part_time': return 'bg-purple-100 text-purple-700';
        case 'contract': return 'bg-orange-100 text-orange-700';
        case 'internship': return 'bg-green-100 text-green-700';
        default: return 'bg-gray-100 text-gray-700';
    }
};

const formatEmploymentType = (type) =>
    type?.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()) ?? 'N/A';

const formatSalary = (min, max) => {
    if (min && max) return `$${Number(min).toLocaleString()} – $${Number(max).toLocaleString()}`;
    if (min) return `From $${Number(min).toLocaleString()}`;
    if (max) return `Up to $${Number(max).toLocaleString()}`;
    return 'Competitive';
};

export default function HomePage() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchKeyword, setSearchKeyword] = useState("");
    const [searchLocation, setSearchLocation] = useState("");

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const jobsResponse = await jobsAPI.search({ limit: 10 });
            setJobs(jobsResponse.data);
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        const params = {};
        if (searchKeyword) params.search = searchKeyword;
        if (searchLocation) params.location = searchLocation;

        jobsAPI
            .search(params)
            .then((response) => {
                setJobs(response.data);
            })
            .catch((error) => {
                console.error("Error searching jobs:", error);
            });
    };

    return (
        <div className="min-h-screen bg-zinc-100">
            {/* Hero Section - Minimal SaaS Design */}
            <section className=" border-b border-gray-200 font-mulish">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-24">
                    {/* Content Wrapper */}
                    <div className="space-y-8 lg:space-y-10">
                        {/* Headline */}
                        <div className="max-w-4xl leading-tight tracking-tight">
                            <h1 className="text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-black leading-tight tracking-tight">
                                Find your next opportunity. Build your future.
                            </h1>
                        </div>

                        {/* Subheading */}
                        <div className="max-w-2xl">
                            <p className="text-lg lg:text-xl text-gray-500 font-normal leading-relaxed">
                                Connect with leading companies, discover roles that match your
                                skills, and accelerate your career growth. Everything you need
                                in one modern platform.
                            </p>
                        </div>

                        {/* Search Box */}
                        <div className="pt-4">
                            <div className="rounded-2xl p-2.5 max-w-3xl shadow-lg border border-gray-200">
                                <form
                                    onSubmit={handleSearch}
                                    className="flex flex-col sm:flex-row gap-2.5 w-full"
                                >
                                    <div className="flex-1 flex items-center gap-3 px-5 py-4 bg-gray-50 rounded-xl border border-gray-200 transition-all duration-300 hover:border-gray-300 focus-within:border-black">
                                        <svg
                                            width="20"
                                            height="20"
                                            viewBox="0 0 20 20"
                                            fill="none"
                                            className="shrink-0"
                                        >
                                            <path
                                                d="M17.5 17.5L14.5834 14.5833M16.6667 9.58333C16.6667 13.4954 13.4954 16.6667 9.58333 16.6667C5.67132 16.6667 2.5 13.4954 2.5 9.58333C2.5 5.67132 5.67132 2.5 9.58333 2.5C13.4954 2.5 16.6667 5.67132 16.6667 9.58333Z"
                                                stroke="#6b7280"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                        <input
                                            type="text"
                                            placeholder="Job title, skills, or company"
                                            value={searchKeyword}
                                            onChange={(e) => setSearchKeyword(e.target.value)}
                                            className="border-none outline-none bg-transparent text-base text-gray-900 w-full font-medium"
                                        />
                                    </div>

                                    <div className="flex-1 flex items-center gap-3 px-5 py-4 bg-gray-50 rounded-xl border border-gray-200 transition-all duration-300 hover:border-gray-300 focus-within:border-black">
                                        <svg
                                            width="20"
                                            height="20"
                                            viewBox="0 0 20 20"
                                            fill="none"
                                            className="shrink-0"
                                        >
                                            <path
                                                d="M17.5 8.33333C17.5 14.1667 10 19.1667 10 19.1667C10 19.1667 2.5 14.1667 2.5 8.33333C2.5 6.34421 3.29018 4.4366 4.6967 3.03007C6.10322 1.62355 8.01088 0.833333 10 0.833333C11.9891 0.833333 13.8968 1.62355 15.3033 3.03007C16.7098 4.4366 17.5 6.34421 17.5 8.33333Z"
                                                stroke="#6b7280"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                            <path
                                                d="M10 10.8333C11.3807 10.8333 12.5 9.71405 12.5 8.33333C12.5 6.95262 11.3807 5.83333 10 5.83333C8.61929 5.83333 7.5 6.95262 7.5 8.33333C7.5 9.71405 8.61929 10.8333 10 10.8333Z"
                                                stroke="#6b7280"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                        <input
                                            type="text"
                                            placeholder="Location or remote"
                                            value={searchLocation}
                                            onChange={(e) => setSearchLocation(e.target.value)}
                                            className="border-none outline-none bg-transparent text-base text-gray-900 w-full font-medium"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="bg-black text-white border-none rounded-lg px-8 py-4 text-base font-semibold whitespace-nowrap transition-colors duration-200 shadow-sm hover:bg-gray-900"
                                    >
                                        Search
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Spacer */}
                        <div className="h-8" />

                        {/* Hero Image/Video Card */}
                        <div className="flex w-full h-48 sm:h-72 lg:h-96 rounded-2xl">
                            <img
                                src="office-bg.png"
                                alt="Featured opportunities showcase"
                                className="select-none w-full h-full object-cover rounded-2xl"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Latest Opportunities - Minimal Clean Design */}
            <div className="py-12 sm:py-16 lg:py-24 font-mulish">
                <div className="mx-auto max-w-7xl px-4 sm:px-6">
                    <div className="text-left mb-14 max-w-3xl">
                        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-black mb-4 leading-tight tracking-tight">
                            Featured Opportunities
                        </h2>
                        <p className="text-gray-500 text-lg">
                            Discover handpicked roles from top companies matching your skills
                            and experience
                        </p>
                    </div>

                    {loading ? (
                        <div className="text-center py-16">
                            <div className="spinner"></div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {jobs.slice(0, 6).map((job, index) => (
                                <Link
                                    key={job.id}
                                    to={`/jobs/${job.id}`}
                                    className="group block bg-white p-6 border border-gray-200 rounded-2xl 
                 hover:border-gray-300 hover:shadow-lg hover:-translate-y-1
                 transition-all duration-300 ease-out"
                                >
                                    {/* Top Section */}
                                    <div className="flex gap-4 mb-5">

                                        {/* Title + Company */}
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-xl font-semibold text-gray-900 truncate 
                         group-hover:text-black transition-colors">
                                                {job.title}
                                            </h3>
                                            <p className="text-sm text-gray-500 font-medium mt-1">
                                                {job.company?.name || "Company"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Tags */}
                                    <div className="flex flex-wrap gap-2 mb-5">
                                        <span
                                            className={`px-3 py-1.5 rounded text-xs font-semibold tracking-wide 
          ${getEmploymentTypeBadgeClass(job.employment_type)}`}
                                        >
                                            {formatEmploymentType(job.employment_type)}
                                        </span>

                                        <span className="px-3 py-1.5 bg-gray-100 text-gray-700 
                         rounded text-xs font-medium">
                                            {job.location || "Remote"}
                                        </span>

                                        {(job.salary_min || job.salary_max) && (
                                            <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 
                           rounded text-xs font-semibold">
                                                {formatSalary(job.salary_min, job.salary_max)}
                                            </span>
                                        )}
                                    </div>

                                    {/* Description */}
                                    <p className="text-sm text-gray-600 leading-relaxed mb-6 line-clamp-2">
                                        {job.description?.substring(0, 140)}...
                                    </p>

                                    {/* Footer */}
                                    <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                                        <span className="text-xs text-gray-400 font-medium">
                                            {format(new Date(job.created_at), "MMM dd, yyyy")}
                                        </span>

                                        <span className="text-sm font-semibold text-gray-900 
                         flex items-center gap-1 
                         group-hover:gap-2 transition-all duration-200">
                                            View Details
                                            <span className="transition-transform group-hover:translate-x-1">
                                                →
                                            </span>
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}

                    {/* View All Jobs Button */}
                    {jobs.length > 6 && (
                        <div className="text-center mt-16">
                            <button className="bg-black text-white border-none rounded-lg px-8 py-4 text-base font-semibold cursor-pointer transition-colors duration-200 hover:bg-gray-900 shadow-sm">
                                View All {jobs.length} Jobs →
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
