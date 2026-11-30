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
    short: "Vitals & Well-being",
    tag: "Continuous Care",
    icon: <FaHeartbeat className="text-pink-500 text-xl" />,
    color: "from-pink-500 to-rose-400",
    bgGlow: "bg-pink-400/20",
    metric: "98.6°F Normal Vitals",
    desc: "Real-time continuous tracking of maternal vital signs, biometrics, and physiological indicators.",
  },
  {
    id: "risk-prediction",
    title: "Pregnancy Risk Prediction",
    short: "XGBoost 99.8%",
    tag: "Clinical AI",
    icon: <FaBrain className="text-purple-500 text-xl" />,
    color: "from-purple-500 to-indigo-500",
    bgGlow: "bg-purple-400/20",
    metric: "24-Feature XGBoost",
    desc: "Predictive intelligence evaluating 24 clinical markers to detect high-risk complications before onset.",
  },
  {
    id: "fetal-health",
    title: "Fetal Health Monitoring",
    short: "Baby Heartbeat & Growth",
    tag: "Fetal Wellbeing",
    icon: <FaBaby className="text-sky-500 text-xl" />,
    color: "from-sky-400 to-blue-500",
    bgGlow: "bg-sky-400/20",
    metric: "140 bpm Healthy Rate",
    desc: "Tracking fetal heart rates, growth patterns, and gestational kick milestones across trimesters.",
  },
  {
    id: "blood-pressure",
    title: "Blood Pressure Tracking",
    short: "Systolic & Diastolic",
    tag: "Preeclampsia Guard",
    icon: <FaTachometerAlt className="text-emerald-500 text-xl" />,
    color: "from-emerald-400 to-teal-500",
    bgGlow: "bg-emerald-400/20",
    metric: "118 / 78 mmHg",
    desc: "Early detection of pregnancy-induced hypertension and preeclampsia risk bands.",
  },
  {
    id: "heart-rate",
    title: "Heart Rate Monitoring",
    short: "Resting & Active BPM",
    tag: "Pulse Kinetics",
    icon: <FaHeartbeat className="text-rose-500 text-xl" />,
    color: "from-rose-500 to-pink-500",
    bgGlow: "bg-rose-400/20",
    metric: "74 BPM Active Beat",
    desc: "Non-invasive optical and sensor pulse monitoring for accurate maternal cardiovascular health.",
  },
  {
    id: "medical-reports",
    title: "Medical Reports",
    short: "Digital Health Vault",
    tag: "Encrypted Records",
    icon: <FaFileMedical className="text-amber-500 text-xl" />,
    color: "from-amber-400 to-orange-500",
    bgGlow: "bg-amber-400/20",
    metric: "Instant PDF Vault",
    desc: "Centralized, bank-grade encrypted storage for ultrasound scans, lab diagnostics, and prescriptions.",
  },
  {
    id: "doctor-consult",
    title: "Doctor Consultation",
    short: "Verified Specialists",
    tag: "Instant Access",
    icon: <FaUserMd className="text-cyan-500 text-xl" />,
    color: "from-cyan-400 to-sky-500",
    bgGlow: "bg-cyan-400/20",
    metric: "100% Verified MDs",
    desc: "Direct connection with obstetricians and gynecologists via secure digital teleconsultation.",
  },
  {
    id: "recommendations",
    title: "Health Recommendations",
    short: "Nutrition & Lifestyle",
    tag: "Personalized Advice",
    icon: <FaHandHoldingHeart className="text-indigo-500 text-xl" />,
    color: "from-indigo-400 to-purple-500",
    bgGlow: "bg-indigo-400/20",
    metric: "Trimester Tailored",
    desc: "Customized clinical nutrition, safe gestational exercises, hydration, and doctor-approved advice.",
  },
];

export default function CircularOrbit() {
  const [rotationAngle, setRotationAngle] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeItem, setActiveItem] = useState(HEALTHCARE_ACTIVITIES[0]);

  // Radius for desktop orbital arrangement
  const radius = 270;

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setRotationAngle((prev) => (prev + 0.3) % 360);
    }, 30);
    return () => clearInterval(interval);
  }, [isPaused]);

  return (
    <div className="relative w-full max-w-6xl mx-auto py-12 px-4 select-none">
      {/* Background Orbital Rings & Glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[620px] h-[620px] rounded-full border border-pink-200/40 animate-pulse"></div>
        <div className="absolute w-[480px] h-[480px] rounded-full border border-dashed border-sky-200/50"></div>
        <div className="absolute w-[340px] h-[340px] rounded-full border border-purple-200/40"></div>
        <div className="absolute w-[500px] h-[500px] bg-gradient-to-tr from-pink-400/10 via-purple-400/10 to-sky-400/10 blur-3xl rounded-full"></div>
      </div>

      {/* Orbit Section Header */}
      <div className="text-center relative z-10 mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 backdrop-blur-md border border-pink-200/60 shadow-sm mb-3">
          <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-ping"></span>
          <span className="text-xs font-bold uppercase tracking-wider text-pink-600">
            Interactive Healthcare Orbit
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-800">
          Continuous Circular{" "}
          <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-sky-400 bg-clip-text text-transparent">
            Care Activities
          </span>
        </h2>
        <p className="mt-3 text-gray-600 text-sm sm:text-base max-w-xl mx-auto">
          Hover over any floating activity card to inspect real-time monitoring details.
        </p>
      </div>

      {/* Desktop Orbit View (Hidden on mobile/tablet for optimal UX) */}
      <div className="hidden lg:block relative h-[680px] w-full">
        {/* CENTER HUB */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
          <div className="relative group">
            {/* Pulsing ring */}
            <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-pink-400 via-purple-400 to-sky-400 blur-xl opacity-40 group-hover:opacity-70 transition-opacity duration-500 animate-pulse"></div>

            {/* Core Card */}
            <div className="relative w-56 h-56 rounded-full bg-white/85 backdrop-blur-2xl border-2 border-white p-5 flex flex-col items-center justify-center text-center shadow-2xl transition-transform duration-300 group-hover:scale-105">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-500 via-purple-500 to-sky-400 flex items-center justify-center text-white text-2xl shadow-lg mb-2">
                {activeItem.icon}
              </div>
              <h4 className="text-sm font-extrabold text-gray-800 line-clamp-1">
                {activeItem.title}
              </h4>
              <span className="text-[11px] font-bold text-pink-500 mt-0.5">
                {activeItem.metric}
              </span>
              <p className="text-[10px] text-gray-500 mt-1 line-clamp-2 px-2">
                {activeItem.desc}
              </p>

              {/* Pause/Play controller */}
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="mt-2 text-[10px] flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-50 hover:bg-pink-100 text-pink-600 font-bold transition"
                title={isPaused ? "Resume Orbit" : "Pause Orbit"}
              >
                {isPaused ? <FaPlay className="text-[8px]" /> : <FaPause className="text-[8px]" />}
                <span>{isPaused ? "Resume" : "Pause"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* ORBITING CARDS */}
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
                className={`w-44 p-3.5 rounded-2xl backdrop-blur-xl border transition-all duration-300 shadow-lg ${
                  isSelected
                    ? "bg-white/95 border-pink-400 scale-110 shadow-pink-200/80 -translate-y-2 ring-2 ring-pink-400/50"
                    : "bg-white/70 border-white/60 hover:bg-white/90 hover:scale-105"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shadow-sm ${activity.bgGlow}`}>
                    {activity.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-gray-800 truncate">{activity.title}</p>
                    <p className="text-[10px] text-pink-500 font-semibold">{activity.tag}</p>
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between text-[10px]">
                  <span className="text-gray-400 font-medium">Status</span>
                  <span className="font-bold text-gray-700 bg-gray-50 px-1.5 py-0.5 rounded">
                    {activity.metric}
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
            className="p-4 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/70 shadow-lg flex items-start gap-3.5 hover:shadow-xl transition-all"
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-md ${activity.bgGlow} flex-shrink-0`}>
              {activity.icon}
            </div>
            <div>
              <span className="text-[10px] font-bold text-pink-500 uppercase tracking-wider">
                {activity.tag}
              </span>
              <h4 className="text-sm font-bold text-gray-800 mt-0.5">{activity.title}</h4>
              <p className="text-xs text-gray-500 mt-1">{activity.desc}</p>
              <div className="mt-2 inline-block text-[11px] font-bold text-gray-700 bg-pink-50 px-2 py-0.5 rounded-full border border-pink-100">
                {activity.metric}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
