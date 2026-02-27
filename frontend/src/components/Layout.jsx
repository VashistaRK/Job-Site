import React, { useState, useEffect } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Menu, X } from "lucide-react";

export default function Layout() {
  const { user, logout, isAdmin, isEmployer } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); }, [location.pathname]);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate("/");
  };

  const NavLink = ({ to, children }) => (
    <Link
      to={to}
      className="block px-4 py-2.5 rounded-lg text-gray-700 hover:bg-zinc-200 hover:text-black transition text-sm font-medium"
      onClick={() => setOpen(false)}
    >
      {children}
    </Link>
  );

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-mulish">
      <nav className="z-50 bg-white/80 backdrop-blur-md sticky top-0 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16 lg:h-20">
            <Link to="/" className="shrink-0">
              <img
                src="/images/Freshers Jobs.png"
                alt="Freshers Jobs"
                className="h-8 sm:h-10 lg:h-16"
              />
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-1 lg:gap-2">
              {!user ? (
                <>
                  <NavLink to="/login">Login</NavLink>
                  <Link
                    to="/register"
                    className="ml-2 px-5 py-2 rounded-lg text-white text-sm font-semibold bg-zinc-700 hover:bg-zinc-800 transition"
                  >
                    Register
                  </Link>
                </>
              ) : (
                <>
                  {isAdmin && (
                    <>
                      <NavLink to="/admin/dashboard">Home</NavLink>
                      <NavLink to="/admin/users">Users</NavLink>
                      <NavLink to="/admin/jobs">Jobs</NavLink>
                    </>
                  )}
                  {isEmployer && (
                    <>
                      {!isAdmin && <NavLink to="/employer/dashboard">Dashboard</NavLink>}
                      <NavLink to="/employer/companies">Companies</NavLink>
                      <NavLink to="/employer/applications">Applications</NavLink>
                    </>
                  )}
                  {user.role === "seeker" && <NavLink to="/dashboard">Dashboard</NavLink>}
                  <NavLink to="/profile">Profile</NavLink>
                  <button
                    onClick={handleLogout}
                    className="ml-2 px-4 py-2 rounded-lg border border-blue-600 text-blue-600 text-sm font-medium hover:bg-blue-600 hover:text-white transition"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition"
              aria-label="Toggle menu"
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {open && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1 shadow-lg">
            {!user ? (
              <>
                <NavLink to="/login">Login</NavLink>
                <NavLink to="/register">Register</NavLink>
              </>
            ) : (
              <>
                {isAdmin && (
                  <>
                    <NavLink to="/admin/dashboard">Admin Home</NavLink>
                    <NavLink to="/admin/users">Users</NavLink>
                    <NavLink to="/admin/jobs">Jobs</NavLink>
                  </>
                )}
                {isEmployer && (
                  <>
                    <NavLink to="/employer/dashboard">Dashboard</NavLink>
                    <NavLink to="/employer/companies">Companies</NavLink>
                    <NavLink to="/employer/applications">Applications</NavLink>
                  </>
                )}
                {user.role === "seeker" && <NavLink to="/dashboard">Dashboard</NavLink>}
                <NavLink to="/profile">Profile</NavLink>
                <div className="pt-2 border-t border-gray-100">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 rounded-lg border border-blue-600 text-blue-600 text-sm font-medium hover:bg-blue-600 hover:text-white transition"
                  >
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </nav>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t py-6 px-4 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} Job Marketplace. All rights reserved.
      </footer>
    </div>
  );
}