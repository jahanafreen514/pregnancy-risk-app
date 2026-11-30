import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaUserMd,
  FaUser,
  FaHeartbeat,
  FaShieldAlt,
  FaArrowRight,
  FaUserCog,
  FaUserGraduate,
  FaStethoscope,
  FaBaby,
  FaChartLine,
  FaBell,
  FaCheckCircle,
  FaLock,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import bg from "../../assets/images/bg.png";

// React Bits
import GradientText from "../../components/reactbits/GradientText";
import ShinyText from "../../components/reactbits/ShinyText";
import TiltedCard from "../../components/reactbits/TiltedCard";
import Magnet from "../../components/reactbits/Magnet";

const ROLES = [
  {
    id: "admin",
    name: "Admin",
    title: "Platform Administrator",
    desc: "Oversee system operations, verify medical practitioner credentials, and maintain healthcare compliance.",
    icon: <FaUserMd className="text-3xl sm:text-4xl text-rose-600" />,
    badgeIcon: <FaUserCog className="text-xs" />,
    pastelCardBg: "bg-gradient-to-b from-rose-100/95 via-rose-50/90 to-pink-50/85 border-2 border-rose-300/80 hover:bg-rose-100 shadow-md shadow-rose-200/40",
    borderActive: "border-rose-400 ring-4 ring-rose-300/50 bg-rose-100 shadow-xl shadow-rose-300/50",
    iconBoxBg: "bg-rose-200/90 text-rose-700 border border-rose-300/80",
    pillBg: "bg-rose-200 text-rose-800 border-rose-300 font-extrabold",
    features: [
      "Doctor Credential OCR Verification",
      "High-Risk Maternal Alert Management",
      "System Logs, Security & Access Controls",
    ],
    tags: [
      { label: "Full Access", icon: <FaShieldAlt className="text-xs" /> },
      { label: "Analytics", icon: <FaChartLine className="text-xs" /> },
      { label: "Alerts", icon: <FaBell className="text-xs" /> },
    ],
  },
  {
    id: "doctor",
    name: "Doctor",
    title: "Healthcare Specialist",
    desc: "Monitor expectant mothers, evaluate patient biometric vitals, and provide timely clinical intervention.",
    icon: <FaStethoscope className="text-3xl sm:text-4xl text-emerald-700" />,
    badgeIcon: <FaUserMd className="text-xs" />,
    pastelCardBg: "bg-gradient-to-b from-emerald-100/95 via-emerald-50/90 to-teal-50/85 border-2 border-emerald-300/80 hover:bg-emerald-100 shadow-md shadow-emerald-200/40",
    borderActive: "border-emerald-400 ring-4 ring-emerald-300/50 bg-emerald-100 shadow-xl shadow-emerald-300/50",
    iconBoxBg: "bg-emerald-200/90 text-emerald-800 border border-emerald-300/80",
    pillBg: "bg-emerald-200 text-emerald-800 border-emerald-300 font-extrabold",
    features: [
      "Patient Vitals & Milestone Tracking",
      "ML-Powered Risk Assessment Reports",
      "Telehealth & Digital Prescriptions",
    ],
    tags: [
      { label: "Patients", icon: <FaHeartbeat className="text-xs" /> },
      { label: "Reports", icon: <FaChartLine className="text-xs" /> },
      { label: "Visits", icon: <FaBell className="text-xs" /> },
    ],
  },
  {
    id: "user",
    name: "User / Mother",
    title: "Expecting Mother",
    desc: "Log daily pregnancy vitals, track fetal milestones, and receive AI safety recommendations in real-time.",
    icon: <FaUser className="text-3xl sm:text-4xl text-sky-700" />,
    badgeIcon: <FaUserGraduate className="text-xs" />,
    pastelCardBg: "bg-gradient-to-b from-sky-100/95 via-sky-50/90 to-indigo-50/85 border-2 border-sky-300/80 hover:bg-sky-100 shadow-md shadow-sky-200/40",
    borderActive: "border-sky-400 ring-4 ring-sky-300/50 bg-sky-100 shadow-xl shadow-sky-300/50",
    iconBoxBg: "bg-sky-200/90 text-sky-800 border border-sky-300/80",
    pillBg: "bg-sky-200 text-sky-800 border-sky-300 font-extrabold",
    features: [
      "Daily Health & Baby Kick Tracking",
      "24-Feature XGBoost Risk Prediction",
      "Direct Specialist Appointment Booking",
    ],
    tags: [
      { label: "Pregnancy Track", icon: <FaBaby className="text-xs" /> },
      { label: "Health Monitor", icon: <FaHeartbeat className="text-xs" /> },
      { label: "ML Risk Insights", icon: <FaChartLine className="text-xs" /> },
    ],
  },
];

const Starting = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);

  const selectRole = (roleId) => {
    setSelectedRole(roleId);
  };

  const continueToLogin = () => {
    if (!selectedRole) return;

    switch (selectedRole) {
      case "admin":
        navigate("/admin-login");
        break;
      case "doctor":
        navigate("/doctor-login");
        break;
      default:
        navigate("/login");
    }
  };

  const goBack = () => {
    navigate("/home");
  };

  return (
    <div
      className="relative min-h-screen md:h-screen w-full bg-cover bg-center flex items-center justify-center p-2 sm:p-4 select-none overflow-x-hidden md:overflow-hidden"
      style={{
        backgroundImage: `url(${bg})`,
      }}
    >
      {/* Background Soft Pastel Overlay */}
      <div className="absolute inset-0 bg-white/45 backdrop-blur-[2px]"></div>

      {/* Floating Animated Pastel Gradient Blobs */}
      <div className="pointer-events-none absolute top-4 left-4 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-pink-300/25 blur-[120px] animate-pulse"></div>
      <div
        className="pointer-events-none absolute bottom-4 right-4 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-sky-300/25 blur-[120px] animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>

      <div className="relative z-10 w-full max-w-[98%] xl:max-w-[1440px] h-full md:h-[96vh] max-h-[98vh] flex items-center justify-center">
        {/* Main Glassmorphic Container – High Screen Occupancy with Slim Outer Border */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative w-full h-full bg-white/50 backdrop-blur-3xl rounded-[28px] sm:rounded-[36px] border-2 border-white/85 shadow-2xl p-3 sm:p-5 lg:p-6 flex flex-col justify-between overflow-y-auto md:overflow-hidden"
        >
          {/* Top Bar with Sleek Back Button */}
          <div className="flex items-center justify-between mb-1 sm:mb-2 flex-shrink-0">
            <button
              onClick={goBack}
              className="group flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-white/90 shadow-xs text-slate-700 hover:text-pink-600 hover:bg-white transition-all text-xs font-bold"
            >
              <span className="text-sm font-bold group-hover:-translate-x-1 transition-transform">
                ←
              </span>
              <span>Back to Home</span>
            </button>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/75 backdrop-blur-md border border-white/85 text-xs font-bold text-slate-600 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Identity Portal
            </div>
          </div>

          {/* Header */}
          <div className="text-center mb-1 sm:mb-2 flex-shrink-0">
            <div className="flex justify-center mb-1">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center shadow-md animate-float">
                <FaHeartbeat className="text-white text-lg animate-pulse" />
              </div>
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-800 tracking-tight">
              Welcome to{" "}
              <GradientText colors={["#f43f5e", "#a855f7", "#38bdf8"]}>
                GlowCare
              </GradientText>
            </h1>
            <p className="text-slate-600 text-xs sm:text-sm font-medium mt-0.5 max-w-xl mx-auto">
              Choose your role to access your personalized monitoring dashboard
            </p>
          </div>

          {/* Role Cards – High Occupancy, Distinct Pastel Tones, Fitting viewport cleanly */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 lg:gap-6 w-full max-w-[1350px] mx-auto flex-1 items-stretch my-1 overflow-visible">
            {ROLES.map((role) => {
              const isSelected = selectedRole === role.id;

              return (
                <div
                  key={role.id}
                  onClick={() => selectRole(role.id)}
                  className="cursor-pointer h-full"
                >
                  <TiltedCard maxTilt={5} scale={1.01} className="h-full flex flex-col">
                    <div
                      className={`relative rounded-3xl p-3.5 sm:p-4 lg:p-5 backdrop-blur-2xl border-2 transition-all duration-300 shadow-xl flex flex-col justify-between h-full ${
                        isSelected
                          ? `${role.borderActive} scale-[1.01]`
                          : `${role.pastelCardBg} hover:scale-[1.005]`
                      }`}
                    >
                      {/* Top Status */}
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`px-3 py-0.5 rounded-full text-xs font-bold border shadow-xs ${role.pillBg}`}
                        >
                          {role.name}
                        </span>

                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center transition-all duration-200 border ${
                            isSelected
                              ? "bg-slate-800 border-white text-white shadow-xs"
                              : "bg-white/80 border-slate-300 text-transparent"
                          }`}
                        >
                          <FaCheckCircle className="text-[10px]" />
                        </div>
                      </div>

                      {/* Center Identity */}
                      <div className="flex flex-col items-center text-center my-0.5">
                        <div
                          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mb-1.5 shadow-md ${role.iconBoxBg}`}
                        >
                          {role.icon}
                        </div>

                        <h3 className="text-lg sm:text-xl font-black text-slate-800">
                          {role.name}
                        </h3>
                        <span className="text-xs font-bold text-slate-500">
                          {role.title}
                        </span>

                        <p className="text-xs text-slate-600 mt-1 leading-relaxed font-medium line-clamp-2">
                          {role.desc}
                        </p>
                      </div>

                      {/* Role Features List */}
                      <div className="my-1.5 py-1.5 border-y border-slate-200/60 text-left space-y-1">
                        {role.features.map((feat, fIdx) => (
                          <div
                            key={fIdx}
                            className="flex items-center gap-2 text-xs text-slate-700 font-semibold"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500 flex-shrink-0"></span>
                            <span className="line-clamp-1">{feat}</span>
                          </div>
                        ))}
                      </div>

                      {/* Feature Tags */}
                      <div className="mt-1 flex flex-wrap justify-center gap-1.5">
                        {role.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] sm:text-[11px] font-bold bg-white/90 text-slate-700 px-2.5 py-0.5 rounded-full border border-slate-200/80 shadow-xs flex items-center gap-1"
                          >
                            {tag.icon}
                            <span>{tag.label}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </TiltedCard>
                </div>
              );
            })}
          </div>

          {/* Continue Action – Always Prominently Visible */}
          <div className="mt-2 sm:mt-3 flex flex-col items-center flex-shrink-0">
            <Magnet strength={selectedRole ? 15 : 0}>
              <button
                onClick={continueToLogin}
                disabled={!selectedRole}
                className={`px-8 sm:px-10 py-3 sm:py-3.5 rounded-full font-black text-sm sm:text-base transition-all duration-300 flex items-center gap-2.5 shadow-xl ${
                  selectedRole
                    ? "bg-gradient-to-r from-pink-500 via-rose-500 to-sky-400 text-white hover:shadow-pink-300 hover:scale-105 active:scale-95 cursor-pointer ring-4 ring-pink-200/50"
                    : "bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed opacity-60"
                }`}
              >
                <AnimatePresence mode="wait">
                  {selectedRole ? (
                    <motion.span
                      key={selectedRole}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -3 }}
                      className="flex items-center gap-2"
                    >
                      <ShinyText
                        text={`Continue as ${
                          selectedRole === "user"
                            ? "Mother"
                            : selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)
                        }`}
                        speed={3}
                        className="text-white font-black"
                      />
                      <FaArrowRight className="text-xs" />
                    </motion.span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <span>Select a role to continue</span>
                      <FaArrowRight className="text-xs" />
                    </span>
                  )}
                </AnimatePresence>
              </button>
            </Magnet>
          </div>

          {/* Footer Security Badges */}
          <div className="mt-1.5 pt-1.5 border-t border-slate-200/60 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-400 flex-shrink-0">
            <span className="flex items-center gap-1">
              <FaLock className="text-emerald-500" />
              256-bit Encrypted
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
            <span className="flex items-center gap-1">
              <FaShieldAlt className="text-sky-500" />
              HIPAA Compliant
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
            <span className="flex items-center gap-1">
              <FaHeartbeat className="text-rose-400" />
              Safe Motherhood
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Starting;
