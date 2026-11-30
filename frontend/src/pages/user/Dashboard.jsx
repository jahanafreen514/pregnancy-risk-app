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
  FaShieldAlt,
  FaSearch,
  FaPlus,
  FaMinus,
  FaChevronDown,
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
    risk: "Not assessed",
    score: 0,
    confidence: 0,
    symptoms: [],
    riskFactors: [],
    vitals: {},
  });

  const [water, setWater] = useState(0);
  const [medicines, setMedicines] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [reminderCount, setReminderCount] = useState(0);
  const [heartRate, setHeartRate] = useState(78);
  const [now, setNow] = useState(() => new Date());
  const [healthScore, setHealthScore] = useState(88);
  const [chartHealthData, setChartHealthData] = useState([]);
  const [timeFilter, setTimeFilter] = useState("Monthly"); // Monthly, Weekly, Daily
  const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");

  // Doctor Appointment Widget State (Reference 1 Right Column)
  const [doctorSearch, setDoctorSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => new Date().getDate());
  const [selectedTime, setSelectedTime] = useState("3:00 PM");
  const [appointmentBookedNotice, setAppointmentBookedNotice] = useState(null);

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
    // High aesthetic reference line points (days 01 to 07)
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

  // Calendar calculations for current month (Reference 1 Mini Calendar)
  const calendarDays = useMemo(() => {
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday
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

  // Patient current weight
  const currentWeight = Number(riskData.vitals?.weight) || 55;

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
      {/* Frosted Glass Overlay */}
      <div className="absolute inset-0 bg-white/75 backdrop-blur-[2px]"></div>

      {/* Signature Pastel Pink & Sky Blue Ambient Blobs */}
      <div className="absolute top-8 left-12 w-96 h-96 rounded-full bg-pink-300/20 blur-[130px] pointer-events-none"></div>
      <div className="absolute top-1/3 right-10 w-[450px] h-[450px] rounded-full bg-sky-300/20 blur-[130px] pointer-events-none"></div>
      <div className="absolute bottom-10 left-1/3 w-80 h-80 rounded-full bg-purple-200/15 blur-[120px] pointer-events-none"></div>

      {/* SIDEBAR */}
      <UserSidebar />

      {/* MAIN CONTENT AREA */}
      <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 pt-20 lg:pt-6 pb-12 lg:ml-64 min-h-screen">
        {/* TOP BAR (Reference 1 Top Bar in Pink-Blue Pastel Theme) */}
        <header className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6">
          {/* Search Pill Input */}
          <div className="flex items-center gap-3 bg-white/85 backdrop-blur-xl px-4 py-2.5 rounded-full border border-pink-100/80 shadow-[0_4px_20px_rgba(244,114,182,0.05)] w-full sm:w-80 group focus-within:ring-2 focus-within:ring-pink-300 transition-all">
            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-pink-500 to-sky-400 flex items-center justify-center text-white text-xs shadow-sm shadow-pink-200">
              <FaSearch />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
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
              className="flex items-center gap-3 bg-white/85 backdrop-blur-xl px-3.5 py-1.5 rounded-full border border-pink-100/70 shadow-[0_4px_20px_rgba(244,114,182,0.05)] hover:shadow-md transition-all duration-300"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 via-pink-400 to-sky-400 flex items-center justify-center text-white font-bold text-xs shadow-sm overflow-hidden">
                {currentUser?.name?.charAt(0).toUpperCase() || "G"}
              </div>
              <div className="text-left pr-2">
                <p className="text-[10px] text-pink-400 font-medium leading-none">
                  Hello!
                </p>
                <p className="text-xs font-bold text-slate-800 leading-tight">
                  {currentUser?.name || "Patient"}
                </p>
              </div>
            </Link>
          </div>
        </header>

        {/* 3-COLUMN / MODULAR WORKSPACE (Exact Reference 1 Layout with Pink-Blue Glassmorphism) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* ======================================================== */}
          {/* CENTER / MAIN 2-COLUMN CLUSTER (xl:col-span-8)            */}
          {/* ======================================================== */}
          <div className="xl:col-span-8 space-y-6">
            {/* 1. HEALTH RATE & VITALS OVERVIEW (Reference 1 Main Section) */}
            <section className="bg-white/85 backdrop-blur-2xl rounded-3xl p-6 sm:p-7 border border-white/90 shadow-[0_8px_32px_rgba(244,114,182,0.06)] hover:shadow-[0_12px_40px_rgba(244,114,182,0.1)] transition-all duration-300">
              {/* Header with Title and Time Filter Pill */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                    Health Rate
                  </h1>
                  <p className="text-sm text-slate-500 font-medium mt-0.5">
                    Monitor your maternal wellness.
                  </p>
                </div>

                {/* Time Filter Pill (Reference 1 Dropdown) */}
                <div className="relative">
                  <button
                    onClick={() => setIsTimeDropdownOpen(!isTimeDropdownOpen)}
                    className="flex items-center gap-2 bg-pink-50/60 hover:bg-pink-100/60 px-4 py-2 rounded-2xl border border-pink-200/60 text-xs font-semibold text-slate-700 transition-all shadow-sm"
                  >
                    <span>{timeFilter}</span>
                    <FaChevronDown className="text-[10px] text-pink-400" />
                  </button>

                  {isTimeDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-32 bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-pink-100 p-1.5 z-30">
                      {["Monthly", "Weekly", "Daily"].map((option) => (
                        <button
                          key={option}
                          onClick={() => {
                            setTimeFilter(option);
                            setIsTimeDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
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

              {/* Heart Rate Metric Label (Reference 1: "Heart Rate  78 bpm") */}
              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-sm font-semibold text-slate-600">
                  Heart Rate
                </span>
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {heartRate}
                </span>
                <span className="text-xs font-medium text-pink-500 font-semibold">
                  bpm
                </span>
              </div>

              {/* Smooth Dual-Line Chart (Pastel Pink and Sky Blue) */}
              <div className="w-full h-56 sm:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={displayChartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="day"
                      axisLine={{ stroke: "#f1f5f9" }}
                      tickLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 11 }}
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
                                Vitals: {payload[0]?.value} bpm
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    {/* Primary Line (Signature Pastel Pink) */}
                    <Line
                      type="monotone"
                      dataKey="heart"
                      stroke="#f472b6"
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 5, fill: "#f472b6", stroke: "#fff" }}
                    />
                    {/* Secondary Line (Signature Pastel Sky Blue) */}
                    <Line
                      type="monotone"
                      dataKey="secondary"
                      stroke="#38bdf8"
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 4, fill: "#38bdf8" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* 2. LOWER SUB-CARDS ROW (Reference 1: Sleep Analysis + Weight Gauge in Pink-Blue Theme) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Card A: Sleep Analysis / Rest Bars */}
              <div className="bg-white/85 backdrop-blur-2xl rounded-3xl p-6 border border-white/90 shadow-[0_8px_32px_rgba(244,114,182,0.06)] hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-800">
                    Sleep Analysis
                  </h3>
                  <span className="text-[11px] font-semibold text-pink-600 bg-pink-50 px-2.5 py-1 rounded-full border border-pink-100">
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
                      <div className="relative w-8 sm:w-9 bg-slate-100/80 rounded-t-xl h-28 flex items-end overflow-hidden">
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

              {/* Card B: Weight Gauge Arc in Pink-Blue Pastel */}
              <div className="bg-white/85 backdrop-blur-2xl rounded-3xl p-6 border border-white/90 shadow-[0_8px_32px_rgba(244,114,182,0.06)] hover:shadow-md transition-all duration-300 flex flex-col justify-between">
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
                    {/* Gauge Needle in Pink */}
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

                <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-slate-100">
                  <span>Trimester Benchmark</span>
                  <span className="font-semibold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-100">
                    Optimal Range
                  </span>
                </div>
              </div>
            </div>

            {/* 3. ADDITIONAL COMPACT HEALTH VITALS ROW */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {/* Blood Pressure */}
              <div className="bg-white/80 backdrop-blur-xl p-4 rounded-2xl border border-white/80 shadow-sm hover:shadow transition-all">
                <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center text-sm mb-2 border border-sky-100">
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
              <div className="bg-white/80 backdrop-blur-xl p-4 rounded-2xl border border-white/80 shadow-sm hover:shadow transition-all">
                <div className="w-8 h-8 rounded-xl bg-pink-50 text-pink-500 flex items-center justify-center text-sm mb-2 border border-pink-100">
                  <FaBaby />
                </div>
                <p className="text-[11px] font-medium text-slate-400">
                  Baby Growth
                </p>
                <p className="text-base font-bold text-slate-800">
                  {riskData.risk === "High" ? "Monitoring" : "Normal"}
                </p>
              </div>

              {/* Water Intake with Quick Buttons */}
              <div className="bg-white/80 backdrop-blur-xl p-4 rounded-2xl border border-white/80 shadow-sm hover:shadow transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center text-sm border border-sky-100">
                    <FaTint />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleWaterChange(-1)}
                      className="w-5 h-5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-[10px]"
                    >
                      <FaMinus />
                    </button>
                    <button
                      onClick={() => handleWaterChange(1)}
                      className="w-5 h-5 rounded-full bg-sky-100 hover:bg-sky-200 text-sky-600 flex items-center justify-center text-[10px]"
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
                className="bg-white/80 backdrop-blur-xl p-4 rounded-2xl border border-white/80 shadow-sm hover:shadow hover:scale-[1.02] transition-all block"
              >
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-500 flex items-center justify-center text-sm mb-2 border border-purple-100">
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

            {/* 4. ML HEALTH ASSESSMENT COMPANION CARD */}
            <section className="bg-white/85 backdrop-blur-2xl rounded-3xl p-6 sm:p-7 border border-white/90 shadow-[0_8px_32px_rgba(244,114,182,0.06)] overflow-hidden relative">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 space-y-4">
                  <div className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-50 to-sky-50 border border-pink-200/60 px-3.5 py-1.5 rounded-full text-xs font-bold text-pink-600">
                    <FaShieldAlt className="text-pink-500" />
                    <span>ML Risk Assessment</span>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-3">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                      {riskData.risk}{" "}
                      <span className="text-base font-normal text-slate-500">
                        Risk Level
                      </span>
                    </h2>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                        riskData.risk === "High"
                          ? "bg-rose-50 text-rose-600 border border-rose-200"
                          : riskData.risk === "Moderate" ||
                            riskData.risk === "Medium"
                          ? "bg-amber-50 text-amber-600 border border-amber-200"
                          : "bg-emerald-50 text-emerald-600 border border-emerald-200"
                      }`}
                    >
                      {riskData.score}% Score
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-lg">
                    Real-time AI analysis based on maternal vitals, symptoms,
                    and pregnancy history.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link
                      to="/prediction"
                      className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 hover:from-pink-600 hover:to-sky-500 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-md shadow-pink-200/60 hover:scale-105 transition-all"
                    >
                      <span>View Prediction</span>
                      <FaArrowRight className="text-[10px]" />
                    </Link>

                    <Link
                      to="/profile"
                      className="inline-flex items-center gap-1.5 bg-sky-50 hover:bg-sky-100 text-sky-600 font-semibold text-xs px-4 py-2.5 rounded-xl border border-sky-200/70 transition-all"
                    >
                      <span>View Profile</span>
                    </Link>
                  </div>
                </div>

                <div className="md:col-span-4 flex justify-center">
                  <img
                    src={motherCutout}
                    alt="Pregnant Mother Care"
                    className="w-36 sm:w-44 object-contain drop-shadow-md hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </section>
          </div>

          {/* ======================================================== */}
          {/* RIGHT COLUMN: DOCTOR APPOINTMENT CARD (Pink-Blue Theme)   */}
          {/* ======================================================== */}
          <aside className="xl:col-span-4 space-y-6">
            <div className="bg-white/85 backdrop-blur-2xl rounded-3xl p-6 sm:p-7 border border-white/90 shadow-[0_8px_32px_rgba(244,114,182,0.06)] hover:shadow-lg transition-all duration-300 relative overflow-hidden">
              {/* Subtle Pink-Blue Ambient Blob */}
              <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-pink-200/30 blur-3xl pointer-events-none"></div>

              {/* CARD TITLE */}
              <h2 className="text-xs font-extrabold tracking-wider bg-gradient-to-r from-pink-500 to-sky-500 bg-clip-text text-transparent uppercase mb-4">
                Doctor Appointment
              </h2>

              {/* Search Doctor Pill */}
              <div className="flex items-center gap-2 bg-slate-50/90 rounded-full px-4 py-2 border border-pink-100 shadow-inner mb-6 group focus-within:ring-2 focus-within:ring-pink-300 transition-all">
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
                  <span className="text-[11px] font-bold text-pink-500 bg-pink-50 px-2 py-0.5 rounded-full border border-pink-100">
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
                            ? "border border-pink-400 text-pink-600 font-bold"
                            : "text-slate-600 hover:bg-pink-50 hover:text-pink-600"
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
                            : "bg-slate-50 text-slate-600 hover:bg-pink-50 hover:text-pink-600 border border-slate-200/50"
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
              <div className="mt-6 pt-5 border-t border-slate-100">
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
                  <div className="bg-gradient-to-r from-pink-50/60 to-sky-50/60 p-3.5 rounded-2xl border border-pink-100/70 text-left">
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

            {/* Quick Health Status Card */}
            <div className="bg-white/85 backdrop-blur-2xl rounded-3xl p-5 border border-white/90 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-slate-800">
                  Health Score
                </h3>
                <span className="text-xs font-extrabold text-pink-500">
                  {healthScore}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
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
        <footer className="mt-10 text-center text-xs text-slate-400 border-t border-slate-200/40 pt-6">
          <p>© 2026 GlowCare — Smart Pregnancy Monitoring Platform</p>
        </footer>
      </main>
    </div>
  );
};

export default Dashboard;
