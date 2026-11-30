import React, { useEffect, useState } from "react";
import { apiUrl } from "../../config/runtime";
import { Link } from "react-router-dom";
import {
  FaHeartbeat,
  FaFileMedical,
  FaBaby,
  FaNotesMedical,
  FaLightbulb,
  FaChartLine,
  FaCalendarAlt,
  FaUser,
  FaBell,
  FaShieldAlt,
} from "react-icons/fa";
import {
  Bell,
  AlertTriangle,
  ShieldAlert,
  CheckCircle,
  Activity,
  Heart,
  ArrowRight,
  SlidersHorizontal,
  Clock,
} from "lucide-react";
import bgImage from "../../assets/images/bg.png";
import UserSidebar from "../../components/UserSidebar";

function Alerts() {
  const currentUser =
    JSON.parse(localStorage.getItem("currentUser")) || {};

  const [filter, setFilter] = useState("all");

  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    const token = localStorage.getItem("token");
    if (!token) return setAlerts([]);
    try {
      const [notificationsResponse, alertsResponse] = await Promise.all([
        fetch(apiUrl("/notifications"), { headers: { Authorization: `Bearer ${token}` } }),
        fetch(apiUrl("/alerts"), { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const notifications = notificationsResponse.ok ? await notificationsResponse.json() : [];
      const riskAlerts = alertsResponse.ok ? await alertsResponse.json() : [];
      setAlerts([...notifications, ...riskAlerts].map((item) => ({
        ...item,
        type: item.category || item.severity || "Notification",
        riskLevel: /medium|moderate/i.test(`${item.title || ""} ${item.message || ""}`) || item.severity === "warning" ? "medium" : (["critical", "high", "emergency"].includes(item.severity) || item.category === "risk_alert" ? "high" : "low"),
        icon: ["critical", "high", "emergency"].includes(item.severity) ? "critical" : item.severity === "warning" ? "warning" : "safe",
        status: item.is_read ? "Reviewed" : "Unread",
        time: item.created_at ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "medium", hour12: true }).format(new Date(item.created_at.endsWith?.("Z") || /[+-]\d\d:\d\d$/.test(item.created_at) ? item.created_at : `${item.created_at}Z`)) : "Just now",
      })));
    } catch (error) { console.error("Notification loading error", error); setAlerts([]); }
  };

  const handleMarkReviewed = async (id) => {
    await fetch(apiUrl(`/notifications/${id}/read`), { method: "PATCH", headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
    setAlerts((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: "Reviewed" }
          : item
      )
    );
  };

  const filteredAlerts = alerts.filter((item) => {
    if (filter === "all") return true;
    return item.riskLevel === filter;
  });

  const critical =
    alerts.filter((a) => a.riskLevel === "high").length;

  const warning =
    alerts.filter((a) => a.riskLevel === "medium").length;

  const healthy =
    alerts.filter((a) => a.riskLevel === "low").length;

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-cover bg-center flex"
      style={{
        backgroundImage: `url(${bgImage})`,
      }}
    >
      {/* Glass Overlay with gentle pastel gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100/40 via-purple-50/25 to-sky-100/40 backdrop-blur-[2px]"></div>

      {/* Floating Blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-pink-300 blur-[140px] opacity-25 animate-pulse"></div>
      <div
        className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-sky-300 blur-[150px] opacity-25 animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>
      <div
        className="absolute top-1/2 left-1/2 w-80 h-80 rounded-full bg-pink-200 blur-[120px] opacity-15 animate-pulse"
        style={{ animationDelay: "1s" }}
      ></div>

      <UserSidebar />

      {/* MAIN CONTENT */}
      <div className="relative z-10 flex-1 px-4 py-5 pt-20 sm:px-6 lg:ml-64 lg:px-8 xl:px-10 lg:pt-6 overflow-y-auto min-h-screen max-w-[1600px]">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-6 mb-6 sticky top-0 bg-white/40 backdrop-blur-md py-3 px-5 rounded-2xl border border-white/60 shadow-sm z-20">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-pink-300 blur-xl opacity-60 animate-pulse"></div>
              <div className="relative bg-gradient-to-r from-pink-500 to-sky-400 p-3.5 rounded-2xl shadow-md shadow-pink-200">
                <Bell className="text-white w-7 h-7 animate-bounce" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-extrabold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent">
                Pregnancy Risk Alerts
              </h1>
              <p className="text-gray-500 text-sm mt-0.5">
                Real-time clinical triage & notification telemetry for{" "}
                <span className="font-semibold text-pink-600">
                  {currentUser.name}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-white/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/80 shadow-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-bold text-gray-700">Triage Monitoring Active</span>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <SummaryCard
            title="Critical Risk"
            value={critical}
            color="from-red-500 to-pink-500"
            badgeBg="bg-red-50 text-red-600"
            icon={<ShieldAlert className="w-7 h-7 text-white" />}
          />
          <SummaryCard
            title="Moderate Warnings"
            value={warning}
            color="from-amber-400 to-pink-400"
            badgeBg="bg-amber-50 text-amber-600"
            icon={<AlertTriangle className="w-7 h-7 text-white" />}
          />
          <SummaryCard
            title="Normal / Safe"
            value={healthy}
            color="from-sky-400 to-blue-500"
            badgeBg="bg-sky-50 text-sky-600"
            icon={<Heart className="w-7 h-7 text-white" />}
          />
          <SummaryCard
            title="Reviewed Alerts"
            value={
              alerts.filter(
                (item) => item.status === "Reviewed"
              ).length
            }
            color="from-purple-400 to-pink-400"
            badgeBg="bg-purple-50 text-purple-600"
            icon={<CheckCircle className="w-7 h-7 text-white" />}
          />
        </div>

        {/* Filter Controls */}
        <div className="bg-gradient-to-br from-pink-500/10 via-white/70 to-sky-500/10 backdrop-blur-2xl rounded-3xl shadow-sm p-4 mb-6 border border-white/70">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2.5 text-gray-800">
              <SlidersHorizontal className="text-pink-500 w-5 h-5" />
              <h2 className="font-bold text-base">Filter Alert Stream</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all", label: "All Alerts", count: alerts.length },
                { id: "high", label: "Critical", count: critical },
                { id: "medium", label: "Warnings", count: warning },
                { id: "low", label: "Normal", count: healthy },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 flex items-center gap-2 ${
                    filter === tab.id
                      ? "bg-gradient-to-r from-pink-500 to-sky-400 text-white shadow-md shadow-pink-200"
                      : "bg-white/60 text-gray-700 hover:bg-white border border-white/80"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    filter === tab.id ? "bg-white/30 text-white" : "bg-pink-100 text-pink-600"
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Alert Cards Stream */}
        <div className="space-y-4">
          {filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className="bg-gradient-to-br from-pink-500/5 via-white/80 to-sky-500/5 backdrop-blur-2xl rounded-3xl shadow-[0_4px_20px_rgba(244,114,182,0.06)] border border-white/80 p-6 hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex flex-col lg:flex-row justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-1">
                    {alert.icon === "critical" && (
                      <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-500 flex items-center justify-center text-xl shadow-xs border border-red-200">
                        <ShieldAlert className="w-6 h-6 animate-pulse" />
                      </div>
                    )}
                    {alert.icon === "warning" && (
                      <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-500 flex items-center justify-center text-xl shadow-xs border border-amber-200">
                        <AlertTriangle className="w-6 h-6 animate-pulse" />
                      </div>
                    )}
                    {alert.icon === "safe" && (
                      <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-500 flex items-center justify-center text-xl shadow-xs border border-sky-200">
                        <Activity className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-xl font-bold text-gray-800">
                        {alert.title}
                      </h2>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                        alert.riskLevel === "high" 
                          ? "bg-red-100 text-red-700 border border-red-200" 
                          : alert.riskLevel === "medium" 
                          ? "bg-amber-100 text-amber-700 border border-amber-200" 
                          : "bg-sky-100 text-sky-700 border border-sky-200"
                      }`}>
                        {alert.riskLevel}
                      </span>
                    </div>

                    <p className="text-gray-600 mt-2 text-sm leading-relaxed max-w-3xl">
                      {alert.message}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 mt-4">
                      <span className="bg-pink-50 text-pink-700 border border-pink-100 px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                        <FaUser className="w-3 h-3" />
                        {currentUser.name}
                      </span>
                      <span className="bg-sky-50 text-sky-700 border border-sky-100 px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                        <Clock className="w-3 h-3" />
                        {alert.time}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end">
                  {alert.status === "Unread" ? (
                    <button
                      onClick={() => handleMarkReviewed(alert.id)}
                      className="flex items-center gap-2 bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white px-5 py-2.5 rounded-2xl font-bold text-xs shadow-md shadow-pink-200/70 hover:scale-105 transition-all duration-300"
                    >
                      <span>Acknowledge</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-xs">
                      <CheckCircle className="w-4 h-4 text-emerald-500" />
                      Reviewed & Acknowledged
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}

          {filteredAlerts.length === 0 && (
            <div className="bg-gradient-to-br from-pink-500/10 via-white/80 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-12 text-center border border-white/80 shadow-sm">
              <CheckCircle className="mx-auto w-16 h-16 text-emerald-500 mb-3" />
              <h2 className="text-2xl font-extrabold text-gray-800">
                All Telemetry Normal!
              </h2>
              <p className="text-gray-500 mt-2 text-sm max-w-md mx-auto">
                No active pregnancy risk notifications found in this triage view.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500 border-t border-pink-100/50 pt-6">
          <p>© 2026 GlowCare Healthcare Systems — Intelligent Maternal Monitoring Platform</p>
        </div>
      </div>
    </div>
  );
}

/* ===== SUMMARY CARD ===== */
const SummaryCard = ({ title, value, color, icon, badgeBg }) => {
  return (
    <div className="bg-gradient-to-br from-pink-500/10 via-white/70 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-5 shadow-sm border border-white/70 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
      <div className="flex items-center justify-between">
        <div
          className={`w-12 h-12 rounded-2xl bg-gradient-to-r ${color} flex items-center justify-center shadow-md shadow-pink-200/50`}
        >
          {icon}
        </div>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${badgeBg}`}>
          Live
        </span>
      </div>
      <h3 className="mt-3 text-gray-500 text-xs font-bold uppercase tracking-wider">
        {title}
      </h3>
      <h1 className="text-3xl font-extrabold mt-1 text-gray-800">
        {value}
      </h1>
    </div>
  );
};

export default Alerts;
