import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle, Clock, Search, RefreshCw, XCircle, ShieldCheck, Stethoscope, Building, Phone, Mail, FileText } from "lucide-react";
import AdminLayout from "./AdminLayout";
import { apiUrl } from "../../config/runtime";

const headers = () => ({ Authorization: `Bearer ${localStorage.getItem("token") || ""}` });
const verificationStatus = (doctor) => doctor.is_verified || doctor.verification_status === "approved" ? "approved" : doctor.verification_status || "not_uploaded";

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDoctors = async () => {
    setLoading(true); setMessage("");
    try {
      const response = await fetch(apiUrl("/admin/doctors"), { headers: headers() });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to load doctors.");
      setDoctors(Array.isArray(data) ? data : []);
    } catch (error) { setMessage(error.message || "Unable to load doctors."); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadDoctors(); }, []);

  const review = async (doctor, action) => {
    try {
      const response = await fetch(apiUrl(`/admin/doctors/${doctor.user_id}/${action}`), { method: "PUT", headers: headers() });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || `Unable to ${action} doctor.`);
      setMessage(action === "approve" ? "Doctor successfully verified and approved." : "Doctor application declined.");
      loadDoctors();
    } catch (error) { setMessage(error.message || "Review failed."); }
  };

  const openDocument = async (doctorId, type) => {
    const preview = window.open("", "_blank");
    try {
      const response = await fetch(apiUrl(`/doctors/${doctorId}/verification-document/${type}`), { headers: headers() });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || "Unable to open verification document.");
      }
      const objectUrl = URL.createObjectURL(await response.blob());
      if (preview) preview.location.href = objectUrl;
      else window.open(objectUrl, "_blank", "noopener,noreferrer");
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch (error) {
      if (preview) preview.close();
      setMessage(error.message || "Unable to open verification document.");
    }
  };

  const filtered = useMemo(() => doctors.filter((doctor) => {
    const haystack = [doctor.name, doctor.email, doctor.specialization, doctor.hospital].filter(Boolean).join(" ").toLowerCase();
    return haystack.includes(query.toLowerCase()) && (status === "all" || verificationStatus(doctor) === status);
  }), [doctors, query, status]);

  const totals = { 
    total: doctors.length, 
    approved: doctors.filter((d) => verificationStatus(d) === "approved").length, 
    pending: doctors.filter((d) => verificationStatus(d) === "pending").length 
  };

  return (
    <AdminLayout activeTab="doctors">
      <div className="space-y-8">
        {/* Header Ribbon */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/70 bg-white/80 p-6 sm:p-8 shadow-xl backdrop-blur-2xl">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-400 flex items-center justify-center text-white text-xl shadow-md">
                <Stethoscope className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-gray-900 via-pink-600 to-sky-600 bg-clip-text text-transparent">
                  Practitioner Credentials & Roster
                </h1>
                <p className="mt-0.5 text-xs sm:text-sm font-medium text-slate-500">
                  Review submitted clinical licenses and medical accreditation
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admin/doctor-verification"
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-500 to-rose-400 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:shadow-purple-300/50 hover:scale-105 transition-all"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>AI OCR Verification Hub</span>
            </Link>
            <button 
              onClick={loadDoctors} 
              disabled={loading}
              className="flex items-center gap-2 rounded-2xl bg-white/80 border border-pink-100 px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-pink-50 hover:text-pink-600 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-pink-500" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        {/* Status KPI Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total Doctors Registered", count: totals.total, color: "text-slate-800", bg: "from-sky-500 to-blue-400" },
            { label: "Approved Practitioners", count: totals.approved, color: "text-emerald-700", bg: "from-emerald-500 to-teal-400" },
            { label: "Pending Accreditation", count: totals.pending, color: "text-amber-700", bg: "from-amber-500 to-rose-400" }
          ].map(({ label, count, color, bg }) => (
            <div key={label} className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl backdrop-blur-xl">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
                <span className={`w-3 h-3 rounded-full bg-gradient-to-r ${bg}`} />
              </div>
              <p className={`text-3xl font-black ${color}`}>{count}</p>
            </div>
          ))}
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-wrap gap-3 rounded-3xl border border-white/70 bg-white/80 p-4 sm:p-5 shadow-xl backdrop-blur-xl items-center">
          <div className="relative min-w-[240px] flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              value={query} 
              onChange={(e) => setQuery(e.target.value)} 
              placeholder="Search by physician name, specialty, or affiliated hospital..." 
              className="w-full rounded-2xl border border-pink-100 bg-white/70 py-3 pl-11 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-pink-400 transition-all" 
            />
          </div>
          <select 
            value={status} 
            onChange={(e) => setStatus(e.target.value)} 
            className="rounded-2xl border border-pink-100 bg-white/70 px-4 py-3 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-pink-400 transition-all"
          >
            <option value="all">All Verification Statuses</option>
            <option value="pending">Pending Approval</option>
            <option value="approved">Approved & Active</option>
            <option value="rejected">Rejected</option>
            <option value="not_uploaded">Documents Missing</option>
          </select>
        </div>

        {message && (
          <div className="rounded-2xl bg-sky-50/90 border border-sky-200 p-4 text-xs font-bold text-sky-700 shadow-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {/* Doctors Grid */}
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {loading ? (
            <div className="col-span-full py-16 text-center text-slate-400">
              <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-xs font-semibold">Loading clinical practitioners...</p>
            </div>
          ) : filtered.map((doctor) => { 
            const current = verificationStatus(doctor); 
            return (
              <article 
                key={doctor.user_id} 
                className="group relative overflow-hidden rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:border-pink-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-400 flex items-center justify-center text-white font-black text-base shadow-md group-hover:scale-105 transition-transform">
                        {doctor.name?.charAt(0) || "D"}
                      </div>
                      <div>
                        <h2 className="font-extrabold text-base text-slate-800">{doctor.name}</h2>
                        <p className="text-xs font-semibold text-pink-600">{doctor.specialization || "General Obstetrician"}</p>
                      </div>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                      current === "approved" ? "bg-emerald-100 text-emerald-700 border border-emerald-200" : 
                      current === "pending" ? "bg-amber-100 text-amber-700 border border-amber-200" : 
                      "bg-rose-100 text-rose-700 border border-rose-200"
                    }`}>
                      {current}
                    </span>
                  </div>

                  <div className="space-y-2 py-3 border-y border-pink-50 text-xs text-slate-600">
                    <p className="flex items-center gap-2 font-medium">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{doctor.email}</span>
                    </p>
                    {doctor.phone && (
                      <p className="flex items-center gap-2 font-medium">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{doctor.phone}</span>
                      </p>
                    )}
                    <p className="flex items-center gap-2 font-medium">
                      <Building className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{doctor.hospital || "Independent Practice"}</span>
                    </p>
                  </div>

                  {/* Document Previews */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {doctor.license_image && (
                      <button 
                        type="button" 
                        onClick={() => openDocument(doctor.user_id, "license")} 
                        className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700 border border-sky-100 hover:bg-sky-100 transition-colors"
                      >
                        <FileText className="w-3 h-3" /> Medical License
                      </button>
                    )}
                    {doctor.hospital_id_image && (
                      <button 
                        type="button" 
                        onClick={() => openDocument(doctor.user_id, "hospital-id")} 
                        className="inline-flex items-center gap-1.5 rounded-xl bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-700 border border-purple-100 hover:bg-purple-100 transition-colors"
                      >
                        <FileText className="w-3 h-3" /> Hospital ID
                      </button>
                    )}
                  </div>
                </div>

                {/* Verification Actions */}
                <div className="mt-5 pt-3">
                  {current === "pending" ? (
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => review(doctor, "approve")} 
                        className="flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-md hover:shadow-emerald-200 transition-all"
                      >
                        <CheckCircle className="h-4 w-4" /> Approve
                      </button>
                      <button 
                        onClick={() => review(doctor, "reject")} 
                        className="flex items-center justify-center gap-1.5 rounded-2xl bg-rose-500 hover:bg-rose-600 py-2.5 text-xs font-bold text-white shadow-md hover:shadow-rose-200 transition-all"
                      >
                        <XCircle className="h-4 w-4" /> Decline
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500 bg-pink-50/40 p-2.5 rounded-2xl border border-pink-100/50">
                      <span className="flex items-center gap-1.5">
                        {current === "approved" ? (
                          <>
                            <CheckCircle className="h-4 w-4 text-emerald-500" />
                            <span className="text-emerald-700">Verified Practitioner</span>
                          </>
                        ) : (
                          <>
                            <Clock className="h-4 w-4 text-slate-400" />
                            <span>Action Completed</span>
                          </>
                        )}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            ); 
          })}
          {!loading && filtered.length === 0 && (
            <div className="col-span-full rounded-3xl bg-white/80 p-12 text-center text-slate-400 border border-white/70">
              <p className="text-sm font-semibold">No doctors found matching the query criteria.</p>
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
