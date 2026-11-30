import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaBars,
  FaBell,
  FaCalendarCheck,
  FaChartLine,
  FaCog,
  FaFileMedical,
  FaSignOutAlt,
  FaTimes,
  FaUserMd,
  FaUsers,
  FaHeartbeat,
  FaChevronRight,
} from "react-icons/fa";
import { apiUrl } from "../config/runtime";

const links = [
  ["Dashboard", "/doctor-dashboard", FaChartLine],
  ["Patients", "/doctor-patients", FaUsers],
  ["Appointments", "/doctor-appointments", FaCalendarCheck],
  ["Reports", "/doctor-reports", FaFileMedical],
  ["Prescriptions", "/doctor-prescriptions", FaFileMedical],
  ["Notifications", "/doctor-notifications", FaBell],
  ["Profile", "/doctor-profile", FaUserMd],
  ["Settings", "/doctor-settings", FaCog],
];

// One shared navigation rail for every doctor route and screen size.
export default function DoctorSidebar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [doctor, setDoctor] = useState(() =>
    JSON.parse(localStorage.getItem("currentUser") || "null")
  );

  useEffect(() => {
    const refresh = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const response = await fetch(apiUrl("/doctors/me/profile"), {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;
        const saved = await response.json();
        setDoctor(saved);
        localStorage.setItem("currentUser", JSON.stringify(saved));
      } catch {
        /* retain last known profile offline */
      }
    };
    refresh();
    window.addEventListener("doctorProfileUpdated", refresh);
    return () => window.removeEventListener("doctorProfileUpdated", refresh);
  }, []);

  // Lock body scroll on small screens when drawer is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const logout = () => {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("token");
    window.location.href = "/doctor-login";
  };

  return (
    <>
      {/* Mobile & Tablet Top Bar (Visible only on < lg screens) */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/90 backdrop-blur-xl border-b border-pink-100/70 z-40 px-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpen(!open)}
            aria-label="Toggle doctor navigation"
            className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 hover:bg-pink-100 flex items-center justify-center transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
          >
            {open ? <FaTimes className="text-lg" /> : <FaBars className="text-lg" />}
          </button>
          <Link to="/doctor-dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-500 via-pink-400 to-sky-400 flex items-center justify-center text-white shadow-md shadow-pink-200">
              <FaHeartbeat className="text-base animate-pulse" />
            </div>
            <span className="text-xl font-extrabold bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 bg-clip-text text-transparent">
              GlowCare
            </span>
            <span className="text-[10px] bg-sky-100 text-sky-700 font-extrabold px-2 py-0.5 rounded-full hidden sm:inline-block border border-sky-200">
              MD
            </span>
          </Link>
        </div>

        <Link
          to="/doctor-profile"
          className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-500 to-sky-400 flex items-center justify-center text-white font-bold text-sm shadow-md"
        >
          {doctor?.name?.charAt(0).toUpperCase() || "D"}
        </Link>
      </header>

      {/* Backdrop for mobile drawer */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          aria-label="Close doctor navigation"
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Navigation Drawer */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 lg:w-64 flex-col border-r border-white/60 bg-gradient-to-b from-white/90 via-pink-50/40 to-sky-50/40 p-5 shadow-2xl lg:shadow-none backdrop-blur-2xl transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-3 border-b border-pink-100/50">
          <Link onClick={() => setOpen(false)} to="/doctor-dashboard" className="block">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-500 via-pink-400 to-sky-400 flex items-center justify-center text-white shadow-md shadow-pink-200">
                <FaHeartbeat className="text-base animate-pulse" />
              </div>
              <div>
                <h1 className="text-sm font-extrabold tracking-tight bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 bg-clip-text text-transparent uppercase">
                  GlowCare
                </h1>
                <p className="text-[10px] text-slate-400 font-medium">Doctor Portal</p>
              </div>
            </div>
          </Link>
          <button
            onClick={() => setOpen(false)}
            aria-label="Close doctor menu"
            className="lg:hidden w-8 h-8 rounded-lg bg-pink-50 text-pink-600 hover:bg-pink-100 flex items-center justify-center"
          >
            <FaTimes />
          </button>
        </div>

        {/* Doctor Info Card */}
        <div className="my-3 rounded-2xl bg-gradient-to-r from-pink-50/80 via-white/60 to-sky-50/80 border border-white/80 p-3 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="truncate font-bold text-slate-800 text-xs">Dr. {doctor?.name || "Doctor"}</p>
            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Verified MD
            </span>
          </div>
          <p className="truncate text-[11px] text-slate-500 font-medium mt-0.5">
            {doctor?.specialization || "Obstetrics & Gynecology"}
          </p>
        </div>

        {/* Category Header */}
        <div className="mt-2 mb-1.5 px-2">
          <p className="text-[10px] font-extrabold tracking-wider text-pink-400/80 uppercase">
            Clinical Console
          </p>
        </div>

        {/* Navigation Links with Chevrons and Hover Micro-Interactions */}
        <nav className="flex-1 space-y-1 overflow-y-auto py-1 pr-1">
          {links.map(([label, path, Icon]) => {
            const isActive = pathname === path;
            return (
              <Link
                key={path}
                onClick={() => setOpen(false)}
                to={path}
                className={`group flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white shadow-md shadow-pink-200/60 font-bold"
                    : "text-slate-600 hover:bg-pink-50/80 hover:text-pink-600"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <FaChevronRight
                    className={`text-[9px] transition-transform ${
                      isActive
                        ? "text-white"
                        : "text-slate-300 group-hover:translate-x-0.5 group-hover:text-pink-400"
                    }`}
                  />
                  <span>{label}</span>
                </div>
                <Icon
                  className={`text-xs ${
                    isActive ? "text-white" : "text-slate-400 group-hover:text-pink-500"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Ambient Pastel Glow */}
        <div className="w-32 h-32 rounded-full bg-pink-300/20 blur-2xl pointer-events-none absolute bottom-12 left-6"></div>

        {/* Drawer Footer with Logout */}
        <div className="pt-3 border-t border-pink-100/60 mt-auto relative z-10">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-pink-50 px-4 py-2.5 text-xs font-bold text-pink-600 hover:bg-pink-100 transition-colors shadow-xs"
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
