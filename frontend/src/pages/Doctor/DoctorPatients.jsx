// DoctorPatients.jsx

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaUsers,
  FaChartLine,
  FaCalendarCheck,
  FaFileMedical,
  FaPrescription,
  FaBell,
  FaUserMd,
  FaCog,
  FaSignOutAlt,
  FaSearch,
  FaSpinner,
  FaExclamationTriangle,
  FaCheckCircle,
  FaAmbulance,
  FaEnvelope,
  FaPhone,
  FaHeartbeat,
  FaBaby,
  FaNotesMedical,
  FaTimes,
} from "react-icons/fa";

import bg from "../../assets/images/bg.png";

const DoctorPatients = () => {
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // LOGIN CHECK
  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser || currentUser.role !== "doctor") {
      navigate("/doctor-login");
      return;
    }

    setDoctor(currentUser);
    loadPatients();
  }, [navigate]);

  // LOAD PATIENTS FROM PREDICTION FLOW
  const loadPatients = () => {
    setLoading(true);

    try {
      const storedPatients = JSON.parse(localStorage.getItem("doctorPatientUpdates")) || [];

      const formattedPatients = storedPatients.map((item, index) => ({
        id: item.email || index,
        name: item.patient || "Unknown Patient",
        email: item.email || "N/A",
        phone: item.phone || "N/A",
        age: item.vitals?.age || "N/A",
        gender: item.gender || "Not specified",
        lastVisit: item.updatedAt || new Date().toISOString(),
        pregnancyWeek: item.vitals?.pregnancy_week || "N/A",
        riskLevel: item.risk || "Low",
        riskScore: item.score || 0,
        confidence: item.confidence || 0,
        symptoms: item.symptoms || [],
        riskFactors: item.riskFactors || [],
        vitals: item.vitals || {},
        updatedAt: item.updatedAt || new Date().toLocaleString(),
        notes: "",
      }));

      setPatients(formattedPatients);
      setFilteredPatients(formattedPatients);
    } catch (error) {
      console.log("Patient loading error:", error);
      setPatients([]);
      setFilteredPatients([]);
    }

    setLoading(false);
  };

  // FILTER FUNCTION
  useEffect(() => {
    let data = [...patients];

    if (searchTerm.trim()) {
      const value = searchTerm.toLowerCase();
      data = data.filter(
        (patient) =>
          patient.name.toLowerCase().includes(value) ||
          patient.email.toLowerCase().includes(value)
      );
    }

    if (riskFilter !== "all") {
      data = data.filter(
        (patient) => patient.riskLevel.toLowerCase() === riskFilter.toLowerCase()
      );
    }

    setFilteredPatients(data);
  }, [searchTerm, riskFilter, patients]);

  // REAL TIME UPDATE LISTENER
  useEffect(() => {
    const updatePatients = () => {
      loadPatients();
    };

    window.addEventListener("dataUpdated", updatePatients);
    window.addEventListener("storage", updatePatients);

    return () => {
      window.removeEventListener("dataUpdated", updatePatients);
      window.removeEventListener("storage", updatePatients);
    };
  }, []);

  // HELPERS
  const openPatient = (patient) => {
    setSelectedPatient(patient);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedPatient(null);
    setShowModal(false);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setRiskFilter("all");
  };

  const totalPatients = patients.length;
  const highRisk = patients.filter((p) => p.riskLevel === "High").length;
  const mediumRisk = patients.filter((p) => p.riskLevel === "Medium").length;
  const lowRisk = patients.filter((p) => p.riskLevel === "Low").length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pink-50">
        <FaSpinner className="text-5xl text-pink-500 animate-spin" />
      </div>
    );
  }

  return (
    <div
      className="relative min-h-screen overflow-y-auto bg-cover bg-center flex"
      style={{ backgroundImage: `url(${bg})` }}
    >
      {/* Glass Overlay with gentle pastel gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100/40 via-purple-50/25 to-sky-100/40 backdrop-blur-[2px]"></div>

      {/* Floating Blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-pink-300 blur-[140px] opacity-25 animate-pulse pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-sky-300 blur-[150px] opacity-25 animate-pulse pointer-events-none" style={{ animationDelay: "2s" }}></div>

      {/* MAIN CONTENT */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-20 lg:pt-6 pb-12 lg:ml-64 min-h-screen">
        {/* HEADER */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6 sticky top-0 bg-white/40 backdrop-blur-md py-3 px-5 rounded-2xl border border-white/60 shadow-sm z-20">
          <div>
            <h2 className="text-2xl font-extrabold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent flex gap-2 items-center">
              <FaUsers className="text-pink-500 animate-bounce" />
              Patient Telemetry & Records
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Real-time risk triage, vitals, and gestational profiles</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadPatients}
              className="bg-white/70 hover:bg-white text-gray-700 font-bold text-xs px-4 py-2.5 rounded-2xl border border-white/80 shadow-xs hover:shadow-md transition-all flex gap-2 items-center"
            >
              <FaSpinner className={loading ? "animate-spin" : ""} />
              Refresh Roster
            </button>
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard title="Total Patients" value={totalPatients} icon={<FaUsers />} color="pink" />
          <StatCard title="Critical Risk" value={highRisk} icon={<FaAmbulance />} color="red" />
          <StatCard title="Need Attention" value={mediumRisk} icon={<FaExclamationTriangle />} color="yellow" />
          <StatCard title="Stable Track" value={lowRisk} icon={<FaCheckCircle />} color="green" />
        </div>

        {/* FILTERS */}
        <div className="bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-4 shadow-sm border border-white/70 mb-6 flex gap-3 flex-wrap">
          <div className="flex-1 min-w-[220px] relative">
            <FaSearch className="absolute left-3.5 top-3.5 text-gray-400" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search patient by name or email..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-white/80 bg-white/70 text-sm font-semibold outline-none focus:ring-2 focus:ring-pink-400 focus:bg-white transition-all shadow-xs"
            />
          </div>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="px-4 py-2.5 rounded-2xl border border-white/80 bg-white/70 text-xs font-bold outline-none focus:ring-2 focus:ring-pink-400 shadow-xs"
          >
            <option value="all">All Risk Tiers</option>
            <option value="High">🔴 High Risk</option>
            <option value="Medium">🟠 Moderate Risk</option>
            <option value="Low">🟢 Low Risk / Stable</option>
          </select>

          <button onClick={clearFilters} className="px-5 py-2.5 rounded-2xl bg-white/80 hover:bg-white text-gray-700 text-xs font-bold border border-white/80 shadow-xs transition-all">
            Clear Filters
          </button>
        </div>

        {/* PATIENT LIST */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredPatients.map((patient) => (
            <div
              key={patient.id}
              className="bg-gradient-to-br from-pink-500/10 via-white/80 to-sky-500/10 backdrop-blur-2xl rounded-3xl border border-white/80 shadow-[0_8px_32px_rgba(244,114,182,0.06)] hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 p-6 flex flex-col justify-between"
            >
              <div>
                {/* Patient Header */}
                <div className="flex justify-between items-start gap-3">
                  <div className="flex gap-3.5 items-center">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-white text-lg font-bold shadow-md shadow-pink-200">
                      {patient.name?.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-gray-800 text-base">{patient.name}</h3>
                      <p className="text-xs text-gray-500 truncate max-w-[150px]">{patient.email}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5 font-mono">ID: {String(patient.id).slice(0, 8)}</p>
                    </div>
                  </div>

                  {/* Risk Badge */}
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border shadow-xs ${
                      patient.riskLevel?.toLowerCase() === "high"
                        ? "bg-rose-100 text-rose-700 border-rose-200"
                        : patient.riskLevel?.toLowerCase() === "medium" || patient.riskLevel?.toLowerCase() === "moderate"
                        ? "bg-amber-100 text-amber-700 border-amber-200"
                        : "bg-emerald-100 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    {patient.riskLevel}
                  </span>
                </div>

                {/* Medical Summary */}
                <div className="grid grid-cols-2 gap-2.5 mt-5">
                  <div className="bg-white/60 backdrop-blur-md rounded-2xl p-3 border border-white/70">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Age</p>
                    <p className="font-extrabold text-gray-800 text-sm mt-0.5">{patient.age}</p>
                  </div>

                  <div className="bg-white/60 backdrop-blur-md rounded-2xl p-3 border border-white/70">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Pregnancy Week</p>
                    <p className="font-extrabold text-pink-600 text-sm mt-0.5">{patient.pregnancyWeek}</p>
                  </div>
                </div>

                {/* Risk Bar */}
                <div className="mt-4 bg-white/60 backdrop-blur-md p-3 rounded-2xl border border-white/70">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500 font-semibold">Risk Probability Score</span>
                    <span className="font-bold text-gray-800">{patient.riskScore}%</span>
                  </div>
                  <div className="w-full bg-gray-200/80 rounded-full h-2 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        patient.riskScore > 65 ? "bg-rose-500" : patient.riskScore > 35 ? "bg-amber-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${patient.riskScore}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => openPatient(patient)}
                className="w-full mt-5 py-3 rounded-2xl bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white font-bold text-xs shadow-md shadow-pink-200/70 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
              >
                <FaFileMedical />
                Inspect Clinical Telemetry
              </button>
            </div>
          ))}

          {filteredPatients.length === 0 && (
            <div className="col-span-full py-16 text-center bg-white/60 backdrop-blur-xl rounded-3xl border border-white/80 p-8">
              <FaUsers className="mx-auto text-4xl text-gray-300 mb-2" />
              <p className="text-gray-700 font-bold">No patients match the filter criteria</p>
              <p className="text-xs text-gray-400 mt-1">Try resetting the risk filter or search keywords.</p>
            </div>
          )}
        </div>
      </div>

      {/* MEDICAL RECORD MODAL */}
      {showModal && selectedPatient && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl p-6">
            {/* HEADER */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <FaNotesMedical className="text-pink-500" />
                  Patient Medical Record
                </h2>
                <p className="text-sm text-gray-500 mt-1">Complete pregnancy health summary</p>
              </div>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-red-500 text-xl"
              >
                <FaTimes />
              </button>
            </div>

            {/* PATIENT PROFILE */}
            <div className="bg-gradient-to-r from-pink-50 to-sky-50 rounded-2xl p-5 flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                {selectedPatient.name?.charAt(0)}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800">{selectedPatient.name}</h3>
                <div className="text-sm text-gray-600 space-y-1 mt-1">
                  <p>
                    <FaEnvelope className="inline mr-2" />
                    {selectedPatient.email}
                  </p>
                  <p>
                    <FaPhone className="inline mr-2" />
                    {selectedPatient.phone}
                  </p>
                </div>
              </div>
            </div>

            {/* AI PREDICTION SUMMARY */}
            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-red-50 rounded-xl p-4">
                <p className="text-xs text-gray-500">Risk Level</p>
                <p className="font-bold text-lg text-red-600">{selectedPatient.riskLevel}</p>
              </div>
              <div className="bg-pink-50 rounded-xl p-4">
                <p className="text-xs text-gray-500">AI Risk Score</p>
                <p className="font-bold text-lg text-pink-600">{selectedPatient.riskScore}%</p>
              </div>
              <div className="bg-green-50 rounded-xl p-4">
                <p className="text-xs text-gray-500">Confidence</p>
                <p className="font-bold text-lg text-green-600">{selectedPatient.confidence}%</p>
              </div>
            </div>

            {/* PREGNANCY DETAILS */}
            <div className="mt-6">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <FaBaby className="text-pink-500" />
                Pregnancy Details
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  ["Age", selectedPatient.vitals?.age],
                  ["Pregnancy Week", selectedPatient.vitals?.pregnancy_week],
                  ["Baby Count", selectedPatient.vitals?.baby_count],
                  ["Baby Weight", selectedPatient.vitals?.baby_weight],
                ].map((item, index) => (
                  <div key={index} className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-400">{item[0]}</p>
                    <p className="font-bold text-gray-700">{item[1] || "N/A"}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* VITALS */}
            <div className="mt-6">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <FaHeartbeat className="text-red-500" />
                Vitals Monitoring
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  ["Blood Pressure", `${selectedPatient.vitals?.systolic_bp || "-"} / ${selectedPatient.vitals?.diastolic_bp || "-"}`],
                  ["Heart Rate", `${selectedPatient.vitals?.heart_rate || "-"} bpm`],
                  ["BMI", selectedPatient.vitals?.bmi],
                  ["Temperature", selectedPatient.vitals?.body_temp],
                ].map((item, index) => (
                  <div key={index} className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-400">{item[0]}</p>
                    <p className="font-bold">{item[1] || "N/A"}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* SYMPTOMS SECTION */}
            <div className="mt-6">
              <h3 className="font-bold text-gray-800 mb-3">Reported Symptoms</h3>
              <div className="flex flex-wrap gap-2">
                {selectedPatient.symptoms && selectedPatient.symptoms.length > 0 ? (
                  selectedPatient.symptoms.map((symptom, index) => (
                    <span
                      key={index}
                      className="px-3 py-2 rounded-full bg-pink-100 text-pink-700 text-sm"
                    >
                      {symptom}
                    </span>
                  ))
                ) : (
                  <p className="text-gray-400 text-sm">No symptoms recorded</p>
                )}
              </div>
            </div>

            {/* RISK FACTORS */}
            <div className="mt-6">
              <h3 className="font-bold text-gray-800 mb-3">AI Risk Factors</h3>
              {selectedPatient.riskFactors && selectedPatient.riskFactors.length > 0 ? (
                <div className="space-y-2">
                  {selectedPatient.riskFactors.map((factor, index) => (
                    <div
                      key={index}
                      className="bg-orange-50 border border-orange-100 rounded-xl p-3 text-sm text-orange-700 flex gap-2 items-center"
                    >
                      <FaExclamationTriangle />
                      {factor}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-green-50 rounded-xl p-3 text-green-700 text-sm">
                  <FaCheckCircle className="inline mr-2" />
                  No major risk factors detected
                </div>
              )}
            </div>

            {/* HEALTH SUMMARY */}
            <div className="mt-6 bg-gradient-to-r from-pink-50 to-sky-50 rounded-2xl p-5">
              <h3 className="font-bold text-gray-800 mb-3">Health Summary</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Latest Prediction</p>
                  <p className="font-bold">{selectedPatient.riskLevel} Risk</p>
                </div>
                <div>
                  <p className="text-gray-500">Last Updated</p>
                  <p className="font-bold">{selectedPatient.updatedAt}</p>
                </div>
                <div>
                  <p className="text-gray-500">Pregnancy Status</p>
                  <p className="font-bold text-green-600">Monitoring Required</p>
                </div>
                <div>
                  <p className="text-gray-500">Doctor Review</p>
                  <p className="font-bold">Pending</p>
                </div>
              </div>
            </div>

            {/* DOCTOR NOTES */}
            <div className="mt-6">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <FaNotesMedical className="text-pink-500" />
                Doctor Notes
              </h3>
              <textarea
                placeholder="Add medical notes for this patient..."
                className="w-full h-28 rounded-xl border border-gray-200 p-3 outline-none focus:ring-2 focus:ring-pink-400"
              ></textarea>
            </div>

            {/* MODAL ACTIONS */}
            <div className="mt-6 flex gap-3 border-t pt-4">
              <button
                onClick={closeModal}
                className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200"
              >
                Close
              </button>
              <button className="flex-1 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-sky-400 text-white font-semibold">
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Sidebar Item
const NavItem = ({ label, icon, to, active, onClick, badge }) => (
  <Link
    to={to}
    onClick={onClick}
    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm ${
      active
        ? "bg-gradient-to-r from-pink-500 to-sky-400 text-white shadow-lg"
        : "text-gray-600 hover:bg-pink-50 hover:text-pink-500"
    }`}
  >
    <span className="text-lg">{icon}</span>
    <span className="flex-1 font-medium">{label}</span>
    {badge > 0 && (
      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
        {badge}
      </span>
    )}
  </Link>
);

// Stats Card
const StatCard = ({ title, value, icon, color }) => (
  <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-4 shadow-lg border border-pink-100">
    <div className="flex items-center gap-3">
      <div className="p-3 rounded-full bg-pink-100 text-pink-600">{icon}</div>
      <div>
        <p className="text-xl font-bold text-gray-800">{value}</p>
        <p className="text-xs text-gray-500">{title}</p>
      </div>
    </div>
  </div>
);

export default DoctorPatients;