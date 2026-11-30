import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "../../config/runtime";

import {
  FaHeartbeat,
  FaUser,
  FaCalendarAlt,
  FaWeight,
  FaHeart,
  FaTint,
  FaThermometerHalf,
  FaClipboardList,
  FaShieldAlt,
  FaBaby,
  FaUserMd,
  FaRuler,
  FaCheck,
  FaUndo,
} from "react-icons/fa";

import bg from "../../assets/images/bg.png";
import { refreshAccessToken } from "../../services/authService";
import UserSidebar from "../../components/UserSidebar";

const symptomsList = [
  "Headache",
  "Nausea",
  "Vomiting",
  "Swelling",
  "Blurred Vision",
  "Bleeding",
  "Abdominal Pain",
  "Chest Pain",
  "Dizziness",
  "Fever",
  "Fatigue",
  "Back Pain",
  "Reduced Baby Movement",
];

function Symptoms() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState(null);

  const [form, setForm] = useState({
    age: "",
    week: "",
    weight: "",
    prePregnancyWeight: "",
    height: "",
    babyCount: "1",
    bpSystolic: "",
    bpDiastolic: "",
    heartRate: "",
    sugar: "",
    temperature: "",
    babyWeight: "",
    babyHeartRate: "",
    cervicalLength: "",
    previousComplications: "",
    preexistingDiabetes: "",
    gestationalDiabetes: "",
    mentalHealth: "",
    symptoms: [],
  });

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {};
    setUser(currentUser);
  }, []);

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleSymptom = (symptom) => {
    if (form.symptoms.includes(symptom)) {
      updateField(
        "symptoms",
        form.symptoms.filter((item) => item !== symptom)
      );
    } else {
      updateField("symptoms", [...form.symptoms, symptom]);
    }
  };

  const sendDoctorNotification = (symptoms) => {
    if (!user) return;
    const notifications = JSON.parse(localStorage.getItem("doctorNotifications")) || [];
    notifications.push({
      patient: user.name,
      email: user.email,
      symptoms: symptoms,
      message: "New symptoms reported by patient",
      time: new Date().toLocaleString(),
    });
    localStorage.setItem("doctorNotifications", JSON.stringify(notifications));
  };

  const analyzeRisk = async () => {
    try {
      setIsLoading(true);

      const requiredFields = [
        ["Age", form.age],
        ["Pregnancy week", form.week],
        ["Weight", form.weight],
        ["Height", form.height],
        ["Systolic BP", form.bpSystolic],
        ["Diastolic BP", form.bpDiastolic],
        ["Heart rate", form.heartRate],
        ["Blood sugar", form.sugar],
        ["Temperature", form.temperature],
        ["Baby count", form.babyCount],
        ["Baby weight", form.babyWeight],
        ["Baby heart rate", form.babyHeartRate],
        ["Cervical length", form.cervicalLength],
        ["Previous complications", form.previousComplications],
        ["Pre-existing diabetes", form.preexistingDiabetes],
        ["Gestational diabetes", form.gestationalDiabetes],
        ["Mental health support", form.mentalHealth],
      ];
      const missing = requiredFields.find(([, value]) => value === "" || value === null || value === undefined);
      if (missing) throw new Error(`Please complete: ${missing[0]}.`);

      const heightInMeters = Number(form.height) / 100;
      const bmi =
        heightInMeters > 0
          ? Number((Number(form.weight) / (heightInMeters * heightInMeters)).toFixed(1))
          : NaN;
      if (!Number.isFinite(bmi)) throw new Error("Enter a valid height and weight to calculate BMI.");

      const payload = {
        age: Number(form.age),
        systolic_bp: Number(form.bpSystolic),
        diastolic_bp: Number(form.bpDiastolic),
        blood_sugar: Number(form.sugar),
        body_temp: Number(form.temperature),
        bmi,
        heart_rate: Number(form.heartRate),
        previous_complications: Number(form.previousComplications),
        preexisting_diabetes: Number(form.preexistingDiabetes),
        gestational_diabetes: Number(form.gestationalDiabetes),
        mental_health: Number(form.mentalHealth),
        pregnancy_week: Number(form.week),
        baby_count: Number(form.babyCount),
        baby_weight: Number(form.babyWeight),
        baby_heart_rate: Number(form.babyHeartRate),
        cervical_length: Number(form.cervicalLength),
        headache: form.symptoms.includes("Headache") ? 1 : 0,
        nausea: form.symptoms.includes("Nausea") ? 1 : 0,
        vomiting: form.symptoms.includes("Vomiting") ? 1 : 0,
        swelling: form.symptoms.includes("Swelling") ? 1 : 0,
        blurred_vision: form.symptoms.includes("Blurred Vision") ? 1 : 0,
        bleeding: form.symptoms.includes("Bleeding") ? 1 : 0,
        abdominal_pain: form.symptoms.includes("Abdominal Pain") ? 1 : 0,
        reduced_baby_movement: form.symptoms.includes("Reduced Baby Movement") ? 1 : 0,
        symptoms: form.symptoms,
      };

      const predictionRequest = (token) =>
        fetch(apiUrl("/prediction/predict"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

      let response = await predictionRequest(localStorage.getItem("token"));
      if (response.status === 401) {
        const refreshedToken = await refreshAccessToken();
        if (refreshedToken) {
          response = await predictionRequest(refreshedToken);
        }
      }

      const result = await response.json();
      if (!response.ok || typeof result.risk_score !== "number") {
        const detail = Array.isArray(result.detail)
          ? result.detail.map((item) => item.msg).join(", ")
          : result.detail || "Prediction could not be completed. Please check all required values.";
        throw new Error(detail);
      }

      const displayedScore = Math.max(0, Math.min(100, Math.round(Number(result.risk_score) || 0)));
      const riskLevel = result.risk_level || "Low";

      localStorage.setItem("predictionResult", JSON.stringify({ ...result, risk_score: displayedScore, risk_level: riskLevel }));
      localStorage.setItem("patientVitals", JSON.stringify(form));
      localStorage.setItem("heartRate", JSON.stringify(Number(form.heartRate) || 78));
      localStorage.setItem("bloodPressure", JSON.stringify(`${form.bpSystolic}/${form.bpDiastolic}`));

      sendDoctorNotification(form.symptoms);
      navigate("/prediction");
    } catch (err) {
      alert(err.message || "An unexpected error occurred during prediction.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen bg-cover bg-center flex text-slate-700"
      style={{ backgroundImage: `url(${bg})` }}
    >
      {/* Translucent Frosted Glass Tint Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100/40 via-purple-50/25 to-sky-100/40 backdrop-blur-[2px]"></div>

      {/* Ambient Blobs */}
      <div className="absolute top-8 left-12 w-96 h-96 rounded-full bg-pink-300/20 blur-[140px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-10 right-10 w-[500px] h-[500px] rounded-full bg-sky-300/20 blur-[150px] pointer-events-none animate-pulse" style={{ animationDelay: "2s" }}></div>

      {/* SIDEBAR */}
      <UserSidebar />

      {/* MAIN CONTENT */}
      <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 pt-20 lg:pt-6 pb-16 lg:ml-64 min-h-screen space-y-6">
        
        {/* Top Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/60 backdrop-blur-md border border-pink-200/50 shadow-xs mb-1">
              <FaClipboardList className="text-pink-500 text-xs" />
              <span className="text-xs font-bold text-pink-600">Daily Health Telemetry</span>
              <span className="text-[10px] text-slate-400">• Step 1 of Prediction</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Symptoms & Vitals Assessment
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Record current physiological metrics to generate your XGBoost clinical risk assessment.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold px-3 py-1.5 rounded-full bg-pink-50 text-pink-600 border border-pink-200">
              {form.symptoms.length} Symptoms Selected
            </span>
          </div>
        </header>

        {/* Quick Stats Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatPill icon={<FaUser />} label="Patient Age" value={form.age ? `${form.age} yrs` : "—"} color="pink" />
          <StatPill icon={<FaCalendarAlt />} label="Pregnancy Week" value={form.week ? `Wk ${form.week}` : "—"} color="sky" />
          <StatPill icon={<FaWeight />} label="Current Weight" value={form.weight ? `${form.weight} kg` : "—"} color="purple" />
          <StatPill icon={<FaHeart />} label="Resting Pulse" value={form.heartRate ? `${form.heartRate} bpm` : "—"} color="rose" />
        </div>

        {/* Section 1: Maternal Vitals in Frosted Glass */}
        <section className="bg-gradient-to-br from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.06)] space-y-4">
          <div className="flex items-center gap-2 border-b border-white/60 pb-3">
            <FaUserMd className="text-pink-500 text-lg" />
            <h2 className="text-base font-extrabold text-slate-900">
              1. Maternal Physiological Metrics
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ModernInput
              label="Age (years)"
              value={form.age}
              icon={<FaUser />}
              onChange={(e) => updateField("age", e.target.value)}
              placeholder="28"
            />
            <ModernInput
              label="Pregnancy Week"
              value={form.week}
              icon={<FaCalendarAlt />}
              onChange={(e) => updateField("week", e.target.value)}
              placeholder="24"
            />
            <ModernInput
              label="Current Weight (kg)"
              value={form.weight}
              icon={<FaWeight />}
              onChange={(e) => updateField("weight", e.target.value)}
              placeholder="68"
            />
            <ModernInput
              label="Height (cm)"
              value={form.height}
              icon={<FaRuler />}
              onChange={(e) => updateField("height", e.target.value)}
              placeholder="165"
            />
            <ModernInput
              label="Pre-Pregnancy Weight (kg)"
              value={form.prePregnancyWeight}
              icon={<FaWeight />}
              onChange={(e) => updateField("prePregnancyWeight", e.target.value)}
              placeholder="55"
            />
            <ModernInput
              label="Heart Rate (bpm)"
              value={form.heartRate}
              icon={<FaHeart />}
              onChange={(e) => updateField("heartRate", e.target.value)}
              placeholder="78"
            />
            <ModernInput
              label="Systolic BP (mmHg)"
              value={form.bpSystolic}
              icon={<FaTint />}
              onChange={(e) => updateField("bpSystolic", e.target.value)}
              placeholder="120"
            />
            <ModernInput
              label="Diastolic BP (mmHg)"
              value={form.bpDiastolic}
              icon={<FaTint />}
              onChange={(e) => updateField("bpDiastolic", e.target.value)}
              placeholder="80"
            />
            <ModernInput
              label="Blood Sugar (mg/dL)"
              value={form.sugar}
              icon={<FaTint />}
              onChange={(e) => updateField("sugar", e.target.value)}
              placeholder="120"
            />
            <ModernInput
              label="Body Temperature (°C)"
              value={form.temperature}
              icon={<FaThermometerHalf />}
              onChange={(e) => updateField("temperature", e.target.value)}
              placeholder="36.5"
            />
          </div>
        </section>

        {/* Section 2: Fetal & Cervical Parameters in Frosted Glass */}
        <section className="bg-gradient-to-br from-sky-500/10 via-white/50 to-pink-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.06)] space-y-4">
          <div className="flex items-center gap-2 border-b border-white/60 pb-3">
            <FaBaby className="text-sky-500 text-lg" />
            <h2 className="text-base font-extrabold text-slate-900">
              2. Fetal & Cervical Telemetry
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ModernInput
              label="Number of Babies"
              value={form.babyCount}
              icon={<FaBaby />}
              onChange={(e) => updateField("babyCount", e.target.value)}
              placeholder="1"
            />
            <ModernInput
              label="Estimated Baby Weight (g)"
              value={form.babyWeight}
              icon={<FaWeight />}
              onChange={(e) => updateField("babyWeight", e.target.value)}
              placeholder="2500"
            />
            <ModernInput
              label="Fetal Heart Rate (bpm)"
              value={form.babyHeartRate}
              icon={<FaHeartbeat />}
              onChange={(e) => updateField("babyHeartRate", e.target.value)}
              placeholder="140"
            />
            <ModernInput
              label="Cervical Length (mm)"
              value={form.cervicalLength}
              icon={<FaRuler />}
              onChange={(e) => updateField("cervicalLength", e.target.value)}
              placeholder="35"
            />
          </div>
        </section>

        {/* Section 3: Clinical History */}
        <section className="bg-gradient-to-br from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.06)] space-y-4">
          <div className="flex items-center gap-2 border-b border-white/60 pb-3">
            <FaClipboardList className="text-pink-500 text-lg" />
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                3. Clinical Risk History
              </h2>
              <p className="text-xs text-slate-400">Required by the ACOG ML screening protocol.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <YesNoSelector
              label="Previous Pregnancy Complications"
              value={form.previousComplications}
              onChange={(val) => updateField("previousComplications", val)}
            />
            <YesNoSelector
              label="Pre-existing Diabetes"
              value={form.preexistingDiabetes}
              onChange={(val) => updateField("preexistingDiabetes", val)}
            />
            <YesNoSelector
              label="Gestational Diabetes"
              value={form.gestationalDiabetes}
              onChange={(val) => updateField("gestationalDiabetes", val)}
            />
            <YesNoSelector
              label="Receiving Mental-Health Support"
              value={form.mentalHealth}
              onChange={(val) => updateField("mentalHealth", val)}
            />
          </div>
        </section>

        {/* Section 4: Interactive Symptoms Selection with 3D Hover Cards */}
        <section className="bg-gradient-to-br from-pink-500/15 via-white/50 to-sky-500/15 backdrop-blur-2xl rounded-3xl p-6 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.06)] space-y-4">
          <div className="flex items-center justify-between border-b border-white/60 pb-3">
            <div className="flex items-center gap-2">
              <FaHeartbeat className="text-pink-500 text-lg" />
              <h2 className="text-base font-extrabold text-slate-900">
                4. Select Patient Symptoms
              </h2>
            </div>
            <span className="text-xs font-bold text-pink-600 bg-white/70 px-3 py-1 rounded-full border border-pink-100 shadow-xs">
              {form.symptoms.length} Selected
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {symptomsList.map((symptom) => {
              const isSelected = form.symptoms.includes(symptom);
              return (
                <button
                  key={symptom}
                  onClick={() => toggleSymptom(symptom)}
                  className={`p-3.5 rounded-2xl text-xs font-bold transition-all duration-300 flex items-center justify-between border ${
                    isSelected
                      ? "bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white shadow-md shadow-pink-200/60 scale-[1.02] border-transparent"
                      : "bg-white/60 backdrop-blur-md text-slate-700 hover:bg-white/90 hover:scale-[1.01] hover:shadow-xs border-white/80"
                  }`}
                >
                  <span>{symptom}</span>
                  {isSelected && <FaCheck className="text-[11px]" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            onClick={analyzeRisk}
            disabled={isLoading || form.symptoms.length === 0}
            className="flex-1 min-w-[260px] py-4 px-8 rounded-2xl bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 hover:from-pink-600 hover:to-sky-500 active:scale-[0.98] text-white font-extrabold text-sm tracking-wide shadow-lg shadow-pink-200/70 hover:shadow-xl hover:scale-[1.01] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <span className="animate-spin text-base">⏳</span>
                <span>Running XGBoost Telemetry...</span>
              </>
            ) : (
              <>
                <FaShieldAlt className="text-base" />
                <span>Analyze Pregnancy Risk with AI</span>
              </>
            )}
          </button>

          <button
            onClick={() =>
              setForm({
                age: "",
                week: "",
                weight: "",
                prePregnancyWeight: "",
                height: "",
                babyCount: "1",
                bpSystolic: "",
                bpDiastolic: "",
                heartRate: "",
                sugar: "",
                temperature: "",
                babyWeight: "",
                babyHeartRate: "",
                cervicalLength: "",
                previousComplications: "",
                preexistingDiabetes: "",
                gestationalDiabetes: "",
                mentalHealth: "",
                symptoms: [],
              })
            }
            className="px-6 py-4 rounded-2xl bg-white/70 hover:bg-white text-slate-600 font-bold text-xs border border-white/80 shadow-xs hover:shadow transition-all flex items-center gap-1.5"
          >
            <FaUndo className="text-[10px]" />
            <span>Reset Fields</span>
          </button>
        </div>

        {form.symptoms.length === 0 && !isLoading && (
          <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-100 text-center text-xs text-sky-700 font-semibold">
            💡 Select at least one symptom to trigger the multi-parameter risk engine.
          </div>
        )}

        {/* Footer */}
        <footer className="text-center text-xs text-slate-400 border-t border-pink-100/40 pt-6">
          <p>© 2026 GlowCare — Clinical Symptoms & Risk Modeling System</p>
        </footer>
      </main>
    </div>
  );
}

/* ===== REUSABLE PASTEL COMPONENTS ===== */

function ModernInput({ label, value, onChange, icon, placeholder }) {
  return (
    <div className="space-y-1">
      <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
        <span className="text-pink-500 text-xs">{icon}</span>
        {label}
      </label>
      <input
        type="number"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-xl border border-pink-100/70 bg-white/80 backdrop-blur-md px-3.5 py-2.5 text-xs font-semibold outline-none transition-all focus:border-pink-300 focus:ring-2 focus:ring-pink-100 text-slate-800 placeholder-slate-400"
      />
    </div>
  );
}

function YesNoSelector({ label, value, onChange }) {
  return (
    <div className="space-y-1">
      <label className="text-[11px] font-bold text-slate-600 truncate block">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-pink-100/70 bg-white/80 backdrop-blur-md px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-pink-300 focus:ring-2 focus:ring-pink-100 text-slate-800 cursor-pointer"
      >
        <option value="">Select option</option>
        <option value="0">No (None)</option>
        <option value="1">Yes (Confirmed)</option>
      </select>
    </div>
  );
}

function StatPill({ icon, label, value, color }) {
  const colorMap = {
    pink: "text-pink-500 bg-pink-100/60",
    sky: "text-sky-500 bg-sky-100/60",
    purple: "text-purple-500 bg-purple-100/60",
    rose: "text-rose-500 bg-rose-100/60",
  };

  return (
    <div className="bg-gradient-to-br from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl rounded-2xl p-4 border border-white/60 shadow-[0_4px_24px_rgba(244,114,182,0.06)] hover:shadow-md hover:-translate-y-1 transition-all">
      <div className="flex items-center gap-2 mb-1">
        <div className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs ${colorMap[color] || colorMap.pink}`}>
          {icon}
        </div>
        <p className="text-[11px] font-bold text-slate-400 uppercase">{label}</p>
      </div>
      <p className="text-lg font-extrabold text-slate-800">{value}</p>
    </div>
  );
}

export default Symptoms;
