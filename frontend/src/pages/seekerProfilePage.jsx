import { useState, useEffect } from "react";
import { usersAPI } from "../api/client";
import { useAuth } from "../context/AuthContext";

const inputCls =
  "w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm " +
  "focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300 transition";

const labelCls = "block text-sm font-medium text-gray-700 mb-1";

const defaultForm = {
  full_name: "",
  headline: "",
  profile_image_url: "",
  date_of_birth: "",
  phone: "",
  location: "",
  experience_text: "",
  skills_text: "",
  education_text: "",
  linkedin_url: "",
  github_url: "",
  portfolio_url: "",
};

function SectionCard({ title, children }) {
  return (
    <div className="bg-white rounded-3xl p-8 shadow-sm hover:shadow-md transition">
      <h2 className="text-lg font-semibold text-gray-900 mb-6 tracking-tight">
        {title}
      </h2>
      {children}
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  /* ---------------- FETCH ---------------- */
  const fetchProfile = async () => {
    try {
      setLoading(true);
      const { data } = await usersAPI.getProfile();
      setProfile(data);
      hydrateForm(data);
    } catch (err) {
      setError("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- MAP DATA ---------------- */
  const hydrateForm = (data) => {
    const mapped = { ...defaultForm };
    Object.keys(mapped).forEach((key) => {
      mapped[key] = data?.[key] || "";
    });
    setFormData(mapped);
    setImagePreview(data?.profile_image_url || "");
  };

  /* ---------------- CHANGE ---------------- */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
    setSuccess("");
  };

  const handleImageUrlChange = (e) => {
    const url = e.target.value;
    setFormData((prev) => ({ ...prev, profile_image_url: url }));
    setImagePreview(url);
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const { data } = await usersAPI.updateProfile(formData);
      setProfile(data);
      hydrateForm(data);
      setIsEditing(false);
      setSuccess("Profile updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update profile");
    }
  };

  /* ---------------- CANCEL ---------------- */
  const handleCancel = () => {
    hydrateForm(profile);
    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  const avatarLetter =
    (formData.full_name || user?.email || "U").charAt(0).toUpperCase();

  /* ========================================================= */
  return (
    <div className="min-h-screen bg-[#f9fafb]">
      {/* HEADER */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900">
              My Profile
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              Manage your personal and professional information.
            </p>
          </div>

          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-5 py-2.5 bg-gray-900 text-white rounded-xl text-sm hover:bg-black transition"
            >
              Edit
            </button>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* ALERTS */}
        {error && (
          <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
            {error}
          </div>
        )}
        {success && (
          <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700">
            {success}
          </div>
        )}

        {/* HERO CARD (FIXED STRUCTURE) */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row flex-wrap gap-5 sm:gap-8 items-center sm:items-start">
            {/* Avatar */}
            <div className="flex flex-col items-center gap-3">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gray-100 flex items-center justify-center text-2xl sm:text-3xl font-semibold text-gray-600 overflow-hidden">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Profile"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.parentElement.textContent = avatarLetter;
                    }}
                  />
                ) : (
                  avatarLetter
                )}
              </div>

              {isEditing && (
                <input
                  type="url"
                  value={formData.profile_image_url}
                  onChange={handleImageUrlChange}
                  placeholder="Profile Image URL"
                  className="text-xs px-3 py-2 border border-gray-200 rounded-xl"
                />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-semibold text-gray-900">
                {formData.full_name || "Your Name"}
              </h2>

              {formData.headline && (
                <p className="text-sm text-gray-500 mt-1">
                  {formData.headline}
                </p>
              )}

              <div className="flex flex-wrap gap-6 text-sm text-gray-600 mt-4">
                {user?.email && <span>✉ {user.email}</span>}
                {formData.phone && <span>📞 {formData.phone}</span>}
                {formData.location && <span>📍 {formData.location}</span>}
                {formData.date_of_birth && (
                  <span>
                    🎂 {new Date(formData.date_of_birth).toLocaleDateString()}
                  </span>
                )}
              </div>

              {(formData.linkedin_url ||
                formData.github_url ||
                formData.portfolio_url) && (
                  <div className="flex gap-3 mt-4 text-xs">
                    {formData.linkedin_url && (
                      <a
                        href={formData.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 bg-gray-100 rounded-lg hover:bg-gray-200"
                      >
                        LinkedIn
                      </a>
                    )}
                    {formData.github_url && (
                      <a
                        href={formData.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 bg-gray-100 rounded-lg hover:bg-gray-200"
                      >
                        GitHub
                      </a>
                    )}
                    {formData.portfolio_url && (
                      <a
                        href={formData.portfolio_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 bg-gray-100 rounded-lg hover:bg-gray-200"
                      >
                        Portfolio
                      </a>
                    )}
                  </div>
                )}
            </div>

            {/* Role badge */}
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 self-start">
              {user?.role}
            </span>
          </div>
        </div>

        {/* ================= FORM ================= */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {isEditing && (
            <SectionCard title="Basic Information">
              <div className="grid sm:grid-cols-2 gap-4">
                {Object.entries(defaultForm).map(([key]) => {
                  if (
                    key.includes("_text") ||
                    key.includes("_url") ||
                    key === "profile_image_url"
                  )
                    return null;

                  return (
                    <div key={key}>
                      <label className={labelCls}>
                        {key.replaceAll("_", " ")}
                      </label>
                      <input
                        type={key === "date_of_birth" ? "date" : "text"}
                        name={key}
                        value={formData[key]}
                        onChange={handleChange}
                        className={inputCls}
                      />
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          )}

          {/* EXPERIENCE */}
          <SectionCard title="Work Experience">
            {isEditing ? (
              <textarea
                name="experience_text"
                value={formData.experience_text}
                onChange={handleChange}
                rows={6}
                className={`${inputCls} resize-y`}
              />
            ) : (
              <div className="border border-gray-100 rounded-2xl p-5 text-sm whitespace-pre-wrap">
                {formData.experience_text ||
                  "No experience added yet."}
              </div>
            )}
          </SectionCard>

          {/* SKILLS */}
          <SectionCard title="Skills">
            {isEditing ? (
              <textarea
                name="skills_text"
                value={formData.skills_text}
                onChange={handleChange}
                rows={4}
                className={`${inputCls} resize-y`}
              />
            ) : (
              <div className="border border-gray-100 rounded-2xl p-5 text-sm whitespace-pre-wrap">
                {formData.skills_text || "No skills added yet."}
              </div>
            )}
          </SectionCard>

          {/* EDUCATION */}
          <SectionCard title="Education">
            {isEditing ? (
              <textarea
                name="education_text"
                value={formData.education_text}
                onChange={handleChange}
                rows={4}
                className={`${inputCls} resize-y`}
              />
            ) : (
              <div className="border border-gray-100 rounded-2xl p-5 text-sm whitespace-pre-wrap">
                {formData.education_text ||
                  "No education added yet."}
              </div>
            )}
          </SectionCard>

          {isEditing && (
            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 bg-gray-900 text-white rounded-xl text-sm hover:bg-black"
              >
                Save Changes
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}