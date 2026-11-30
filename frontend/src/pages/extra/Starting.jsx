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
    desc: "Manage the platform, verify doctor credentials, and access administrative controls.",
    icon: <FaUserMd className="text-xl sm:text-2xl text-rose-600" />,
    badgeIcon: <FaUserCog className="text-xs" />,
    pastelCardBg: "bg-gradient-to-b from-rose-100/90 to-rose-50/90 border-rose-300/80 hover:bg-rose-100 shadow-sm shadow-rose-200/50",
    borderActive: "border-rose-400 ring-2 ring-rose-400/50 bg-rose-100 shadow-md shadow-rose-300/60",
    iconBoxBg: "bg-rose-200/80 text-rose-700 border border-rose-300/80",
    pillBg: "bg-rose-200/90 text-rose-800 border-rose-300",
    tags: [
      { label: "Full Access", icon: <FaShieldAlt className="text-[10px]" /> },
      { label: "Analytics", icon: <FaChartLine className="text-[10px]" /> },
      { label: "Alerts", icon: <FaBell className="text-[10px]" /> },
    ],
  },
  {
    id: "doctor",
    name: "Doctor",
    title: "Healthcare Specialist",
    desc: "Review patient vitals, monitor pregnancy progress, and provide medical care.",
    icon: <FaStethoscope className="text-xl sm:text-2xl text-emerald-700" />,
    badgeIcon: <FaUserMd className="text-xs" />,
    pastelCardBg: "bg-gradient-to-b from-emerald-100/90 to-emerald-50/90 border-emerald-300/80 hover:bg-emerald-100 shadow-sm shadow-emerald-200/50",
    borderActive: "border-emerald-400 ring-2 ring-emerald-400/50 bg-emerald-100 shadow-md shadow-emerald-300/60",
    iconBoxBg: "bg-emerald-200/80 text-emerald-800 border border-emerald-300/80",
    pillBg: "bg-emerald-200/90 text-emerald-800 border-emerald-300",
    tags: [
      { label: "Patients", icon: <FaHeartbeat className="text-[10px]" /> },
      { label: "Reports", icon: <FaChartLine className="text-[10px]" /> },
      { label: "Visits", icon: <FaBell className="text-[10px]" /> },
    ],
  },
  {
    id: "user",
    name: "User / Mother",
    title: "Expecting Mother",
    desc: "Track pregnancy progress, log daily symptoms, and receive AI safety recommendations.",
    icon: <FaUser className="text-xl sm:text-2xl text-sky-700" />,
    badgeIcon: <FaUserGraduate className="text-xs" />,
    pastelCardBg: "bg-gradient-to-b from-sky-100/90 to-sky-50/90 border-sky-300/80 hover:bg-sky-100 shadow-sm shadow-sky-200/50",
    borderActive: "border-sky-400 ring-2 ring-sky-400/50 bg-sky-100 shadow-md shadow-sky-300/60",
    iconBoxBg: "bg-sky-200/80 text-sky-800 border border-sky-300/80",
    pillBg: "bg-sky-200/90 text-sky-800 border-sky-300",
    tags: [
      { label: "Pregnancy Track", icon: <FaBaby className="text-[10px]" /> },
      { label: "Health Monitor", icon: <FaHeartbeat className="text-[10px]" /> },
      { label: "ML Risk Insights", icon: <FaChartLine className="text-[10px]" /> },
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
      className="relative min-h-screen bg-cover bg-center flex items-center justify-center p-3 sm:p-5 select-none"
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

      <div className="relative z-10 w-full max-w-4xl mx-auto my-auto py-1">
        {/* Main Glassmorphic Container – Compact & Designed to Fit the Screen */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative bg-white/45 backdrop-blur-2xl rounded-3xl border-2 border-white/80 shadow-2xl p-4 sm:p-6 overflow-hidden"
        >
          {/* Top Bar with Sleek Back Button */}
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <button
              onClick={goBack}
              className="group flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/70 backdrop-blur-md border border-white/90 shadow-sm text-slate-600 hover:text-pink-600 hover:bg-white transition-all text-xs font-semibold"
            >
              <span className="text-xs font-bold group-hover:-translate-x-0.5 transition-transform">
                ←
              </span>
              <span>Back to Home</span>
            </button>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/60 backdrop-blur-md border border-white/80 text-[10px] font-semibold text-slate-500 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Identity Portal
            </div>
          </div>

          {/* Header */}
          <div className="text-center mb-3 sm:mb-4">
            <div className="flex justify-center mb-1.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400 to-purple-400 flex items-center justify-center shadow-md animate-float">
                <FaHeartbeat className="text-white text-lg animate-pulse" />
              </div>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              Welcome to{" "}
              <GradientText colors={["#f43f5e", "#a855f7", "#38bdf8"]}>
                GlowCare
              </GradientText>
            </h1>
            <p className="text-slate-600 text-xs font-normal mt-0.5 max-w-sm mx-auto">
              Choose your role to access your personalized monitoring dashboard
            </p>
          </div>

          {/* Role Cards – Distinct Soft Pastel Colors (Not all white) & Compact Height */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 max-w-3xl mx-auto">
            {ROLES.map((role) => {
              const isSelected = selectedRole === role.id;

              return (
                <div
                  key={role.id}
                  onClick={() => selectRole(role.id)}
                  className="cursor-pointer"
                >
                  <TiltedCard maxTilt={8} scale={1.02}>
                    <div
                      className={`relative rounded-2xl p-3.5 sm:p-4 backdrop-blur-xl border-2 transition-all duration-300 shadow-md flex flex-col justify-between ${
                        isSelected
                          ? `${role.borderActive} scale-[1.02]`
                          : `${role.pastelCardBg} hover:scale-[1.01]`
                      }`}
                    >
                      {/* Top Status */}
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold border shadow-xs ${role.pillBg}`}
                        >
                          {role.name}
                        </span>

                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center transition-all duration-200 border ${
                            isSelected
                              ? "bg-slate-800 border-white text-white shadow-xs"
                              : "bg-white/80 border-slate-300 text-transparent"
                          }`}
                        >
                          <FaCheckCircle className="text-[8px]" />
                        </div>
                      </div>

                      {/* Center Identity */}
                      <div className="flex flex-col items-center text-center my-0.5">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1.5 shadow-sm ${role.iconBoxBg}`}
                        >
                          {role.icon}
                        </div>

                        <h3 className="text-base font-bold text-slate-800">
                          {role.name}
                        </h3>
                        <span className="text-[10px] font-medium text-slate-500">
                          {role.title}
                        </span>

                        <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                          {role.desc}
                        </p>
                      </div>

                      {/* Feature Tags */}
                      <div className="mt-2.5 pt-2 border-t border-slate-200/50 flex flex-wrap justify-center gap-1">
                        {role.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="text-[8px] sm:text-[9px] font-medium bg-white/85 text-slate-700 px-1.5 py-0.5 rounded-full border border-slate-200/60 shadow-xs flex items-center gap-1"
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

          {/* Continue Action */}
          <div className="mt-3.5 sm:mt-4 flex flex-col items-center">
            <Magnet strength={selectedRole ? 12 : 0}>
              <button
                onClick={continueToLogin}
                disabled={!selectedRole}
                className={`px-7 py-2.5 rounded-full font-bold text-xs sm:text-sm transition-all duration-300 flex items-center gap-2 shadow-lg ${
                  selectedRole
                    ? "bg-gradient-to-r from-pink-400 via-rose-400 to-sky-400 text-white hover:shadow-pink-200 hover:scale-105 active:scale-95 cursor-pointer"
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
                        className="text-white font-bold"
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
          <div className="mt-3 pt-2 border-t border-slate-200/50 flex flex-wrap items-center justify-center gap-3 text-[10px] text-slate-400">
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
