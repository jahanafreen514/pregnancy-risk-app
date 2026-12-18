import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "../../config/runtime";
import { 
  Activity, 
  User, 
  Calendar, 
  Heart, 
  ShieldCheck, 
  Thermometer, 
  ClipboardList, 
  Baby, 
  Ruler, 
  Check, 
  RotateCcw, 
  Plus, 
  Trash2, 
  Sparkles,
  Info,
  HeartPulse
} from "lucide-react";
import {
  FaClipboardList,
  FaUser,
  FaCalendarAlt,
  FaWeight,
  FaHeart,
  FaUserMd,
  FaRuler,
  FaTint,
  FaThermometerHalf,
  FaBaby,
  FaHeartbeat,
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

const VITAL_FIELD_ORDER = [
  "age",
  "week",
  "weight",
  "height",
  "prePregnancyWeight",
  "heartRate",
  "bpSystolic",
  "bpDiastolic",
  "sugar",
  "temperature",
  "babyCount",
  "babyWeight",
  "babyHeartRate",
  "cervicalLength",
  "previousComplications",
  "preexistingDiabetes",
  "gestationalDiabetes",
  "mentalHealth",
];

function Symptoms() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [selectedPills, setSelectedPills] = useState([]);
  const [customSymptoms, setCustomSymptoms] = useState([{ id: "sym-1", value: "" }]);
  const [symptomNotice, setSymptomNotice] = useState("");
  const symptomInputRefs = useRef({});
  const vitalRefs = useRef({});
  const pendingFocusIdRef = useRef(null);
  const symptomIdCounterRef = useRef(2);

  useEffect(() => {
    if (pendingFocusIdRef.current) {
      const targetEl = symptomInputRefs.current[pendingFocusIdRef.current];
      if (targetEl) {
        targetEl.focus();
        // Place cursor at end of existing text if navigating with arrows
        const len = targetEl.value?.length || 0;
        try {
          targetEl.setSelectionRange(len, len);
        } catch {
          // ignore
        }
        pendingFocusIdRef.current = null;
      }
    }
  }, [customSymptoms]);

  const createSymptomRow = (value = "") => {
    const id = `sym-${symptomIdCounterRef.current++}`;
    return { id, value };
  };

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

  const registerVitalRef = (field) => (el) => {
    if (el) vitalRefs.current[field] = el;
    else delete vitalRefs.current[field];
  };

  const focusVitalElement = (el) => {
    if (!el) return;
    el.focus();
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    if (el.tagName === "INPUT" && el.type !== "number") {
      const len = el.value?.length || 0;
      try {
        el.setSelectionRange(len, len);
      } catch {
        // ignore
      }
    }
  };

  const focusNextVitalField = (currentField, overrides = {}) => {
    const mergedForm = { ...form, ...overrides };
    const idx = VITAL_FIELD_ORDER.indexOf(currentField);
    if (idx === -1) return;

    // 1. Prefer the next EMPTY vital/history field after the current one
    let nextField = VITAL_FIELD_ORDER.slice(idx + 1).find((key) => {
      const val = mergedForm[key];
      return val === "" || val === null || val === undefined;
    });

    // 2. If all remaining fields already have values, step to the immediate next field
    if (!nextField && idx + 1 < VITAL_FIELD_ORDER.length) {
      nextField = VITAL_FIELD_ORDER[idx + 1];
    }

    if (nextField && vitalRefs.current[nextField]) {
      focusVitalElement(vitalRefs.current[nextField]);
      return;
    }

    // 3. Past the last vital/history field — jump straight to the first empty symptom input
    const emptySymptom =
      customSymptoms.find((s) => !s.value.trim()) || customSymptoms[0];
    if (emptySymptom && symptomInputRefs.current[emptySymptom.id]) {
      focusVitalElement(symptomInputRefs.current[emptySymptom.id]);
    }
  };

  const focusPrevVitalField = (currentField) => {
    const idx = VITAL_FIELD_ORDER.indexOf(currentField);
    if (idx > 0) {
      const prevField = VITAL_FIELD_ORDER[idx - 1];
      focusVitalElement(vitalRefs.current[prevField]);
    }
  };

  const handleVitalKeyDown = (field) => (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      focusNextVitalField(field);
    } else if (e.key === "ArrowUp" && e.ctrlKey) {
      e.preventDefault();
      focusPrevVitalField(field);
    } else if (e.key === "ArrowDown" && e.ctrlKey) {
      e.preventDefault();
      focusNextVitalField(field);
    }
  };

  const handleSelectVitalChange = (field) => (val) => {
    updateField(field, val);
    if (val !== "") {
      // Auto-advance cursor right after choosing Yes or No
      setTimeout(() => {
        focusNextVitalField(field, { [field]: val });
      }, 40);
    }
  };

  const syncAllSymptoms = (pills, customs) => {
    const seen = new Set();
    const combined = [];
    for (const item of [...pills, ...customs.map((c) => (typeof c === "string" ? c : c.value))]) {
      const trimmed = item.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(trimmed);
      }
    }
    setForm((prev) => ({ ...prev, symptoms: combined }));
  };

  const toggleSymptom = (symptom) => {
    let nextPills;
    if (selectedPills.includes(symptom)) {
      nextPills = selectedPills.filter((item) => item !== symptom);
    } else {
      nextPills = [...selectedPills, symptom];
    }
    setSelectedPills(nextPills);
    syncAllSymptoms(nextPills, customSymptoms);
  };

  const handleCustomSymptomChange = (id, value) => {
    if (symptomNotice) setSymptomNotice("");
    const updated = customSymptoms.map((item) =>
      item.id === id ? { ...item, value } : item
    );
    setCustomSymptoms(updated);
    syncAllSymptoms(selectedPills, updated);
  };

  const focusSymptomById = (id) => {
    const el = symptomInputRefs.current[id];
    if (el) {
      el.focus();
      const len = el.value?.length || 0;
      try {
        el.setSelectionRange(len, len);
      } catch {
        // ignore
      }
    } else {
      pendingFocusIdRef.current = id;
    }
  };

  const handleCustomSymptomKeyDown = (e, index) => {
    const currentItem = customSymptoms[index];
    if (!currentItem) return;

    if (e.key === "Enter") {
      e.preventDefault();
      const currentVal = currentItem.value.trim();

      if (!currentVal) {
        setSymptomNotice("Please enter a symptom before moving to the next field.");
        return;
      }

      // Check for duplicate symptom (case-insensitive) across pills and other custom fields
      const lowerVal = currentVal.toLowerCase();
      const isDuplicateCustom = customSymptoms.some(
        (item, i) => i !== index && item.value.trim().toLowerCase() === lowerVal
      );
      const isDuplicatePill = selectedPills.some(
        (pill) => pill.trim().toLowerCase() === lowerVal
      );
      if (isDuplicateCustom || isDuplicatePill) {
        setSymptomNotice(`"${currentVal}" is already added.`);
      } else {
        setSymptomNotice("");
      }

      // Normalize whitespace on the current field without disrupting typing flow
      const normalized =
        currentItem.value !== currentVal
          ? customSymptoms.map((item, i) => (i === index ? { ...item, value: currentVal } : item))
          : customSymptoms;

      // 1) Look for the next EMPTY symptom input field after the current index
      let targetEmpty = normalized.slice(index + 1).find((item) => !item.value.trim());

      // 2) If none after current index, check if there is an earlier empty input
      if (!targetEmpty) {
        targetEmpty = normalized.slice(0, index).find((item) => !item.value.trim());
      }

      if (targetEmpty) {
        if (normalized !== customSymptoms) {
          setCustomSymptoms(normalized);
          syncAllSymptoms(selectedPills, normalized);
          pendingFocusIdRef.current = targetEmpty.id;
        } else {
          focusSymptomById(targetEmpty.id);
        }
        return;
      }

      // 3) No empty field exists anywhere — append a fresh empty input and focus it
      const newRow = createSymptomRow("");
      const updated = [...normalized, newRow];
      pendingFocusIdRef.current = newRow.id;
      setCustomSymptoms(updated);
      syncAllSymptoms(selectedPills, updated);
      return;
    }

    if (e.key === "ArrowDown") {
      if (index + 1 < customSymptoms.length) {
        e.preventDefault();
        focusSymptomById(customSymptoms[index + 1].id);
      }
      return;
    }

    if (e.key === "ArrowUp") {
      if (index - 1 >= 0) {
        e.preventDefault();
        focusSymptomById(customSymptoms[index - 1].id);
      }
      return;
    }

    if (e.key === "Backspace" && currentItem.value === "" && customSymptoms.length > 1) {
      e.preventDefault();
      const targetIdx = index > 0 ? index - 1 : 0;
      const updated = customSymptoms.filter((item) => item.id !== currentItem.id);
      const nextTarget = updated[targetIdx];
      setSymptomNotice("");
      if (nextTarget) pendingFocusIdRef.current = nextTarget.id;
      setCustomSymptoms(updated);
      syncAllSymptoms(selectedPills, updated);
    }
  };

  const addCustomSymptomField = () => {
    const existingEmpty = customSymptoms.find((item) => !item.value.trim());
    if (existingEmpty) {
      setSymptomNotice("An empty symptom field is already ready for input.");
      focusSymptomById(existingEmpty.id);
      return;
    }
    setSymptomNotice("");
    const newRow = createSymptomRow("");
    pendingFocusIdRef.current = newRow.id;
    const updated = [...customSymptoms, newRow];
    setCustomSymptoms(updated);
    syncAllSymptoms(selectedPills, updated);
  };

  const removeCustomSymptom = (id) => {
    setSymptomNotice("");
    if (customSymptoms.length === 1) {
      const resetRow = createSymptomRow("");
      pendingFocusIdRef.current = resetRow.id;
      setCustomSymptoms([resetRow]);
      syncAllSymptoms(selectedPills, [resetRow]);
      return;
    }
    const idx = customSymptoms.findIndex((item) => item.id === id);
    const updated = customSymptoms.filter((item) => item.id !== id);
    const fallback = updated[Math.max(0, idx - 1)];
    if (fallback) pendingFocusIdRef.current = fallback.id;
    setCustomSymptoms(updated);
    syncAllSymptoms(selectedPills, updated);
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

      const cleanSymptoms = form.symptoms.map((s) => String(s).trim()).filter(Boolean);
      if (cleanSymptoms.length === 0) {
        throw new Error("Please select or enter at least one valid (non-empty) symptom.");
      }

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
        abdominal_pain: cleanSymptoms.includes("Abdominal Pain") ? 1 : 0,
        reduced_baby_movement: cleanSymptoms.includes("Reduced Baby Movement") ? 1 : 0,
        symptoms: cleanSymptoms,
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
      <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 xl:px-10 pt-20 lg:pt-6 pb-16 lg:ml-64 min-h-screen space-y-6 max-w-[1600px]">
        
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
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/60 pb-3">
            <div className="flex items-center gap-2">
              <FaUserMd className="text-pink-500 text-lg" />
              <h2 className="text-base font-extrabold text-slate-900">
                1. Maternal Physiological Metrics
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 bg-white/70 px-3 py-1 rounded-full border border-white/80">
              Press <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">Enter ↵</kbd> to jump to the next vital
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ModernInput
              inputRef={registerVitalRef("age")}
              label="Age (years)"
              value={form.age}
              icon={<FaUser />}
              onChange={(e) => updateField("age", e.target.value)}
              onKeyDown={handleVitalKeyDown("age")}
              placeholder="28"
            />
            <ModernInput
              inputRef={registerVitalRef("week")}
              label="Pregnancy Week"
              value={form.week}
              icon={<FaCalendarAlt />}
              onChange={(e) => updateField("week", e.target.value)}
              onKeyDown={handleVitalKeyDown("week")}
              placeholder="24"
            />
            <ModernInput
              inputRef={registerVitalRef("weight")}
              label="Current Weight (kg)"
              value={form.weight}
              icon={<FaWeight />}
              onChange={(e) => updateField("weight", e.target.value)}
              onKeyDown={handleVitalKeyDown("weight")}
              placeholder="68"
            />
            <ModernInput
              inputRef={registerVitalRef("height")}
              label="Height (cm)"
              value={form.height}
              icon={<FaRuler />}
              onChange={(e) => updateField("height", e.target.value)}
              onKeyDown={handleVitalKeyDown("height")}
              placeholder="165"
            />
            <ModernInput
              inputRef={registerVitalRef("prePregnancyWeight")}
              label="Pre-Pregnancy Weight (kg)"
              value={form.prePregnancyWeight}
              icon={<FaWeight />}
              onChange={(e) => updateField("prePregnancyWeight", e.target.value)}
              onKeyDown={handleVitalKeyDown("prePregnancyWeight")}
              placeholder="55"
            />
            <ModernInput
              inputRef={registerVitalRef("heartRate")}
              label="Heart Rate (bpm)"
              value={form.heartRate}
              icon={<FaHeart />}
              onChange={(e) => updateField("heartRate", e.target.value)}
              onKeyDown={handleVitalKeyDown("heartRate")}
              placeholder="78"
            />
            <ModernInput
              inputRef={registerVitalRef("bpSystolic")}
              label="Systolic BP (mmHg)"
              value={form.bpSystolic}
              icon={<FaTint />}
              onChange={(e) => updateField("bpSystolic", e.target.value)}
              onKeyDown={handleVitalKeyDown("bpSystolic")}
              placeholder="120"
            />
            <ModernInput
              inputRef={registerVitalRef("bpDiastolic")}
              label="Diastolic BP (mmHg)"
              value={form.bpDiastolic}
              icon={<FaTint />}
              onChange={(e) => updateField("bpDiastolic", e.target.value)}
              onKeyDown={handleVitalKeyDown("bpDiastolic")}
              placeholder="80"
            />
            <ModernInput
              inputRef={registerVitalRef("sugar")}
              label="Blood Sugar (mg/dL)"
              value={form.sugar}
              icon={<FaTint />}
              onChange={(e) => updateField("sugar", e.target.value)}
              onKeyDown={handleVitalKeyDown("sugar")}
              placeholder="120"
            />
            <ModernInput
              inputRef={registerVitalRef("temperature")}
              label="Body Temperature (°C)"
              value={form.temperature}
              icon={<FaThermometerHalf />}
              onChange={(e) => updateField("temperature", e.target.value)}
              onKeyDown={handleVitalKeyDown("temperature")}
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
              inputRef={registerVitalRef("babyCount")}
              label="Number of Babies"
              value={form.babyCount}
              icon={<FaBaby />}
              onChange={(e) => updateField("babyCount", e.target.value)}
              onKeyDown={handleVitalKeyDown("babyCount")}
              placeholder="1"
            />
            <ModernInput
              inputRef={registerVitalRef("babyWeight")}
              label="Estimated Baby Weight (g)"
              value={form.babyWeight}
              icon={<FaWeight />}
              onChange={(e) => updateField("babyWeight", e.target.value)}
              onKeyDown={handleVitalKeyDown("babyWeight")}
              placeholder="2500"
            />
            <ModernInput
              inputRef={registerVitalRef("babyHeartRate")}
              label="Fetal Heart Rate (bpm)"
              value={form.babyHeartRate}
              icon={<FaHeartbeat />}
              onChange={(e) => updateField("babyHeartRate", e.target.value)}
              onKeyDown={handleVitalKeyDown("babyHeartRate")}
              placeholder="140"
            />
            <ModernInput
              inputRef={registerVitalRef("cervicalLength")}
              label="Cervical Length (mm)"
              value={form.cervicalLength}
              icon={<FaRuler />}
              onChange={(e) => updateField("cervicalLength", e.target.value)}
              onKeyDown={handleVitalKeyDown("cervicalLength")}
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
              selectRef={registerVitalRef("previousComplications")}
              label="Previous Pregnancy Complications"
              value={form.previousComplications}
              onChange={handleSelectVitalChange("previousComplications")}
              onKeyDown={handleVitalKeyDown("previousComplications")}
            />
            <YesNoSelector
              selectRef={registerVitalRef("preexistingDiabetes")}
              label="Pre-existing Diabetes"
              value={form.preexistingDiabetes}
              onChange={handleSelectVitalChange("preexistingDiabetes")}
              onKeyDown={handleVitalKeyDown("preexistingDiabetes")}
            />
            <YesNoSelector
              selectRef={registerVitalRef("gestationalDiabetes")}
              label="Gestational Diabetes"
              value={form.gestationalDiabetes}
              onChange={handleSelectVitalChange("gestationalDiabetes")}
              onKeyDown={handleVitalKeyDown("gestationalDiabetes")}
            />
            <YesNoSelector
              selectRef={registerVitalRef("mentalHealth")}
              label="Receiving Mental-Health Support"
              value={form.mentalHealth}
              onChange={handleSelectVitalChange("mentalHealth")}
              onKeyDown={handleVitalKeyDown("mentalHealth")}
            />
          </div>
        </section>

        {/* Section 4: Interactive Symptoms Selection & Auto-Focus Entry */}
        <section className="bg-gradient-to-br from-pink-500/15 via-white/50 to-sky-500/15 backdrop-blur-2xl rounded-3xl p-6 sm:p-7 border border-white/60 shadow-[0_8px_32px_rgba(244,114,182,0.06)] space-y-6">
          <div className="flex flex-wrap items-center justify-between border-b border-white/60 pb-4 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-sky-400 flex items-center justify-center text-white shadow-md">
                <HeartPulse className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  4. Patient Symptoms & Observations
                </h2>
                <p className="text-xs text-slate-500 font-medium">Type custom symptoms or click clinical tags below</p>
              </div>
            </div>
            <span className="text-xs font-bold text-pink-600 bg-white/80 px-3.5 py-1.5 rounded-full border border-pink-200/80 shadow-xs">
              {form.symptoms.length} Symptoms Active
            </span>
          </div>

          {/* Quick-Select Clinical Symptom Pills */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-pink-500" /> Common Maternal Symptoms
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {symptomsList.map((symptom) => {
                const isSelected = selectedPills.includes(symptom);
                return (
                  <button
                    key={symptom}
                    type="button"
                    onClick={() => toggleSymptom(symptom)}
                    className={`p-3.5 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-300 flex items-center justify-between border ${
                      isSelected
                        ? "bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white shadow-md shadow-pink-200/60 scale-[1.02] border-transparent"
                        : "bg-white/70 backdrop-blur-md text-slate-700 hover:bg-white hover:scale-[1.01] hover:shadow-xs border-white/80"
                    }`}
                  >
                    <span>{symptom}</span>
                    {isSelected && <Check className="w-4 h-4 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic Symptom Entry with Auto-Next-Focus on Enter */}
          <div className="pt-2 border-t border-white/60">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Additional Symptoms Entry (Continuous Typing)
                </h3>
                <p className="text-xs text-slate-500">
                  Type a symptom and press <kbd className="px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-600">Enter ↵</kbd> to jump automatically to the next empty input. Use <kbd className="px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-600">↑</kbd> / <kbd className="px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-600">↓</kbd> to navigate fields.
                </p>
              </div>
              <button
                type="button"
                onClick={addCustomSymptomField}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-50 text-pink-600 hover:bg-pink-100 text-xs font-bold transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Add Input
              </button>
            </div>

            {symptomNotice && (
              <div className="mb-3 px-3.5 py-2 rounded-xl bg-amber-50/90 border border-amber-200/80 text-xs font-semibold text-amber-700 flex items-center gap-2">
                <Info className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{symptomNotice}</span>
              </div>
            )}

            <div className="space-y-2.5">
              {customSymptoms.map((item, idx) => (
                <div key={item.id} className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-white/80 border border-pink-100 text-[11px] font-extrabold text-pink-500 flex items-center justify-center flex-shrink-0">
                    {idx + 1}
                  </span>
                  <div className="relative flex-1">
                    <input
                      ref={(el) => {
                        if (el) symptomInputRefs.current[item.id] = el;
                        else delete symptomInputRefs.current[item.id];
                      }}
                      type="text"
                      value={item.value}
                      onChange={(e) => handleCustomSymptomChange(item.id, e.target.value)}
                      onKeyDown={(e) => handleCustomSymptomKeyDown(e, idx)}
                      aria-label={`Symptom input ${idx + 1}`}
                      placeholder={
                        idx === 0
                          ? "Enter symptom (e.g. Mild cramping, lower back ache) and press Enter ↵"
                          : `Enter symptom ${idx + 1} and press Enter ↵`
                      }
                      className="w-full rounded-2xl border border-pink-100 bg-white/80 backdrop-blur-md px-4 py-3 text-sm font-semibold outline-none transition-all focus:border-pink-400 focus:ring-4 focus:ring-pink-100/70 text-slate-800 placeholder-slate-400"
                    />
                  </div>
                  {(customSymptoms.length > 1 || item.value.trim() !== "") && (
                    <button
                      type="button"
                      onClick={() => removeCustomSymptom(item.id)}
                      title={customSymptoms.length === 1 ? "Clear symptom" : "Delete symptom"}
                      aria-label={customSymptoms.length === 1 ? "Clear symptom" : `Delete symptom ${idx + 1}`}
                      className="p-3 rounded-2xl bg-white/70 text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors border border-white/80"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {form.symptoms.length > 0 && (
              <div className="mt-4 pt-3 border-t border-white/60">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Ready to Submit ({form.symptoms.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {form.symptoms.map((sym) => {
                    const customMatch = customSymptoms.find(
                      (c) => c.value.trim().toLowerCase() === sym.toLowerCase()
                    );
                    const isPill = selectedPills.some(
                      (p) => p.toLowerCase() === sym.toLowerCase()
                    );
                    return (
                      <span
                        key={sym}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 border border-pink-200/70 text-xs font-semibold text-slate-700 shadow-xs"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (customMatch) {
                              focusSymptomById(customMatch.id);
                            }
                          }}
                          title={customMatch ? "Click to edit symptom" : "Selected symptom"}
                          className={customMatch ? "hover:text-pink-600 cursor-pointer" : "cursor-default"}
                        >
                          {sym}
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${sym}`}
                          onClick={() => {
                            if (isPill) {
                              toggleSymptom(
                                selectedPills.find((p) => p.toLowerCase() === sym.toLowerCase())
                              );
                            }
                            if (customMatch) {
                              removeCustomSymptom(customMatch.id);
                            }
                          }}
                          className="text-slate-400 hover:text-rose-500 transition-colors font-bold leading-none"
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            onClick={analyzeRisk}
            disabled={isLoading || form.symptoms.length === 0}
            className="flex-1 min-w-[260px] py-4 px-8 rounded-2xl bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 hover:from-pink-600 hover:to-sky-500 active:scale-[0.98] text-white font-extrabold text-sm sm:text-base tracking-wide shadow-lg shadow-pink-200/70 hover:shadow-xl hover:scale-[1.01] transition-all disabled:opacity-50 flex items-center justify-center gap-2.5"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Processing XGBoost Telemetry...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>Analyze Maternal Risk with AI</span>
              </>
            )}
          </button>

          <button
            onClick={() => {
              setSelectedPills([]);
              const fresh = createSymptomRow("");
              setCustomSymptoms([fresh]);
              setSymptomNotice("");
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
              });
            }}
            className="px-6 py-4 rounded-2xl bg-white/70 hover:bg-white text-slate-600 font-bold text-xs sm:text-sm border border-white/80 shadow-xs hover:shadow transition-all flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Fields</span>
          </button>
        </div>

        {form.symptoms.length === 0 && !isLoading && (
          <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100 flex items-center justify-center gap-2 text-xs sm:text-sm text-sky-700 font-semibold">
            <Info className="w-4 h-4 text-sky-500 flex-shrink-0" />
            <span>Select or type at least one symptom to trigger the multi-parameter risk engine.</span>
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

function ModernInput({ inputRef, label, value, onChange, onKeyDown, icon, placeholder }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
        <span className="text-pink-500">{icon}</span>
        {label}
      </label>
      <input
        ref={inputRef}
        type="number"
        inputMode="decimal"
        enterKeyHint="next"
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-pink-100/70 bg-white/80 backdrop-blur-md px-4 py-3 text-sm font-semibold outline-none transition-all focus:border-pink-400 focus:ring-4 focus:ring-pink-100/70 text-slate-800 placeholder-slate-400"
      />
    </div>
  );
}

function YesNoSelector({ selectRef, label, value, onChange, onKeyDown }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-slate-700 truncate block">{label}</label>
      <select
        ref={selectRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className="w-full rounded-2xl border border-pink-100/70 bg-white/80 backdrop-blur-md px-4 py-3 text-sm font-semibold outline-none focus:border-pink-400 focus:ring-4 focus:ring-pink-100/70 text-slate-800 cursor-pointer"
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
    <div className="bg-gradient-to-br from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-2xl rounded-2xl p-4 sm:p-5 border border-white/60 shadow-[0_4px_24px_rgba(244,114,182,0.06)] hover:shadow-md hover:-translate-y-1 transition-all">
      <div className="flex items-center gap-2 mb-1.5">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm ${colorMap[color] || colorMap.pink}`}>
          {icon}
        </div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
      </div>
      <p className="text-xl sm:text-2xl font-black text-slate-800">{value}</p>
    </div>
  );
}

export default Symptoms;
