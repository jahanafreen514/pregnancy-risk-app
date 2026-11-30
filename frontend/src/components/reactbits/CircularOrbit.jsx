import React, { useState, useEffect } from "react";
import {
  FaHeartbeat,
  FaBaby,
  FaTachometerAlt,
  FaFileMedical,
  FaUserMd,
  FaHandHoldingHeart,
  FaBrain,
  FaPause,
  FaPlay,
} from "react-icons/fa";

export const HEALTHCARE_ACTIVITIES = [
  {
    id: "maternal-health",
    title: "Maternal Health Monitoring",
    short: "Vitals & Physiological Care",
    category: "Maternal Care",
    icon: <FaHeartbeat className="text-pink-500 text-2xl" />,
    color: "from-pink-500 to-rose-400",
    bgGlow: "bg-pink-500/15",
    badge: "Continuous Vitals",
    desc: "Tracks essential maternal vital signs, biometrics, and clinical parameters to safeguard the mother's daily well-being throughout pregnancy.",
  },
  {
    id: "risk-prediction",
    title: "Pregnancy Risk Prediction",
    short: "Machine Learning Triage",
    category: "Predictive AI",
    icon: <FaBrain className="text-purple-500 text-2xl" />,
    color: "from-purple-500 to-indigo-500",
    bgGlow: "bg-purple-500/15",
    badge: "24-Feature ML",
    desc: "Analyzes 24 clinical health markers using high-performance gradient boosting to identify potential high-risk complications before onset.",
  },
  {
    id: "fetal-health",
    title: "Fetal Health Monitoring",
    short: "Baby Growth & Heartbeat",
    category: "Fetal Wellness",
    icon: <FaBaby className="text-sky-500 text-2xl" />,
    color: "from-sky-400 to-blue-500",
    bgGlow: "bg-sky-500/15",
    badge: "Milestone Tracking",
    desc: "Observes fetal heart rate patterns, gestational milestone development, and kick counts to support early detection of fetal distress.",
  },
  {
    id: "blood-pressure",
    title: "Blood Pressure Tracking",
    short: "Hypertension Screening",
    category: "Clinical Screening",
    icon: <FaTachometerAlt className="text-emerald-500 text-2xl" />,
    color: "from-emerald-400 to-teal-500",
    bgGlow: "bg-emerald-500/15",
    badge: "Preeclampsia Guard",
    desc: "Systematic recording and trending of systolic and diastolic blood pressure to identify preeclampsia warning bands promptly.",
  },
  {
    id: "heart-rate",
    title: "Heart Rate Monitoring",
    short: "Cardiovascular Kinetics",
    category: "Cardiac Health",
    icon: <FaHeartbeat className="text-rose-500 text-2xl" />,
    color: "from-rose-500 to-pink-500",
    bgGlow: "bg-rose-500/15",
    badge: "Pulse Analytics",
    desc: "Non-invasive tracking of resting and active pulse rates to monitor maternal cardiovascular adaptation during every trimester.",
  },
  {
    id: "medical-reports",
    title: "Medical Reports",
    short: "Encrypted Health Vault",
    category: "Digital Records",
    icon: <FaFileMedical className="text-amber-500 text-2xl" />,
    color: "from-amber-400 to-orange-500",
    bgGlow: "bg-amber-500/15",
    badge: "Bank-Grade Vault",
    desc: "Organized digital storage for clinical ultrasound scans, blood test lab panels, doctor prescriptions, and downloadable diagnostic summaries.",
  },
  {
    id: "doctor-consult",
    title: "Doctor Consultation",
    short: "Verified Specialist Network",
    category: "Telehealth Access",
    icon: <FaUserMd className="text-cyan-500 text-2xl" />,
    color: "from-cyan-400 to-sky-500",
    bgGlow: "bg-cyan-500/15",
    badge: "Verified OB/GYNs",
    desc: "Direct appointment booking and secure virtual consultations with accredited gynecologists and obstetricians for expert second opinions.",
  },
  {
    id: "recommendations",
    title: "Health Recommendations",
    short: "Nutrition & Lifestyle",
    category: "Personalized Advice",
    icon: <FaHandHoldingHeart className="text-indigo-500 text-2xl" />,
    color: "from-indigo-400 to-purple-500",
    bgGlow: "bg-indigo-500/15",
    badge: "Clinical Guidance",
    desc: "Curated, trimester-tailored dietary guidance, safe prenatal exercises, hydration goals, and doctor-approved self-care recommendations.",
  },
];

export default function CircularOrbit() {
  const [rotationAngle, setRotationAngle] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeItem, setActiveItem] = useState(HEALTHCARE_ACTIVITIES[0]);

  // Expanded radius for high screen occupancy on desktop
  const radius = 345;

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setRotationAngle((prev) => (prev + 0.25) % 360);
    }, 30);
    return () => clearInterval(interval);
  }, [isPaused]);

  return (
    <div className="relative w-full max-w-7xl mx-auto py-16 px-4 select-none">
      {/* Background Orbital Rings & Glow – Larger & More Immersive */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[820px] h-[820px] rounded-full border border-pink-200/40 animate-pulse"></div>
        <div className="absolute w-[680px] h-[680px] rounded-full border border-dashed border-purple-200/50"></div>
        <div className="absolute w-[460px] h-[460px] rounded-full border border-sky-200/40"></div>
        <div className="absolute w-[650px] h-[650px] bg-gradient-to-tr from-pink-400/15 via-purple-400/15 to-sky-400/15 blur-3xl rounded-full"></div>
      </div>

      {/* Orbit Section Header */}
      <div className="text-center relative z-10 mb-10 sm:mb-14">
        <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/40 backdrop-blur-2xl border border-white/60 shadow-lg mb-4">
          <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-ping"></span>
          <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            Continuous Healthcare Activity Orbit
          </span>
        </div>
        <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-slate-800 tracking-tight">
          Comprehensive{" "}
          <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-sky-400 bg-clip-text text-transparent">
            Maternal Health Modules
          </span>
        </h2>
        <p className="mt-3.5 text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          Hover over any floating activity card to inspect its clinical scope, capabilities, and role in safe motherhood.
        </p>
      </div>

      {/* Desktop Orbit View – Expanded 860px Height with High Screen Occupancy */}
      <div className="hidden lg:block relative h-[840px] w-full">
        {/* CENTER HUB */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
          <div className="relative group">
            {/* Pulsing ring */}
            <div className="absolute -inset-6 rounded-full bg-gradient-to-r from-pink-400/40 via-purple-400/40 to-sky-400/40 blur-2xl opacity-60 group-hover:opacity-90 transition-opacity duration-500 animate-pulse"></div>

            {/* Core Card – Larger & Beautifully Detailed */}
            <div className="relative w-72 h-72 rounded-full bg-white/50 backdrop-blur-3xl border-2 border-white/80 p-6 flex flex-col items-center justify-center text-center shadow-2xl transition-transform duration-300 group-hover:scale-105">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-pink-500 via-purple-500 to-sky-400 flex items-center justify-center text-white text-3xl shadow-lg mb-3">
                {activeItem.icon}
              </div>
              <h4 className="text-base font-extrabold text-slate-800 line-clamp-1 px-2">
                {activeItem.title}
              </h4>
              <span className="text-xs font-bold text-pink-600 mt-1 uppercase tracking-wider">
                {activeItem.category}
              </span>
              <p className="text-xs text-slate-600 mt-2 line-clamp-3 px-3 leading-relaxed">
                {activeItem.desc}
              </p>

              {/* Pause/Play controller */}
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="mt-3 text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-pink-600 font-bold border border-pink-200/60 shadow-sm transition-all"
                title={isPaused ? "Resume Orbit" : "Pause Orbit"}
              >
                {isPaused ? <FaPlay className="text-[9px]" /> : <FaPause className="text-[9px]" />}
                <span>{isPaused ? "Resume Rotation" : "Pause Rotation"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* ORBITING CARDS – Expanded Size & Rich Glassmorphism */}
        {HEALTHCARE_ACTIVITIES.map((activity, index) => {
          const total = HEALTHCARE_ACTIVITIES.length;
          const currentAngleRad = ((rotationAngle + index * (360 / total)) * Math.PI) / 180;

          const x = Math.cos(currentAngleRad) * radius;
          const y = Math.sin(currentAngleRad) * (radius * 0.72); // Elliptical perspective

          const isSelected = activeItem.id === activity.id;

          return (
            <div
              key={activity.id}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform duration-100 ease-out z-20"
              style={{
                transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
              }}
              onMouseEnter={() => {
                setIsPaused(true);
                setActiveItem(activity);
              }}
              onMouseLeave={() => {
                setIsPaused(false);
              }}
            >
              <div
                className={`w-52 p-4 rounded-3xl backdrop-blur-2xl border transition-all duration-300 shadow-xl ${
                  isSelected
                    ? "bg-white/90 border-pink-400 scale-110 shadow-pink-300/80 -translate-y-2 ring-2 ring-pink-400/60"
                    : "bg-white/45 border-white/70 hover:bg-white/80 hover:scale-105 hover:shadow-2xl"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl shadow-md ${activity.bgGlow}`}>
                    {activity.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-slate-800 truncate">{activity.title}</p>
                    <p className="text-[11px] text-pink-600 font-bold">{activity.category}</p>
                  </div>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-200/50 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 font-medium">Capability</span>
                  <span className="font-bold text-slate-700 bg-white/70 px-2 py-0.5 rounded-full border border-slate-200/50">
                    {activity.badge}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile & Tablet Responsive Grid View */}
      <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
        {HEALTHCARE_ACTIVITIES.map((activity) => (
          <div
            key={activity.id}
            className="p-5 rounded-3xl bg-white/45 backdrop-blur-2xl border border-white/70 shadow-xl flex items-start gap-4 hover:shadow-2xl transition-all"
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-md ${activity.bgGlow} flex-shrink-0`}>
              {activity.icon}
            </div>
            <div>
              <span className="text-[11px] font-extrabold text-pink-600 uppercase tracking-wider">
                {activity.category}
              </span>
              <h4 className="text-sm font-extrabold text-slate-800 mt-0.5">{activity.title}</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{activity.desc}</p>
              <div className="mt-2.5 inline-block text-[11px] font-bold text-slate-700 bg-white/80 px-2.5 py-1 rounded-full border border-pink-100 shadow-sm">
                {activity.badge}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
