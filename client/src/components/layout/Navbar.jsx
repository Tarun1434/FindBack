import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiSearch, FiMenu, FiX, FiLogOut, FiUser } from 'react-icons/fi';
import useAuth from '../../hooks/useAuth';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium whitespace-nowrap transition-colors ${
      isActive ? 'text-blue-900' : 'text-slate-600 hover:text-blue-900'
    }`;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0" onClick={() => setMenuOpen(false)}>
          <div className="w-9 h-9 rounded-lg bg-blue-900 text-white flex items-center justify-center">
            <FiSearch className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-lg font-bold text-blue-900 leading-tight">FindBack</span>
            <span className="hidden sm:block text-[11px] text-slate-500 leading-tight">
              Lost It? Report It. Found It? Return It.
            </span>
          </div>
        </Link>

        {/* Desktop navigation (switches to drawer below xl so links never wrap or overflow on tablets) */}
        <nav className="hidden xl:flex items-center gap-4">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/lost" className={navLinkClass}>
            Lost Items
          </NavLink>
          <NavLink to="/found" className={navLinkClass}>
            Found Items
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/my-reports" className={navLinkClass}>
                My Reports
              </NavLink>
              <NavLink to="/my-claims" className={navLinkClass}>
                My Claims
              </NavLink>
              {user?.role === 'admin' && (
                <NavLink to="/admin" className={navLinkClass}>
                  Admin
                </NavLink>
              )}
              <Link
                to="/report-lost"
                className="text-xs font-medium bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 transition-colors"
              >
                Report Lost
              </Link>
              <Link
                to="/report-found"
                className="text-xs font-medium bg-green-700 text-white px-3 py-1.5 rounded-lg hover:bg-green-800 transition-colors"
              >
                Report Found
              </Link>
              <NavLink to="/profile" className={navLinkClass}>
                <span className="inline-flex items-center gap-1">
                  <FiUser className="w-4 h-4" />
                  <span className="max-w-24 truncate">{user.name}</span>
                </span>
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <FiLogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3 pl-2">
              <Link
                to="/login"
                className="text-sm font-medium text-slate-700 hover:text-blue-900 px-3 py-2"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium bg-blue-900 text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile & tablet menu button */}
        <button
          type="button"
          className="xl:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile & tablet navigation dropdown */}
      {menuOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <NavLink to="/" className="block text-sm font-medium text-slate-700" onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/lost" className="block text-sm font-medium text-slate-700" onClick={() => setMenuOpen(false)}>
            Lost Items
          </NavLink>
          <NavLink to="/found" className="block text-sm font-medium text-slate-700" onClick={() => setMenuOpen(false)}>
            Found Items
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink
                to="/dashboard"
                className="block text-sm font-medium text-slate-700"
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/my-reports"
                className="block text-sm font-medium text-slate-700"
                onClick={() => setMenuOpen(false)}
              >
                My Reports
              </NavLink>
              <NavLink
                to="/my-claims"
                className="block text-sm font-medium text-slate-700"
                onClick={() => setMenuOpen(false)}
              >
                My Claims
              </NavLink>
              {user?.role === 'admin' && (
                <NavLink
                  to="/admin"
                  className="block text-sm font-medium text-amber-800"
                  onClick={() => setMenuOpen(false)}
                >
                  Admin Dashboard
                </NavLink>
              )}
              <NavLink
                to="/profile"
                className="block text-sm font-medium text-slate-700"
                onClick={() => setMenuOpen(false)}
              >
                Profile ({user.name})
              </NavLink>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/report-lost"
                  onClick={() => setMenuOpen(false)}
                  className="text-center text-sm font-medium bg-red-600 text-white px-3 py-2 rounded-lg"
                >
                  Report Lost
                </Link>
                <Link
                  to="/report-found"
                  onClick={() => setMenuOpen(false)}
                  className="text-center text-sm font-medium bg-green-700 text-white px-3 py-2 rounded-lg"
                >
                  Report Found
                </Link>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-700 border border-slate-300 hover:bg-slate-100"
              >
                <FiLogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-1">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="text-center text-sm font-medium text-slate-700 border border-slate-300 px-4 py-2 rounded-lg"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="text-center text-sm font-medium bg-blue-900 text-white px-4 py-2 rounded-lg"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
