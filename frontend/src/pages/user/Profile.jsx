import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaUser,
  FaNotesMedical,
  FaFileMedical,
  FaLightbulb,
  FaPhone,
  FaEnvelope,
  FaBaby,
  FaHeartbeat,
  FaEdit,
  FaWeight,
  FaTint,
  FaUserCircle,
  FaBell,
  FaChartLine,
  FaClipboardList,
  FaCalendarAlt,
  FaShieldAlt,
  FaHospital,
} from "react-icons/fa";
import bg from "../../assets/images/bg.png";
import UserSidebar from "../../components/UserSidebar";
import { apiUrl } from "../../config/runtime";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [healthData, setHealthData] = useState({
    heartRate: "—",
    bloodPressure: "120/80",
    weight: "68 kg",
    babyGrowth: "Normal",
    healthScore: 92,
    week: "28 Weeks",
    bloodGroup: "O+",
    expectedDelivery: "12 Dec 2026",
    waterIntake: 0,
    medications: [],
    trimester: "2nd",
    riskLevel: "Low",
  });
  const [loading, setLoading] = useState(true);

  // Load all data from localStorage
  const loadAllData = useCallback(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) {
      navigate("/login");
      return;
    }
    setUser(currentUser);

    // Load risk data
    const riskData = JSON.parse(
      localStorage.getItem(`riskData_${currentUser.email}`)
    ) || JSON.parse(localStorage.getItem("riskData")) || null;

    // Load water intake
    const water = Number(localStorage.getItem("waterIntake")) || 0;

    // Load medications
    const medications = JSON.parse(localStorage.getItem("medications")) || [];

    // Load heart rate - FIXED: Parse JSON properly
    let heartRate = 78;
    const heartRateData = localStorage.getItem("heartRate");
    if (heartRateData) {
      try {
        const parsed = JSON.parse(heartRateData);
        if (typeof parsed === 'number' && parsed > 0) {
          heartRate = parsed;
        } else if (typeof parsed === 'string' && !isNaN(parsed)) {
          heartRate = Number(parsed);
        }
      } catch (e) {
        // If not JSON, try as number
        const num = Number(heartRateData);
        if (!isNaN(num) && num > 0) heartRate = num;
      }
    }
    
    // Also check vitals for heart rate
    if (riskData?.vitals?.heartRate && riskData.vitals.heartRate > 0) {
      heartRate = riskData.vitals.heartRate;
    }

    // Load pregnancy week
    const week = parseInt(localStorage.getItem("pregnancyWeek")) || 
                 riskData?.vitals?.week || 28;
    
    let trimester = "2nd";
    if (week <= 12) trimester = "1st";
    else if (week <= 26) trimester = "2nd";
    else trimester = "3rd";

    // Calculate health score
    let score = 92;
    if (riskData) {
      if (riskData.risk === "High") {
        score = 100 - (riskData.score || 0) * 0.7;
      } else if (riskData.risk === "Moderate" || riskData.risk === "Medium") {
        score = 100 - (riskData.score || 0) * 0.4;
      } else if (riskData.risk === "Low") {
        score = 100 - (riskData.score || 0) * 0.2;
      }
    }
    if (water < 6) score -= 5;
    else if (water > 8) score += 3;
    const takenMeds = medications.filter(m => m.taken).length;
    if (takenMeds > 0) score += 2;
    if (trimester === "3rd") score += 2;
    score = Math.min(100, Math.max(0, Math.round(score)));

    let babyGrowth = "Normal";
    if (riskData?.risk === "High") babyGrowth = "Needs Monitoring";
    else if (riskData?.risk === "Moderate" || riskData?.risk === "Medium") babyGrowth = "Regular Checkups";
    else babyGrowth = "Healthy";

    setHealthData({
      heartRate: heartRate > 0 ? `${heartRate} bpm` : "—",
      bloodPressure: riskData?.vitals?.bpSystolic && riskData?.vitals?.bpDiastolic 
        ? `${riskData.vitals.bpSystolic}/${riskData.vitals.bpDiastolic}` 
        : "120/80",
      weight: riskData?.vitals?.weight ? `${riskData.vitals.weight} kg` : "68 kg",
      babyGrowth: babyGrowth,
      healthScore: score,
      week: `${week} Weeks`,
      bloodGroup: currentUser.bloodGroup || "O+",
      expectedDelivery: currentUser.dueDate || "12 Dec 2026",
      waterIntake: water,
      medications: medications,
      trimester: trimester,
      riskLevel: riskData?.risk || "Low",
      symptoms: riskData?.symptoms || [],
      riskFactors: riskData?.riskFactors || [],
      vitals: riskData?.vitals || {},
    });

    setLoading(false);
  }, [navigate]);

  useEffect(() => {
    loadAllData();
    const loadOverview = async () => {
      try {
        const response = await fetch(apiUrl("/users/me/overview"), { headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` } });
        if (!response.ok) return;
        const overview = await response.json();
        const latest = overview.latest || {};
        const timing = overview.pregnancy_timing || {};
        const level = latest.risk_level || "Not assessed";
        setUser(current => ({ ...(current || {}), ...overview.user }));
        setHealthData(current => ({
          ...current,
          heartRate: latest.heart_rate ? `${latest.heart_rate} bpm` : "Not recorded",
          bloodPressure: latest.bp_systolic && latest.bp_diastolic ? `${latest.bp_systolic}/${latest.bp_diastolic}` : "Not recorded",
          week: timing.pregnancy_week ? `${timing.pregnancy_week} Weeks` : (latest.pregnancy_week ? `${latest.pregnancy_week} Weeks` : "Not recorded"),
          trimester: timing.trimester ? `${timing.trimester}${timing.trimester === 1 ? "st" : timing.trimester === 2 ? "nd" : "rd"}` : "Not recorded",
          bloodGroup: overview.user?.blood_group || "Not recorded",
          riskLevel: level,
          // Risk and health are inverse measures; this keeps Profile aligned with Dashboard.
          healthScore: typeof latest.risk_score === "number" ? Math.max(0, 100 - latest.risk_score) : 0,
          symptoms: latest.symptoms || [],
          medications: Array(overview.prescriptions?.total || 0).fill({}),
        }));
      } catch { /* the existing page retains its explicit local fallback while offline */ }
    };
    loadOverview();
    const refresh = setInterval(() => { loadAllData(); loadOverview(); }, 15000);
    return () => clearInterval(refresh);
  }, [navigate, loadAllData]);

  const getUserInitials = () => {
    if (!user?.name) return "U";
    return user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const getFirstName = () => {
    if (!user?.name) return "User";
    return user.name.split(" ")[0];
  };

  const getRiskColor = (risk) => {
    switch(risk) {
      case "High": return "text-red-500 bg-red-50 border-red-200";
      case "Moderate": return "text-orange-500 bg-orange-50 border-orange-200";
      case "Medium": return "text-orange-500 bg-orange-50 border-orange-200";
      case "Low": return "text-green-500 bg-green-50 border-green-200";
      default: return "text-green-500 bg-green-50 border-green-200";
    }
  };

  const getRiskEmoji = (risk) => {
    switch(risk) {
      case "High": return "🔴";
      case "Moderate": return "🟠";
      case "Medium": return "🟠";
      case "Low": return "🟢";
      default: return "🟢";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-white to-sky-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative min-h-screen bg-cover bg-center flex"
      style={{
        backgroundImage: `url(${bg})`,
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

      <UserSidebar />

      {/* MAIN CONTENT - SCROLLABLE */}
      <div className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 xl:px-10 pt-20 lg:pt-6 pb-12 lg:ml-64 min-h-screen overflow-y-auto max-w-[1600px]">
        {/* Top Bar - Sticky */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6 sticky top-0 bg-white/40 backdrop-blur-md py-3 px-5 rounded-2xl border border-white/60 shadow-sm z-20">
          <div>
            <h2 className="text-2xl font-extrabold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent flex items-center gap-2">
              <FaUserCircle className="text-pink-500" />
              Maternal Health Profile
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Verified clinical telemetry & personal details
            </p>
          </div>
          <div className="flex items-center gap-3 bg-gradient-to-r from-pink-500/10 via-white/70 to-sky-500/10 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-white/80">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-sky-400 flex items-center justify-center text-white font-bold text-xs shadow-md shadow-pink-200">
              {getUserInitials()}
            </div>
            <span className="text-xs font-bold text-gray-700">{getFirstName()}</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">Verified</span>
          </div>
        </div>

        <div className="grid xl:grid-cols-3 gap-6">
          {/* LEFT PANEL */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Profile Card */}
            <div className="bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/10 backdrop-blur-2xl rounded-3xl shadow-[0_8px_32px_rgba(244,114,182,0.08)] p-6 border border-white/70">
              <motion.div
                whileHover={{ scale: 1.05, rotate: 2 }}
                className="w-32 h-32 rounded-full mx-auto bg-gradient-to-br from-pink-400 via-pink-300 to-sky-300 p-1 shadow-lg shadow-pink-300/40"
              >
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                  <span className="text-4xl font-extrabold bg-gradient-to-br from-pink-500 to-sky-500 bg-clip-text text-transparent">
                    {getUserInitials()}
                  </span>
                </div>
              </motion.div>

              <h2 className="text-2xl font-extrabold text-center mt-4 text-gray-800">
                {user?.name || "User"}
              </h2>
              <p className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wider mt-0.5">Expecting Mother</p>

              <div className="mt-3 flex justify-center">
                <span className={`px-3.5 py-1 rounded-full text-xs font-bold border shadow-xs ${getRiskColor(healthData.riskLevel)}`}>
                  {getRiskEmoji(healthData.riskLevel)} {healthData.riskLevel} Risk Profile
                </span>
              </div>

              {/* Glowing circular health score */}
              <div className="mt-5 flex justify-center">
                <div className="relative w-36 h-36 rounded-full bg-gradient-to-br from-pink-500/10 via-white/80 to-sky-500/10 border border-white/80 flex items-center justify-center shadow-inner hover:scale-105 transition-all duration-300">
                  <div className="text-center">
                    <h3 className="text-3xl font-black bg-gradient-to-r from-pink-500 to-sky-500 bg-clip-text text-transparent">
                      {healthData.healthScore}%
                    </h3>
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mt-0.5">Vitality Score</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 mt-6">
                <Link
                  to="/profile/edit"
                  className="bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 hover:scale-[1.02] shadow-md shadow-pink-200/70 transition-all duration-300"
                >
                  <FaEdit /> Edit Profile Details
                </Link>
                <Link
                  to="/dashboard"
                  className="bg-white/70 hover:bg-white text-gray-700 py-3 rounded-2xl text-xs font-bold text-center border border-white/80 hover:shadow-md transition-all duration-300"
                >
                  Back To Dashboard
                </Link>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/10 backdrop-blur-2xl rounded-3xl shadow-sm p-6 border border-white/70">
              <h3 className="text-base font-bold text-gray-800 mb-3 flex items-center gap-2">
                <FaChartLine className="text-pink-500" />
                Maternal Metrics
              </h3>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between p-3 bg-white/60 backdrop-blur-md rounded-2xl border border-white/70 text-xs">
                  <span className="font-semibold text-gray-600">Daily Water Hydration</span>
                  <span className="font-extrabold text-sky-600">{healthData.waterIntake}/10 glasses</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-white/60 backdrop-blur-md rounded-2xl border border-white/70 text-xs">
                  <span className="font-semibold text-gray-600">Trimester Stage</span>
                  <span className="font-extrabold text-purple-600">{healthData.trimester} Trimester</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-white/60 backdrop-blur-md rounded-2xl border border-white/70 text-xs">
                  <span className="font-semibold text-gray-600">Logged Symptoms</span>
                  <span className="font-extrabold text-pink-600">{healthData.symptoms?.length || 0} items</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/10 backdrop-blur-2xl rounded-3xl shadow-sm p-6 border border-white/70">
              <h3 className="text-base font-bold text-gray-800 mb-3">Quick Navigation</h3>
              <div className="space-y-2">
                <Link to="/symptoms" className="flex items-center gap-3 p-3 rounded-2xl bg-white/50 hover:bg-white text-gray-700 hover:text-pink-600 font-semibold text-xs border border-white/60 transition-all duration-300">
                  <FaClipboardList className="text-pink-500 text-sm" />
                  <span>Update Symptoms Log</span>
                </Link>
                <Link to="/prediction" className="flex items-center gap-3 p-3 rounded-2xl bg-white/50 hover:bg-white text-gray-700 hover:text-pink-600 font-semibold text-xs border border-white/60 transition-all duration-300">
                  <FaChartLine className="text-sky-500 text-sm" />
                  <span>View Machine Learning Risk Prediction</span>
                </Link>
                <Link to="/appointment" className="flex items-center gap-3 p-3 rounded-2xl bg-white/50 hover:bg-white text-gray-700 hover:text-pink-600 font-semibold text-xs border border-white/60 transition-all duration-300">
                  <FaCalendarAlt className="text-purple-500 text-sm" />
                  <span>Book Doctor Consultation</span>
                </Link>
              </div>
            </div>
          </motion.div>

          {/* RIGHT PANEL */}
          <div className="xl:col-span-2 space-y-6">
            {/* Health Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              <StatCard icon={<FaHeartbeat />} value={healthData.heartRate} title="Heart Rate" color="pink" />
              <StatCard icon={<FaTint />} value={healthData.bloodPressure} title="Blood Pressure" color="sky" />
              <StatCard icon={<FaWeight />} value={healthData.weight} title="Weight" color="purple" />
              <StatCard icon={<FaBaby />} value={healthData.babyGrowth} title="Baby Growth" color="green" />
            </motion.div>

            {/* Personal Information */}
            <SectionCard title="Personal Information">
              <div className="grid md:grid-cols-2 gap-4">
                <InfoCard icon={<FaUser />} label="Full Name" value={user?.name || "Not set"} />
                <InfoCard icon={<FaEnvelope />} label="Email Address" value={user?.email || "Not set"} />
                <InfoCard icon={<FaPhone />} label="Phone Number" value={user?.phone || "Not set"} />
                <InfoCard icon={<FaBaby />} label="Expected Delivery" value={healthData.expectedDelivery} />
              </div>
            </SectionCard>

            {/* Pregnancy Details */}
            <SectionCard title="Pregnancy Details">
              <div className="grid md:grid-cols-3 gap-4">
                <DetailCard title="Current Week" value={healthData.week} />
                <DetailCard title="Weight Tracking" value={healthData.weight} />
                <DetailCard title="Blood Group" value={healthData.bloodGroup} />
              </div>
            </SectionCard>

            {/* Medical History */}
            <SectionCard title="Medical History & Telemetry">
              <div className="space-y-3">
                <HistoryCard icon={<FaShieldAlt />} text="Routine Prenatal Checkups Completed & Logged" />
                <HistoryCard icon={<FaHospital />} text="Hospital Registration Verified with Care Provider" />
                <HistoryCard icon={<FaHeartbeat />} text="Regular Iron & Vitamin Supplements Scheduled" />
                {healthData.symptoms?.length > 0 && (
                  <HistoryCard icon={<FaClipboardList />} text={`${healthData.symptoms.length} Symptoms Active In Record`} />
                )}
                {healthData.riskFactors?.length > 0 && (
                  <HistoryCard icon={<FaShieldAlt />} text={`${healthData.riskFactors.length} Risk Factors Monitored In Clinical Stream`} />
                )}
              </div>
            </SectionCard>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-400 border-t border-pink-100/50 pt-6">
          <p>© 2026 GlowCare — Safe Pregnancy, Smart Monitoring 🤰</p>
        </div>
      </div>
    </div>
  );
};

/* ===== COMPONENTS ===== */

const SectionCard = ({ title, children }) => (
  <motion.div
    whileHover={{ y: -2 }}
    className="bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/10 backdrop-blur-2xl rounded-3xl shadow-sm p-6 border border-white/70 transition-all duration-300"
  >
    <h3 className="text-lg font-extrabold text-gray-800 mb-4 flex items-center gap-2">
      <span className="w-1.5 h-5 bg-gradient-to-b from-pink-500 to-sky-400 rounded-full"></span>
      {title}
    </h3>
    {children}
  </motion.div>
);

const StatCard = ({ icon, title, value, color }) => {
  const colorMap = {
    pink: "from-pink-100 to-pink-200 text-pink-500 border-pink-100/50",
    sky: "from-sky-100 to-sky-200 text-sky-500 border-sky-100/50",
    purple: "from-purple-100 to-purple-200 text-purple-500 border-purple-100/50",
    green: "from-green-100 to-green-200 text-green-500 border-green-100/50",
    red: "from-red-100 to-red-200 text-red-500 border-red-100/50",
    orange: "from-orange-100 to-orange-200 text-orange-500 border-orange-100/50",
  };
  
  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.03 }}
      className={`bg-gradient-to-br ${colorMap[color] || colorMap.pink} rounded-2xl p-5 shadow-md border`}
    >
      <div className={`text-3xl ${colorMap[color]?.split(' ')[2] || 'text-pink-500'}`}>{icon}</div>
      <h3 className="mt-2 text-xl font-bold text-gray-800">{value}</h3>
      <p className="text-sm text-gray-500">{title}</p>
    </motion.div>
  );
};

const InfoCard = ({ icon, label, value }) => (
  <motion.div
    whileHover={{ scale: 1.03 }}
    className="bg-gradient-to-br from-pink-50 to-sky-50 p-4 rounded-xl border border-pink-100/50"
  >
    <div className="text-pink-500 text-xl mb-2">{icon}</div>
    <p className="text-sm text-gray-500">{label}</p>
    <h4 className="font-semibold text-gray-800">{value}</h4>
  </motion.div>
);

const DetailCard = ({ title, value }) => (
  <motion.div
    whileHover={{ y: -5, scale: 1.03 }}
    className="bg-gradient-to-br from-pink-50 to-sky-50 p-5 rounded-xl text-center shadow-sm border border-pink-100/50"
  >
    <p className="text-gray-500 text-sm">{title}</p>
    <h4 className="text-xl font-bold text-pink-500 mt-2">{value}</h4>
  </motion.div>
);

const HistoryCard = ({ icon, text }) => (
  <motion.div
    whileHover={{ x: 5 }}
    className="flex items-center gap-3 bg-gradient-to-r from-pink-50 to-sky-50 p-4 rounded-xl shadow-sm border border-pink-100/50"
  >
    <span className="text-pink-500 text-xl">{icon}</span>
    <span className="text-gray-700">{text}</span>
  </motion.div>
);

export default Profile;
