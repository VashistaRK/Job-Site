import { useState, useEffect } from 'react';
import { adminAPI } from '../api/client';
import { format } from 'date-fns';

const ROLE_COLORS = {
  admin:    { bg: 'bg-red-100',     text: 'text-red-700',     border: 'border-red-200' },
  employer: { bg: 'bg-blue-100',    text: 'text-blue-700',    border: 'border-blue-200' },
  seeker:   { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
};

const selectCls = "px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filters, setFilters] = useState({ role: '', is_active: '', search: '' });
  const [page, setPage] = useState(1);
  const [limit] = useState(20);

  useEffect(() => { fetchUsers(); }, [filters, page]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = {
        skip: (page - 1) * limit,
        limit,
        ...(filters.role && { role: filters.role }),
        ...(filters.is_active !== '' && { is_active: filters.is_active === 'true' }),
        ...(filters.search && { search: filters.search })
      };
      const response = await adminAPI.getUsers(params);
      setUsers(response.data);
    } catch (err) {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    if (!window.confirm(`${currentStatus ? 'Deactivate' : 'Activate'} this user?`)) return;
    try {
      await adminAPI.updateUserStatus(userId, { is_active: !currentStatus });
      setSuccess(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully!`);
      fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update user status');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    if (!window.confirm(`Change this user's role to ${newRole}?`)) return;
    try {
      await adminAPI.updateUserRole(userId, { role: newRole });
      setSuccess('User role updated successfully!');
      fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update user role');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDeleteUser = async (userId, userEmail) => {
    if (!window.confirm(`Permanently delete "${userEmail}"?\n\nThis will delete all their data including companies, jobs, and applications.`)) return;
    try {
      await adminAPI.deleteUser(userId);
      setSuccess('User deleted successfully!');
      fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete user');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ role: '', is_active: '', search: '' });
    setPage(1);
  };

  const hasFilters = filters.role || filters.is_active !== '' || filters.search;

  return (
    <div className="min-h-screen bg-gray-50 font-mulish">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-500 mt-1 text-sm">Manage all platform users, roles, and permissions</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {error && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</div>}
        {success && <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700">{success}</div>}

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Filters</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Role</label>
              <select name="role" value={filters.role} onChange={handleFilterChange} className={`w-full ${selectCls}`}>
                <option value="">All Roles</option>
                <option value="admin">Admin</option>
                <option value="employer">Employer</option>
                <option value="seeker">Job Seeker</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
              <select name="is_active" value={filters.is_active} onChange={handleFilterChange} className={`w-full ${selectCls}`}>
                <option value="">All Statuses</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Search</label>
              <input
                type="text" name="search" value={filters.search} onChange={handleFilterChange}
                placeholder="Search by name or email..."
                className={`w-full ${selectCls}`}
              />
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
          Showing <strong>{users.length}</strong> user{users.length !== 1 ? 's' : ''}
        </p>

        {/* Table */}
        {loading ? (
          <div className="flex-center min-h-48"><div className="spinner"></div></div>
        ) : users.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center">
            <p className="text-4xl mb-3">👥</p>
            <h3 className="text-lg font-semibold text-gray-700 mb-1">No users found</h3>
            <p className="text-sm text-gray-400">
              {hasFilters ? 'Try adjusting your filters' : 'No users in the system yet'}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b-2 border-gray-100">
                    {['ID', 'Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h, i) => (
                      <th key={h} className={`px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide ${i >= 3 ? 'text-center' : 'text-left'}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {users.map((user, index) => {
                    const rc = ROLE_COLORS[user.role] || ROLE_COLORS.seeker;
                    return (
                      <tr key={user.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                        <td className="px-5 py-3.5 text-sm text-gray-400">#{user.id}</td>
                        <td className="px-5 py-3.5 text-sm font-medium text-gray-900">{user.full_name || 'N/A'}</td>
                        <td className="px-5 py-3.5 text-sm text-gray-500">{user.email}</td>
                        <td className="px-5 py-3.5 text-center">
                          <select
                            value={user.role}
                            onChange={(e) => handleRoleChange(user.id, e.target.value)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${rc.bg} ${rc.text} ${rc.border}`}
                          >
                            <option value="admin">Admin</option>
                            <option value="employer">Employer</option>
                            <option value="seeker">Seeker</option>
                          </select>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <button
                            onClick={() => handleStatusToggle(user.id, user.is_active)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                              user.is_active
                                ? 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200'
                                : 'bg-red-100 text-red-600 border-red-200 hover:bg-red-200'
                            }`}
                          >
                            {user.is_active ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-gray-500 text-center">
                          {format(new Date(user.created_at), 'MMM dd, yyyy')}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <button
                            onClick={() => handleDeleteUser(user.id, user.email)}
                            className="px-3 py-1.5 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {!loading && users.length >= limit && (
          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition ${
                page === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              ← Previous
            </button>
            <span className="text-sm font-semibold text-gray-600">Page {page}</span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={users.length < limit}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition ${
                users.length < limit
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
