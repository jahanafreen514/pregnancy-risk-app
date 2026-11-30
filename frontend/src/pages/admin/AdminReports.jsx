import React, { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";
import { apiUrl } from "../../config/runtime";
import {
  FileText,
  Search,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  Heart,
  Droplets,
  Calendar
} from "lucide-react";

const API_URL = apiUrl();

const AdminReports = () => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");

  const [stats, setStats] = useState({
    total: 0,
    high: 0,
    medium: 0,
    low: 0
  });

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const response = await fetch(`${API_URL}/admin/reports`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      const data = await response.json();
      const reportsData = Array.isArray(data) ? data : data.reports || data.data || [];

      setReports(reportsData);
      setFilteredReports(reportsData);

      setStats({
        total: reportsData.length,
        high: reportsData.filter(r => r.risk_level?.toLowerCase() === "high").length,
        medium: reportsData.filter(r => r.risk_level?.toLowerCase() === "medium").length,
        low: reportsData.filter(r => r.risk_level?.toLowerCase() === "low").length
      });
    } catch (error) {
      console.log("REPORT FETCH ERROR:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = [...reports];
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        report =>
          report.patient_name?.toLowerCase().includes(search) ||
          report.patient_email?.toLowerCase().includes(search)
      );
    }

    if (riskFilter !== "all") {
      filtered = filtered.filter(
        report => report.risk_level?.toLowerCase() === riskFilter
      );
    }

    setFilteredReports(filtered);
  }, [searchTerm, riskFilter, reports]);

  const getRiskStyle = (risk) => {
    switch (risk?.toLowerCase()) {
      case "high":
        return "bg-rose-100 text-rose-700 border-rose-200";
      case "medium":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "low":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <AdminLayout activeTab="reports">
      <div className="space-y-8">
        {/* Header Ribbon */}
        <div className="flex flex-wrap justify-between items-center gap-4 bg-white/80 backdrop-blur-2xl p-6 sm:p-8 rounded-3xl shadow-xl border border-white/70">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-sky-400 flex items-center justify-center text-white text-xl shadow-md">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-gray-900 via-pink-600 to-sky-600 bg-clip-text text-transparent">
                  Clinical Assessment Reports
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
                  Automated maternal risk classifications, biometrics, and medical summaries
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={loadReports}
            disabled={loading}
            className="group flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-sky-400 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:shadow-pink-300/50 hover:scale-105 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : "group-hover:rotate-180"} transition-transform duration-500`} />
            <span>Refresh Reports</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Generated" value={stats.total} icon={<FileText className="w-5 h-5 text-sky-500" />} bg="bg-sky-50" border="border-sky-100" />
          <StatCard title="High Risk" value={stats.high} icon={<AlertTriangle className="w-5 h-5 text-rose-500" />} bg="bg-rose-50" border="border-rose-100" />
          <StatCard title="Medium Risk" value={stats.medium} icon={<Clock className="w-5 h-5 text-amber-500" />} bg="bg-amber-50" border="border-amber-100" />
          <StatCard title="Low Risk" value={stats.low} icon={<CheckCircle className="w-5 h-5 text-emerald-500" />} bg="bg-emerald-50" border="border-emerald-100" />
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-white/80 backdrop-blur-2xl rounded-3xl p-4 sm:p-5 border border-white/70 shadow-xl flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-[240px] relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search reports by mother's name, registered email..."
              className="w-full pl-11 pr-4 py-3 border border-pink-100 bg-white/70 backdrop-blur-sm rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-pink-400 transition-all"
            />
          </div>

          <select
            value={riskFilter}
            onChange={e => setRiskFilter(e.target.value)}
            className="border border-pink-100 bg-white/70 rounded-2xl px-4 py-3 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-pink-400 transition-all"
          >
            <option value="all">All Risk Levels</option>
            <option value="high">High Risk Only</option>
            <option value="medium">Medium Risk Only</option>
            <option value="low">Low Risk Only</option>
          </select>
        </div>

        {/* Report Cards Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400">
            <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-xs font-semibold">Aggregating maternal risk logs...</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {filteredReports.map((report, index) => (
              <div
                key={report.id || index}
                className="group relative overflow-hidden rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl backdrop-blur-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 hover:border-pink-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-400 to-sky-300 text-white font-black text-sm flex items-center justify-center shadow-sm">
                        {report.patient_name?.charAt(0) || "M"}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-base text-slate-800">{report.patient_name || "Unknown Patient"}</h3>
                        <p className="text-xs text-slate-400 font-medium">{report.patient_email}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${getRiskStyle(report.risk_level)}`}>
                      {report.risk_level || "Unknown"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 py-3 border-y border-pink-50 text-xs text-slate-600">
                    <div className="bg-pink-50/50 p-2.5 rounded-2xl border border-pink-100/40">
                      <p className="text-[10px] uppercase font-bold text-slate-400">ML Confidence Score</p>
                      <p className="text-sm font-black text-pink-600 mt-0.5">{report.risk_score || 0}%</p>
                    </div>
                    <div className="bg-sky-50/50 p-2.5 rounded-2xl border border-sky-100/40">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Logged Symptoms</p>
                      <p className="text-sm font-black text-sky-600 mt-0.5">{report.symptoms?.length || 0} features</p>
                    </div>
                  </div>

                  {report.vitals && (
                    <div className="mt-3 p-3 rounded-2xl bg-gradient-to-r from-pink-50/60 to-sky-50/60 border border-pink-100/50 flex items-center justify-between text-xs font-semibold text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-pink-500" />
                        BP: {report.vitals.bpSystolic}/{report.vitals.bpDiastolic} mmHg
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5 text-rose-500" />
                        HR: {report.vitals.heartRate} bpm
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 text-[11px] font-medium text-slate-400 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Report Generated
                  </span>
                  <span>{report.created_at ? new Date(report.created_at).toLocaleDateString() : "Recent Record"}</span>
                </div>
              </div>
            ))}

            {filteredReports.length === 0 && (
              <div className="text-center col-span-2 py-16 text-slate-400 bg-white/80 rounded-3xl border border-white/70">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-30 text-pink-500" />
                <p className="text-sm font-semibold">No medical reports match the query criteria.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

const StatCard = ({ title, value, icon, bg, border }) => (
  <div className={`bg-white/80 backdrop-blur-2xl rounded-3xl p-5 border border-white/70 shadow-xl flex items-center gap-4 transition-all duration-300 hover:-translate-y-1`}>
    <div className={`p-3 rounded-2xl ${bg} ${border} border shadow-sm`}>
      {icon}
    </div>
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{title}</p>
      <h2 className="text-2xl font-black text-slate-800 mt-0.5">{value}</h2>
    </div>
  </div>
);

export default AdminReports;
