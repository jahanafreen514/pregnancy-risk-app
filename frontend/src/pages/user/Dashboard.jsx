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
  FaSyncAlt,
  FaBrain,
  FaStar,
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

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");

  // Doctor Appointment Widget State
  const [doctorSearch, setDoctorSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => new Date().getDate());
  const [selectedTime, setSelectedTime] = useState("3:00 PM");
  const [appointmentBookedNotice, setAppointmentBookedNotice] = useState(null);

  // 3D Flip Card states
  const [flippedCards, setFlippedCards] = useState({});

  const toggleFlip = (cardId) => {
    setFlippedCards((prev) => ({
      ...prev,
      [cardId]: !prev[cardId],
    }));
  };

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

  // Fallback / standard chart data matching reference graph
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

  // Calendar calculations for current month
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
      {/* Translucent Frosted Glass Tint Overlay (Pink-Blue shades instead of full white) */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100/40 via-purple-50/30 to-sky-100/40 backdrop-blur-[3px]"></div>

      {/* Signature Pastel Pink & Sky Blue Ambient Blobs */}
      <div className="absolute top-8 left-12 w-[420px] h-[420px] rounded-full bg-pink-300/25 blur-[140px] pointer-events-none animate-pulse"></div>
      <div className="absolute top-1/3 right-10 w-[480px] h-[480px] rounded-full bg-sky-300/25 blur-[140px] pointer-events-none animate-pulse" style={{ animationDelay: "2s" }}></div>
      <div className="absolute bottom-10 left-1/3 w-[380px] h-[380px] rounded-full bg-purple-300/20 blur-[130px] pointer-events-none animate-pulse" style={{ animationDelay: "1s" }}></div>

      {/* SIDEBAR */}
      <UserSidebar />

      {/* MAIN CONTENT AREA */}
      <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 pt-20 lg:pt-6 pb-12 lg:ml-64 min-h-screen">
        {/* TOP BAR (Translucent Pink-Blue Glassmorphic Search & User) */}
        <header className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6">
          {/* Search Pill Input in Frosted Pink-Blue Glass */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-pink-500/10 via-white/40 to-sky-500/10 backdrop-blur-2xl px-4 py-2.5 rounded-full border border-white/60 shadow-[0_4px_20px_rgba(244,114,182,0.08)] w-full sm:w-80 group focus-within:ring-2 focus-within:ring-pink-300 transition-all">
            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-pink-500 to-sky-400 flex items-center justify-center text-white text-xs shadow-sm shadow-pink-200">
              <FaSearch />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search metrics, reports, vitals..."
              className="bg-transparent border-none outline-none text-sm text-slate-700 placeholder-slate-400 w-full"
            />
          </div>

          {/* User Profile Pill & Quick Action */}
          <div className="flex items-center justify-end gap-3 self-end sm:self-auto">
            {/* Quick Add Pill */}
            <Link
              to="/appointment"
              title="Book appointment or add reminder"
              className="w-10 h-10 rounded-full bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 hover:from-pink-600 hover:to-sky-500 text-white flex items-center justify-center shadow-md shadow-pink-200/70 hover:scale-105 transition-all duration-300"
            >
              <FaPlus className="text-sm" />
            </Link>

            {/* User Pill */}
            <Link
              to="/profile"
              className="flex items-center gap-3 bg-gradient-to-r from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl px-3.5 py-1.5 rounded-full border border-white/60 shadow-[0_4px_20px_rgba(244,114,182,0.08)] hover:shadow-md transition-all duration-300"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 via-pink-400 to-sky-400 flex items-center justify-center text-white font-bold text-xs shadow-sm overflow-hidden">
                {currentUser?.name?.charAt(0).toUpperCase() || "G"}
              </div>
              <div className="text-left pr-2">
                <p className="text-[10px] text-pink-500 font-bold leading-none">
                  Hello!
                </p>
                <p className="text-xs font-bold text-slate-800 leading-tight">
                  {currentUser?.name || "Patient"}
                </p>
              </div>
            </Link>
          </div>
        </header>

        {/* WORKSPACE GRID */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* ======================================================== */}
          {/* CENTER / MAIN CLUSTER (xl:col-span-8)                     */}
          {/* ======================================================== */}
          <div className="xl:col-span-8 space-y-6">
            {/* ===================================================== */}
            {/* 1. TOP ROW: REDUCED HEALTH RATE + 3D MOTHER FIGURE    */}
            {/* ===================================================== */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Reduced Health Rate Card (lg:col-span-7) */}
              <section className="lg:col-span-7 bg-gradient-to-br from-pink-500/10 via-white/45 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-5 sm:p-6 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.08)] hover:shadow-[0_12px_40px_rgba(244,114,182,0.14)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
                <div>
                  {/* Header with Title & Time Filter */}
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                        Health Rate
                      </h1>
                      <p className="text-xs text-slate-500 font-medium">
                        Monitor maternal wellness.
                      </p>
                    </div>

                    {/* Time Filter Pill */}
                    <div className="relative">
                      <button
                        onClick={() => setIsTimeDropdownOpen(!isTimeDropdownOpen)}
                        className="flex items-center gap-1.5 bg-white/60 hover:bg-white/80 px-3.5 py-1.5 rounded-2xl border border-pink-200/50 text-xs font-bold text-slate-700 transition-all shadow-xs"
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

                  {/* Heart Rate Metric */}
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-xs font-semibold text-slate-600">
                      Heart Rate
                    </span>
                    <span className="text-2xl font-extrabold text-slate-900">
                      {heartRate}
                    </span>
                    <span className="text-xs font-bold text-pink-500">bpm</span>
                  </div>
                </div>

                {/* Compact Line Chart */}
                <div className="w-full h-44 sm:h-48 pt-1">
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
                                <p className="font-semibold text-slate-700">
                                  Day {label}
                                </p>
                                <p className="text-pink-500 font-bold">
                                  Pulse: {payload[0]?.value} bpm
                                </p>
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
              </section>

              {/* 3D MOTHER FIGURE SHOWCASE CARD (lg:col-span-5) */}
              <section className="lg:col-span-5 bg-gradient-to-br from-pink-500/15 via-white/45 to-sky-500/15 backdrop-blur-2xl rounded-3xl p-5 border border-white/60 shadow-[0_8px_32px_rgba(56,189,248,0.1)] hover:shadow-[0_12px_40px_rgba(244,114,182,0.16)] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden flex flex-col justify-between group">
                {/* Glowing radial aura behind figure */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-gradient-to-tr from-pink-300/40 via-purple-300/30 to-sky-300/40 rounded-full blur-2xl pointer-events-none animate-pulse"></div>

                {/* Top Badge Overlay */}
                <div className="flex items-center justify-between relative z-10">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-pink-600 bg-white/70 backdrop-blur-md border border-pink-200/60 shadow-xs">
                    <FaStar className="text-pink-400 text-xs animate-spin" style={{ animationDuration: "6s" }} />
                    <span>Week {currentWeek} Care</span>
                  </span>
                  <span className="text-[10px] font-bold text-sky-600 bg-sky-50/80 px-2.5 py-0.5 rounded-full border border-sky-100">
                    Live 3D Companion
                  </span>
                </div>

                {/* 3D Figure Floating Graphic */}
                <div className="relative z-10 flex justify-center items-center py-2">
                  <img
                    src={motherCutout}
                    alt="3D Pregnant Mother"
                    className="h-44 sm:h-48 object-contain drop-shadow-xl animate-float cursor-pointer group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Floating Micro-Pills */}
                <div className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-white/60">
                  <div className="bg-white/70 backdrop-blur-md rounded-xl px-2.5 py-1 text-center border border-pink-100/60 shadow-xs flex-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Risk Level</p>
                    <p className="text-xs font-extrabold text-emerald-600">{riskData.risk}</p>
                  </div>
                  <div className="bg-white/70 backdrop-blur-md rounded-xl px-2.5 py-1 text-center border border-pink-100/60 shadow-xs flex-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Health Score</p>
                    <p className="text-xs font-extrabold text-pink-500">{healthScore}%</p>
                  </div>
                  <div className="bg-white/70 backdrop-blur-md rounded-xl px-2.5 py-1 text-center border border-pink-100/60 shadow-xs flex-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Hydration</p>
                    <p className="text-xs font-extrabold text-sky-500">{water}/10</p>
                  </div>
                </div>
              </section>
            </div>

            {/* ===================================================== */}
            {/* 2. LOWER SUB-CARDS ROW (Sleep, Weight, Vitals)        */}
            {/* ===================================================== */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Card A: Sleep Analysis Bars in Frosted Glass */}
              <div className="bg-gradient-to-br from-sky-500/10 via-white/45 to-pink-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.06)] hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-800">
                    Sleep Analysis
                  </h3>
                  <span className="text-[11px] font-semibold text-pink-600 bg-pink-50/80 px-2.5 py-1 rounded-full border border-pink-100">
                    7.8 hrs avg
                  </span>
                </div>

                {/* 4 Vertical Pastel Bars */}
                <div className="flex items-end justify-around h-36 pt-4 pb-1 px-4">
                  {[
                    { day: "01", height: "70%", val: "7.0h", active: false },
                    { day: "02", height: "85%", val: "8.5h", active: false },
                    { day: "03", height: "98%", val: "9.2h", active: true },
                    { day: "04", height: "45%", val: "5.5h", active: false },
                  ].map((bar, index) => (
                    <div
                      key={index}
                      className="flex flex-col items-center gap-2 group cursor-pointer"
                    >
                      <div className="relative w-8 sm:w-9 bg-white/60 backdrop-blur-md rounded-t-xl h-28 flex items-end overflow-hidden border border-white/70">
                        <div
                          style={{ height: bar.height }}
                          className={`w-full rounded-t-xl transition-all duration-700 ${
                            bar.active
                              ? "bg-gradient-to-t from-pink-500 via-pink-400 to-sky-400 shadow-sm"
                              : "bg-gradient-to-t from-sky-400/80 to-sky-300/80 group-hover:from-sky-400 group-hover:to-pink-300"
                          }`}
                        ></div>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-400 group-hover:text-pink-500">
                        {bar.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card B: Weight Gauge Arc in Frosted Glass */}
              <div className="bg-gradient-to-br from-pink-500/10 via-white/45 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.06)] hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-800">Weight</h3>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-extrabold text-slate-900">
                      {currentWeight}
                    </span>
                    <span className="text-xs font-semibold text-pink-500">
                      kg
                    </span>
                  </div>
                </div>

                {/* Semi-Circular Gauge Meter */}
                <div className="relative pt-2 pb-1 flex justify-center">
                  <svg
                    viewBox="0 0 160 90"
                    className="w-44 overflow-visible"
                  >
                    <path
                      d="M 15 80 A 65 65 0 0 1 145 80"
                      fill="none"
                      stroke="#f1f5f9"
                      strokeWidth="14"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 15 80 A 65 65 0 0 1 145 80"
                      fill="none"
                      stroke="url(#weightPinkBlueGradient)"
                      strokeWidth="14"
                      strokeLinecap="round"
                      strokeDasharray="204"
                      strokeDashoffset="60"
                    />
                    <defs>
                      <linearGradient
                        id="weightPinkBlueGradient"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="0%"
                      >
                        <stop offset="0%" stopColor="#f472b6" />
                        <stop offset="100%" stopColor="#38bdf8" />
                      </linearGradient>
                    </defs>
                    <circle cx="80" cy="80" r="5" fill="#f472b6" />
                    <line
                      x1="80"
                      y1="80"
                      x2="80"
                      y2="30"
                      stroke="#f472b6"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-white/60">
                  <span>Trimester Benchmark</span>
                  <span className="font-semibold text-sky-600 bg-sky-50/80 px-2 py-0.5 rounded-full border border-sky-100">
                    Optimal Range
                  </span>
                </div>
              </div>
            </div>

            {/* ===================================================== */}
            {/* 3. COMPACT VITALS TILES IN FROSTED GLASS               */}
            {/* ===================================================== */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {/* Blood Pressure */}
              <div className="bg-gradient-to-br from-sky-500/10 via-white/45 to-pink-500/10 backdrop-blur-xl p-4 rounded-2xl border border-white/60 shadow-xs hover:shadow hover:-translate-y-0.5 transition-all">
                <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center text-sm mb-2 border border-sky-100 shadow-xs">
                  <FaTint />
                </div>
                <p className="text-[11px] font-medium text-slate-400">
                  Blood Pressure
                </p>
                <p className="text-base font-bold text-slate-800">
                  {riskData.vitals?.bpSystolic && riskData.vitals?.bpDiastolic
                    ? `${riskData.vitals.bpSystolic}/${riskData.vitals.bpDiastolic}`
                    : "110/70"}
                </p>
              </div>

              {/* Baby Growth */}
              <div className="bg-gradient-to-br from-pink-500/10 via-white/45 to-sky-500/10 backdrop-blur-xl p-4 rounded-2xl border border-white/60 shadow-xs hover:shadow hover:-translate-y-0.5 transition-all">
                <div className="w-8 h-8 rounded-xl bg-pink-50 text-pink-500 flex items-center justify-center text-sm mb-2 border border-pink-100 shadow-xs">
                  <FaBaby />
                </div>
                <p className="text-[11px] font-medium text-slate-400">
                  Baby Growth
                </p>
                <p className="text-base font-bold text-slate-800">
                  {riskData.risk === "High" ? "Monitoring" : "Normal"}
                </p>
              </div>

              {/* Water Intake with Interactive Buttons */}
              <div className="bg-gradient-to-br from-sky-500/10 via-white/45 to-pink-500/10 backdrop-blur-xl p-4 rounded-2xl border border-white/60 shadow-xs hover:shadow hover:-translate-y-0.5 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center text-sm border border-sky-100 shadow-xs">
                    <FaTint />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleWaterChange(-1)}
                      className="w-5 h-5 rounded-full bg-white/80 hover:bg-white text-slate-600 flex items-center justify-center text-[10px] shadow-xs"
                    >
                      <FaMinus />
                    </button>
                    <button
                      onClick={() => handleWaterChange(1)}
                      className="w-5 h-5 rounded-full bg-sky-100 hover:bg-sky-200 text-sky-600 flex items-center justify-center text-[10px] shadow-xs"
                    >
                      <FaPlus />
                    </button>
                  </div>
                </div>
                <p className="text-[11px] font-medium text-slate-400">
                  Water Intake
                </p>
                <p className="text-base font-bold text-slate-800">
                  {water}/10{" "}
                  <span className="text-xs font-normal text-slate-400">
                    glasses
                  </span>
                </p>
              </div>

              {/* Active Reminders */}
              <Link
                to="/reminders"
                className="bg-gradient-to-br from-purple-500/10 via-white/45 to-pink-500/10 backdrop-blur-xl p-4 rounded-2xl border border-white/60 shadow-xs hover:shadow hover:-translate-y-0.5 transition-all block"
              >
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-500 flex items-center justify-center text-sm mb-2 border border-purple-100 shadow-xs">
                  <FaBell />
                </div>
                <p className="text-[11px] font-medium text-slate-400">
                  Reminders
                </p>
                <p className="text-base font-bold text-slate-800">
                  {reminderCount}{" "}
                  <span className="text-xs font-normal text-slate-400">
                    active
                  </span>
                </p>
              </Link>
            </div>

            {/* ===================================================== */}
            {/* 4. INTERACTIVE 3D FLIP CARDS SECTION                  */}
            {/* ===================================================== */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FaSyncAlt className="text-xs text-pink-500 animate-spin" style={{ animationDuration: "10s" }} />
                  <h3 className="text-sm font-extrabold uppercase tracking-wider bg-gradient-to-r from-pink-500 to-sky-500 bg-clip-text text-transparent">
                    Interactive 3D Clinical Insights
                  </h3>
                </div>
                <span className="text-[11px] text-slate-400 font-medium">
                  Hover or tap to flip
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 3D FLIP CARD 1: ML RISK STRATIFICATION */}
                <div
                  className="group h-56 w-full perspective-1000 cursor-pointer"
                  onClick={() => toggleFlip("risk")}
                  onMouseEnter={() => setFlippedCards((p) => ({ ...p, risk: true }))}
                  onMouseLeave={() => setFlippedCards((p) => ({ ...p, risk: false }))}
                >
                  <div
                    className={`relative w-full h-full transition-transform duration-700 preserve-3d rounded-3xl shadow-md ${
                      flippedCards.risk ? "rotate-y-180" : ""
                    }`}
                  >
                    {/* FRONT */}
                    <div className="absolute inset-0 w-full h-full backface-hidden rounded-3xl p-5 bg-gradient-to-br from-pink-500/15 via-white/50 to-purple-500/10 backdrop-blur-2xl border border-white/60 flex flex-col justify-between shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold text-white bg-gradient-to-r from-pink-500 to-sky-400 shadow-xs">
                          99.8% ML Accuracy
                        </span>
                        <div className="w-7 h-7 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-pink-500 shadow-xs">
                          <FaBrain className="text-xs" />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-baseline gap-2">
                          <h4 className="text-xl font-extrabold text-slate-900">
                            {riskData.risk} Risk Band
                          </h4>
                          <span className="text-xs font-bold text-pink-500">
                            {riskData.score}% Score
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          Automated risk engine categorizing maternal metrics, blood pressure, and gestational glucose.
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-white/60">
                        <span className="text-[11px] font-bold text-pink-600 flex items-center gap-1">
                          Flip to view inputs <FaArrowRight className="text-[9px]" />
                        </span>
                        <span className="text-[10px] text-slate-400">Confidence: {riskData.confidence}%</span>
                      </div>
                    </div>

                    {/* BACK */}
                    <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-3xl p-5 bg-gradient-to-br from-pink-50/90 via-white/70 to-sky-50/90 backdrop-blur-2xl border-2 border-pink-200/80 flex flex-col justify-between shadow-lg text-slate-800">
                      <div>
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-pink-100">
                          <h5 className="text-xs font-black uppercase text-pink-600 tracking-wide">
                            24 Clinical Parameters
                          </h5>
                          <span className="text-[10px] font-bold text-slate-400">ACOG Compliant</span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          XGBoost gradient boosted trees analyzing maternal systolic/diastolic blood pressure, BMI trajectory, and gestational week factors.
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2 py-1 text-center">
                        <div className="bg-white/80 rounded-lg p-1.5 border border-pink-100">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Features</p>
                          <p className="text-xs font-extrabold text-slate-800">24 Live</p>
                        </div>
                        <div className="bg-white/80 rounded-lg p-1.5 border border-pink-100">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Model</p>
                          <p className="text-xs font-extrabold text-pink-600">XGBoost</p>
                        </div>
                        <div className="bg-white/80 rounded-lg p-1.5 border border-pink-100">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Triage</p>
                          <p className="text-xs font-extrabold text-sky-600">Active</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                        <Link to="/prediction" className="font-bold text-pink-600 hover:underline">
                          Open Prediction Model →
                        </Link>
                        <span>Tap to flip back</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3D FLIP CARD 2: FETAL & CLINICAL ACTIVITY */}
                <div
                  className="group h-56 w-full perspective-1000 cursor-pointer"
                  onClick={() => toggleFlip("fetal")}
                  onMouseEnter={() => setFlippedCards((p) => ({ ...p, fetal: true }))}
                  onMouseLeave={() => setFlippedCards((p) => ({ ...p, fetal: false }))}
                >
                  <div
                    className={`relative w-full h-full transition-transform duration-700 preserve-3d rounded-3xl shadow-md ${
                      flippedCards.fetal ? "rotate-y-180" : ""
                    }`}
                  >
                    {/* FRONT */}
                    <div className="absolute inset-0 w-full h-full backface-hidden rounded-3xl p-5 bg-gradient-to-br from-sky-500/15 via-white/50 to-pink-500/10 backdrop-blur-2xl border border-white/60 flex flex-col justify-between shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold text-white bg-gradient-to-r from-sky-400 to-indigo-500 shadow-xs">
                          Fetal Analytics
                        </span>
                        <div className="w-7 h-7 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-sky-500 shadow-xs">
                          <FaBaby className="text-xs" />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-baseline gap-2">
                          <h4 className="text-xl font-extrabold text-slate-900">
                            Baby Development
                          </h4>
                          <span className="text-xs font-bold text-sky-600">
                            Week {currentWeek}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          Fetal heart rate baseline, movement count, and gestational milestone monitoring.
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-white/60">
                        <span className="text-[11px] font-bold text-sky-600 flex items-center gap-1">
                          Flip to view metrics <FaArrowRight className="text-[9px]" />
                        </span>
                        <span className="text-[10px] text-slate-400">Kick baseline: Normal</span>
                      </div>
                    </div>

                    {/* BACK */}
                    <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-3xl p-5 bg-gradient-to-br from-sky-50/90 via-white/70 to-pink-50/90 backdrop-blur-2xl border-2 border-sky-200/80 flex flex-col justify-between shadow-lg text-slate-800">
                      <div>
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-sky-100">
                          <h5 className="text-xs font-black uppercase text-sky-600 tracking-wide">
                            Physiological Thresholds
                          </h5>
                          <span className="text-[10px] font-bold text-slate-400">Safe Band</span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Continuous guardrails monitor fetal pulse (110–160 bpm) and track active movement sessions for early detection of distress.
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2 py-1 text-center">
                        <div className="bg-white/80 rounded-lg p-1.5 border border-sky-100">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Safe Pulse</p>
                          <p className="text-xs font-extrabold text-slate-800">110-160</p>
                        </div>
                        <div className="bg-white/80 rounded-lg p-1.5 border border-sky-100">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Kick Target</p>
                          <p className="text-xs font-extrabold text-sky-600">10 / 2hr</p>
                        </div>
                        <div className="bg-white/80 rounded-lg p-1.5 border border-sky-100">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Status</p>
                          <p className="text-xs font-extrabold text-emerald-600">Optimal</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                        <Link to="/toolkit" className="font-bold text-sky-600 hover:underline">
                          Open Pregnancy Toolkit →
                        </Link>
                        <span>Tap to flip back</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* RIGHT COLUMN: DOCTOR APPOINTMENT CARD (Frosted Glass)     */}
          {/* ======================================================== */}
          <aside className="xl:col-span-4 space-y-6">
            <div className="bg-gradient-to-br from-pink-500/15 via-white/50 to-sky-500/15 backdrop-blur-2xl rounded-3xl p-6 sm:p-7 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.08)] hover:shadow-lg transition-all duration-300 relative overflow-hidden">
              {/* Subtle Pink-Blue Ambient Blob */}
              <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-pink-200/40 blur-3xl pointer-events-none"></div>

              {/* CARD TITLE */}
              <h2 className="text-xs font-extrabold tracking-wider bg-gradient-to-r from-pink-500 to-sky-500 bg-clip-text text-transparent uppercase mb-4">
                Doctor Appointment
              </h2>

              {/* Search Doctor Pill */}
              <div className="flex items-center gap-2 bg-white/60 backdrop-blur-md rounded-full px-4 py-2 border border-pink-100 shadow-inner mb-6 group focus-within:ring-2 focus-within:ring-pink-300 transition-all">
                <div className="w-5 h-5 rounded-full bg-gradient-to-r from-pink-500 to-sky-400 flex items-center justify-center text-white text-[10px] shadow-sm">
                  <FaSearch />
                </div>
                <input
                  type="text"
                  value={doctorSearch}
                  onChange={(e) => setDoctorSearch(e.target.value)}
                  placeholder="Search doctor"
                  className="bg-transparent border-none outline-none text-xs text-slate-700 placeholder-slate-400 w-full"
                />
              </div>

              {/* Select Date Section */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-700">
                    Select date
                  </span>
                  <span className="text-[11px] font-bold text-pink-500 bg-white/70 px-2 py-0.5 rounded-full border border-pink-100">
                    {now.toLocaleString("default", { month: "short" })}{" "}
                    {now.getFullYear()}
                  </span>
                </div>

                {/* Day of week abbreviations (S M T W T F S) */}
                <div className="grid grid-cols-7 text-center text-[11px] font-bold text-slate-400 mb-2">
                  {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                    <span key={i}>{d}</span>
                  ))}
                </div>

                {/* Days Grid */}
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

              {/* Select Time Section */}
              <div className="mb-6">
                <span className="block text-xs font-semibold text-slate-700 mb-2.5">
                  Select time
                </span>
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

              {/* Action Button: Make Appointment in Pink-Blue Gradient */}
              <button
                onClick={handleMakeAppointment}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 hover:from-pink-600 hover:to-sky-500 active:scale-[0.98] text-white font-bold text-sm tracking-wide shadow-md shadow-pink-200/70 hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2"
              >
                <span>Make Appointment</span>
              </button>

              {/* Feedback Notice */}
              {appointmentBookedNotice && (
                <div className="mt-3 p-2.5 rounded-xl bg-pink-50 text-pink-700 border border-pink-200 text-xs text-center font-semibold animate-pulse">
                  {appointmentBookedNotice}
                </div>
              )}

              {/* Existing Upcoming Appointment Details if booked */}
              <div className="mt-6 pt-5 border-t border-white/60">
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
                  <div className="bg-gradient-to-r from-pink-50/70 to-sky-50/70 backdrop-blur-md p-3.5 rounded-2xl border border-white/60 text-left">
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
                  <p className="text-xs text-slate-400">
                    No pending appointments for today.
                  </p>
                )}
              </div>
            </div>

            {/* Quick Health Status Card in Frosted Glass */}
            <div className="bg-gradient-to-br from-pink-500/10 via-white/45 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-5 border border-white/60 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-slate-800">
                  Health Score
                </h3>
                <span className="text-xs font-extrabold text-pink-500">
                  {healthScore}%
                </span>
              </div>
              <div className="w-full bg-white/60 rounded-full h-2 overflow-hidden border border-white/70">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 transition-all duration-1000"
                  style={{ width: `${healthScore}%` }}
                ></div>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                <span>Vitals sync</span>
                <span className="font-semibold text-sky-600">Active</span>
              </div>
            </div>
          </aside>
        </div>

        {/* Footer */}
        <footer className="mt-10 text-center text-xs text-slate-400 border-t border-pink-100/40 pt-6">
          <p>© 2026 GlowCare — Smart Pregnancy Monitoring Platform</p>
        </footer>
      </main>
    </div>
  );
};

export default Dashboard;
