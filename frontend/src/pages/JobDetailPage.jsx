import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { jobsAPI, applicationsAPI } from "../api/client";
import Modal from "../components/Modal";
import FileUpload from "../components/FileUpload";

export default function JobDetailPage() {
  const navigate = useNavigate();

  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [applyError, setApplyError] = useState("");
  const [hasApplied, setHasApplied] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    linkedin: "",
  });

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await jobsAPI.getById(id);
      if (response?.data) {
        setJob(response.data);
      } else {
        setError("Job not found.");
      }
      if (user && user.role === "seeker") {
        checkIfApplied();
      }
    } catch (err) {
      console.error("Error fetching job:", err);
      setError("Failed to load job details. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const checkIfApplied = async () => {
    try {
      const response = await applicationsAPI.getMy();
      const applied = response.data.some((app) => app.job_id === parseInt(id));
      setHasApplied(applied);
    } catch (err) {
      console.error("Error checking application status:", err);
    }
  };

  const inputCls =
    "w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none";

  const handleApplyClick = () => {
    if (!user) {
      navigate("/login", { state: { returnTo: `/jobs/${id}` } });
      return;
    }
    if (user.role !== "seeker") {
      alert("Only job seekers can apply to jobs");
      return;
    }
    if (hasApplied) {
      alert("You have already applied to this job");
      return;
    }
    setShowApplyModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setApplyError("");
    setApplying(true);

    if (
      !formData.firstName ||
      !formData.lastName ||
      !formData.email ||
      !formData.phone
    ) {
      setApplyError("Please fill in all required fields");
      setApplying(false);
      return;
    }
    if (!resumeFile) {
      setApplyError("Please upload your resume");
      setApplying(false);
      return;
    }

    try {
      const submitData = new FormData();
      submitData.append("resume", resumeFile);
      const coverLetterText = `Name: ${formData.firstName} ${formData.lastName}
      Email: ${formData.email}
      Phone: ${formData.phone}
      ${formData.linkedin ? `LinkedIn: ${formData.linkedin}` : ""}

      ${coverLetter.trim()}`;
      submitData.append("cover_letter", coverLetterText);
      await applicationsAPI.apply(id, submitData);
      setApplySuccess(true);
      setHasApplied(true);
      setTimeout(() => {
        setShowApplyModal(false);
        setApplySuccess(false);
        setResumeFile(null);
        setCoverLetter("");
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          linkedin: "",
        });
      }, 2000);
    } catch (err) {
      setApplyError(
        err.response?.data?.detail ||
        "Failed to submit application. Please try again.",
      );
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-center min-h-64 py-20">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <p className="text-lg font-semibold text-gray-900 mb-2">Job Not Found</p>
          <p className="text-sm text-gray-500 mb-6">{error || "The job you're looking for doesn't exist or has been removed."}</p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
          >
            Back to Jobs
          </button>
        </div>
      </div>
    );
  }

  const getCompanyName = () => {
    if (!job || !job.company) return "";
    if (typeof job.company === "string") return job.company;
    if (typeof job.company === "object") return job.company.name || "";
    return "";
  };

  const getCompanyDescription = () => {
    if (job?.companyDescription) return job.companyDescription;
    if (job?.company && typeof job.company === "object") {
      return job.company.description || "";
    }
    return "";
  };

  const formatSalary = () => {
    const fmt = (n) => Number(n).toLocaleString("en-IN");
    if (job.salary_min && job.salary_max)
      return `₹${fmt(job.salary_min)} – ₹${fmt(job.salary_max)}`;
    if (job.salary_min) return `From ₹${fmt(job.salary_min)}`;
    if (job.salary_max) return `Up to ₹${fmt(job.salary_max)}`;
    return "Competitive";
  };

  const formatEmploymentType = (type) => {
    const map = {
      full_time: "Full Time",
      part_time: "Part Time",
      contract: "Contract",
      internship: "Internship",
    };
    return map[type] || type;
  };

  const formatDescription = (text) => {
    if (!text) return null;
    return text.split("\n").map((line, index) => {
      if (line.match(/^\*\*.*\*\*$/)) {
        return (
          <h3
            key={index}
            className="text-base font-semibold text-gray-900 mt-5 mb-2"
          >
            {line.replace(/\*\*/g, "")}
          </h3>
        );
      }
      if (line.startsWith("-")) {
        return (
          <li key={index} className="ml-5 mb-1 text-gray-700">
            {line.substring(1).trim()}
          </li>
        );
      }
      if (line.trim() === "") return <br key={index} />;
      return (
        <p key={index} className="mb-2 text-gray-700">
          {line}
        </p>
      );
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Back */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6"
        >
          <ArrowLeft size={16} />
          Back to Jobs
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* LEFT CONTENT */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5 sm:p-8 space-y-8 sm:space-y-10">
            {/* Header */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{job.title}</h1>

              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 mt-3">
                <span className="font-semibold text-gray-900">
                  {getCompanyName()}
                </span>
                <span>•</span>
                <span>{job.location}</span>
                <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                  {job.type || formatEmploymentType(job.employment_type)}
                </span>
              </div>
            </div>

            {/* Role */}
            {job.role && (
              <section>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  The Role
                </h2>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {job.role}
                </p>
              </section>
            )}

            {/* Responsibilities */}
            {job.responsibilities?.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  What you’ll do
                </h2>
                <ul className="list-disc pl-5 space-y-2 text-sm text-gray-700">
                  {job.responsibilities.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Requirements */}
            {job.requirements?.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  Key Requirements
                </h2>
                <ul className="list-disc pl-5 space-y-2 text-sm text-gray-700">
                  {job.requirements.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Description (API-driven) */}
            {job.description && (
              <section>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  Job Description
                </h2>
                <div className="text-sm text-gray-700 leading-relaxed">
                  {formatDescription(job.description)}
                </div>
              </section>
            )}
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="space-y-6">
            {/* Apply Card */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              <p className="text-sm text-gray-500 mb-1">Estimated Salary</p>
              <p className="text-2xl font-bold text-gray-900 mb-4">
                {job.salary || formatSalary()}
              </p>

              <button
                onClick={handleApplyClick}
                disabled={hasApplied}
                className={`w-full py-3 rounded-lg font-semibold transition
                ${hasApplied
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-cyan-500 hover:bg-cyan-600 text-white"
                  }`}
              >
                {hasApplied ? "Already Applied ✓" : "Apply for this role"}
              </button>

              <p className="text-xs text-gray-400 text-center mt-3">
                Applications are processed within 48 hours
              </p>
            </div>

            {/* Required Skills */}
            {job.required_skills && (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">
                  Required Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {job.required_skills.split(",").map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium"
                    >
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Company Info */}
            {(getCompanyDescription()) && (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">
                  About {getCompanyName()}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {getCompanyDescription()}
                </p>
              </div>
            )}

            {/* Hiring Manager */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center font-bold text-blue-700">
                  S
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Anil Kumar
                  </p>
                  <p className="text-xs text-gray-500">Hiring Manager</p>
                </div>
              </div>
              <p className="text-sm text-gray-700 italic">
                “We’re looking for someone who isn’t afraid to challenge the
                status quo.”
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* APPLY MODAL (UNCHANGED LOGIC) */}
      <Modal
        isOpen={showApplyModal}
        onClose={() => !applying && setShowApplyModal(false)}
        title={`Apply for ${job.title}`}
      >
        {applySuccess ? (
          <div className="text-center py-10">
            <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 text-xl">
              ✓
            </div>
            <p className="text-emerald-700 font-medium">
              Application submitted successfully
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmitApplication} className="space-y-4">

            {/* First Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name *
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                className={inputCls}
                required
              />
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name *
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                className={inputCls}
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={inputCls}
                required
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone *
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className={inputCls}
                required
              />
            </div>

            {/* LinkedIn */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                LinkedIn (optional)
              </label>
              <input
                type="url"
                name="linkedin"
                value={formData.linkedin}
                onChange={handleInputChange}
                className={inputCls}
                placeholder="https://linkedin.com/in/yourprofile"
              />
            </div>

            {/* Resume Upload */}
            <FileUpload
              label="Resume / CV *"
              required
              onFileSelect={setResumeFile}
            />

            {/* Cover Letter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cover Letter (optional)
              </label>
              <textarea
                className={`${inputCls} resize-y`}
                rows={4}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
              />
            </div>

            {applyError && (
              <p className="text-sm text-red-600">{applyError}</p>
            )}

            <button
              type="submit"
              disabled={applying}
              className={`w-full py-3 rounded-lg font-semibold transition
    ${applying
                  ? "bg-gray-200 text-gray-400"
                  : "bg-indigo-600 hover:bg-indigo-700 text-white"
                }`}
            >
              {applying ? "Submitting…" : "Submit Application"}
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
