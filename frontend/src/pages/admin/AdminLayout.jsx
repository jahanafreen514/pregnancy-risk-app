// src/pages/admin/AdminLayout.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  Users,
  UserCog,
  FileText,
  MessageSquare,
  Server,
  Settings,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Activity,
} from "lucide-react";
import bg from "../../assets/images/bg.png";
import api from "../../services/api";

const AdminLayout = ({ children, activeTab: propActiveTab }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [admin, setAdmin] = useState(null);
  const [activeTab, setActiveTab] = useState(propActiveTab || "dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDoctors: 0,
    totalReports: 0,
    totalFeedbacks: 0,
  });
  const [, setStatsState] = useState("loading");

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser || currentUser.role !== "admin") {
      navigate("/admin-login");
      return;
    }
    setAdmin(currentUser);

    // Update active tab from URL
    const path = location.pathname.split("/").pop() || "dashboard";
    setActiveTab(path);
    
    loadStats();
  }, [location, navigate]);

  useEffect(() => {
    const refreshId = window.setInterval(loadStats, 30_000);
    return () => window.clearInterval(refreshId);
  }, []);

  const loadStats = async () => {
    try {
      const response = await api.get("/admin/system-status");
      setStats(response.data);
      setStatsState("ready");
    } catch (error) {
      console.error("Admin stats unavailable", error);
      setStatsState("unavailable");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("token");
    localStorage.removeItem("refresh_token");
    navigate("/admin-login");
  };

  // Navigation items
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: <Home className="w-4 h-4" />, path: "/admin-dashboard" },
    { id: "doctor-verification", label: "Doctor Verification", icon: <ShieldCheck className="w-4 h-4" />, path: "/admin/doctor-verification" },
    { id: "admin-doctors", label: "All Doctors", icon: <UserCog className="w-4 h-4" />, path: "/admin-doctors", badge: stats.totalDoctors },
    { id: "admin-users", label: "Users & Patients", icon: <Users className="w-4 h-4" />, path: "/admin-users", badge: stats.totalUsers },
    { id: "admin-reports", label: "Clinical Reports", icon: <FileText className="w-4 h-4" />, path: "/admin-reports", badge: stats.totalReports },
    { id: "feedback", label: "Feedback & Reviews", icon: <MessageSquare className="w-4 h-4" />, path: "/feedback", badge: stats.totalFeedbacks },
    { id: "admin-systemstatus", label: "System Status", icon: <Server className="w-4 h-4" />, path: "/admin-systemstatus" },
    { id: "admin-settings", label: "Settings", icon: <Settings className="w-4 h-4" />, path: "/admin-settings" },
  ];

  return (
    <div className="relative min-h-screen flex text-slate-700 overflow-x-hidden">
      {/* Animated GlowCare Background Layer */}
      <div
        className="fixed inset-0 bg-cover bg-center animate-bgMove z-0 pointer-events-none"
        style={{ backgroundImage: `url(${bg})` }}
      />
      {/* Translucent Frosted Glass Overlay */}
      <div className="fixed inset-0 bg-gradient-to-br from-pink-100/45 via-purple-50/30 to-sky-100/45 backdrop-blur-[3px] z-0 pointer-events-none"></div>

      {/* Floating Blobs */}
      <div className="fixed top-0 left-0 w-96 h-96 rounded-full bg-pink-300/25 blur-[140px] opacity-25 animate-pulse z-0 pointer-events-none"></div>
      <div className="fixed bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-sky-300/25 blur-[150px] opacity-25 animate-pulse z-0 pointer-events-none" style={{ animationDelay: "2s" }}></div>
      <div className="fixed top-1/2 left-1/2 w-80 h-80 rounded-full bg-purple-300/20 blur-[120px] opacity-20 animate-pulse z-0 pointer-events-none" style={{ animationDelay: "1s" }}></div>

      {/* Mobile & Tablet Top Bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/90 backdrop-blur-xl border-b border-pink-100/70 z-40 px-3 sm:px-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle admin navigation"
            className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 hover:bg-pink-100 flex items-center justify-center transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link to="/admin-dashboard" className="flex items-center gap-2">
            <span className="text-lg sm:text-xl font-extrabold bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 bg-clip-text text-transparent">
              GlowCare
            </span>
            <span className="text-[10px] sm:text-xs bg-sky-100 text-sky-800 font-extrabold px-2 py-0.5 rounded-full border border-sky-200">
              Admin
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-50 text-pink-600 hover:bg-pink-100 active:scale-95 transition-all text-xs font-bold border border-pink-200/70 shadow-sm"
            title="Log out of Admin Panel"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>

          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-500 to-sky-400 flex items-center justify-center text-white font-bold text-sm shadow-md">
            {admin?.name?.charAt(0).toUpperCase() || "A"}
          </div>
        </div>
      </header>

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          aria-label="Close admin navigation"
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* ADMIN SIDEBAR */}
      <aside
        id="admin-shared-sidebar"
        className={`fixed left-0 top-0 h-screen w-72 bg-gradient-to-b from-white/90 via-pink-50/40 to-sky-50/40 backdrop-blur-2xl border-r border-white/60 flex flex-col z-50 overflow-y-auto transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-5 border-b border-pink-100/50 flex-shrink-0">
          <Link to="/admin-dashboard" className="block">
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 bg-clip-text text-transparent">
                GlowCare
              </span>
              <span className="text-[10px] bg-purple-100 text-purple-700 font-extrabold px-2 py-0.5 rounded-full border border-purple-200">
                HQ Admin
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium mt-0.5">Central Management</p>
          </Link>

          {/* Admin Profile Mini */}
          <div className="mt-3 flex items-center gap-3 p-3 bg-gradient-to-r from-pink-50/80 via-white/70 to-sky-50/80 rounded-2xl border border-white/80 shadow-xs">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 via-pink-400 to-sky-400 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-pink-200">
              {admin?.name?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">{admin?.name || "Administrator"}</p>
              <p className="text-[10px] text-slate-500 truncate">{admin?.email || "admin@glowcare.com"}</p>
            </div>
            <span className="text-[9px] bg-emerald-100 text-emerald-700 font-bold px-1.5 py-0.5 rounded-full border border-emerald-200">
              Online
            </span>
          </div>
        </div>

        {/* Live database totals */}
        <div className="px-4 py-2 border-b border-pink-100/50 bg-white/40 flex-shrink-0">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              <span>Live System</span>
            </span>
            <span className="text-slate-500 text-[10px]">
              {stats.totalUsers} users • {stats.totalDoctors} doctors
            </span>
          </div>
        </div>

        {/* Category Header */}
        <div className="mt-3 mb-1 px-4">
          <p className="text-[10px] font-extrabold tracking-wider text-pink-400/80 uppercase">
            Administration Console
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id || location.pathname === item.path;
            return (
              <Link
                key={item.id}
                to={item.path}
                onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                className={`group flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-all duration-200 text-xs font-semibold ${
                  isActive
                    ? "bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white shadow-md shadow-pink-200/60 font-bold"
                    : "text-slate-600 hover:bg-pink-50/80 hover:text-pink-600"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-transform ${
                      isActive
                        ? "text-white"
                        : "text-slate-300 group-hover:translate-x-0.5 group-hover:text-pink-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {item.badge > 0 && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isActive ? "bg-white/30 text-white" : "bg-pink-100 text-pink-700"
                    }`}>
                      {item.badge}
                    </span>
                  )}
                  <span className={isActive ? "text-white" : "text-slate-400 group-hover:text-pink-500"}>
                    {item.icon}
                  </span>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Ambient Glow */}
        <div className="w-32 h-32 rounded-full bg-pink-300/20 blur-2xl pointer-events-none absolute bottom-12 left-6"></div>

        {/* Logout Footer */}
        <div className="p-3 border-t border-pink-100/50 flex-shrink-0 relative z-10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-pink-50 text-pink-600 px-4 py-2.5 rounded-xl hover:bg-pink-100 transition-all duration-200 text-xs font-bold shadow-xs"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout System</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 relative z-10 lg:ml-72 flex flex-col">
        {/* Desktop Top Header Bar with Control Indicators */}
        <header className="hidden lg:flex items-center justify-between px-8 py-3.5 bg-white/70 backdrop-blur-xl border-b border-pink-100/60 sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-extrabold text-pink-500 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-pink-500 animate-pulse" />
              Central Control HQ
            </span>
            <span className="text-xs text-slate-300">•</span>
            <span className="text-xs text-slate-600 font-medium">
              Administrator: <strong className="text-slate-800 font-bold">{admin?.name || "Admin"}</strong>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-600 hover:text-pink-700 transition-all text-xs font-bold border border-pink-200/60 shadow-xs hover:shadow"
              title="Logout from Admin Panel"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
            <div className="flex items-center gap-2.5 pl-2 border-l border-pink-100">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-sky-400 flex items-center justify-center text-white font-bold text-xs shadow-xs">
                {admin?.name?.charAt(0).toUpperCase() || "A"}
              </div>
              <span className="text-xs font-bold text-slate-800">{admin?.name || "Admin"}</span>
            </div>
          </div>
        </header>

        <div className="min-h-screen p-4 pt-20 sm:p-6 lg:pt-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
