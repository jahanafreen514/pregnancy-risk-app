import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { 
  AlertTriangle, 
  CalendarDays, 
  MessageSquare, 
  RefreshCw, 
  Stethoscope, 
  Users, 
  TrendingUp, 
  ShieldCheck, 
  Activity,
  ArrowUpRight,
  BellRing
} from "lucide-react";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import AdminLayout from "./AdminLayout";
import { apiUrl } from "../../config/runtime";

export default function AdminDashboard() {
  const [data, setData] = useState({ 
    users: 0, 
    doctors: 0, 
    appointments: 0, 
    highRiskRecords: 0, 
    mediumRiskRecords: 0, 
    lowRiskRecords: 0, 
    unreadAlerts: 0, 
    reports: 0 
  });
  const [, setRecentDoctors] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [feedbackTotal, setFeedbackTotal] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setError("");
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem("token") || ""}` };
      const [dashboard, doctors, users, feedback] = await Promise.all([
        fetch(apiUrl("/admin/dashboard"), { headers }),
        fetch(apiUrl("/admin/doctors"), { headers }),
        fetch(apiUrl("/admin/users"), { headers }),
        fetch(apiUrl("/feedback/summary"), { headers })
      ]);
      const dashboardData = await dashboard.json();
      const doctorsData = await doctors.json();
      const usersData = await users.json();
      const feedbackData = await feedback.json();
      if (!dashboard.ok) throw new Error(dashboardData.detail || "Unable to load dashboard.");
      setData(dashboardData);
      setRecentDoctors((Array.isArray(doctorsData) ? doctorsData : []).slice(0, 5));
      setRecentUsers((Array.isArray(usersData) ? usersData : []).filter(item => item.role === "user").slice(0, 5));
      setFeedbackTotal(feedback.ok ? feedbackData.total || 0 : 0);
    } catch (e) {
      setError(e.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const cards = [
    { label: "Registered Mothers", value: data.users, icon: Users, gradient: "from-pink-500 to-rose-400", bgGlow: "bg-pink-100/50", sub: "Active pregnancies" },
    { label: "Verified Clinicians", value: data.doctors, icon: Stethoscope, gradient: "from-purple-500 to-pink-400", bgGlow: "bg-purple-100/50", sub: "Telemedicine staff" },
    { label: "Consultations", value: data.appointments, icon: CalendarDays, gradient: "from-sky-500 to-cyan-400", bgGlow: "bg-sky-100/50", sub: "Scheduled visits" },
    { label: "Critical Triage", value: data.highRiskRecords, icon: AlertTriangle, gradient: "from-amber-500 to-rose-500", bgGlow: "bg-amber-100/50", sub: "High maternal risk" }
  ];

  const activity = [
    { name: "Consults", value: data.appointments },
    { name: "Lab Reports", value: data.reports },
    { name: "Feedback", value: feedbackTotal },
    { name: "Triage Alerts", value: data.unreadAlerts }
  ];

  const risk = [
    { name: "Low Risk", value: data.lowRiskRecords || 0, color: "#34d399" },
    { name: "Medium Risk", value: data.mediumRiskRecords || 0, color: "#f59e0b" },
    { name: "High Risk", value: data.highRiskRecords || 0, color: "#f43f5e" }
  ];

  const hasActivity = activity.some((item) => item.value > 0);
  const hasRisk = risk.some((item) => item.value > 0);
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const blankDays = monthStart.getDay();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

  return (
    <AdminLayout activeTab="dashboard">
      <div className="space-y-8">
        {/* Header Ribbon */}
        <header className="relative overflow-hidden rounded-3xl border border-white/70 bg-white/80 p-6 sm:p-8 shadow-xl backdrop-blur-2xl">
          <div className="absolute top-0 right-0 w-80 h-40 bg-gradient-to-l from-pink-200/40 via-sky-200/30 to-transparent rounded-bl-full pointer-events-none" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase bg-pink-100/80 text-pink-700 border border-pink-200/60">
                  <ShieldCheck className="w-3.5 h-3.5" /> Admin Command Center
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase bg-emerald-100/80 text-emerald-700 border border-emerald-200/60">
                  <Activity className="w-3.5 h-3.5 animate-pulse" /> Live Telemetry
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-gray-900 via-pink-600 to-sky-600 bg-clip-text text-transparent">
                Platform Operations Overview
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500">
                Hospital Network Activity & Maternal Risk Distribution — {today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
              </p>
            </div>
            
            <button 
              onClick={load} 
              disabled={loading}
              className="group flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-sky-400 px-5 py-2.5 font-bold text-white shadow-lg shadow-pink-200/50 hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 transition-transform duration-700 ${loading ? "animate-spin" : "group-hover:rotate-180"}`} />
              <span>Refresh Telemetry</span>
            </button>
          </div>
        </header>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50/90 p-4 text-sm font-semibold text-red-600 shadow-sm flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 4 Primary KPI Stats */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ label, value, icon: Icon, gradient, bgGlow, sub }) => (
            <div 
              key={label} 
              className="group relative overflow-hidden rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:border-pink-200"
            >
              <div className={`absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 rounded-full ${bgGlow} blur-xl group-hover:scale-150 transition-all duration-500`} />
              <div className="relative flex items-center justify-between mb-4">
                <div className={`rounded-2xl bg-gradient-to-br ${gradient} p-3.5 text-white shadow-lg transition-transform duration-300 group-hover:scale-110`}>
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-xs font-bold text-slate-400 group-hover:text-pink-500 transition-colors flex items-center gap-0.5">
                  KPI <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
              <p className="mt-1 text-3xl sm:text-4xl font-black text-slate-800 tracking-tight">{value || 0}</p>
              <p className="mt-2 text-xs font-semibold text-slate-500">{sub}</p>
            </div>
          ))}
        </div>

        {/* Analytics & Risk Breakdown */}
        <div className="grid gap-6 xl:grid-cols-3">
          {/* Operational Activity Bar Chart */}
          <section className="rounded-3xl border border-white/70 bg-white/80 p-6 sm:p-7 shadow-xl backdrop-blur-xl xl:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <TrendingUp className="text-pink-500 w-5 h-5" /> Operational Throughput
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">Real-time aggregate counts across services</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-pink-50 text-pink-600 border border-pink-100">
                System Active
              </span>
            </div>

            {hasActivity ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={activity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12, fontWeight: 600 }} stroke="#e2e8f0" />
                  <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 12 }} stroke="#e2e8f0" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "rgba(255, 255, 255, 0.9)", backdropFilter: "blur(8px)", borderRadius: "16px", border: "1px solid #fbcfe8", boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
                  />
                  <Bar dataKey="value" radius={[12, 12, 0, 0]} fill="url(#barGradient)" />
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ec4899" />
                      <stop offset="100%" stopColor="#38bdf8" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="Activity will appear after appointments, reports, feedback, or alerts are created." />
            )}
          </section>

          {/* Maternal Risk Pie Chart */}
          <section className="rounded-3xl border border-white/70 bg-white/80 p-6 sm:p-7 shadow-xl backdrop-blur-xl flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <AlertTriangle className="text-amber-500 w-5 h-5" /> Risk Stratification
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">XGBoost ML classification distribution</p>
            </div>

            <div className="my-auto py-4">
              {hasRisk ? (
                <div className="flex flex-col items-center">
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie 
                        data={risk} 
                        dataKey="value" 
                        nameKey="name" 
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={4}
                      >
                        {risk.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                    </PieChart>
                  </ResponsiveContainer>
                  
                  <div className="flex justify-center gap-4 text-xs font-bold mt-2">
                    {risk.map((item) => (
                      <div key={item.name} className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-slate-600">{item.name} ({item.value})</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <EmptyChart message="Risk distribution will appear after maternal health assessments." />
              )}
            </div>

            <div className="p-3 bg-pink-50/50 rounded-2xl border border-pink-100 text-xs text-slate-500 text-center font-medium">
              ML Model confidence benchmark: 94.2% AUC-ROC
            </div>
          </section>

          {/* Recent Patients */}
          <section className="rounded-3xl border border-white/70 bg-white/80 p-6 sm:p-7 shadow-xl backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <Users className="text-pink-500 w-5 h-5" /> Active Patient Cohort
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">Recently registered mothers</p>
              </div>
              <Link to="/admin-users" className="text-xs font-bold text-pink-600 hover:text-pink-700 hover:underline">
                View All →
              </Link>
            </div>
            
            <div className="space-y-3">
              {recentUsers.map(user => (
                <div key={user.id} className="flex items-center justify-between rounded-2xl bg-pink-50/40 hover:bg-pink-50/80 p-3.5 border border-pink-100/50 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-pink-400 to-sky-300 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                      {user.name?.charAt(0).toUpperCase() || "M"}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-800">{user.name}</p>
                      <p className="text-xs text-slate-400">{user.email}</p>
                    </div>
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${user.is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                    {user.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
              ))}
              {recentUsers.length === 0 && (
                <p className="py-8 text-center text-xs font-semibold text-slate-400">No patient accounts registered yet.</p>
              )}
            </div>
          </section>

          {/* Interactive Live Calendar */}
          <section className="rounded-3xl border border-white/70 bg-white/80 p-6 sm:p-7 shadow-xl backdrop-blur-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <CalendarDays className="text-sky-500 w-5 h-5" /> Clinic Schedule
              </h2>
              <span className="text-xs font-bold text-slate-500">
                {today.toLocaleDateString(undefined, { month: "short", year: "numeric" })}
              </span>
            </div>
            
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-slate-400 mb-2">
              {["S","M","T","W","T","F","S"].map((day, idx) => (
                <span key={idx} className="py-1">{day}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
              {Array.from({ length: blankDays }, (_, i) => (
                <span key={`blank-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const dayNum = i + 1;
                const isToday = dayNum === today.getDate();
                return (
                  <span 
                    key={i} 
                    className={`rounded-xl py-2 font-semibold transition-all ${
                      isToday 
                        ? "bg-gradient-to-r from-pink-500 to-sky-400 font-bold text-white shadow-md scale-105" 
                        : "text-slate-700 hover:bg-pink-50/70"
                    }`}
                  >
                    {dayNum}
                  </span>
                );
              })}
            </div>
          </section>

          {/* Feedback & Alert Center */}
          <section className="rounded-3xl border border-white/70 bg-white/80 p-6 sm:p-7 shadow-xl backdrop-blur-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center text-xl shadow-sm">
                  <MessageSquare />
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-100">
                  Satisfaction Index
                </span>
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mt-4">Total Patient Reviews</p>
              <p className="mt-1 text-4xl font-black text-slate-800">{feedbackTotal}</p>
            </div>

            <div className="mt-6 space-y-4">
              <Link 
                to="/feedback" 
                className="w-full block text-center rounded-2xl bg-gradient-to-r from-sky-400 to-pink-500 hover:from-sky-500 hover:to-pink-600 py-2.5 text-xs font-bold text-white shadow-md hover:shadow-sky-200/50 transition-all"
              >
                Inspect Feedback Stream →
              </Link>
              
              <div className="rounded-2xl bg-pink-50/40 border border-pink-100/60 p-3.5 space-y-2 text-xs text-slate-600">
                <div className="flex items-center justify-between font-semibold">
                  <span className="flex items-center gap-1.5"><BellRing className="w-3.5 h-3.5 text-pink-500" /> Pending Risk Alerts:</span>
                  <b className="text-pink-600 bg-pink-100 px-2 py-0.5 rounded-full">{data.unreadAlerts || 0}</b>
                </div>
                <div className="flex items-center justify-between font-semibold">
                  <span>Processed Reports:</span>
                  <b className="text-slate-800">{data.reports || 0}</b>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}

const EmptyChart = ({ message }) => (
  <div className="flex h-[200px] items-center justify-center rounded-2xl border border-dashed border-pink-200 bg-pink-50/30 px-6 text-center text-xs font-medium text-slate-400">
    {message}
  </div>
);
