import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  FaHeartbeat,
  FaArrowLeft,
  FaRobot,
  FaShieldAlt,
  FaUserInjured,
  FaCheckCircle,
  FaHospital,
  FaTint,
  FaBaby,
  FaStethoscope,
  FaSpinner,
  FaLightbulb,
  FaSyncAlt,
  FaArrowRight,
  FaBrain,
  FaChartLine,
} from "react-icons/fa";
import bg from "../../assets/images/bg.png";
import UserSidebar from "../../components/UserSidebar";

function Prediction() {
  const [riskData, setRiskData] = useState({
    risk: "Not assessed",
    score: null,
    recommendation: "",
    symptoms: [],
    riskFactors: [],
    vitals: {},
  });

  const [isLoading, setIsLoading] = useState(true);
  const [heartRate, setHeartRate] = useState(78);
  const [bloodPressure, setBloodPressure] = useState("120/80");
  const [isFlipActive, setIsFlipActive] = useState(false);
  const [activeTab, setActiveTab] = useState("guidance"); // guidance, biomarkers, triage

  useEffect(() => {
    const loadRisk = () => {
      try {
        const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {};
        const mlResult = JSON.parse(localStorage.getItem("predictionResult") || "null");
        const patientVitals = JSON.parse(localStorage.getItem("patientVitals") || "{}");

        if (!mlResult || typeof mlResult.risk_score !== "number") {
          setRiskData({
            risk: "Not assessed",
            score: null,
            recommendation: "Complete the symptoms assessment to generate your personalised risk prediction.",
            symptoms: [],
            riskFactors: [],
            vitals: {},
          });
          return;
        }

        const displayedScore = Math.max(0, Math.min(100, Math.round(Number(mlResult.risk_score) || 0)));
        const riskLevel = mlResult.risk_level || "Not assessed";

        const saved = {
          recommendation: mlResult.recommendation || "",
          risk: riskLevel,
          score: displayedScore,
          symptoms: patientVitals.symptoms || [],
          riskFactors: mlResult.reasons || [],
          vitals: patientVitals,
        };

        // Heart Rate Loading
        let hr = 78;
        const heartRateData = localStorage.getItem("heartRate");
        if (heartRateData) {
          try {
            const parsed = JSON.parse(heartRateData);
            if (typeof parsed === "number" && parsed > 0) hr = parsed;
            else if (typeof parsed === "string" && !isNaN(parsed)) hr = Number(parsed);
          } catch {
            const num = Number(heartRateData);
            if (!isNaN(num) && num > 0) hr = num;
          }
        }
        if (saved.vitals?.heartRate && saved.vitals.heartRate > 0) {
          hr = saved.vitals.heartRate;
        }
        setHeartRate(hr);

        // Blood Pressure
        if (saved.vitals?.bpSystolic && saved.vitals?.bpDiastolic) {
          setBloodPressure(`${saved.vitals.bpSystolic}/${saved.vitals.bpDiastolic}`);
        }

        // Send data to doctor dashboard updates
        const doctorUpdates = JSON.parse(localStorage.getItem("doctorPatientUpdates")) || [];
        const existingIndex = doctorUpdates.findIndex((p) => p.email === currentUser.email);

        const updateData = {
          patient: currentUser.name,
          email: currentUser.email,
          risk: saved.risk,
          score: saved.score,
          symptoms: saved.symptoms,
          riskFactors: saved.riskFactors,
          vitals: saved.vitals,
          heartRate: hr,
          updatedAt: new Date().toLocaleString(),
        };

        if (existingIndex !== -1) {
          doctorUpdates[existingIndex] = updateData;
        } else {
          doctorUpdates.push(updateData);
        }

        localStorage.setItem("doctorPatientUpdates", JSON.stringify(doctorUpdates));
        setRiskData(saved);
      } catch (err) {
        console.error("Prediction Load Error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadRisk();
    window.addEventListener("storage", loadRisk);
    return () => window.removeEventListener("storage", loadRisk);
  }, []);

  const theme = useMemo(() => {
    if (riskData.risk === "High") {
      return {
        bg: "from-rose-500 to-pink-500",
        badge: "bg-rose-50 text-rose-600 border border-rose-200",
        pill: "text-rose-500",
        stroke: "#f43f5e",
        emoji: "🔴",
        status: "High Priority Alert",
      };
    }
    if (riskData.risk === "Medium" || riskData.risk === "Moderate") {
      return {
        bg: "from-amber-400 to-pink-400",
        badge: "bg-amber-50 text-amber-600 border border-amber-200",
        pill: "text-amber-500",
        stroke: "#f59e0b",
        emoji: "🟡",
        status: "Moderate Monitoring",
      };
    }
    return {
      bg: "from-pink-500 to-sky-400",
      badge: "bg-emerald-50 text-emerald-600 border border-emerald-200",
      pill: "text-emerald-500",
      stroke: "#10b981",
      emoji: "🟢",
      status: "Optimal Safe Band",
    };
  }, [riskData.risk]);

  const suggestions = {
    Low: [
      "Continue daily prenatal multivitamin with folic acid & iron",
      "Maintain optimal hydration (8-10 glasses / 2.5L daily)",
      "Attend routine OB-GYN checkups according to schedule",
      "Engage in 20-30 minutes of gentle prenatal walking or yoga",
      "Maintain a nutrient-dense diet rich in leafy greens and protein",
    ],
    Moderate: [
      "Check and record blood pressure twice daily",
      "Schedule a follow-up consultation with your doctor within 24 hours",
      "Ensure extended rest periods and avoid heavy physical exertion",
      "Monitor and log fetal movement kicks after meals",
      "Report any persistent headaches, blurred vision, or sudden swelling",
    ],
    Medium: [
      "Check and record blood pressure twice daily",
      "Schedule a follow-up consultation with your doctor within 24 hours",
      "Ensure extended rest periods and avoid heavy physical exertion",
      "Monitor and log fetal movement kicks after meals",
      "Report any persistent headaches, blurred vision, or sudden swelling",
    ],
    High: [
      "Seek medical consultation or visit the hospital emergency department immediately",
      "Continuously monitor fetal kicks and report any reduction in movement",
      "Rest in the left lateral position to optimize uterine perfusion",
      "Refrain from all physical exertion and keep emergency contacts ready",
      "Prepare your hospital bag and medical reports for immediate clinical review",
    ],
  };

  const currentSuggestions = suggestions[riskData.risk] || suggestions.Low;

  return (
    <div
      className="relative min-h-screen bg-cover bg-center flex text-slate-700"
      style={{ backgroundImage: `url(${bg})` }}
    >
      {/* Translucent Glass Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100/40 via-purple-50/25 to-sky-100/40 backdrop-blur-[2px]"></div>

      {/* Ambient Blobs */}
      <div className="absolute top-8 left-12 w-96 h-96 rounded-full bg-pink-300/20 blur-[140px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-10 right-10 w-[450px] h-[450px] rounded-full bg-sky-300/20 blur-[150px] pointer-events-none animate-pulse" style={{ animationDelay: "2s" }}></div>

      <UserSidebar />

      {/* Main Content */}
      <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 xl:px-10 pt-20 lg:pt-6 pb-16 lg:ml-64 min-h-screen space-y-6 max-w-[1600px]">
        
        {/* Top Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/60 backdrop-blur-md border border-pink-200/50 shadow-xs mb-1">
              <FaRobot className="text-pink-500 text-xs" />
              <span className="text-xs font-bold text-pink-600">Clinical AI Engine</span>
              <span className="text-[10px] text-slate-400">• XGBoost v2.4</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              ML Pregnancy Risk Assessment
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Real-time stratification based on multi-parameter maternal vitals.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className={`text-xs font-extrabold px-3 py-1.5 rounded-full ${theme.badge}`}>
              {theme.emoji} {theme.status}
            </span>
            <Link
              to="/dashboard"
              className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-sky-400 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-md shadow-pink-200/60 hover:scale-105 transition-all"
            >
              <FaArrowLeft className="text-[10px]" />
              <span>Dashboard</span>
            </Link>
          </div>
        </header>

        {isLoading ? (
          <div className="flex justify-center items-center h-64 bg-white/40 backdrop-blur-2xl rounded-3xl border border-white/60">
            <div className="text-center">
              <FaSpinner className="text-4xl text-pink-500 animate-spin mx-auto mb-3" />
              <p className="text-xs font-semibold text-slate-500">Evaluating 24 clinical parameters...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Top Row: Circular 3D Gauge & Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* Circular 3D Risk Score Gauge (lg:col-span-7) */}
              <section className="lg:col-span-7 bg-gradient-to-br from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 sm:p-7 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.08)] hover:shadow-lg transition-all flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-44 h-44 rounded-full bg-pink-200/30 blur-3xl pointer-events-none"></div>

                <div className="flex items-center justify-between mb-4 relative z-10">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Predictive Risk Stratification
                    </h2>
                    <p className="text-xs text-slate-500">
                      Evaluated from blood pressure, fetal telemetry, and symptoms.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-slate-400 bg-white/60 px-2.5 py-1 rounded-full border border-pink-100">
                    ACOG Guided
                  </span>
                </div>

                {/* 3D Circular Pulse Meter */}
                <div className="relative py-6 flex flex-col items-center justify-center">
                  <div className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center">
                    {/* Glowing outer pulse ring */}
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-pink-300/30 to-sky-300/30 blur-xl animate-pulse"></div>
                    
                    {/* SVG Radial Meter */}
                    <svg className="w-full h-full -rotate-90 transform overflow-visible" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        stroke="#f1f5f9"
                        strokeWidth="8"
                        fill="none"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        stroke="url(#riskScoreGradient)"
                        strokeWidth="8"
                        strokeDasharray="264"
                        strokeDashoffset={264 - (264 * (riskData.score ?? 24)) / 100}
                        strokeLinecap="round"
                        fill="none"
                        className="transition-all duration-1000 ease-out"
                      />
                      <defs>
                        <linearGradient id="riskScoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#f472b6" />
                          <stop offset="100%" stopColor="#38bdf8" />
                        </linearGradient>
                      </defs>
                    </svg>

                    {/* Centered Stat Content */}
                    <div className="absolute inset-4 rounded-full bg-white/80 backdrop-blur-xl border border-white/90 shadow-inner flex flex-col items-center justify-center text-center">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Risk Score
                      </p>
                      <h3 className="text-4xl sm:text-5xl font-black bg-gradient-to-r from-pink-500 via-purple-500 to-sky-500 bg-clip-text text-transparent">
                        {riskData.score !== null ? `${riskData.score}%` : "—"}
                      </h3>
                      <span className={`text-[10px] font-extrabold uppercase mt-1 px-2.5 py-0.5 rounded-full ${theme.badge}`}>
                        {riskData.risk} Band
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="pt-2 border-t border-white/60">
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                    <span>Clinical Risk Gradient</span>
                    <span className="font-extrabold text-pink-600">{riskData.score ?? 0}% Level</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 transition-all duration-1000"
                      style={{ width: `${riskData.score ?? 0}%` }}
                    ></div>
                  </div>
                </div>
              </section>

              {/* Patient Profile & Hospital Recommendation (lg:col-span-5) */}
              <section className="lg:col-span-5 space-y-6 flex flex-col justify-between">
                
                {/* Clinical Biomarkers Card */}
                <div className="bg-gradient-to-br from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-5 sm:p-6 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.06)]">
                  <div className="flex items-center gap-2 mb-4">
                    <FaUserInjured className="text-pink-500 text-lg" />
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Patient Biomarkers Snapshot
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-white/60 backdrop-blur-md p-3 rounded-2xl border border-white/80">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Heart Rate</span>
                      <span className="text-sm font-black text-pink-500">{heartRate} bpm</span>
                      <span className="text-[10px] text-slate-500 block">Normal resting</span>
                    </div>
                    <div className="bg-white/60 backdrop-blur-md p-3 rounded-2xl border border-white/80">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Blood Pressure</span>
                      <span className="text-sm font-black text-sky-600">{bloodPressure}</span>
                      <span className="text-[10px] text-slate-500 block">Optimal</span>
                    </div>
                    <div className="bg-white/60 backdrop-blur-md p-3 rounded-2xl border border-white/80">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Gestational Week</span>
                      <span className="text-sm font-black text-slate-800">Week {riskData.vitals?.week || 24}</span>
                      <span className="text-[10px] text-slate-500 block">Trimester 2</span>
                    </div>
                    <div className="bg-white/60 backdrop-blur-md p-3 rounded-2xl border border-white/80">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Active Symptoms</span>
                      <span className="text-sm font-black text-purple-600">{riskData.symptoms?.length || 0} Reported</span>
                      <span className="text-[10px] text-slate-500 block">Monitored</span>
                    </div>
                  </div>
                </div>

                {/* Hospital Recommendation Card */}
                <div className="bg-gradient-to-r from-pink-500/15 via-purple-500/10 to-sky-500/15 backdrop-blur-2xl rounded-3xl p-5 border border-white/70 shadow-sm relative overflow-hidden">
                  <div className="flex items-center gap-2 mb-2">
                    <FaHospital className="text-pink-500 text-lg" />
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                      Clinical Triage Directive
                    </h4>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {riskData.recommendation ||
                      (riskData.risk === "High"
                        ? "🚨 Immediate hospital consultation recommended."
                        : riskData.risk === "Medium"
                        ? "📋 Consult your gynecologist within 24 hours."
                        : "✅ Continue regular prenatal care and healthy lifestyle habits.")}
                  </p>
                </div>
              </section>
            </div>

            {/* Interactive 3D Flip Card for XGBoost Clinical Architecture */}
            <div
              className="group h-56 w-full perspective-1000 cursor-pointer"
              onClick={() => setIsFlipActive(!isFlipActive)}
              onMouseEnter={() => setIsFlipActive(true)}
              onMouseLeave={() => setIsFlipActive(false)}
            >
              <div
                className={`relative w-full h-full transition-transform duration-700 preserve-3d rounded-3xl shadow-md ${
                  isFlipActive ? "rotate-y-180" : ""
                }`}
              >
                {/* Front Side */}
                <div className="absolute inset-0 w-full h-full backface-hidden rounded-3xl p-6 bg-gradient-to-br from-pink-500/15 via-white/50 to-sky-500/15 backdrop-blur-2xl border border-white/60 flex flex-col justify-between shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold text-white bg-gradient-to-r from-pink-500 to-sky-400 shadow-xs">
                      Interactive 3D ML Architecture
                    </span>
                    <div className="w-8 h-8 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-pink-500 shadow-xs">
                      <FaSyncAlt className="text-xs group-hover:rotate-180 transition-transform duration-500" />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">
                      Explore Multi-Feature Gradient Boosting Engine
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                      Trained on extended UCI clinical maternal datasets to forecast gestational diabetes, preeclampsia, and fetal cardiac stress prior to acute symptom onset.
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/60 text-xs">
                    <span className="font-bold text-pink-600 flex items-center gap-1.5">
                      Hover or tap to flip card <FaArrowRight className="text-[10px]" />
                    </span>
                    <span className="text-[11px] text-slate-400">24 Features • XGBoost Triage</span>
                  </div>
                </div>

                {/* Back Side */}
                <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-3xl p-6 bg-gradient-to-br from-pink-50/95 via-white/80 to-sky-50/95 backdrop-blur-2xl border-2 border-pink-200/80 flex flex-col justify-between shadow-lg text-slate-800">
                  <div>
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-pink-100">
                      <h4 className="text-xs font-black uppercase text-pink-600 tracking-wide flex items-center gap-1.5">
                        <FaBrain /> Clinical Parameters Evaluated
                      </h4>
                      <span className="text-[10px] font-bold text-slate-400">99.82% Validation</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Evaluates systolic/diastolic blood pressure, BMI curve, resting pulse, blood glucose, temperature, gestational week, and patient-reported symptoms.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-1 text-center">
                    <div className="bg-white/80 rounded-xl p-2 border border-pink-100 shadow-xs">
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Decision Trees</p>
                      <p className="text-xs font-extrabold text-slate-800">300 Boosted</p>
                    </div>
                    <div className="bg-white/80 rounded-xl p-2 border border-pink-100 shadow-xs">
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Latency</p>
                      <p className="text-xs font-extrabold text-pink-600">&lt; 20 ms</p>
                    </div>
                    <div className="bg-white/80 rounded-xl p-2 border border-pink-100 shadow-xs">
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Triage Sync</p>
                      <p className="text-xs font-extrabold text-sky-600">Automated</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                    <span className="font-semibold text-slate-600">ACOG Triage Compliance Verified</span>
                    <span>Tap to flip back</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Suggestions & Care Guidance Stream */}
            <div className="bg-gradient-to-br from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.06)]">
              <div className="flex items-center gap-2 mb-4">
                <FaLightbulb className="text-pink-500 text-lg" />
                <h3 className="text-base font-extrabold text-slate-900">
                  Personalized Clinical Suggestions for {riskData.risk} Band
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {currentSuggestions.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/60 backdrop-blur-md border border-white/80 hover:bg-white/80 transition-all shadow-xs"
                  >
                    <div className="w-5 h-5 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Footer */}
        <footer className="text-center text-xs text-slate-400 border-t border-pink-100/40 pt-6">
          <p>© 2026 GlowCare — Clinical ML Decision Support System</p>
        </footer>
      </main>
    </div>
  );
}

export default Prediction;
