import React, { useState, useEffect, useCallback } from "react";
import {
  FaHeartbeat,
  FaBaby,
  FaNotesMedical,
  FaLightbulb,
  FaCalendarAlt,
  FaHeart,
  FaTint,
  FaAppleAlt,
  FaPills,
  FaExclamationTriangle,
  FaCheckCircle,
  FaSmile,
  FaThermometerHalf,
  FaRuler,
} from "react-icons/fa";
import bg from "../../assets/images/bg.png";
import { apiUrl } from "../../config/runtime";
import UserSidebar from "../../components/UserSidebar";

const Suggestions = () => {
  const [user, setUser] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [healthData, setHealthData] = useState({
    heartRate: 0,
    bloodPressure: "",
    weight: 0,
    waterIntake: 0,
    trimester: "",
    risk: "",
    symptoms: [],
    medications: [],
    appointments: [],
    babyWeight: 0,
    babyHeartRate: 0,
    cervicalLength: 0,
    temperature: 0,
    sugar: 0,
    week: 0,
    riskScore: 0,
    riskFactors: [],
  });
  const [loading, setLoading] = useState(true);

  // ============================================================
  // GENERATE SUGGESTIONS
  // ============================================================
  const generateSuggestions = useCallback(
    (
      riskData,
      water,
      medications,
      heartRate,
      appointments,
      vitals
    ) => {
      const list = [];

      const week = parseInt(vitals?.week) || 28;
      const babyWeight = Number(vitals?.babyWeight) || 0;
      const babyHeartRate = Number(vitals?.babyHeartRate) || 0;
      const cervicalLength = Number(vitals?.cervicalLength) || 0;
      const temperature = Number(vitals?.temperature) || 0;
      const sugar = Number(vitals?.sugar) || 0;

      // ----------------------------------------------------------
      // Risk-based suggestions
      // ----------------------------------------------------------
      if (riskData?.risk === "High") {
        list.push({
          id: 1,
          title: "🚨 High Risk Pregnancy",
          message:
            "Please contact your doctor immediately. Monitor blood pressure twice daily and avoid heavy work. Seek emergency care if you experience any severe symptoms.",
          type: "critical",
          icon: <FaExclamationTriangle className="text-red-500" />,
        });

        list.push({
          id: 2,
          title: "🏥 Immediate Consultation Needed",
          message:
            "Schedule an emergency appointment with your gynecologist today. Do not delay medical attention.",
          type: "critical",
          icon: <FaHeartbeat className="text-red-500" />,
        });

        if (
          riskData.riskFactors &&
          riskData.riskFactors.length > 0
        ) {
          list.push({
            id: 3,
            title: "⚠️ Risk Factors Identified",
            message: `Risk factors detected: ${riskData.riskFactors
              .slice(0, 3)
              .join(
                ", "
              )}. Please discuss these with your doctor.`,
            type: "critical",
            icon: (
              <FaExclamationTriangle className="text-red-500" />
            ),
          });
        }
      } else if (
        riskData?.risk === "Moderate" ||
        riskData?.risk === "Medium"
      ) {
        list.push({
          id: 1,
          title: "⚠️ Moderate Risk",
          message:
            "Continue medications regularly and attend weekly checkups. Monitor your symptoms closely and report any changes to your doctor.",
          type: "warning",
          icon: (
            <FaExclamationTriangle className="text-orange-500" />
          ),
        });

        list.push({
          id: 2,
          title: "📋 Weekly Checkup Reminder",
          message:
            "Don't forget your scheduled weekly checkup with your doctor. Regular monitoring is important at this stage.",
          type: "warning",
          icon: <FaCalendarAlt className="text-orange-500" />,
        });
      } else {
        list.push({
          id: 1,
          title: "✅ Healthy Pregnancy",
          message:
            "Maintain a balanced diet and continue regular prenatal checkups. You're doing great! Keep up the healthy habits.",
          type: "success",
          icon: <FaCheckCircle className="text-green-500" />,
        });

        list.push({
          id: 2,
          title: "🌟 Keep Up the Good Work",
          message:
            "Your healthy habits are making a difference. Stay consistent with your routine and enjoy this beautiful journey.",
          type: "success",
          icon: <FaSmile className="text-green-500" />,
        });
      }

      // ----------------------------------------------------------
      // Baby weight
      // ----------------------------------------------------------
      if (babyWeight > 0) {
        const avgWeight = week * 15 + 100;

        if (babyWeight < avgWeight * 0.7) {
          list.push({
            id: 10,
            title: "👶 Baby Weight Alert",
            message: `Baby weight (${babyWeight}g) is below average for ${week} weeks. Please consult your doctor for proper nutrition advice.`,
            type: "warning",
            icon: <FaBaby className="text-orange-500" />,
          });
        } else if (babyWeight > avgWeight * 1.3) {
          list.push({
            id: 10,
            title: "👶 Baby Weight",
            message: `Baby weight (${babyWeight}g) is above average for ${week} weeks. Continue with regular checkups.`,
            type: "info",
            icon: <FaBaby className="text-blue-500" />,
          });
        } else {
          list.push({
            id: 10,
            title: "👶 Healthy Baby Weight",
            message: `Baby weight (${babyWeight}g) is within normal range for ${week} weeks. Keep up the good nutrition!`,
            type: "success",
            icon: <FaCheckCircle className="text-green-500" />,
          });
        }
      }

      // ----------------------------------------------------------
      // Baby heart rate
      // ----------------------------------------------------------
      if (babyHeartRate > 0) {
        if (
          babyHeartRate < 110 ||
          babyHeartRate > 160
        ) {
          list.push({
            id: 11,
            title: "💓 Baby Heart Rate Alert",
            message: `Baby heart rate (${babyHeartRate} bpm) is outside normal range (110-160 bpm). Please consult your doctor immediately.`,
            type: "critical",
            icon: <FaHeartbeat className="text-red-500" />,
          });
        } else {
          list.push({
            id: 11,
            title: "💓 Healthy Baby Heart Rate",
            message: `Baby heart rate (${babyHeartRate} bpm) is within normal range. Continue monitoring regularly.`,
            type: "success",
            icon: <FaCheckCircle className="text-green-500" />,
          });
        }
      }

      // ----------------------------------------------------------
      // Cervical length
      // ----------------------------------------------------------
      if (cervicalLength > 0) {
        if (cervicalLength < 25) {
          list.push({
            id: 12,
            title: "📏 Cervical Length Alert",
            message: `Cervical length (${cervicalLength}mm) is below normal (>25mm). This may indicate risk of preterm labor. Consult your doctor immediately.`,
            type: "critical",
            icon: <FaRuler className="text-red-500" />,
          });
        } else {
          list.push({
            id: 12,
            title: "📏 Healthy Cervical Length",
            message: `Cervical length (${cervicalLength}mm) is within normal range. Good job!`,
            type: "success",
            icon: <FaCheckCircle className="text-green-500" />,
          });
        }
      }

      // ----------------------------------------------------------
      // Temperature
      // ----------------------------------------------------------
      if (temperature > 0 && temperature > 37.5) {
        list.push({
          id: 13,
          title: "🌡️ Fever Alert",
          message: `Your temperature (${temperature}°C) is elevated. Please monitor closely and consult your doctor if it persists.`,
          type: "warning",
          icon: (
            <FaThermometerHalf className="text-orange-500" />
          ),
        });
      }

      // ----------------------------------------------------------
      // Blood sugar
      // ----------------------------------------------------------
      if (sugar > 0 && sugar > 140) {
        list.push({
          id: 14,
          title: "🍬 Blood Sugar Alert",
          message: `Blood sugar (${sugar} mg/dL) is elevated. Please monitor your diet and consult your doctor.`,
          type: "warning",
          icon: <FaTint className="text-orange-500" />,
        });
      }

      // ----------------------------------------------------------
      // Water intake
      // ----------------------------------------------------------
      if (water < 8) {
        list.push({
          id: 4,
          title: "💧 Hydration Reminder",
          message: `Drink ${
            8 - water
          } more glasses of water today. Stay hydrated for a healthy pregnancy.`,
          type: "info",
          icon: <FaTint className="text-blue-500" />,
        });
      } else {
        list.push({
          id: 4,
          title: "💧 Great Hydration!",
          message:
            "You've met your water intake goal for today. Keep it up!",
          type: "success",
          icon: <FaCheckCircle className="text-green-500" />,
        });
      }

      // ----------------------------------------------------------
      // Heart rate
      // ----------------------------------------------------------
      if (heartRate > 100) {
        list.push({
          id: 5,
          title: "❤️ Heart Rate Alert",
          message:
            "Your heart rate is slightly high. Rest for a while and consult your doctor if it remains elevated.",
          type: "warning",
          icon: <FaHeart className="text-red-500" />,
        });
      } else if (heartRate > 0 && heartRate < 60) {
        list.push({
          id: 5,
          title: "❤️ Low Heart Rate",
          message:
            "Your heart rate is below normal. Please consult your doctor if you feel dizzy or fatigued.",
          type: "warning",
          icon: <FaHeart className="text-orange-500" />,
        });
      } else if (heartRate > 0) {
        list.push({
          id: 5,
          title: "❤️ Healthy Heart Rate",
          message: `Your heart rate of ${heartRate} BPM is within normal range. Keep monitoring regularly.`,
          type: "success",
          icon: <FaHeart className="text-green-500" />,
        });
      }

      // ----------------------------------------------------------
      // Trimester
      // ----------------------------------------------------------
      let trimester = "2nd";

      if (week <= 12) {
        trimester = "1st";
      } else if (week <= 26) {
        trimester = "2nd";
      } else {
        trimester = "3rd";
      }

      if (trimester === "1st") {
        list.push({
          id: 6,
          title: "🌱 First Trimester",
          message:
            "Take folic acid daily and get plenty of rest. Avoid stress and eat small frequent meals. Stay hydrated.",
          type: "info",
          icon: <FaBaby className="text-purple-500" />,
        });
      } else if (trimester === "2nd") {
        list.push({
          id: 6,
          title: "🌿 Second Trimester",
          message:
            "Increase calcium, protein and iron-rich foods. Stay active with gentle exercises like walking and prenatal yoga.",
          type: "info",
          icon: <FaBaby className="text-purple-500" />,
        });
      } else {
        list.push({
          id: 6,
          title: "🌸 Third Trimester",
          message:
            "Monitor baby's movements daily. Prepare for delivery and pack your hospital bag. Stay active with light exercises.",
          type: "info",
          icon: <FaBaby className="text-purple-500" />,
        });
      }

      // ----------------------------------------------------------
      // Medication reminders
      // ----------------------------------------------------------
      if (medications && medications.length > 0) {
        const pendingMeds = medications.filter(
          (m) => !m.taken
        );

        if (pendingMeds.length > 0) {
          const medicationNames = pendingMeds
            .map((m) => m.name)
            .filter(Boolean)
            .join(", ");

          list.push({
            id: 7,
            title: "💊 Medication Reminder",
            message: `You have ${
              pendingMeds.length
            } medication${
              pendingMeds.length > 1 ? "s" : ""
            } pending${
              medicationNames
                ? `: ${medicationNames}`
                : ""
            }. Please take them on time.`,
            type: "warning",
            icon: <FaPills className="text-pink-500" />,
          });
        } else {
          list.push({
            id: 7,
            title: "💊 All Medications Taken",
            message:
              "Great job! You've taken all your medications for today.",
            type: "success",
            icon: (
              <FaCheckCircle className="text-green-500" />
            ),
          });
        }
      }

      // ----------------------------------------------------------
      // Symptoms
      // ----------------------------------------------------------
      if (
        riskData?.symptoms &&
        riskData.symptoms.length > 0
      ) {
        list.push({
          id: 8,
          title: "📝 Tracked Symptoms",
          message: `You've reported: ${riskData.symptoms
            .slice(0, 3)
            .join(", ")}${
            riskData.symptoms.length > 3
              ? ` and ${
                  riskData.symptoms.length - 3
                } more`
              : ""
          }. Keep monitoring and report any new symptoms.`,
          type: "info",
          icon: (
            <FaNotesMedical className="text-purple-500" />
          ),
        });
      } else {
        list.push({
          id: 8,
          title: "📝 No Symptoms Reported",
          message:
            "You haven't reported any symptoms today. Continue maintaining your healthy routine.",
          type: "success",
          icon: (
            <FaCheckCircle className="text-green-500" />
          ),
        });
      }

      // ----------------------------------------------------------
      // Appointment
      // ----------------------------------------------------------
      if (appointments && appointments.length > 0) {
        const upcoming = [...appointments].sort(
          (a, b) =>
            new Date(a.date) - new Date(b.date)
        )[0];

        list.push({
          id: 9,
          title: "📅 Upcoming Appointment",
          message: `Your next appointment is scheduled for ${
            upcoming.date || "N/A"
          } at ${upcoming.time || "N/A"} with ${
            upcoming.doctor || "your doctor"
          }.`,
          type: "info",
          icon: (
            <FaCalendarAlt className="text-blue-500" />
          ),
        });
      } else {
        list.push({
          id: 9,
          title: "📅 No Upcoming Appointments",
          message:
            "You don't have any upcoming appointments. Book one to stay on track with your pregnancy care.",
          type: "info",
          icon: (
            <FaCalendarAlt className="text-blue-500" />
          ),
        });
      }

      // ----------------------------------------------------------
      // Sort suggestions
      // ----------------------------------------------------------
      const order = {
        critical: 0,
        warning: 1,
        info: 2,
        success: 3,
      };

      const sortedList = list.sort(
        (a, b) =>
          (order[a.type] ?? 4) -
          (order[b.type] ?? 4)
      );

      setSuggestions(sortedList);
    },
    []
  );

  // ============================================================
  // LOAD USER DATA FROM LOCAL STORAGE
  // ============================================================
  const loadUserData = useCallback(() => {
    const currentUser = JSON.parse(
      localStorage.getItem("currentUser")
    );

    if (!currentUser) {
      setLoading(false);
      return;
    }

    setUser(currentUser);

    // Risk data
    const riskData =
      JSON.parse(
        localStorage.getItem(
          `riskData_${currentUser.email}`
        )
      ) || {
        risk: "Low",
        score: 0,
        symptoms: [],
        riskFactors: [],
        vitals: {},
      };

    const water =
      Number(localStorage.getItem("waterIntake")) || 0;

    const medications =
      JSON.parse(
        localStorage.getItem("medications")
      ) || [];

    const appointments =
      JSON.parse(
        localStorage.getItem("appointments")
      ) || [];

    // Heart rate
    const heartRate =
      Number(localStorage.getItem("heartRate")) || 0;

    const heartRateFromVitals =
      Number(riskData.vitals?.heartRate) || 0;

    const finalHeartRate =
      heartRate || heartRateFromVitals || 78;

    // User appointments
    const userAppointments = appointments.filter(
      (app) =>
        app.patientEmail === currentUser.email
    );

    // Vitals
    const vitals = riskData.vitals || {};

    const week = parseInt(vitals.week) || 28;

    let trimester = "2nd";

    if (week <= 12) {
      trimester = "1st";
    } else if (week <= 26) {
      trimester = "2nd";
    } else {
      trimester = "3rd";
    }

    setHealthData({
      heartRate: finalHeartRate,

      bloodPressure:
        vitals.bpSystolic &&
        vitals.bpDiastolic
          ? `${vitals.bpSystolic}/${vitals.bpDiastolic}`
          : "120/80",

      weight: vitals.weight || 68,

      waterIntake: water,

      trimester,

      risk: riskData.risk || "Low",

      symptoms: riskData.symptoms || [],

      medications,

      appointments: userAppointments,

      babyWeight: vitals.babyWeight || 0,

      babyHeartRate:
        vitals.babyHeartRate || 0,

      cervicalLength:
        vitals.cervicalLength || 0,

      temperature:
        vitals.temperature || 0,

      sugar: vitals.sugar || 0,

      week,

      riskScore: riskData.score || 0,

      riskFactors:
        riskData.riskFactors || [],
    });

    generateSuggestions(
      riskData,
      water,
      medications,
      finalHeartRate,
      userAppointments,
      vitals
    );

    setLoading(false);
  }, [generateSuggestions]);

  // ============================================================
  // AUTO REFRESH LOCAL DATA
  // ============================================================
  useEffect(() => {
    const interval = setInterval(
      loadUserData,
      3000
    );

    return () => clearInterval(interval);
  }, [loadUserData]);

  // ============================================================
  // LOAD DATA ON MOUNT
  // ============================================================
  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  // ============================================================
  // LOAD LATEST DATA FROM BACKEND
  // ============================================================
  useEffect(() => {
    const refreshFromOverview = async () => {
      try {
        const token =
          localStorage.getItem("token") || "";

        const response = await fetch(
          apiUrl("/users/me/overview"),
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          return;
        }

        const overview =
          await response.json();

        const latest =
          overview.latest || {};

        const timing =
          overview.pregnancy_timing || {};

        const apiRisk = {
          risk:
            latest.risk_level ||
            "Not assessed",

          score:
            latest.risk_score || 0,

          symptoms:
            latest.symptoms || [],

          riskFactors: [],

          vitals: {
            heartRate:
              latest.heart_rate || 0,

            bpSystolic:
              latest.bp_systolic,

            bpDiastolic:
              latest.bp_diastolic,

            temperature:
              latest.temperature,

            sugar:
              latest.sugar,

            week:
              timing.pregnancy_week ||
              latest.pregnancy_week ||
              0,
          },
        };

        const medications = Array.from(
          {
            length:
              overview.prescriptions?.total ||
              0,
          },
          () => ({})
        );

        const appointments =
          overview.appointments || [];

        setUser((current) => ({
          ...(current || {}),
          ...overview.user,
        }));

        let trimester = "Not recorded";

        if (timing.trimester) {
          const trimesterNumber =
            Number(timing.trimester);

          if (trimesterNumber === 1) {
            trimester = "1st";
          } else if (
            trimesterNumber === 2
          ) {
            trimester = "2nd";
          } else if (
            trimesterNumber === 3
          ) {
            trimester = "3rd";
          } else {
            trimester = String(
              timing.trimester
            );
          }
        }

        setHealthData((current) => ({
          ...current,

          heartRate:
            apiRisk.vitals.heartRate,

          bloodPressure:
            apiRisk.vitals.bpSystolic &&
            apiRisk.vitals.bpDiastolic
              ? `${apiRisk.vitals.bpSystolic}/${apiRisk.vitals.bpDiastolic}`
              : "Not recorded",

          trimester,

          risk: apiRisk.risk,

          symptoms: apiRisk.symptoms,

          medications,

          appointments,

          temperature:
            apiRisk.vitals.temperature ||
            0,

          sugar:
            apiRisk.vitals.sugar || 0,

          week:
            apiRisk.vitals.week || 0,

          riskScore:
            apiRisk.score,
        }));

        generateSuggestions(
          apiRisk,
          Number(
            localStorage.getItem(
              "waterIntake"
            )
          ) || 0,
          medications,
          apiRisk.vitals.heartRate ||
            0,
          appointments,
          apiRisk.vitals
        );
      } catch (error) {
        // Keep offline/localStorage data
        // if backend request fails.
        console.error(
          "Failed to refresh overview:",
          error
        );
      }
    };

    refreshFromOverview();
  }, [generateSuggestions]);

  // ============================================================
  // LOADING SCREEN
  // ============================================================
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-white to-sky-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>

          <p className="text-gray-500">
            Loading your suggestions...
          </p>
        </div>
      </div>
    );
  }

  // ============================================================
  // QUICK STATS
  // ============================================================
  const getHeartRateDisplay = () => {
    const hr = healthData.heartRate || 0;

    return hr > 0 ? `${hr} BPM` : "—";
  };

  const getWaterDisplay = () => {
    return `${healthData.waterIntake || 0}/10`;
  };

  const getTrimesterDisplay = () => {
    return healthData.trimester || "—";
  };

  const getRiskDisplay = () => {
    return healthData.risk || "—";
  };

  const getRiskColorClass = () => {
    const risk = healthData.risk;

    if (risk === "High") {
      return "red";
    }

    if (
      risk === "Moderate" ||
      risk === "Medium"
    ) {
      return "orange";
    }

    return "green";
  };

  // ============================================================
  // UI
  // ============================================================
  return (
    <div
      className="relative min-h-screen overflow-hidden bg-cover bg-center flex"
      style={{
        backgroundImage: `url(${bg})`,
      }}
    >
      {/* Glass Overlay with gentle pastel gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100/40 via-purple-50/25 to-sky-100/40 backdrop-blur-[2px]"></div>

      {/* Floating Blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-pink-300 blur-[140px] opacity-25 animate-pulse"></div>
      <div
        className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-sky-300 blur-[150px] opacity-25 animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>
      <div
        className="absolute top-1/2 left-1/2 w-80 h-80 rounded-full bg-pink-200 blur-[120px] opacity-15 animate-pulse"
        style={{ animationDelay: "1s" }}
      ></div>

      {/* SIDEBAR */}
      <UserSidebar />

      {/* MAIN CONTENT */}
      <div className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 xl:px-10 pt-20 lg:pt-6 pb-12 lg:ml-64 min-h-screen overflow-y-auto max-w-[1600px]">
        {/* Top Header Bar */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6 sticky top-0 bg-white/40 backdrop-blur-md py-3 px-5 rounded-2xl border border-white/60 shadow-sm z-20">
          <div>
            <h2 className="text-2xl font-extrabold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent flex items-center gap-2">
              <FaLightbulb className="text-pink-500 animate-bounce" />
              Personalized Suggestions
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Welcome back,{" "}
              <span className="font-semibold text-pink-500">
                {user?.name}
              </span>{" "}
              🌸
            </p>
          </div>

          <div className="flex items-center gap-3 bg-gradient-to-r from-pink-500/10 via-white/70 to-sky-500/10 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-white/80">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-500 to-sky-400 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-pink-200">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <span className="text-sm font-semibold text-gray-700">
              {user?.name?.split(" ")[0] || "User"}
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-600 font-medium">
              Clinical Insights
            </span>
          </div>
        </div>

        {/* QUICK HEALTH STATS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <QuickStat
            icon={<FaHeart />}
            label="Heart Rate"
            value={getHeartRateDisplay()}
            color="red"
          />
          <QuickStat
            icon={<FaTint />}
            label="Water Intake"
            value={getWaterDisplay()}
            color="blue"
          />
          <QuickStat
            icon={<FaBaby />}
            label="Trimester"
            value={getTrimesterDisplay()}
            color="purple"
          />
          <QuickStat
            icon={<FaExclamationTriangle />}
            label="Risk Level"
            value={getRiskDisplay()}
            color={getRiskColorClass()}
          />
        </div>

        {/* ML RECOMMENDATION RIBBON */}
        <div className="relative overflow-hidden bg-gradient-to-r from-pink-500/90 via-pink-400/90 to-sky-400/90 backdrop-blur-xl rounded-3xl p-6 mb-6 text-white shadow-xl shadow-pink-500/15 border border-white/30">
          <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex items-start gap-4 relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center flex-shrink-0 shadow-inner">
              <FaHeartbeat className="text-3xl text-white animate-pulse" />
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-white/25 text-xs font-semibold uppercase tracking-wider">
                  AI Clinical Guidance
                </span>
                <span className="text-xs text-white/80">Updated real-time</span>
              </div>
              <h3 className="font-bold text-xl">
                Smart Care Recommendation
              </h3>

              <p className="text-white/95 text-sm mt-1.5 leading-relaxed max-w-3xl">
                Based on your health telemetry and maternal history, we recommend{" "}
                <span className="font-bold underline decoration-white/50">
                  {healthData.risk === "High"
                    ? "immediate consultation with your gynecologist and strict rest"
                    : healthData.risk === "Moderate"
                    ? "regular blood pressure monitoring and weekly prenatal checkups"
                    : "continuing your healthy hydration routine, prenatal exercises, and balanced nutrition"}
                </span>.
                {healthData.week > 0 &&
                  ` You are currently in week ${healthData.week} of pregnancy.`}
              </p>
            </div>
          </div>
        </div>

        {/* SUGGESTIONS LIST */}
        <div className="space-y-4 mb-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-pink-500 animate-ping"></span>
              Today's Care Recommendations
            </h3>
            <span className="text-xs text-gray-500 bg-white/60 px-3 py-1 rounded-full border border-pink-100">
              {suggestions.length} Action Items
            </span>
          </div>

          <div className="grid gap-3.5">
            {suggestions.map((suggestion) => (
              <div
                key={`${suggestion.id}-${suggestion.title}`}
                className={`bg-white/75 backdrop-blur-xl rounded-2xl p-5 border ${getTypeStyles(
                  suggestion.type
                )} shadow-[0_4px_20px_rgba(244,114,182,0.06)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-white/90 shadow-sm flex items-center justify-center flex-shrink-0 text-xl border border-white">
                    {suggestion.icon}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-gray-800 text-base">
                        {suggestion.title}
                      </h4>
                      <span className="text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full bg-white/80 text-gray-600 border border-gray-100">
                        {suggestion.type}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">
                      {suggestion.message}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* NUTRITION & MEDICATION */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Nutrition */}
          <div className="bg-gradient-to-br from-pink-500/10 via-white/60 to-emerald-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/70 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <FaAppleAlt />
                </div>
                Nutritional Blueprint
              </h3>
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                Trimester Balanced
              </span>
            </div>

            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm text-gray-700 bg-white/50 p-3 rounded-2xl border border-white/60">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full flex-shrink-0"></span>
                <span><strong>Iron & Protein:</strong> Spinach, lentils, eggs, and lean proteins for maternal vitality</span>
              </li>

              <li className="flex items-center gap-3 text-sm text-gray-700 bg-white/50 p-3 rounded-2xl border border-white/60">
                <span className="w-2.5 h-2.5 bg-sky-500 rounded-full flex-shrink-0"></span>
                <span><strong>Bone Growth:</strong> Fortified milk, yogurt, and sesame for healthy baby bones</span>
              </li>

              <li className="flex items-center gap-3 text-sm text-gray-700 bg-white/50 p-3 rounded-2xl border border-white/60">
                <span className="w-2.5 h-2.5 bg-pink-500 rounded-full flex-shrink-0"></span>
                <span><strong>Folic Acid & Choline:</strong> Dark leafy greens & avocado for neural development</span>
              </li>

              <li className="flex items-center gap-3 text-sm text-gray-700 bg-white/50 p-3 rounded-2xl border border-white/60">
                <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full flex-shrink-0"></span>
                <span><strong>Hydration Goal:</strong> Maintain 8–10 glasses of mineral-rich water throughout the day</span>
              </li>
            </ul>
          </div>

          {/* Medication */}
          <div className="bg-gradient-to-br from-pink-500/10 via-white/60 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/70 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center">
                  <FaPills />
                </div>
                Medication Adherence
              </h3>
              <span className="text-xs font-semibold text-pink-600 bg-pink-50 px-2.5 py-1 rounded-full border border-pink-100">
                Today's Doses
              </span>
            </div>

            {healthData.medications && healthData.medications.length > 0 ? (
              <ul className="space-y-3">
                {healthData.medications.map((med, index) => (
                  <li
                    key={index}
                    className="flex items-center justify-between p-3 rounded-2xl bg-white/60 border border-white/70 text-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      <FaCheckCircle className={med.taken ? "text-emerald-500" : "text-gray-300"} />
                      <span className="font-semibold text-gray-800">
                        {med.name || "Medication"}
                      </span>
                    </div>

                    <span
                      className={`text-xs px-3 py-1 rounded-full font-bold shadow-sm ${
                        med.taken
                          ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                          : "bg-amber-100 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {med.taken ? "✓ Taken" : "Pending"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center py-8 bg-white/40 rounded-2xl border border-dashed border-pink-200">
                <FaSmile className="text-3xl text-pink-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-gray-700">No active prescriptions due right now</p>
                <p className="text-xs text-gray-500 mt-1">Check back later or view prescriptions page</p>
              </div>
            )}
          </div>
        </div>

        {/* HEALTH STATUS SUMMARY */}
        <div className="bg-gradient-to-br from-pink-500/10 via-white/60 to-purple-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/70 shadow-lg mb-6">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-4">
            <FaHeartbeat className="text-pink-500" />
            Clinical Telemetry Summary
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/60 backdrop-blur-md rounded-2xl p-4 text-center border border-white/80 shadow-sm hover:-translate-y-1 transition-all">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Blood Pressure
              </p>
              <p className="text-xl font-extrabold text-gray-800 mt-1">
                {healthData.bloodPressure || "120/80"}
              </p>
              <span className="text-[10px] text-emerald-600 font-bold">Normotensive</span>
            </div>

            <div className="bg-white/60 backdrop-blur-md rounded-2xl p-4 text-center border border-white/80 shadow-sm hover:-translate-y-1 transition-all">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Maternal Weight
              </p>
              <p className="text-xl font-extrabold text-gray-800 mt-1">
                {healthData.weight || 68} kg
              </p>
              <span className="text-[10px] text-sky-600 font-bold">Optimal Track</span>
            </div>

            <div className="bg-white/60 backdrop-blur-md rounded-2xl p-4 text-center border border-white/80 shadow-sm hover:-translate-y-1 transition-all">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Active Symptoms
              </p>
              <p className="text-xl font-extrabold text-gray-800 mt-1">
                {healthData.symptoms?.length || 0}
              </p>
              <span className="text-[10px] text-pink-600 font-bold">Logged today</span>
            </div>

            <div className="bg-white/60 backdrop-blur-md rounded-2xl p-4 text-center border border-white/80 shadow-sm hover:-translate-y-1 transition-all">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Prescriptions
              </p>
              <p className="text-xl font-extrabold text-gray-800 mt-1">
                {healthData.medications?.length || 0}
              </p>
              <span className="text-[10px] text-purple-600 font-bold">Active Courses</span>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="mt-8 text-center text-sm text-gray-500 border-t border-pink-100/50 pt-6">
          <p>
            © 2026 GlowCare — Safe Pregnancy, Smart Monitoring 🤰
          </p>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// TYPE STYLES
// ============================================================
const getTypeStyles = (type) => {
  const styles = {
    critical: "border-red-200/80 bg-red-50/70 text-red-900",
    warning: "border-amber-200/80 bg-amber-50/70 text-amber-900",
    success: "border-emerald-200/80 bg-emerald-50/70 text-emerald-900",
    info: "border-sky-200/80 bg-sky-50/70 text-sky-900",
  };

  return styles[type] || styles.info;
};

// ============================================================
// QUICK STAT COMPONENT
// ============================================================
const QuickStat = ({ icon, label, value, color }) => {
  const colorMap = {
    red: "text-red-500 bg-red-50 border-red-100",
    blue: "text-sky-500 bg-sky-50 border-sky-100",
    purple: "text-purple-500 bg-purple-50 border-purple-100",
    green: "text-emerald-500 bg-emerald-50 border-emerald-100",
    orange: "text-amber-500 bg-amber-50 border-amber-100",
    pink: "text-pink-500 bg-pink-50 border-pink-100",
  };

  return (
    <div className="bg-gradient-to-br from-pink-500/10 via-white/60 to-sky-500/10 backdrop-blur-2xl rounded-2xl p-4 shadow-sm border border-white/70 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="flex items-center gap-2.5">
        <div className={`w-9 h-9 rounded-xl ${colorMap[color] || "bg-pink-50 text-pink-500"} border flex items-center justify-center shadow-xs`}>
          <span className="text-base">{icon}</span>
        </div>
        <p className="text-xs font-semibold text-gray-500">{label}</p>
      </div>
      <p className="text-xl font-extrabold text-gray-800 mt-2">{value}</p>
    </div>
  );
};

export default Suggestions;
