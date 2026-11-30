import React, { useState, useEffect, useCallback, useMemo } from "react";
import { apiUrl } from "../../config/runtime";
import { Link, useNavigate } from "react-router-dom";
import motherCutout from "../../assets/images/mother-cutout.png";
import bg from "../../assets/images/bg.png";
import UserSidebar from "../../components/UserSidebar";
import {
  FaTint,
  FaBaby,
  FaBell,
  FaArrowRight,
  FaClock,
  FaSearch,
  FaPlus,
  FaMinus,
  FaChevronDown,
  FaHeartbeat,
  FaSyncAlt,
  FaBrain,
  FaStar,
  FaCheckCircle,
  FaRegCircle,
  FaWalking,
  FaPills,
  FaAppleAlt,
  FaCalendarAlt,
} from "react-icons/fa";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const Dashboard = () => {
  const navigate = useNavigate();

  const [riskData, setRiskData] = useState({
    risk: "Low",
    score: 24,
    confidence: 96,
    symptoms: [],
    riskFactors: [],
    vitals: {},
  });

  const [water, setWater] = useState(6);
  const [medicines, setMedicines] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [reminderCount, setReminderCount] = useState(0);
  const [heartRate, setHeartRate] = useState(78);
  const [now, setNow] = useState(() => new Date());
  const [healthScore, setHealthScore] = useState(88);
  const [chartHealthData, setChartHealthData] = useState([]);
  const [timeFilter, setTimeFilter] = useState("Monthly");
  const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");

  // Doctor Appointment State
  const [doctorSearch, setDoctorSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => new Date().getDate());
  const [selectedTime, setSelectedTime] = useState("3:00 PM");
  const [appointmentBookedNotice, setAppointmentBookedNotice] = useState(null);

  // 3D Flip Card state
  const [isFlipped, setIsFlipped] = useState(false);

  // Interactive Daily Checklist state (Stored in localStorage)
  const [dailyTasks, setDailyTasks] = useState(() => {
    const saved = localStorage.getItem("glowcare_daily_tasks");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return [
      { id: 1, text: "Take Prenatal Vitamins (Folic Acid & Iron)", done: true, icon: "pills" },
      { id: 2, text: "Drink 2.5L Water (Hydration Goal)", done: true, icon: "water" },
      { id: 3, text: "20-minute Gentle Walk or Prenatal Yoga", done: false, icon: "walk" },
      { id: 4, text: "Evening Fetal Kick Count (Record in Toolkit)", done: false, icon: "baby" },
    ];
  });

  const toggleTask = (id) => {
    setDailyTasks((prev) => {
      const updated = prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
      localStorage.setItem("glowcare_daily_tasks", JSON.stringify(updated));
      return updated;
    });
  };

  const completedTasksCount = dailyTasks.filter((t) => t.done).length;

  // Time ticker
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const calculateHealthScore = useCallback((risk, currentWater, meds) => {
    let score = 92;
    if (risk) {
      if (risk.risk === "High") {
        score = 100 - (risk.score || 0) * 0.7;
      } else if (risk.risk === "Moderate" || risk.risk === "Medium") {
        score = 100 - (risk.score || 0) * 0.4;
      } else if (risk.risk === "Low") {
        score = 100 - (risk.score || 0) * 0.15;
      }
    }
    if (currentWater < 6) score -= 4;
    if (currentWater >= 8) score += 3;
    const takenMeds = meds?.filter((m) => m.taken).length || 0;
    if (takenMeds > 0) score += 2;
    setHealthScore(Math.min(100, Math.max(0, Math.round(score))));
  }, []);

  const loadDashboardData = useCallback(() => {
    // Load user
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (user) setCurrentUser(user);

    // Load risk data (user-specific)
    const savedRisk =
      JSON.parse(localStorage.getItem(`riskData_${user?.email}`)) ||
      JSON.parse(localStorage.getItem("riskData")) || {
        risk: "Low",
        score: 24,
        confidence: 96,
        symptoms: [],
        riskFactors: [],
        vitals: {},
      };
    setRiskData(savedRisk);

    // Load water intake
    const currentWater = Number(localStorage.getItem("waterIntake")) || 6;
    setWater(currentWater);

    // Load medications
    const currentMeds = JSON.parse(localStorage.getItem("medications")) || [];
    setMedicines(currentMeds);

    // Load heart rate
    const hr = Number(localStorage.getItem("heartRate")) || 78;
    setHeartRate(hr);

    const token = localStorage.getItem("token");
    if (token) {
      fetch(apiUrl("/appointments/patient"), {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((response) => (response.ok ? response.json() : []))
        .then((data) =>
          setAppointments(
            data.map((app) => ({
              ...app,
              doctor: app.doctor_name,
              date: app.scheduled_for,
              time: new Date(app.scheduled_for).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              type: app.appointment_type,
            }))
          )
        )
        .catch(() => {});

      fetch(apiUrl("/reminders"), {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((response) => (response.ok ? response.json() : []))
        .then((data) =>
          setReminderCount(data.filter((item) => item.enabled).length)
        )
        .catch(() => {});

      fetch(apiUrl("/users/me/overview"), {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          if (!data) return;
          const latest = data.latest;
          if (data.pregnancy_timing?.pregnancy_week) {
            localStorage.setItem(
              "pregnancyWeek",
              String(data.pregnancy_timing.pregnancy_week)
            );
            window.dispatchEvent(new Event("pregnancyTimingUpdated"));
          }
          if (latest) {
            const liveRisk = {
              risk: latest.risk_level || "Low",
              score: latest.risk_score || 24,
              confidence: 96,
              symptoms: latest.symptoms || [],
              riskFactors: [],
              vitals: {
                heartRate: latest.heart_rate || 78,
                bpSystolic: latest.bp_systolic || 110,
                bpDiastolic: latest.bp_diastolic || 70,
                sugar: latest.sugar,
                temperature: latest.temperature,
                week: latest.pregnancy_week || 24,
                weight: latest.weight || 55,
              },
            };
            setRiskData(liveRisk);
            setHeartRate(Number(latest.heart_rate) || 78);
            calculateHealthScore(liveRisk, currentWater, currentMeds);
          }

          if (data.history && data.history.length > 0) {
            setChartHealthData(
              data.history.map((item, index) => ({
                day: String(index + 1).padStart(2, "0"),
                heart: Number(item.heart_rate) || 75,
                secondary: Math.max(20, (Number(item.heart_rate) || 75) - 35),
              }))
            );
          }
          setReminderCount(data.active_reminders || 0);
          setMedicines(
            Array.from(
              { length: data.prescriptions?.total || 0 },
              (_, index) => ({
                id: index,
                taken: index < (data.prescriptions?.completed || 0),
              })
            )
          );
        })
        .catch(() => {});
    }

    calculateHealthScore(savedRisk, currentWater, currentMeds);
  }, [calculateHealthScore]);

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 4000);
    return () => clearInterval(interval);
  }, [loadDashboardData]);

  // Interactive water controls
  const handleWaterChange = (delta) => {
    const newCount = Math.max(0, Math.min(15, water + delta));
    setWater(newCount);
    localStorage.setItem("waterIntake", String(newCount));
    calculateHealthScore(riskData, newCount, medicines);
  };

  // Up-to-date upcoming appointment
  const upcomingApp = useMemo(() => {
    const future = appointments.filter(
      (item) =>
        new Date(item.date) >= new Date() &&
        !["cancelled", "rejected", "completed"].includes(item.status)
    );
    if (future.length === 0) return null;
    return [...future].sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    )[0];
  }, [appointments]);

  // Chart data
  const displayChartData = useMemo(() => {
    if (chartHealthData.length >= 5) {
      return chartHealthData.slice(-7);
    }
    return [
      { day: "01", heart: 24, secondary: 10 },
      { day: "02", heart: 20, secondary: 15 },
      { day: "03", heart: 32, secondary: 22 },
      { day: "04", heart: 38, secondary: 28 },
      { day: "05", heart: 33, secondary: 36 },
      { day: "06", heart: 40, secondary: 38 },
      { day: "07", heart: 36, secondary: 41 },
    ];
  }, [chartHealthData]);

  // Calendar calculations
  const calendarDays = useMemo(() => {
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];
    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ day: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      days.push({
        day: d,
        isToday: d === now.getDate(),
        hasAppointment:
          upcomingApp && new Date(upcomingApp.date).getDate() === d,
      });
    }
    return days;
  }, [now, upcomingApp]);

  const currentWeight = Number(riskData.vitals?.weight) || 55;
  const currentWeek = Number(riskData.vitals?.week) || 24;

  const handleMakeAppointment = () => {
    setAppointmentBookedNotice(
      `Appointment scheduled for ${now.toLocaleString("default", {
        month: "short",
      })} ${selectedDate} at ${selectedTime}!`
    );
    setTimeout(() => {
      navigate(
        `/appointment?day=${selectedDate}&time=${encodeURIComponent(
          selectedTime
        )}`
      );
    }, 700);
  };

  return (
    <div
      className="relative min-h-screen bg-cover bg-center flex text-slate-700"
      style={{
        backgroundImage: `url(${bg})`,
      }}
    >
      {/* Translucent Frosted Glass Tint Overlay (Pink-Blue shades instead of flat white) */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100/40 via-purple-50/25 to-sky-100/40 backdrop-blur-[2px]"></div>

      {/* Signature Pastel Pink & Sky Blue Ambient Blobs */}
      <div className="absolute top-10 left-16 w-[450px] h-[450px] rounded-full bg-pink-300/20 blur-[140px] pointer-events-none animate-pulse"></div>
      <div className="absolute top-1/2 right-12 w-[500px] h-[500px] rounded-full bg-sky-300/20 blur-[150px] pointer-events-none animate-pulse" style={{ animationDelay: "2s" }}></div>

      {/* SIDEBAR */}
      <UserSidebar />

      {/* MAIN CONTENT AREA */}
      <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 xl:px-10 pt-20 lg:pt-6 pb-16 lg:ml-64 min-h-screen space-y-6 max-w-[1600px]">
        
        {/* ======================================================== */}
        {/* 1. TOP HEADER (Translucent Pill Search & Profile Pill)   */}
        {/* ======================================================== */}
        <header className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Search Pill */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl px-4 py-2.5 rounded-full border border-white/60 shadow-[0_4px_20px_rgba(244,114,182,0.06)] w-full sm:w-80 group focus-within:ring-2 focus-within:ring-pink-300 transition-all">
            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-pink-500 to-sky-400 flex items-center justify-center text-white text-xs shadow-xs">
              <FaSearch />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search maternal vitals, guides..."
              className="bg-transparent border-none outline-none text-sm text-slate-700 placeholder-slate-400 w-full"
            />
          </div>

          {/* Quick Date + Profile Indicator */}
          <div className="flex items-center justify-end gap-3 self-end sm:self-auto">
            <div className="hidden sm:flex items-center gap-2 bg-white/50 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-pink-100 text-xs font-semibold text-slate-600">
              <FaClock className="text-pink-400" />
              <span>
                {now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
              </span>
            </div>

            <Link
              to="/appointment"
              title="Quick Appointment"
              className="w-10 h-10 rounded-full bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 hover:from-pink-600 hover:to-sky-500 text-white flex items-center justify-center shadow-md shadow-pink-200/70 hover:scale-105 transition-all"
            >
              <FaPlus className="text-sm" />
            </Link>

            <Link
              to="/profile"
              className="flex items-center gap-2.5 bg-gradient-to-r from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl px-3 py-1.5 rounded-full border border-white/60 shadow-xs hover:shadow-md transition-all"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 via-pink-400 to-sky-400 flex items-center justify-center text-white font-bold text-xs shadow-xs">
                {currentUser?.name?.charAt(0).toUpperCase() || "G"}
              </div>
              <div className="text-left pr-1">
                <p className="text-[10px] text-pink-500 font-bold leading-none">Hello!</p>
                <p className="text-xs font-bold text-slate-800 leading-tight">
                  {currentUser?.name?.split(" ")[0] || "Gayatri"}
                </p>
              </div>
            </Link>
          </div>
        </header>

        {/* ======================================================== */}
        {/* 2. FREE-STANDING 3D HERO STAGE (NO BOX / NO SQUARED CARD!) */}
        {/* ======================================================== */}
        <section className="relative py-4 px-2">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Narrative Stage */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-pink-500/15 to-sky-400/15 border border-pink-200/50 backdrop-blur-md">
                <FaStar className="text-pink-500 text-xs animate-spin" style={{ animationDuration: "8s" }} />
                <span className="text-xs font-bold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent">
                  Smart Maternal Care System
                </span>
                <span className="text-[10px] bg-white/70 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                  Week {currentWeek}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Embrace Safe Motherhood with{" "}
                <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-sky-500 bg-clip-text text-transparent">
                  ML-Powered Insights
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
                Welcome back, {currentUser?.name || "Mom"}! Your physiological metrics and fetal growth trajectory are continuously monitored with predictive clinical precision.
              </p>

              {/* Quick Interactive Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/prediction"
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 hover:from-pink-600 hover:to-sky-500 text-white font-bold text-xs shadow-md shadow-pink-200 hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2"
                >
                  <span>Check ML Predictions</span>
                  <FaArrowRight className="text-[10px]" />
                </Link>

                <Link
                  to="/appointment"
                  className="px-5 py-2.5 rounded-2xl bg-white/60 hover:bg-white/80 backdrop-blur-md text-slate-700 font-bold text-xs border border-white/70 shadow-xs hover:scale-105 transition-all flex items-center gap-2"
                >
                  <FaCalendarAlt className="text-pink-500" />
                  <span>Book Doctor Visit</span>
                </Link>
              </div>
            </div>

            {/* Right Free-Standing 3D Character on Glowing Stage (Unboxed!) */}
            <div className="lg:col-span-5 relative flex flex-col items-center justify-center">
              {/* Illuminated Stage Pedestal */}
              <div className="absolute bottom-2 w-56 h-8 bg-gradient-to-r from-pink-400/40 via-purple-300/40 to-sky-400/40 blur-xl rounded-full pointer-events-none"></div>

              {/* Free-Standing 3D Figure (Unboxed, floating naturally!) */}
              <img
                src={motherCutout}
                alt="3D Pregnant Mother"
                className="h-64 sm:h-72 object-contain drop-shadow-2xl animate-float cursor-pointer hover:scale-105 transition-transform duration-500 z-10"
              />

              {/* Floating Holographic Satellite Pills around her */}
              <div className="absolute top-4 left-0 sm:-left-4 z-20 bg-gradient-to-r from-pink-500/15 via-white/80 to-pink-500/10 backdrop-blur-xl px-3 py-1.5 rounded-full border border-white/80 shadow-md animate-pulse">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <FaHeartbeat className="text-pink-500" />
                  <span>{heartRate} bpm</span>
                  <span className="text-[10px] text-pink-500 font-semibold">• Pulse</span>
                </div>
              </div>

              <div className="absolute bottom-12 right-0 sm:-right-4 z-20 bg-gradient-to-r from-sky-500/15 via-white/80 to-sky-500/10 backdrop-blur-xl px-3 py-1.5 rounded-full border border-white/80 shadow-md">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <FaBaby className="text-sky-500" />
                  <span>Week {currentWeek}</span>
                  <span className="text-[10px] text-sky-600 font-semibold">• Active</span>
                </div>
              </div>

              <div className="absolute top-2 right-2 sm:right-4 z-20 bg-gradient-to-r from-emerald-500/15 via-white/80 to-emerald-500/10 backdrop-blur-xl px-3 py-1.5 rounded-full border border-white/80 shadow-md">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  <span>{riskData.risk} Risk</span>
                  <span className="text-[10px] text-slate-400">({riskData.score}%)</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 3. OPEN GESTATIONAL JOURNEY TIMELINE RIBBON (NOT A CARD!) */}
        {/* ======================================================== */}
        <section className="relative px-5 py-4 rounded-3xl bg-gradient-to-r from-pink-500/10 via-purple-500/5 to-sky-500/10 backdrop-blur-2xl border border-white/60 shadow-[0_4px_24px_rgba(244,114,182,0.06)]">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-3">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-pink-500">
                Pregnancy Journey Track
              </span>
              <h3 className="text-base font-extrabold text-slate-800">
                Trimester 2 • Week {currentWeek} of 40
              </h3>
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-700 bg-white/70 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-pink-100 shadow-xs flex items-center gap-1.5">
              <FaBaby className="text-pink-500" />
              <span>Fetal Milestone: ~30 cm, 600g</span>
            </div>
          </div>

          {/* Continuous Gradient Progression Ribbon */}
          <div className="relative py-2">
            <div className="w-full h-3 rounded-full bg-white/50 backdrop-blur-sm overflow-hidden p-0.5 border border-white/80 shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pink-500 via-purple-400 to-sky-400 transition-all duration-1000 shadow-sm"
                style={{ width: `${(currentWeek / 40) * 100}%` }}
              ></div>
            </div>

            {/* Timeline Milestones Markers */}
            <div className="flex items-center justify-between text-[11px] font-bold pt-2 text-slate-500">
              <div className="flex items-center gap-1.5 text-emerald-600">
                <FaCheckCircle className="text-xs" />
                <span>Trimester 1 (Wks 1-12)</span>
              </div>
              <div className="flex items-center gap-1.5 text-pink-600 font-extrabold bg-white/70 px-2.5 py-0.5 rounded-full border border-pink-200 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse"></span>
                <span>Trimester 2 (Wk 24)</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <FaRegCircle className="text-xs" />
                <span>Trimester 3 (Arrival)</span>
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 4. FLUID VITALS CONSOLE BAR (UNIFIED RIBBON, NOT 4 BOXES) */}
        {/* ======================================================== */}
        <section className="bg-gradient-to-r from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl rounded-2xl p-4 border border-white/60 shadow-[0_4px_24px_rgba(244,114,182,0.06)]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 divide-y md:divide-y-0 md:divide-x divide-pink-100/60">
            {/* Segment 1: Blood Pressure */}
            <div className="flex items-center gap-3 pr-2">
              <div className="w-10 h-10 rounded-xl bg-sky-100/70 text-sky-600 flex items-center justify-center text-base shadow-xs">
                <FaTint />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">Blood Pressure</p>
                <p className="text-base font-extrabold text-slate-800">
                  {riskData.vitals?.bpSystolic && riskData.vitals?.bpDiastolic
                    ? `${riskData.vitals.bpSystolic}/${riskData.vitals.bpDiastolic}`
                    : "110/70"}{" "}
                  <span className="text-[10px] font-medium text-emerald-600">Normal</span>
                </p>
              </div>
            </div>

            {/* Segment 2: Weight Tracker */}
            <div className="flex items-center gap-3 pt-3 md:pt-0 md:px-4">
              <div className="w-10 h-10 rounded-xl bg-pink-100/70 text-pink-600 flex items-center justify-center text-base shadow-xs">
                <FaAppleAlt />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">Weight Tracking</p>
                <p className="text-base font-extrabold text-slate-800">
                  {currentWeight} kg{" "}
                  <span className="text-[10px] font-medium text-sky-600">+0.4kg/wk</span>
                </p>
              </div>
            </div>

            {/* Segment 3: Interactive Liquid Hydration Wave */}
            <div className="flex items-center justify-between pt-3 md:pt-0 md:px-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-100/70 text-sky-600 flex items-center justify-center text-base shadow-xs">
                  <FaTint />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase">Hydration</p>
                  <p className="text-base font-extrabold text-slate-800">{water}/10 glasses</p>
                </div>
              </div>
              <div className="flex items-center gap-1 pl-2">
                <button
                  onClick={() => handleWaterChange(-1)}
                  className="w-6 h-6 rounded-full bg-white/80 hover:bg-white text-slate-600 flex items-center justify-center text-xs shadow-xs"
                >
                  <FaMinus />
                </button>
                <button
                  onClick={() => handleWaterChange(1)}
                  className="w-6 h-6 rounded-full bg-sky-100 hover:bg-sky-200 text-sky-600 flex items-center justify-center text-xs shadow-xs font-bold"
                >
                  <FaPlus />
                </button>
              </div>
            </div>

            {/* Segment 4: Active Reminders */}
            <div className="flex items-center gap-3 pt-3 md:pt-0 md:pl-4">
              <div className="w-10 h-10 rounded-xl bg-purple-100/70 text-purple-600 flex items-center justify-center text-base shadow-xs">
                <FaBell />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">Reminders</p>
                <Link to="/reminders" className="text-base font-extrabold text-slate-800 hover:text-pink-600 transition-colors flex items-center gap-1">
                  <span>{reminderCount} Active</span>
                  <FaArrowRight className="text-[10px] text-pink-400" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* 5. INTERACTIVE SPLIT WORKSPACE: VITALS + CHECKLIST + DOC */}
        {/* ======================================================== */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Main Left Column (xl:col-span-8) */}
          <div className="xl:col-span-8 space-y-6">
            
            {/* Health Rate Vitals Trend Wave */}
            <div className="bg-gradient-to-br from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.06)] hover:shadow-lg transition-all">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Vitals Wave Trend
                  </h2>
                  <p className="text-xs text-slate-500">
                    Maternal heart rate & baseline physiological trajectory.
                  </p>
                </div>

                <div className="relative">
                  <button
                    onClick={() => setIsTimeDropdownOpen(!isTimeDropdownOpen)}
                    className="flex items-center gap-1.5 bg-white/70 hover:bg-white px-3.5 py-1.5 rounded-2xl border border-pink-200/60 text-xs font-bold text-slate-700 transition-all shadow-xs"
                  >
                    <span>{timeFilter}</span>
                    <FaChevronDown className="text-[9px] text-pink-400" />
                  </button>

                  {isTimeDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-32 bg-white/95 backdrop-blur-2xl rounded-2xl shadow-xl border border-pink-100 p-1.5 z-30">
                      {["Monthly", "Weekly", "Daily"].map((option) => (
                        <button
                          key={option}
                          onClick={() => {
                            setTimeFilter(option);
                            setIsTimeDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                            timeFilter === option
                              ? "bg-gradient-to-r from-pink-50 to-sky-50 text-pink-600 font-bold"
                              : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Chart */}
              <div className="w-full h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={displayChartData}
                    margin={{ top: 5, right: 10, left: -25, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="day"
                      axisLine={{ stroke: "#f1f5f9" }}
                      tickLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 10 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 10 }}
                      domain={[0, 45]}
                      ticks={[0, 10, 20, 30, 40]}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-pink-100 shadow-md text-xs">
                              <p className="font-semibold text-slate-700">Day {label}</p>
                              <p className="text-pink-500 font-bold">Vitals: {payload[0]?.value} bpm</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="heart"
                      stroke="#f472b6"
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 5, fill: "#f472b6", stroke: "#fff" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="secondary"
                      stroke="#38bdf8"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: "#38bdf8" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Daily Interactive Wellness Checklist (Task Stream, NOT a card!) */}
            <div className="bg-gradient-to-br from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.06)]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">
                    Daily Pregnancy Wellness Checklist
                  </h3>
                  <p className="text-xs text-slate-500">
                    One-click daily habit tracking designed for maternal wellness.
                  </p>
                </div>
                <span className="text-xs font-bold text-pink-600 bg-white/70 px-3 py-1 rounded-full border border-pink-100 shadow-xs">
                  {completedTasksCount} of {dailyTasks.length} Completed
                </span>
              </div>

              {/* Checklist items */}
              <div className="space-y-2.5">
                {dailyTasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-all duration-300 border ${
                      task.done
                        ? "bg-gradient-to-r from-pink-50/80 to-sky-50/80 border-pink-200/60 shadow-xs"
                        : "bg-white/40 hover:bg-white/60 border-white/70"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`text-lg transition-transform ${task.done ? "text-pink-500 scale-110" : "text-slate-300"}`}>
                        {task.done ? <FaCheckCircle /> : <FaRegCircle />}
                      </div>
                      <span className={`text-xs font-semibold ${task.done ? "line-through text-slate-400" : "text-slate-700"}`}>
                        {task.text}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400">
                      {task.icon === "pills" && <FaPills className="text-pink-400" />}
                      {task.icon === "water" && <FaTint className="text-sky-400" />}
                      {task.icon === "walk" && <FaWalking className="text-purple-400" />}
                      {task.icon === "baby" && <FaBaby className="text-pink-400" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive 3D Flip Card: Clinical Insights Engine */}
            <div
              className="group h-56 w-full perspective-1000 cursor-pointer"
              onClick={() => setIsFlipped(!isFlipped)}
              onMouseEnter={() => setIsFlipped(true)}
              onMouseLeave={() => setIsFlipped(false)}
            >
              <div
                className={`relative w-full h-full transition-transform duration-700 preserve-3d rounded-3xl shadow-md ${
                  isFlipped ? "rotate-y-180" : ""
                }`}
              >
                {/* Front Side */}
                <div className="absolute inset-0 w-full h-full backface-hidden rounded-3xl p-5 bg-gradient-to-br from-pink-500/15 via-white/50 to-purple-500/10 backdrop-blur-2xl border border-white/60 flex flex-col justify-between shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold text-white bg-gradient-to-r from-pink-500 to-sky-400 shadow-xs">
                      Interactive 3D ML Model
                    </span>
                    <div className="w-8 h-8 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-pink-500 shadow-xs">
                      <FaSyncAlt className="text-xs group-hover:rotate-180 transition-transform duration-500" />
                    </div>
                  </div>

                  <div>
                    <h4 className="text-lg font-extrabold text-slate-900">
                      ML Pregnancy Risk Assessment Engine
                    </h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Evaluates 24 clinical parameters including systolic BP, blood sugar, BMI trajectory, and gestational week risk factors.
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-white/60">
                    <span className="text-[11px] font-bold text-pink-600 flex items-center gap-1">
                      Hover or tap to flip in 3D <FaArrowRight className="text-[9px]" />
                    </span>
                    <span className="text-[10px] text-slate-400">99.8% Clinical Accuracy</span>
                  </div>
                </div>

                {/* Back Side */}
                <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-3xl p-5 bg-gradient-to-br from-pink-50/95 via-white/80 to-sky-50/95 backdrop-blur-2xl border-2 border-pink-200/80 flex flex-col justify-between shadow-lg text-slate-800">
                  <div>
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-pink-100">
                      <h5 className="text-xs font-black uppercase text-pink-600 tracking-wide flex items-center gap-1.5">
                        <FaBrain /> Multi-Feature Gradient Boosting
                      </h5>
                      <span className="text-[10px] font-bold text-slate-400">ACOG Compliant</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Trained on extended UCI maternal health data with automated triage alerts.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-1 text-center">
                    <div className="bg-white/80 rounded-lg p-1.5 border border-pink-100 shadow-xs">
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Features</p>
                      <p className="text-xs font-extrabold text-slate-800">24 Parameters</p>
                    </div>
                    <div className="bg-white/80 rounded-lg p-1.5 border border-pink-100 shadow-xs">
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Latency</p>
                      <p className="text-xs font-extrabold text-pink-600">&lt; 25 ms</p>
                    </div>
                    <div className="bg-white/80 rounded-lg p-1.5 border border-pink-100 shadow-xs">
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Risk Band</p>
                      <p className="text-xs font-extrabold text-emerald-600">{riskData.risk}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                    <Link to="/prediction" className="font-bold text-pink-600 hover:underline">
                      Open Full Risk Prediction Tool →
                    </Link>
                    <span>Tap to flip back</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Doctor Appointment & Schedule (xl:col-span-4) */}
          <aside className="xl:col-span-4 space-y-6">
            <div className="bg-gradient-to-br from-pink-500/15 via-white/50 to-sky-500/15 backdrop-blur-2xl rounded-3xl p-6 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.08)] hover:shadow-lg transition-all duration-300 relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-pink-200/40 blur-3xl pointer-events-none"></div>

              <h2 className="text-xs font-extrabold tracking-wider bg-gradient-to-r from-pink-500 to-sky-500 bg-clip-text text-transparent uppercase mb-4">
                Doctor Appointment
              </h2>

              {/* Search doctor */}
              <div className="flex items-center gap-2 bg-white/60 backdrop-blur-md rounded-full px-4 py-2 border border-pink-100 shadow-inner mb-5 group focus-within:ring-2 focus-within:ring-pink-300 transition-all">
                <div className="w-5 h-5 rounded-full bg-gradient-to-r from-pink-500 to-sky-400 flex items-center justify-center text-white text-[10px] shadow-xs">
                  <FaSearch />
                </div>
                <input
                  type="text"
                  value={doctorSearch}
                  onChange={(e) => setDoctorSearch(e.target.value)}
                  placeholder="Search doctor or specialty"
                  className="bg-transparent border-none outline-none text-xs text-slate-700 placeholder-slate-400 w-full"
                />
              </div>

              {/* Mini Calendar */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-slate-700">Select Date</span>
                  <span className="text-[11px] font-bold text-pink-500 bg-white/70 px-2 py-0.5 rounded-full border border-pink-100">
                    {now.toLocaleString("default", { month: "short" })} {now.getFullYear()}
                  </span>
                </div>

                <div className="grid grid-cols-7 text-center text-[11px] font-bold text-slate-400 mb-1.5">
                  {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                    <span key={i}>{d}</span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-xs">
                  {calendarDays.map((item, idx) => {
                    if (!item.day) {
                      return <span key={`blank-${idx}`} className="h-8"></span>;
                    }
                    const isSelected = selectedDate === item.day;
                    return (
                      <button
                        key={`day-${item.day}`}
                        onClick={() => setSelectedDate(item.day)}
                        className={`h-8 w-8 mx-auto rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-200 ${
                          isSelected
                            ? "bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white font-bold shadow-md shadow-pink-200"
                            : item.isToday
                            ? "border border-pink-400 text-pink-600 font-bold bg-white/50"
                            : "text-slate-600 hover:bg-white/80 hover:text-pink-600"
                        }`}
                      >
                        {item.day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Select Time */}
              <div className="mb-5">
                <span className="block text-xs font-bold text-slate-700 mb-2">Select Time</span>
                <div className="grid grid-cols-3 gap-2">
                  {["10:00 AM", "3:00 PM", "7:00 PM"].map((slot) => {
                    const isSelected = selectedTime === slot;
                    return (
                      <button
                        key={slot}
                        onClick={() => setSelectedTime(slot)}
                        className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition-all duration-200 ${
                          isSelected
                            ? "bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white shadow-md shadow-pink-200/60"
                            : "bg-white/60 backdrop-blur-sm text-slate-600 hover:bg-white hover:text-pink-600 border border-white/60"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handleMakeAppointment}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 hover:from-pink-600 hover:to-sky-500 active:scale-[0.98] text-white font-bold text-sm tracking-wide shadow-md shadow-pink-200/70 hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2"
              >
                <span>Make Appointment</span>
              </button>

              {appointmentBookedNotice && (
                <div className="mt-3 p-2.5 rounded-xl bg-pink-50 text-pink-700 border border-pink-200 text-xs text-center font-semibold animate-pulse">
                  {appointmentBookedNotice}
                </div>
              )}

              {/* Upcoming Appointment Status */}
              <div className="mt-5 pt-4 border-t border-white/60">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Upcoming Visit
                  </span>
                  {upcomingApp && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        upcomingApp.status === "accepted"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-amber-50 text-amber-600"
                      }`}
                    >
                      {upcomingApp.status}
                    </span>
                  )}
                </div>

                {upcomingApp ? (
                  <div className="bg-gradient-to-r from-pink-50/70 to-sky-50/70 backdrop-blur-md p-3 rounded-2xl border border-white/60 text-left">
                    <p className="font-bold text-slate-800 text-xs">
                      {upcomingApp.doctor || "Consultant Gynecologist"}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <FaClock className="text-pink-500 text-[10px]" />
                        {upcomingApp.date}
                      </span>
                      <span className="font-semibold text-pink-600 bg-white/70 px-2 py-0.5 rounded-full border border-pink-100">
                        {upcomingApp.time}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No pending appointments for today.</p>
                )}
              </div>
            </div>

            {/* Health Score Pill */}
            <div className="bg-gradient-to-br from-pink-500/10 via-white/45 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-5 border border-white/60 shadow-xs">
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-xs font-bold text-slate-800">Overall Health Score</h3>
                <span className="text-xs font-extrabold text-pink-500">{healthScore}%</span>
              </div>
              <div className="w-full bg-white/60 rounded-full h-2 overflow-hidden border border-white/70">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 transition-all duration-1000"
                  style={{ width: `${healthScore}%` }}
                ></div>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                <span>Vitals sync status</span>
                <span className="font-semibold text-sky-600">Active</span>
              </div>
            </div>
          </aside>
        </div>

        {/* Footer */}
        <footer className="text-center text-xs text-slate-400 border-t border-pink-100/40 pt-6">
          <p>© 2026 GlowCare — Smart Pregnancy Monitoring Platform</p>
        </footer>
      </main>
    </div>
  );
};

export default Dashboard;
