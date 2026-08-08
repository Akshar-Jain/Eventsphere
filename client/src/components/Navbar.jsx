import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import ThemeToggle from './ThemeToggle';
import CitySwitcher from './CitySwitcher';
import {
  Calendar,
  LogOut,
  User,
  ShieldCheck,
  Ticket,
  LayoutDashboard,
  Menu,
  X,
  Settings,
  QrCode,
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-slate-950/85 backdrop-blur-xl border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" onClick={closeMobileMenu} className="flex items-center gap-2.5 group">
          <div className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 group-hover:scale-105 transition-transform duration-200">
            <Calendar className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
            EventSphere
          </span>
        </Link>

        {/* Desktop Navigation Items */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className={`text-sm font-medium transition-colors ${
              isActive('/') ? 'text-indigo-400 font-semibold' : 'text-slate-300 hover:text-white'
            }`}
          >
            Events
          </Link>

          {isAuthenticated && (
            <Link
              to="/my-registrations"
              className={`text-sm font-medium flex items-center gap-1.5 transition-colors ${
                isActive('/my-registrations') ? 'text-indigo-400 font-semibold' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Ticket className="w-4 h-4 text-indigo-400" />
              <span>My Tickets</span>
            </Link>
          )}

          {isAuthenticated && isAdmin && (
            <Link
              to="/admin/scanner"
              className={`text-sm font-semibold flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all ${
                isActive('/admin/scanner')
                  ? 'bg-purple-600/20 border-purple-500/40 text-purple-300'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <QrCode className="w-4 h-4 text-purple-400" />
              <span>Gate Scanner</span>
            </Link>
          )}

          {isAuthenticated && isAdmin && (
            <Link
              to="/admin"
              className={`text-sm font-semibold flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all ${
                isActive('/admin') || location.pathname.startsWith('/admin')
                  ? 'bg-purple-600/20 border-purple-500/40 text-purple-300'
                  : 'bg-purple-500/10 border-purple-500/20 text-purple-400 hover:bg-purple-500/20'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </Link>
          )}

          {/* User Auth & Theme Toggle Section */}
          <div className="flex items-center gap-3 pl-4 border-l border-slate-800">
            {/* City Switcher */}
            <CitySwitcher />

            {/* Dark / Light Theme Toggle */}
            <ThemeToggle />

            {/* Live Notification Bell */}
            <NotificationBell />

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* User Profile Badge (Clickable link to /profile) */}
                <Link
                  to="/profile"
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border transition-colors ${
                    isActive('/profile') ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-800'
                  }`}
                  title="View My Profile & Settings"
                >
                  <div className="p-1 rounded-lg bg-indigo-600/20 text-indigo-400">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-white leading-tight">{user?.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono capitalize flex items-center gap-1">
                      {isAdmin && <ShieldCheck className="w-3 h-3 text-purple-400 inline" />}
                      {user?.role}
                    </p>
                  </div>
                </Link>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title="Sign out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-xl shadow-md shadow-indigo-600/20 transition-all duration-200"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </nav>

        {/* Mobile Hamburger Toggle Button */}
        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle />
          <NotificationBell />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-950/95 border-b border-slate-800 p-4 space-y-3 animate-fade-in">
          {/* City switcher — prominent at top of mobile menu */}
          <div className="flex items-center justify-between px-2 py-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Your City</span>
            <CitySwitcher />
          </div>
          <div className="border-t border-slate-800/60" />
          <Link
            to="/"
            onClick={closeMobileMenu}
            className="block px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-900"
          >
            Browse Events
          </Link>

          {isAuthenticated && (
            <Link
              to="/my-registrations"
              onClick={closeMobileMenu}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-900"
            >
              <Ticket className="w-4 h-4 text-indigo-400" />
              <span>My Tickets</span>
            </Link>
          )}

          {isAuthenticated && (
            <Link
              to="/profile"
              onClick={closeMobileMenu}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-900"
            >
              <Settings className="w-4 h-4 text-indigo-400" />
              <span>My Profile & Settings</span>
            </Link>
          )}

          {isAuthenticated && isAdmin && (
            <Link
              to="/admin/scanner"
              onClick={closeMobileMenu}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-900"
            >
              <QrCode className="w-4 h-4 text-purple-400" />
              <span>Gate Ticket Scanner</span>
            </Link>
          )}

          {isAuthenticated && isAdmin && (
            <Link
              to="/admin"
              onClick={closeMobileMenu}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-purple-300 bg-purple-500/10 border border-purple-500/20"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </Link>
          )}

          <div className="pt-3 border-t border-slate-800 space-y-2">
            {isAuthenticated ? (
              <div className="space-y-2">
                <div className="px-4 py-2 text-xs text-slate-400">
                  Logged in as <span className="font-semibold text-white">{user?.name}</span> ({user?.role})
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 text-rose-400 text-sm font-semibold border border-rose-500/20 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div>
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="block text-center py-2.5 rounded-xl bg-indigo-600 text-sm font-semibold text-white"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
