import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PendingApproval() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 flex-center p-6 font-mulish">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-lg border border-gray-100 p-12 text-center">
        {/* Icon */}
        <div className="w-24 h-24 rounded-full bg-linear-to-br from-amber-400 to-amber-500 flex-center mx-auto mb-6 text-5xl shadow-lg shadow-amber-200">
          ⏳
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Pending Approval</h1>

        {/* Greeting */}
        <p className="text-base text-gray-500 mb-6 leading-relaxed">
          Thank you for registering as an employer, <strong className="text-gray-700">{user?.full_name || user?.email}</strong>!
        </p>

        {/* What happens next */}
        <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-5 text-left mb-6">
          <h3 className="text-sm font-bold text-amber-800 flex items-center gap-2 mb-3">
            <span>🔔</span> What happens next?
          </h3>
          <ul className="text-sm text-amber-900 leading-relaxed space-y-1.5 list-disc pl-5">
            <li>Our admin team is reviewing your employer registration</li>
            <li>You'll receive an email once your account is approved</li>
            <li>After approval, you can create companies and post jobs</li>
            <li>This typically takes 24-48 hours</li>
          </ul>
        </div>

        {/* Help box */}
        <div className="bg-gray-50 rounded-xl p-4 mb-8">
          <p className="text-xs text-gray-500 leading-relaxed">
            <strong className="text-gray-600">Need help?</strong> If you have any questions or need to update your information, please contact our support team.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="px-7 py-3 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition shadow-sm"
          >
            Browse Jobs
          </Link>
          <button
            onClick={logout}
            className="px-7 py-3 border-2 border-gray-200 text-gray-500 rounded-xl font-semibold text-sm hover:border-gray-300 hover:text-gray-700 transition"
          >
            Logout
          </button>
        </div>

        {/* Footer */}
        <p className="text-xs text-gray-400 mt-8">
          Account registered on {new Date().toLocaleDateString()}
        </p>
      </div>
    </div>
  );
}
