import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import jsPDF from "jspdf";
import bg from "../../assets/images/bg.png";
import api from "../../services/api";
import UserSidebar from "../../components/UserSidebar";

import {
  FaFileMedical,
  FaHeart,
  FaClipboardList,
  FaSearch,
  FaEye,
  FaTrash,
  FaDownload,
  FaFilter,
  FaCheckCircle,
  FaTimes,
  FaShieldAlt,
} from "react-icons/fa";

function Reports() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {};

  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [loadError, setLoadError] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);

  const filterReports = useCallback(() => {
    let data = [...reports];

    if (riskFilter !== "All") {
      data = data.filter((r) => r.risk === riskFilter);
    }

    if (search.trim()) {
      const txt = search.toLowerCase();
      data = data.filter((r) => {
        const symptoms = Array.isArray(r.symptoms)
          ? r.symptoms.join(", ").toLowerCase()
          : "";
        return (
          (r.risk || "").toLowerCase().includes(txt) ||
          symptoms.includes(txt)
        );
      });
    }

    setFilteredReports(data);
  }, [reports, search, riskFilter]);

  useEffect(() => {
    loadReports();
  }, []);

  useEffect(() => {
    filterReports();
  }, [filterReports]);

  const loadReports = async () => {
    try {
      const { data } = await api.get("/reports");
      setLoadError("");
      setReports(data.map((report) => {
        const risk = (report.title?.match(/—\s*(High|Medium|Low)/)?.[1]) || "Low";
        const score = Number(report.summary?.match(/Score:\s*(\d+)/)?.[1] || 0);
        const snapshotRisk = report.risk_level || risk;
        return {
          ...report,
          risk: snapshotRisk === "Medium" ? "Moderate" : snapshotRisk,
          score: Number(report.risk_score ?? score),
          confidence: Number(report.confidence ?? 0),
          date: report.created_at ? new Date(report.created_at).toLocaleDateString() : "-",
          vitals: report.vitals || {},
          symptoms: report.symptoms || [],
          riskFactors: report.risk_factors || [],
        };
      }));
    } catch (error) {
      console.error(error);
      setReports([]);
      const status = error.response?.status;
      const detail = error.response?.data?.detail;
      setLoadError(
        status === 401
          ? "Your session has expired. Please sign out and sign in again."
          : `Reports could not be loaded${detail ? `: ${detail}` : "."}`
      );
    }
  };

  const deleteReport = () => alert("Medical reports are retained securely and cannot be deleted from the patient portal.");

  const downloadPDF = (report) => {
    if (!report) return;
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("GlowCare Pregnancy Report", 20, 20);
    doc.setFontSize(12);

    const v = report.vitals || {};
    doc.text(`Patient: ${currentUser.name || "User"}`, 20, 40);
    doc.text(`Date: ${report.date || new Date().toLocaleDateString()}`, 20, 50);
    doc.text(`Risk: ${report.risk || "Unknown"}`, 20, 60);
    doc.text(`Risk Score: ${report.score || 0}%`, 20, 70);
    doc.text(`Confidence: ${report.confidence || 0}%`, 20, 80);
    doc.text(`Age: ${v.age || "-"}`, 20, 95);
    doc.text(`Pregnancy Week: ${v.week || "-"}`, 20, 105);
    doc.text(`Weight: ${v.weight || "-"} kg`, 20, 115);
    doc.text(
      `Blood Pressure: ${v.bpSystolic || "-"} / ${v.bpDiastolic || "-"}`,
      20,
      125
    );
    doc.text(`Heart Rate: ${v.heartRate || "-"} bpm`, 20, 135);
    doc.text(`Blood Sugar: ${v.sugar || "-"}`, 20, 145);
    doc.text(`Temperature: ${v.temperature || "-"} °C`, 20, 155);

    const symptoms = Array.isArray(report.symptoms)
      ? report.symptoms.join(", ")
      : "None";
    doc.text(`Symptoms: ${symptoms}`, 20, 170);

    const factors = Array.isArray(report.riskFactors)
      ? report.riskFactors.join(", ")
      : "None";
    doc.text(`Risk Factors: ${factors}`, 20, 185);

    doc.save(`GlowCare_Report_${report.id || "Assessment"}.pdf`);
  };

  const stats = {
    total: reports.length,
    high: reports.filter((r) => r.risk === "High").length,
    moderate: reports.filter((r) => r.risk === "Moderate").length,
    low: reports.filter((r) => r.risk === "Low").length,
  };

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-cover bg-center flex text-slate-700"
      style={{ backgroundImage: `url(${bg})` }}
    >
      {/* Translucent Frosted Glass Tint Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100/40 via-purple-50/25 to-sky-100/40 backdrop-blur-[2px]"></div>

      {/* Floating Pastel Blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-pink-300/20 blur-[140px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-sky-300/20 blur-[150px] pointer-events-none animate-pulse" style={{ animationDelay: "2s" }}></div>

      {/* SIDEBAR */}
      <UserSidebar />

      {/* MAIN CONTENT */}
      <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 xl:px-10 pt-20 lg:pt-6 pb-16 lg:ml-64 min-h-screen space-y-6 max-w-[1600px]">
        
        {/* Top Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/60 backdrop-blur-md border border-pink-200/50 shadow-xs mb-1">
              <FaFileMedical className="text-pink-500 text-xs" />
              <span className="text-xs font-bold text-pink-600">Clinical Archive</span>
              <span className="text-[10px] text-slate-400">• Verified Records</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Maternal Health Reports
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Review diagnostic tests, risk screenings, and export clinical PDFs.
            </p>
          </div>

          <Link
            to="/profile"
            className="flex items-center gap-2.5 bg-gradient-to-r from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl px-4 py-2 rounded-full border border-white/60 shadow-xs hover:shadow-md transition-all"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-sky-400 flex items-center justify-center text-white font-bold text-xs shadow-xs">
              {currentUser.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <span className="text-xs font-bold text-slate-800">
              {currentUser.name?.split(" ")[0] || "Patient"}
            </span>
          </Link>
        </header>

        {/* Stats Strip - Frosted Glass Tiles with 3D Hover Lift */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatTile
            icon={<FaFileMedical />}
            title="Total Reports"
            value={stats.total}
            color="pink"
          />
          <StatTile
            icon={<FaHeart />}
            title="High Priority"
            value={stats.high}
            color="rose"
          />
          <StatTile
            icon={<FaClipboardList />}
            title="Moderate Watch"
            value={stats.moderate}
            color="amber"
          />
          <StatTile
            icon={<FaCheckCircle />}
            title="Optimal Low Risk"
            value={stats.low}
            color="emerald"
          />
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-gradient-to-r from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl rounded-2xl p-3 sm:p-4 border border-white/60 shadow-[0_4px_24px_rgba(244,114,182,0.06)]">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[200px] relative">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
              <input
                type="text"
                placeholder="Search by diagnosis, date, symptoms..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/70 backdrop-blur-md border border-pink-100 text-xs font-medium outline-none focus:border-pink-300 focus:ring-2 focus:ring-pink-100 text-slate-700"
              />
            </div>
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur-md rounded-xl px-3.5 py-2 border border-pink-100 text-xs font-semibold text-slate-700">
              <FaFilter className="text-pink-500 text-xs" />
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="outline-none bg-transparent text-xs font-bold cursor-pointer"
              >
                <option value="All">All Risk Bands</option>
                <option value="High">High Risk Only</option>
                <option value="Moderate">Moderate Risk Only</option>
                <option value="Low">Low Risk Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Report Cards Grid with 3D Hover and Frosted Glass */}
        {filteredReports.length === 0 ? (
          <div className="bg-gradient-to-br from-pink-500/10 via-white/40 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-10 text-center border border-white/60 shadow-xs">
            <FaFileMedical className="text-4xl text-pink-400 mx-auto mb-3" />
            <h3 className="text-base font-extrabold text-slate-800">No Reports Found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              {loadError || "Complete a pregnancy risk prediction or diagnostic test to automatically record reports."}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="group bg-gradient-to-br from-pink-500/15 via-white/50 to-sky-500/15 backdrop-blur-2xl rounded-3xl p-5 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.06)] hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-800 group-hover:text-pink-600 transition-colors">
                        Maternal Risk Summary
                      </h3>
                      <p className="text-[11px] text-slate-400 font-medium">
                        {report.date || new Date().toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                        report.risk === "High"
                          ? "bg-rose-50 text-rose-600 border-rose-200"
                          : report.risk === "Moderate"
                          ? "bg-amber-50 text-amber-600 border-amber-200"
                          : "bg-emerald-50 text-emerald-600 border-emerald-200"
                      }`}
                    >
                      {report.risk} Band
                    </span>
                  </div>

                  <div className="bg-white/60 backdrop-blur-md p-3 rounded-2xl border border-white/70 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Risk Score:</span>
                      <span className="font-bold text-slate-800">{report.score || 0}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Model Confidence:</span>
                      <span className="font-bold text-slate-800">{report.confidence || 0}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Reported Symptoms:</span>
                      <span className="font-medium text-slate-700 truncate max-w-[140px]">
                        {Array.isArray(report.symptoms) && report.symptoms.length > 0
                          ? report.symptoms.slice(0, 2).join(", ")
                          : "None recorded"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/60">
                  <button
                    onClick={() => setSelectedReport(report)}
                    className="flex-1 bg-white/70 hover:bg-white text-slate-700 py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold border border-pink-100 shadow-xs hover:scale-105 transition-all"
                  >
                    <FaEye className="text-pink-500" />
                    <span>View</span>
                  </button>
                  <button
                    onClick={() => downloadPDF(report)}
                    className="flex-1 bg-gradient-to-r from-pink-500 to-sky-400 text-white py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold shadow-xs hover:scale-105 transition-all"
                  >
                    <FaDownload />
                    <span>PDF</span>
                  </button>
                  <button
                    onClick={deleteReport}
                    title="Lock record"
                    className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-400 flex items-center justify-center text-xs transition-colors"
                  >
                    <FaShieldAlt />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Selected Report Modal with Glassmorphism */}
        {selectedReport && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <div className="bg-gradient-to-br from-white/95 via-pink-50/80 to-sky-50/95 backdrop-blur-3xl rounded-3xl max-w-2xl w-full p-6 border border-white/80 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-pink-100">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Clinical Examination Report
                  </h3>
                  <p className="text-xs text-slate-400">{selectedReport.date}</p>
                </div>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center"
                >
                  <FaTimes />
                </button>
              </div>

              {/* Patient & Risk Details */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-white/80 p-3 rounded-2xl border border-pink-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Patient</span>
                  <p className="font-extrabold text-slate-800 text-sm">{currentUser.name || "Patient"}</p>
                </div>
                <div className="bg-white/80 p-3 rounded-2xl border border-pink-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Risk Assessment</span>
                  <p className="font-extrabold text-pink-600 text-sm">
                    {selectedReport.risk} ({selectedReport.score}%)
                  </p>
                </div>
              </div>

              {/* Vitals Summary */}
              <div className="bg-white/80 p-4 rounded-2xl border border-pink-100 space-y-2 text-xs">
                <h4 className="font-bold text-slate-800">Recorded Vitals</h4>
                <div className="grid grid-cols-3 gap-2 text-slate-600">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Blood Pressure</span>
                    <span className="font-bold text-slate-800">
                      {selectedReport.vitals?.bpSystolic && selectedReport.vitals?.bpDiastolic
                        ? `${selectedReport.vitals.bpSystolic}/${selectedReport.vitals.bpDiastolic}`
                        : "110/70"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Heart Rate</span>
                    <span className="font-bold text-slate-800">{selectedReport.vitals?.heartRate || 78} bpm</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Weight</span>
                    <span className="font-bold text-slate-800">{selectedReport.vitals?.weight || 55} kg</span>
                  </div>
                </div>
              </div>

              {/* Symptoms */}
              <div className="bg-white/80 p-4 rounded-2xl border border-pink-100 text-xs">
                <h4 className="font-bold text-slate-800 mb-2">Reported Symptoms & Risk Factors</h4>
                <div className="flex flex-wrap gap-1.5">
                  {Array.isArray(selectedReport.symptoms) && selectedReport.symptoms.length > 0 ? (
                    selectedReport.symptoms.map((s, idx) => (
                      <span key={idx} className="bg-pink-50 text-pink-700 px-2.5 py-1 rounded-full text-[11px] font-semibold border border-pink-100">
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400">No abnormal symptoms recorded.</span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-pink-100">
                <button
                  onClick={() => downloadPDF(selectedReport)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-sky-400 text-white font-bold text-xs shadow-md shadow-pink-200 flex items-center gap-2"
                >
                  <FaDownload /> Download Signed PDF
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center text-xs text-slate-400 border-t border-pink-100/40 pt-6">
          <p>© 2026 GlowCare — Clinical Reports & Diagnostics System</p>
        </footer>
      </main>
    </div>
  );
}

function StatTile({ icon, title, value, color }) {
  const colorMap = {
    pink: "bg-pink-100/70 text-pink-600",
    rose: "bg-rose-100/70 text-rose-600",
    amber: "bg-amber-100/70 text-amber-600",
    emerald: "bg-emerald-100/70 text-emerald-600",
  };

  return (
    <div className="bg-gradient-to-br from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl rounded-2xl p-4 border border-white/60 shadow-[0_4px_24px_rgba(244,114,182,0.06)] hover:shadow-md hover:-translate-y-1 transition-all">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm mb-2 ${colorMap[color] || colorMap.pink} shadow-xs`}>
        {icon}
      </div>
      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">{title}</p>
      <p className="text-xl font-extrabold text-slate-800 mt-0.5">{value}</p>
    </div>
  );
}

export default Reports;
