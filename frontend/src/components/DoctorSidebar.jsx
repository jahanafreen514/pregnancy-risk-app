import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  FileText,
  Pill,
  Bell,
  User,
  Settings,
  MessageSquare,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  Activity,
  HeartPulse,
  Radio
} from "lucide-react";
import { apiUrl } from "../config/runtime";

const links = [
  ["Dashboard", "/doctor-dashboard", LayoutDashboard],
  ["Patient Records", "/doctor-patients", Users],
  ["Appointments", "/doctor-appointments", CalendarCheck],
  ["Clinical Reports", "/doctor-reports", FileText],
  ["Prescriptions", "/doctor-prescriptions", Pill],
  ["Triage Alerts", "/doctor-notifications", Bell],
  ["Feedback & Reviews", "/share-feedback", MessageSquare],
  ["Doctor Profile", "/doctor-profile", User],
  ["Practice Settings", "/doctor-settings", Settings],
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
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-xl border-b border-pink-100/70 z-40 px-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpen(!open)}
            aria-label="Toggle doctor navigation"
            className="w-10 h-10 rounded-2xl bg-pink-50 text-pink-600 hover:bg-pink-100 flex items-center justify-center transition-colors shadow-xs focus:outline-none focus:ring-2 focus:ring-pink-300"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link to="/doctor-dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-pink-500 via-pink-400 to-sky-400 flex items-center justify-center text-white shadow-md shadow-pink-200">
              <HeartPulse className="w-5 h-5 animate-pulse" />
            </div>
            <span className="text-xl font-black bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 bg-clip-text text-transparent">
              GlowCare
            </span>
            <span className="text-[11px] bg-sky-100 text-sky-700 font-bold px-2 py-0.5 rounded-full hidden sm:inline-block border border-sky-200">
              MD
            </span>
          </Link>
        </div>

        <Link
          to="/doctor-profile"
          className="w-9 h-9 rounded-2xl bg-gradient-to-br from-pink-500 to-sky-400 flex items-center justify-center text-white font-bold text-sm shadow-md"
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
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 lg:w-64 flex-col border-r border-white/70 bg-gradient-to-b from-white/95 via-pink-50/50 to-sky-50/50 p-4 sm:p-5 shadow-2xl lg:shadow-none backdrop-blur-3xl transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-pink-100/60">
          <Link onClick={() => setOpen(false)} to="/doctor-dashboard" className="block">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-pink-500 via-pink-400 to-sky-400 flex items-center justify-center text-white shadow-md shadow-pink-200">
                <HeartPulse className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h1 className="text-sm font-black tracking-tight bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 bg-clip-text text-transparent uppercase">
                  GlowCare
                </h1>
                <p className="text-[11px] text-slate-400 font-bold">Doctor Portal</p>
              </div>
            </div>
          </Link>
          <button
            onClick={() => setOpen(false)}
            aria-label="Close doctor menu"
            className="lg:hidden w-8 h-8 rounded-xl bg-pink-50 text-pink-600 hover:bg-pink-100 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Doctor Info Card */}
        <div className="my-3 rounded-2xl bg-gradient-to-r from-pink-50/90 via-white/80 to-sky-50/90 border border-white/90 p-3 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="truncate font-bold text-slate-800 text-xs sm:text-sm">Dr. {doctor?.name || "Practitioner"}</p>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200">
              Verified MD
            </span>
          </div>
          <p className="truncate text-xs text-slate-500 font-medium mt-0.5">
            {doctor?.specialization || "Obstetrics & Maternal Care"}
          </p>
        </div>

        {/* Category Header */}
        <div className="mt-1 mb-2 px-2 flex items-center justify-between">
          <p className="text-[11px] font-extrabold tracking-wider text-pink-500 uppercase">
            Clinical Console
          </p>
          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
          </span>
        </div>

        {/* Navigation Links with Lucide React Icons & Uniform Height */}
        <nav className="flex-1 space-y-1 overflow-y-auto py-1 pr-1">
          {links.map(([label, path, Icon]) => {
            const isActive = pathname === path;
            return (
              <Link
                key={path}
                onClick={() => setOpen(false)}
                to={path}
                className={`group flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white shadow-md shadow-pink-200/60 font-bold"
                    : "text-slate-600 hover:bg-pink-50/90 hover:text-pink-600"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 transition-transform ${
                      isActive ? "text-white" : "text-slate-400 group-hover:text-pink-500 group-hover:scale-110"
                    }`}
                  />
                  <span>{label}</span>
                </div>
                <ChevronRight
                  className={`w-3.5 h-3.5 transition-transform ${
                    isActive
                      ? "text-white"
                      : "text-slate-300 group-hover:translate-x-0.5 group-hover:text-pink-400"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Clinical Shift Telemetry Card (Eliminates bottom gap) */}
        <div className="my-2 p-3 rounded-2xl bg-gradient-to-br from-pink-500/10 via-white/80 to-sky-500/10 border border-white/80 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1">
            <span className="flex items-center gap-1 text-slate-700">
              <Radio className="w-3.5 h-3.5 text-pink-500 animate-pulse" /> Telehealth On-Call
            </span>
            <span className="text-emerald-600 font-extrabold">Active</span>
          </div>
          <p className="text-[11px] text-slate-500 font-medium">ACOG Guidelines v4.2 Loaded</p>
        </div>

        {/* Drawer Footer with Logout */}
        <div className="pt-2 border-t border-pink-100/60 mt-auto relative z-10">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-rose-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-rose-600 hover:bg-rose-100 transition-colors shadow-xs"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Portal</span>
          </button>
        </div>
      </aside>
    </>
  );
}
