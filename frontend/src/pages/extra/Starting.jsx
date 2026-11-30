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
    icon: <FaUserMd className="text-2xl sm:text-3xl text-rose-600" />,
    badgeIcon: <FaUserCog className="text-xs" />,
    pastelCardBg: "bg-gradient-to-b from-rose-100/95 via-rose-50/90 to-pink-50/85 border-2 border-rose-300/80 hover:bg-rose-100 shadow-md shadow-rose-200/40",
    borderActive: "border-rose-400 ring-4 ring-rose-300/50 bg-rose-100 shadow-xl shadow-rose-300/50",
    iconBoxBg: "bg-rose-200/90 text-rose-700 border border-rose-300/80",
    pillBg: "bg-rose-200 text-rose-800 border-rose-300 font-extrabold",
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
    desc: "Review patient vitals, monitor pregnancy progress, and provide medical care.",
    icon: <FaStethoscope className="text-2xl sm:text-3xl text-emerald-700" />,
    badgeIcon: <FaUserMd className="text-xs" />,
    pastelCardBg: "bg-gradient-to-b from-emerald-100/95 via-emerald-50/90 to-teal-50/85 border-2 border-emerald-300/80 hover:bg-emerald-100 shadow-md shadow-emerald-200/40",
    borderActive: "border-emerald-400 ring-4 ring-emerald-300/50 bg-emerald-100 shadow-xl shadow-emerald-300/50",
    iconBoxBg: "bg-emerald-200/90 text-emerald-800 border border-emerald-300/80",
    pillBg: "bg-emerald-200 text-emerald-800 border-emerald-300 font-extrabold",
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
    desc: "Track pregnancy progress, log daily symptoms, and receive AI safety recommendations.",
    icon: <FaUser className="text-2xl sm:text-3xl text-sky-700" />,
    badgeIcon: <FaUserGraduate className="text-xs" />,
    pastelCardBg: "bg-gradient-to-b from-sky-100/95 via-sky-50/90 to-indigo-50/85 border-2 border-sky-300/80 hover:bg-sky-100 shadow-md shadow-sky-200/40",
    borderActive: "border-sky-400 ring-4 ring-sky-300/50 bg-sky-100 shadow-xl shadow-sky-300/50",
    iconBoxBg: "bg-sky-200/90 text-sky-800 border border-sky-300/80",
    pillBg: "bg-sky-200 text-sky-800 border-sky-300 font-extrabold",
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

      <div className="relative z-10 w-full max-w-[98%] xl:max-w-[1440px] h-full md:h-[95vh] max-h-[96vh] flex items-center justify-center">
        {/* Main Glassmorphic Container – High Screen Occupancy with Slim Outer Border */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative w-full h-full bg-white/45 backdrop-blur-3xl rounded-[28px] sm:rounded-[38px] border-2 border-white/85 shadow-2xl p-4 sm:p-6 lg:p-8 flex flex-col justify-between overflow-y-auto md:overflow-hidden"
        >
          {/* Top Bar with Sleek Back Button */}
          <div className="flex items-center justify-between mb-2 sm:mb-3 flex-shrink-0">
            <button
              onClick={goBack}
              className="group flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/75 backdrop-blur-md border border-white/90 shadow-sm text-slate-700 hover:text-pink-600 hover:bg-white transition-all text-xs font-bold"
            >
              <span className="text-sm font-bold group-hover:-translate-x-1 transition-transform">
                ←
              </span>
              <span>Back to Home</span>
            </button>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/70 backdrop-blur-md border border-white/85 text-xs font-bold text-slate-600 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Identity Portal
            </div>
          </div>

          {/* Header */}
          <div className="text-center mb-3 sm:mb-4 flex-shrink-0">
            <div className="flex justify-center mb-1.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center shadow-md animate-float">
                <FaHeartbeat className="text-white text-xl animate-pulse" />
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-800 tracking-tight">
              Welcome to{" "}
              <GradientText colors={["#f43f5e", "#a855f7", "#38bdf8"]}>
                GlowCare
              </GradientText>
            </h1>
            <p className="text-slate-600 text-xs sm:text-sm font-normal mt-1 max-w-md mx-auto">
              Choose your role to access your personalized monitoring dashboard
            </p>
          </div>

          {/* Role Cards – High Occupancy, Distinct Pastel Tones, Not Small */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 w-full max-w-6xl mx-auto flex-1 items-stretch my-auto">
            {ROLES.map((role) => {
              const isSelected = selectedRole === role.id;

              return (
                <div
                  key={role.id}
                  onClick={() => selectRole(role.id)}
                  className="cursor-pointer h-full"
                >
                  <TiltedCard maxTilt={8} scale={1.02} className="h-full">
                    <div
                      className={`relative rounded-3xl p-5 sm:p-6 lg:p-7 backdrop-blur-2xl border-2 transition-all duration-300 shadow-lg flex flex-col justify-between h-full ${
                        isSelected
                          ? `${role.borderActive} scale-[1.02]`
                          : `${role.pastelCardBg} hover:scale-[1.01]`
                      }`}
                    >
                      {/* Top Status */}
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] border shadow-xs ${role.pillBg}`}
                        >
                          {role.name}
                        </span>

                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 border ${
                            isSelected
                              ? "bg-slate-800 border-white text-white shadow-xs"
                              : "bg-white/80 border-slate-300 text-transparent"
                          }`}
                        >
                          <FaCheckCircle className="text-xs" />
                        </div>
                      </div>

                      {/* Center Identity */}
                      <div className="flex flex-col items-center text-center my-2">
                        <div
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 shadow-md ${role.iconBoxBg}`}
                        >
                          {role.icon}
                        </div>

                        <h3 className="text-xl sm:text-2xl font-black text-slate-800">
                          {role.name}
                        </h3>
                        <span className="text-xs sm:text-sm font-semibold text-slate-500 mt-0.5">
                          {role.title}
                        </span>

                        <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed">
                          {role.desc}
                        </p>
                      </div>

                      {/* Feature Tags */}
                      <div className="mt-4 pt-3 border-t border-slate-200/60 flex flex-wrap justify-center gap-1.5">
                        {role.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] sm:text-[11px] font-semibold bg-white/90 text-slate-700 px-2.5 py-1 rounded-full border border-slate-200/80 shadow-xs flex items-center gap-1.5"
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
          <div className="mt-4 sm:mt-5 flex flex-col items-center flex-shrink-0">
            <Magnet strength={selectedRole ? 15 : 0}>
              <button
                onClick={continueToLogin}
                disabled={!selectedRole}
                className={`px-10 py-3.5 rounded-full font-black text-sm sm:text-base transition-all duration-300 flex items-center gap-2.5 shadow-xl ${
                  selectedRole
                    ? "bg-gradient-to-r from-pink-500 via-rose-500 to-sky-400 text-white hover:shadow-pink-300 hover:scale-105 active:scale-95 cursor-pointer"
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
          <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-400 flex-shrink-0">
            <span className="flex items-center gap-1.5">
              <FaLock className="text-emerald-500" />
              256-bit Encrypted
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
            <span className="flex items-center gap-1.5">
              <FaShieldAlt className="text-sky-500" />
              HIPAA Compliant
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
            <span className="flex items-center gap-1.5">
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
