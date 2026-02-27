import React, { useState } from "react";
import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout, isAdmin, isEmployer } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const NavLink = ({ to, children }) => (
    <Link
      to={to}
      className="px-4 py-2 rounded-lg text-gray-700 hover:bg-zinc-200 hover:text-black transition"
      onClick={() => setOpen(false)}
    >
      {children}
    </Link>
  );

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-mulish">
      {/* Navbar */}
      <nav className="z-50 p-4 ">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link to="/">
              <img
                src="/images/Freshers Jobs.png"
                alt="Freshers Jobs"
                className="h-10 lg:h-20"
              />
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-4">

              {!user ? (
                <>
                  <NavLink to="/login">Login</NavLink>
                  <Link
                    to="/register"
                    className="px-5 py-2 rounded-lg text-white text-sm font-semibold bg-zinc-400 hover:bg-zinc-500 transition"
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
                      {!isAdmin && (<NavLink to="/employer/dashboard">Dashboard</NavLink>)}
                      <NavLink to="/employer/companies">Companies</NavLink>
                      <NavLink to="/employer/applications">
                        Applications
                      </NavLink>
                    </>
                  )}

                  {user.role === "seeker" && (
                    <>
                      <NavLink to="/dashboard">Dashboard</NavLink>
                    </>
                  )}

                  <NavLink to="/profile">Profile</NavLink>

                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 rounded-lg border border-blue-600 text-blue-600 text-sm font-medium hover:bg-blue-600 hover:text-white transition"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden text-gray-700 focus:outline-none"
            >
              ☰
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {open && (
          <div className="md:hidden bg-white border-t border-blue-100 px-4 py-3 space-y-2">
            {!user ? (
              <>
                <NavLink to="/login">Login</NavLink>
                <NavLink to="/register">Register</NavLink>
              </>
            ) : (
              <>
                {isAdmin && (
                  <>
                    <NavLink to="/admin/dashboard">Admin</NavLink>
                    <NavLink to="/admin/users">Users</NavLink>
                  </>
                )}

                {isEmployer && (
                  <>
                    <NavLink to="/employer/dashboard">Dashboard</NavLink>
                    <NavLink to="/employer/companies">Companies</NavLink>
                    <NavLink to="/employer/applications">
                      Applications
                    </NavLink>
                  </>
                )}

                {user.role === "seeker" && (
                  <>
                    <NavLink to="/dashboard">Dashboard</NavLink>
                    <NavLink to="/my-applications">
                      My Applications
                    </NavLink>
                  </>
                )}

                <NavLink to="/profile">Profile</NavLink>

                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white transition"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Main */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t py-6 text-center text-sm text-gray-500">
        © 2025 Job Marketplace. All rights reserved.
      </footer>
    </div>
  );
}