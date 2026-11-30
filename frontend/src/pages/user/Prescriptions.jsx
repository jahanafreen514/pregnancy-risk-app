import React, { useCallback, useEffect, useState, useMemo } from "react";
import { apiUrl } from "../../config/runtime";
import { 
  FaCheckCircle, 
  FaClipboardList, 
  FaPills, 
  FaSyncAlt, 
  FaUserMd, 
  FaClock, 
  FaCalendarCheck, 
  FaPrescriptionBottleAlt,
  FaShieldAlt,
  FaSpinner
} from "react-icons/fa";
import { Link } from "react-router-dom";
import UserSidebar from "../../components/UserSidebar";
import bg from "../../assets/images/bg.png";

const API_URL = apiUrl();

export default function Prescriptions() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const headers = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token") || localStorage.getItem("access_token") || ""}`,
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/prescriptions/my-prescriptions`, { headers: headers() });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to load prescriptions.");
      const unique = new Map();
      (Array.isArray(data) ? data : []).forEach((item) => {
        const key = [item.medicine, item.dosage, item.doctor_name].join("|").toLowerCase();
        const existing = unique.get(key);
        const currentIsActive = item.status === "active" && !item.reviewed_by_patient;
        const existingIsActive = existing?.status === "active" && !existing?.reviewed_by_patient;
        if (!existing || (currentIsActive && !existingIsActive)) unique.set(key, item);
      });
      setItems([...unique.values()]);
    } catch (loadError) {
      setError(loadError.message || "Unable to load prescriptions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateReview = async (item, reviewed) => {
    setUpdatingId(item.id);
    try {
      const response = await fetch(`${API_URL}/prescriptions/${item.id}/reviewed`, {
        method: "PATCH", headers: headers(), body: JSON.stringify({ reviewed }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to update prescription.");
      setItems((current) => current.map((entry) => entry.id === item.id ? data.data : entry));
    } catch (updateError) {
      setError(updateError.message || "Unable to update prescription.");
    } finally {
      setUpdatingId("");
    }
  };

  const filteredItems = useMemo(() => {
    if (activeFilter === "all") return items;
    if (activeFilter === "completed") {
      return items.filter(i => i.status === "completed" || i.reviewed_by_patient);
    }
    if (activeFilter === "active") {
      return items.filter(i => !(i.status === "completed" || i.reviewed_by_patient) && i.status !== "cancelled");
    }
    return items;
  }, [items, activeFilter]);

  const activeCount = items.filter(i => !(i.status === "completed" || i.reviewed_by_patient) && i.status !== "cancelled").length;
  const completedCount = items.filter(i => i.status === "completed" || i.reviewed_by_patient).length;

  return (
    <main 
      className="relative min-h-screen bg-cover bg-center bg-fixed flex" 
      style={{ backgroundImage: `url(${bg})` }}
    >
      {/* Pastel Frosted Overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100/40 via-purple-50/25 to-sky-100/40 backdrop-blur-[2px]"></div>
      <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-pink-300 blur-[140px] opacity-25 animate-pulse pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-sky-300 blur-[150px] opacity-25 animate-pulse pointer-events-none" style={{ animationDelay: "2s" }}></div>

      <UserSidebar />

      <div className="relative z-10 flex-1 px-4 py-5 pt-20 sm:px-6 lg:ml-64 lg:px-8 xl:px-10 lg:pt-8 min-h-screen overflow-y-auto">
        <div className="mx-auto max-w-[1550px]">
          {/* Header Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/60 bg-gradient-to-br from-pink-500/10 via-white/70 to-sky-500/10 p-6 shadow-[0_8px_32px_rgba(244,114,182,0.08)] backdrop-blur-2xl">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-sky-400 flex items-center justify-center text-white text-xl shadow-md shadow-pink-200">
                  <FaPrescriptionBottleAlt />
                </div>
                <div>
                  <h1 className="text-3xl font-extrabold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent">
                    Digital Prescriptions
                  </h1>
                  <p className="mt-0.5 text-sm text-gray-500">
                    Verified doctor medications, dosages, and daily adherence tracking.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link 
                to="/dashboard" 
                className="rounded-2xl border border-white/80 bg-white/70 px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-white hover:shadow-md transition-all duration-300"
              >
                Dashboard
              </Link>
              <button 
                onClick={load} 
                className="rounded-2xl bg-gradient-to-r from-pink-500 to-sky-400 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-pink-200/70 hover:from-pink-600 hover:to-sky-500 hover:scale-105 transition-all duration-300 flex items-center gap-2"
              >
                <FaSyncAlt className={`text-xs ${loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-gradient-to-br from-pink-500/10 via-white/60 to-purple-500/10 backdrop-blur-xl rounded-2xl p-4 border border-white/70 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Prescribed</p>
                <p className="text-2xl font-extrabold text-gray-800 mt-1">{items.length}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-500 border border-pink-100 flex items-center justify-center text-lg">
                <FaPills />
              </div>
            </div>

            <div className="bg-gradient-to-br from-sky-500/10 via-white/60 to-blue-500/10 backdrop-blur-xl rounded-2xl p-4 border border-white/70 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Active Regimens</p>
                <p className="text-2xl font-extrabold text-sky-600 mt-1">{activeCount}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-500 border border-sky-100 flex items-center justify-center text-lg">
                <FaClock />
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-500/10 via-white/60 to-teal-500/10 backdrop-blur-xl rounded-2xl p-4 border border-white/70 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Completed / Reviewed</p>
                <p className="text-2xl font-extrabold text-emerald-600 mt-1">{completedCount}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 border border-emerald-100 flex items-center justify-center text-lg">
                <FaCalendarCheck />
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-2 mb-6 bg-white/40 backdrop-blur-md p-1.5 rounded-2xl border border-white/60 w-fit">
            {[
              { id: "all", label: "All Medications", count: items.length },
              { id: "active", label: "Active Courses", count: activeCount },
              { id: "completed", label: "Completed", count: completedCount },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 flex items-center gap-2 ${
                  activeFilter === tab.id
                    ? "bg-gradient-to-r from-pink-500 to-sky-400 text-white shadow-md shadow-pink-200"
                    : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeFilter === tab.id ? "bg-white/30 text-white" : "bg-pink-100 text-pink-600"}`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-6 rounded-2xl border border-red-200/80 bg-red-50/80 p-4 text-sm font-medium text-red-700 backdrop-blur-md">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-24 text-center">
              <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-500 font-medium">Retrieving verified clinical prescriptions...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-3xl border border-white/70 bg-gradient-to-br from-pink-500/10 via-white/70 to-sky-500/10 p-12 text-center shadow-lg backdrop-blur-2xl">
              <div className="w-16 h-16 rounded-full bg-pink-50 text-pink-400 flex items-center justify-center mx-auto mb-4 border border-pink-100">
                <FaClipboardList className="text-3xl" />
              </div>
              <h2 className="text-xl font-bold text-gray-800">No prescriptions found</h2>
              <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
                {activeFilter === "all" 
                  ? "Prescriptions issued by your doctor during consultations will appear here automatically."
                  : `No prescriptions matching the "${activeFilter}" filter.`}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {filteredItems.map((item) => {
                const completed = item.status === "completed" || item.reviewed_by_patient;
                const isUpdating = updatingId === item.id;

                return (
                  <article 
                    key={item.id} 
                    className="relative overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/10 p-6 shadow-[0_8px_32px_rgba(244,114,182,0.07)] backdrop-blur-2xl hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300"
                  >
                    {/* Watermark Rx symbol */}
                    <div className="absolute -right-4 -bottom-4 text-8xl font-serif text-pink-500/5 select-none pointer-events-none">
                      Rx
                    </div>

                    <div className="mb-4 flex items-start justify-between gap-3 relative z-10">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-pulse"></span>
                          <h2 className="text-xl font-extrabold text-gray-800">
                            {item.medicine}
                          </h2>
                        </div>
                        <p className="text-xs font-semibold text-sky-600 mt-1 flex items-center gap-1.5">
                          <FaUserMd className="text-sky-500" />
                          Dr. {item.doctor_name}
                        </p>
                      </div>

                      <span 
                        className={`rounded-full px-3 py-1 text-xs font-bold border shadow-xs ${
                          completed 
                            ? "bg-emerald-100 text-emerald-700 border-emerald-200" 
                            : item.status === "cancelled" 
                            ? "bg-gray-100 text-gray-600 border-gray-200" 
                            : "bg-sky-100 text-sky-700 border-sky-200"
                        }`}
                      >
                        {completed ? "Completed" : item.status || "Active"}
                      </span>
                    </div>

                    <div className="space-y-2.5 text-sm text-gray-700 bg-white/50 backdrop-blur-md p-4 rounded-2xl border border-white/60 relative z-10">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-medium">Dosage</span>
                        <span className="font-bold text-gray-800 bg-pink-50 px-2 py-0.5 rounded-md border border-pink-100">{item.dosage}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-medium">Schedule & Timing</span>
                        <span className="font-semibold text-gray-700">{item.frequency} · {item.timing}</span>
                      </div>
                      {item.instructions && (
                        <div className="pt-2 border-t border-pink-100/60 text-xs">
                          <span className="text-gray-500 block font-medium mb-0.5">Doctor Instructions:</span>
                          <p className="text-gray-600 italic bg-pink-50/40 p-2 rounded-xl">{item.instructions}</p>
                        </div>
                      )}
                    </div>

                    <label className={`mt-4 flex cursor-pointer items-center gap-3 rounded-2xl p-3 text-xs font-semibold transition-all relative z-10 ${
                      completed 
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200/60" 
                        : "bg-pink-50/70 text-gray-700 hover:bg-pink-100/70 border border-pink-100"
                    }`}>
                      {isUpdating ? (
                        <FaSpinner className="h-4 w-4 text-pink-500 animate-spin" />
                      ) : (
                        <input 
                          type="checkbox" 
                          checked={completed} 
                          disabled={item.status === "cancelled" || isUpdating} 
                          onChange={(event) => updateReview(item, event.target.checked)} 
                          className="h-4 w-4 accent-pink-500 rounded cursor-pointer" 
                        />
                      )}
                      <span className="flex-1">
                        {completed ? "Prescription confirmed as reviewed & completed" : "Mark as reviewed & currently taking"}
                      </span>
                      <FaCheckCircle className={completed ? "text-emerald-500 text-base" : "text-gray-300 text-base"} />
                    </label>
                  </article>
                );
              })}
            </div>
          )}

          {/* Bottom Security Note */}
          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
            <FaShieldAlt className="text-pink-400" />
            <span>Encrypted e-Prescription telemetry signed by registered clinicians</span>
          </div>
        </div>
      </div>
    </main>
  );
}
