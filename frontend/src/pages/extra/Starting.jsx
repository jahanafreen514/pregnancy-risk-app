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

// React Bits Animations & Effects
import GradientText from "../../components/reactbits/GradientText";
import ShinyText from "../../components/reactbits/ShinyText";
import TiltedCard from "../../components/reactbits/TiltedCard";
import Magnet from "../../components/reactbits/Magnet";

const ROLES = [
  {
    id: "admin",
    name: "Admin",
    title: "Platform Administrator",
    desc: "Manage the platform, verify doctor credentials, monitor all patients, and access administrative controls.",
    icon: <FaUserMd className="text-4xl text-pink-500" />,
    badgeIcon: <FaUserCog className="text-xs" />,
    color: "from-pink-500 via-rose-500 to-purple-600",
    borderActive: "border-pink-500 ring-4 ring-pink-300/40",
    glowColor: "from-pink-400/30 to-purple-400/20",
    pillBg: "bg-pink-100/70 text-pink-700 border-pink-200",
    tags: [
      { label: "Full Access", icon: <FaShieldAlt className="text-[10px]" /> },
      { label: "Analytics", icon: <FaChartLine className="text-[10px]" /> },
      { label: "Manage Alerts", icon: <FaBell className="text-[10px]" /> },
    ],
  },
  {
    id: "doctor",
    name: "Doctor",
    title: "Healthcare Specialist",
    desc: "Review patient reports, monitor pregnancy progress, conduct teleconsultations, and prescribe medical care.",
    icon: <FaStethoscope className="text-4xl text-emerald-500" />,
    badgeIcon: <FaUserMd className="text-xs" />,
    color: "from-emerald-500 via-teal-500 to-cyan-600",
    borderActive: "border-emerald-500 ring-4 ring-emerald-300/40",
    glowColor: "from-emerald-400/30 to-teal-400/20",
    pillBg: "bg-emerald-100/70 text-emerald-700 border-emerald-200",
    tags: [
      { label: "Patient Care", icon: <FaHeartbeat className="text-[10px]" /> },
      { label: "Clinical Reports", icon: <FaChartLine className="text-[10px]" /> },
      { label: "Appointments", icon: <FaBell className="text-[10px]" /> },
    ],
  },
  {
    id: "user",
    name: "User / Mother",
    title: "Expecting Mother",
    desc: "Track your pregnancy journey, monitor daily vitals, log symptoms, and receive AI-driven safety recommendations.",
    icon: <FaUser className="text-4xl text-sky-500" />,
    badgeIcon: <FaUserGraduate className="text-xs" />,
    color: "from-sky-400 via-cyan-500 to-indigo-600",
    borderActive: "border-sky-500 ring-4 ring-sky-300/40",
    glowColor: "from-sky-400/30 to-indigo-400/20",
    pillBg: "bg-sky-100/70 text-sky-700 border-sky-200",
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
      className="relative min-h-screen overflow-y-auto bg-cover bg-center flex items-center justify-center p-4 sm:p-6 py-8 sm:py-14 select-none"
      style={{
        backgroundImage: `url(${bg})`,
      }}
    >
      {/* Background Translucent Frosted Glass Overlay */}
      <div className="absolute inset-0 bg-white/45 backdrop-blur-[3px]"></div>

      {/* Floating Animated Gradient Blobs */}
      <div className="pointer-events-none absolute top-8 left-8 w-96 h-96 rounded-full bg-pink-400/30 blur-[140px] animate-pulse"></div>
      <div
        className="pointer-events-none absolute bottom-8 right-8 w-[550px] h-[550px] rounded-full bg-sky-400/30 blur-[150px] animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-purple-400/20 blur-[160px] animate-pulse"
        style={{ animationDelay: "1s" }}
      ></div>

      <div className="relative z-10 w-full max-w-6xl mx-auto">
        {/* Main Floating Glassmorphic Container – High Occupancy & Frosted Sheen */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative bg-white/35 backdrop-blur-3xl rounded-[36px] sm:rounded-[52px] border-2 border-white/80 shadow-2xl p-6 sm:p-12 overflow-hidden"
        >
          {/* Subtle Ambient Radial Lighting Inside */}
          <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-gradient-to-br from-pink-400/35 to-purple-400/20 blur-3xl"></div>
          <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-gradient-to-tr from-sky-400/35 to-indigo-400/20 blur-3xl"></div>

          <div className="relative z-10">
            {/* Top Bar with Sleek Back Button */}
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={goBack}
                className="group flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/60 backdrop-blur-md border border-white/80 shadow-sm text-slate-600 hover:text-pink-600 hover:bg-white hover:border-pink-200 transition-all duration-300"
              >
                <span className="text-sm font-bold group-hover:-translate-x-1 transition-transform duration-300">
                  ←
                </span>
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  Back to Home
                </span>
              </button>

              <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/50 backdrop-blur-md border border-white/80 text-[11px] font-bold text-slate-500 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                GlowCare Identity Gateway
              </div>
            </div>

            {/* Header with Glowing Animated Heart Orb */}
            <div className="text-center mb-8 sm:mb-12">
              <div className="flex justify-center mb-4">
                <div className="relative group">
                  <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-pink-400 via-purple-400 to-sky-400 blur-xl opacity-60 group-hover:opacity-90 transition-opacity duration-500 animate-pulse"></div>
                  <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-3xl bg-gradient-to-br from-pink-500 via-purple-500 to-sky-400 flex items-center justify-center shadow-2xl animate-float">
                    <FaHeartbeat className="text-white text-3xl animate-pulse" />
                  </div>
                </div>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-slate-800 tracking-tight">
                Welcome to{" "}
                <GradientText colors={["#ec4899", "#a855f7", "#38bdf8"]}>
                  GlowCare
                </GradientText>
              </h1>
              <p className="text-slate-600 text-sm sm:text-base font-medium mt-2 max-w-lg mx-auto">
                Choose your portal to enter your personalized healthcare and clinical monitoring suite
              </p>
            </div>

            {/* 3D Glass Role Selection Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7 max-w-5xl mx-auto">
              {ROLES.map((role) => {
                const isSelected = selectedRole === role.id;

                return (
                  <div
                    key={role.id}
                    onClick={() => selectRole(role.id)}
                    className="cursor-pointer"
                  >
                    <TiltedCard maxTilt={10} scale={1.03}>
                      <div
                        className={`relative rounded-[32px] p-6 sm:p-7 backdrop-blur-3xl border-2 transition-all duration-500 shadow-xl overflow-hidden flex flex-col justify-between min-h-[360px] ${
                          isSelected
                            ? `bg-white/70 ${role.borderActive} shadow-2xl scale-[1.03]`
                            : "bg-white/40 border-white/80 hover:bg-white/55 hover:border-pink-200 hover:shadow-2xl"
                        }`}
                      >
                        {/* Soft Ambient Inner Glow */}
                        <div
                          className={`pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-gradient-to-br ${role.glowColor} blur-2xl transition-opacity duration-500 ${
                            isSelected ? "opacity-100" : "opacity-40"
                          }`}
                        ></div>

                        {/* Top Selection Radio / Status Indicator */}
                        <div className="flex items-center justify-between mb-4 relative z-10">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-sm ${role.pillBg}`}
                          >
                            {role.name}
                          </span>

                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 border ${
                              isSelected
                                ? "bg-gradient-to-r from-pink-500 to-purple-600 border-white text-white shadow-md scale-110"
                                : "bg-white/80 border-slate-300 text-transparent"
                            }`}
                          >
                            <FaCheckCircle className="text-xs" />
                          </div>
                        </div>

                        {/* Center Icon & Identity */}
                        <div className="flex flex-col items-center text-center my-2 relative z-10">
                          <div
                            className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-4 shadow-lg transition-all duration-500 ${
                              isSelected
                                ? `bg-gradient-to-br ${role.color} text-white shadow-xl scale-110`
                                : "bg-white/70 border border-white text-slate-700"
                            }`}
                          >
                            {React.cloneElement(role.icon, {
                              className: `text-3xl transition-colors duration-300 ${
                                isSelected ? "text-white" : ""
                              }`,
                            })}
                          </div>

                          <h3 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                            <span>{role.name}</span>
                          </h3>
                          <span className="text-xs font-bold text-slate-400 mt-0.5">
                            {role.title}
                          </span>

                          <p className="text-xs text-slate-600 mt-3 leading-relaxed font-medium">
                            {role.desc}
                          </p>
                        </div>

                        {/* Bottom Feature Badges */}
                        <div className="mt-4 pt-4 border-t border-slate-200/50 flex flex-wrap justify-center gap-1.5 relative z-10">
                          {role.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-bold bg-white/70 backdrop-blur-md text-slate-700 px-2.5 py-1 rounded-full border border-white shadow-sm flex items-center gap-1"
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

            {/* Interactive Continue Action with Magnet */}
            <div className="mt-10 sm:mt-12 flex flex-col items-center relative z-10">
              <Magnet strength={selectedRole ? 18 : 0}>
                <button
                  onClick={continueToLogin}
                  disabled={!selectedRole}
                  className={`px-10 py-4.5 rounded-full font-black text-base sm:text-lg transition-all duration-300 flex items-center gap-3 shadow-2xl ${
                    selectedRole
                      ? "bg-gradient-to-r from-pink-500 via-purple-500 to-sky-400 text-white hover:shadow-pink-400/50 hover:scale-105 active:scale-95 cursor-pointer"
                      : "bg-slate-200/80 text-slate-400 border border-slate-300/50 cursor-not-allowed opacity-60"
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {selectedRole ? (
                      <motion.span
                        key={selectedRole}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className="flex items-center gap-2"
                      >
                        <ShinyText
                          text={`Continue as ${
                            selectedRole === "user"
                              ? "Mother"
                              : selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)
                          }`}
                          speed={3}
                          className="text-white font-extrabold"
                        />
                        <FaArrowRight className="text-sm" />
                      </motion.span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <span>Continue as ...</span>
                        <FaArrowRight className="text-sm" />
                      </span>
                    )}
                  </AnimatePresence>
                </button>
              </Magnet>

              <p className="text-xs font-bold text-slate-500 mt-3">
                {selectedRole ? (
                  <span className="text-pink-600 flex items-center gap-1.5">
                    <FaCheckCircle /> Ready to access{" "}
                    {selectedRole.toUpperCase()} portal
                  </span>
                ) : (
                  "Please select a role above to proceed to login"
                )}
              </p>
            </div>

            {/* Trust Badges Footer */}
            <div className="mt-8 pt-5 border-t border-slate-200/60 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-400">
              <span className="flex items-center gap-1.5">
                <FaLock className="text-emerald-500" />
                256-bit SSL Encrypted
              </span>
              <span className="w-1 h-1 rounded-full bg-slate-300"></span>
              <span className="flex items-center gap-1.5">
                <FaShieldAlt className="text-sky-500" />
                HIPAA Compliant
              </span>
              <span className="w-1 h-1 rounded-full bg-slate-300"></span>
              <span className="flex items-center gap-1.5">
                <FaHeartbeat className="text-pink-500" />
                AI-Protected Motherhood
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Starting;
