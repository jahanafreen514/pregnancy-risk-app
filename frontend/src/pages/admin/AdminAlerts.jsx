import React, { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";
import { Bell, AlertTriangle, CheckCircle, Eye, Trash2, Clock, ShieldAlert, Sparkles, Filter } from "lucide-react";

function AdminAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    loadAlerts();
    const interval = setInterval(loadAlerts, 8000);
    return () => clearInterval(interval);
  }, []);

  const loadAlerts = () => {
    const allUsers = JSON.parse(localStorage.getItem("users")) || [];
    const alertList = [];

    allUsers.forEach(user => {
      const riskData = JSON.parse(localStorage.getItem(`riskData_${user.email}`));
      if (riskData && (riskData.risk === "High" || riskData.risk === "Moderate")) {
        alertList.push({
          id: Date.now() + Math.random(),
          user: user.name || "Unknown",
          email: user.email,
          risk: riskData.risk,
          score: riskData.score,
          symptoms: riskData.symptoms || [],
          riskFactors: riskData.riskFactors || [],
          time: new Date().toISOString(),
          read: false,
        });
      }
    });

    setAlerts(alertList);
  };

  const markAsRead = (id) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, read: true } : a));
  };

  const deleteAlert = (id) => {
    setAlerts(alerts.filter(a => a.id !== id));
  };

  const filteredAlerts = filter === "all" 
    ? alerts 
    : alerts.filter(a => a.risk.toLowerCase() === filter.toLowerCase());

  const getRiskBadge = (risk) => {
    switch (risk) {
      case "High": return "bg-rose-100 text-rose-700 border-rose-200";
      case "Moderate": return "bg-amber-100 text-amber-700 border-amber-200";
      default: return "bg-emerald-100 text-emerald-700 border-emerald-200";
    }
  };

  const unreadCount = alerts.filter(a => !a.read).length;

  return (
    <AdminLayout activeTab="alerts">
      <div className="space-y-8">
        {/* Header Ribbon */}
        <div className="flex flex-wrap justify-between items-center gap-4 bg-white/80 backdrop-blur-2xl p-6 sm:p-8 rounded-3xl shadow-xl border border-white/70">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 flex items-center justify-center text-white text-xl shadow-md">
                <ShieldAlert className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-gray-900 via-rose-600 to-pink-600 bg-clip-text text-transparent">
                  Emergency Triage & Alert Stream
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
                  Real-time algorithmic risk warnings and maternal escalation alerts
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold bg-rose-50 border border-rose-200 text-rose-700 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              {unreadCount} Unhandled Case{unreadCount === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="bg-white/80 backdrop-blur-2xl rounded-3xl p-4 sm:p-5 border border-white/70 shadow-xl flex flex-wrap gap-2 items-center">
          <span className="text-xs font-bold text-slate-400 mr-2 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Severity Filter:
          </span>
          {[
            { id: "all", label: "All Escalations", count: alerts.length },
            { id: "high", label: "Critical Risk", count: alerts.filter(a => a.risk === "High").length },
            { id: "moderate", label: "Moderate Warning", count: alerts.filter(a => a.risk === "Moderate").length }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all duration-300 ${
                filter === tab.id
                  ? "bg-gradient-to-r from-pink-500 to-sky-400 text-white shadow-md shadow-pink-200/50 scale-105"
                  : "bg-white/70 text-slate-600 border border-pink-100 hover:bg-pink-50"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Alerts List */}
        <div className="space-y-4">
          {filteredAlerts.map((alert) => (
            <div 
              key={alert.id} 
              className={`group relative overflow-hidden rounded-3xl p-6 border shadow-xl backdrop-blur-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-0.5 ${
                !alert.read 
                  ? "bg-rose-50/40 border-rose-200" 
                  : "bg-white/80 border-white/70"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg flex-shrink-0 shadow-sm transition-transform group-hover:scale-105 ${
                    !alert.read ? "bg-rose-100 text-rose-600 animate-pulse" : "bg-slate-100 text-slate-400"
                  }`}>
                    {!alert.read ? <AlertTriangle className="w-6 h-6" /> : <Bell className="w-6 h-6" />}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-extrabold text-slate-800 text-base">{alert.user}</h3>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getRiskBadge(alert.risk)}`}>
                        {alert.risk} Triage
                      </span>
                      {!alert.read && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500 text-white shadow-sm">
                          New Warning
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-500">{alert.email}</p>
                    
                    {/* Symptoms and Risk Factors */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {alert.symptoms?.slice(0, 3).map((s, i) => (
                        <span key={i} className="px-2.5 py-1 bg-pink-100/70 border border-pink-200/60 rounded-xl text-xs font-semibold text-pink-700">
                          {s}
                        </span>
                      ))}
                      {alert.riskFactors?.slice(0, 3).map((f, i) => (
                        <span key={i} className="px-2.5 py-1 bg-rose-100/70 border border-rose-200/60 rounded-xl text-xs font-semibold text-rose-700">
                          ⚠️ {f}
                        </span>
                      ))}
                    </div>

                    <p className="text-[11px] font-medium text-slate-400 mt-3 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Triggered: {new Date(alert.time).toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-end sm:self-start">
                  {!alert.read && (
                    <button
                      onClick={() => markAsRead(alert.id)}
                      className="p-2.5 rounded-2xl bg-sky-50 text-sky-600 hover:bg-sky-100 border border-sky-100 shadow-sm transition-all"
                      title="Mark as Acknowledged"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => deleteAlert(alert.id)}
                    className="p-2.5 rounded-2xl bg-rose-50 text-rose-500 hover:bg-rose-100 border border-rose-100 shadow-sm transition-all"
                    title="Dismiss Triage Alert"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredAlerts.length === 0 && (
          <div className="text-center py-16 bg-white/80 backdrop-blur-2xl rounded-3xl border border-white/70 shadow-xl max-w-lg mx-auto p-8">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl shadow-sm">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Critical Alerts</h3>
            <p className="text-xs text-slate-500 mt-1">All maternal cases are stable or currently triaged by attending doctors.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default AdminAlerts;
