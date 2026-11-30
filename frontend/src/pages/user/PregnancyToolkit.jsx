import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { apiUrl } from "../../config/runtime";
import {
  FaBaby,
  FaNotesMedical,
  FaFileMedical,
  FaUser,
  FaCalendarAlt,
  FaWeight,
  FaHeartbeat,
  FaPills,
  FaShieldAlt,
  FaCheckCircle,
  FaClock,
  FaBell,
  FaPlus,
  FaTrash,
  FaEdit,
  FaChartLine,
  FaHeart,
  FaLightbulb,
  FaSpinner,
  FaTint,
  FaStopwatch,
  FaPlay,
  FaPause,
  FaRedo,
  FaCamera,
  FaStop,
} from "react-icons/fa";
import bg from "../../assets/images/bg.png";
import UserSidebar from "../../components/UserSidebar";

const PregnancyToolkit = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [currentWeek, setCurrentWeek] = useState(24);
  const [showWeekSelector, setShowWeekSelector] = useState(false);
  
  // ===== CONTRACTION TIMER =====
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [contractions, setContractions] = useState([]);
  const [contractionDuration, setContractionDuration] = useState(0);
  const [intervalId, setIntervalId] = useState(null);

  // ===== HEART RATE MONITOR - Camera Based =====
  const [heartRate, setHeartRate] = useState(0);
  const [isMonitoringHeart, setIsMonitoringHeart] = useState(false);
  const [heartRateHistory, setHeartRateHistory] = useState([]);
  const [heartRateStatus, setHeartRateStatus] = useState("Ready to measure");
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [isStopping, setIsStopping] = useState(false);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const animationFrameRef = useRef(null);
  const valuesRef = useRef([]);
  const peaksRef = useRef([]);
  const lastPeakTimeRef = useRef(0);
  const stopTimeoutRef = useRef(null);

  // ===== WATER INTAKE =====
  const [waterIntake, setWaterIntake] = useState(0);
  const [waterGoal] = useState(10);

  // ===== MEDICINES TRACKER =====
  const [medicines, setMedicines] = useState([
    { id: 1, name: "Prenatal Vitamins", dosage: "1 tablet", time: "8:00 AM", taken: false },
    { id: 2, name: "Iron Supplement", dosage: "1 tablet", time: "2:00 PM", taken: false },
    { id: 3, name: "Calcium + Vitamin D", dosage: "1 tablet", time: "9:00 PM", taken: false },
  ]);
  const [newMedicine, setNewMedicine] = useState({ name: "", dosage: "", time: "" });
  const [showMedicineForm, setShowMedicineForm] = useState(false);

  // ===== REMINDERS =====
  const [reminders, setReminders] = useState([
    { id: 1, text: "Take prenatal vitamins", time: "8:00 AM", done: false },
    { id: 2, text: "Drink 8 glasses of water", time: "Throughout day", done: false },
    { id: 3, text: "Light exercise - 30 mins", time: "6:00 PM", done: false },
  ]);
  const [newReminder, setNewReminder] = useState("");
  const [newReminderTime, setNewReminderTime] = useState("");
  const [editingReminder, setEditingReminder] = useState(null);
  
  // ===== CHECKLIST =====
  const [checklist, setChecklist] = useState([
    { id: 1, text: "Take prenatal vitamins", done: false },
    { id: 2, text: "Check blood pressure", done: false },
    { id: 3, text: "Monitor weight gain", done: true },
    { id: 4, text: "Track fetal movements", done: false },
  ]);
  const [newChecklistItem, setNewChecklistItem] = useState("");
  
  // ===== MOOD =====
  const [mood, setMood] = useState("Happy");
  const [showMoodSelector, setShowMoodSelector] = useState(false);
  const [healthScore, setHealthScore] = useState(85);
  const [isLoading, setIsLoading] = useState(false);
  const [riskLevel, setRiskLevel] = useState("Low");
  const [userWeight, setUserWeight] = useState("68 kg");

  // ===== CALCULATE HEALTH SCORE =====
  const calculateHealthScore = useCallback((risk, score) => {
    let baseScore = 100;
    
    if (risk === "High") {
      baseScore = 100 - (score || 0) * 0.7;
    } else if (risk === "Moderate" || risk === "Medium") {
      baseScore = 100 - (score || 0) * 0.4;
    } else if (risk === "Low") {
      baseScore = 100 - (score || 0) * 0.2;
    }
    
    return Math.min(100, Math.max(0, Math.round(baseScore)));
  }, []);

  // ===== LOAD ALL DATA =====
  const loadAllData = useCallback(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {};
    
    // 1. Load week from localStorage (set by Symptoms page)
    const savedWeek = localStorage.getItem("pregnancyWeek");
    if (savedWeek) {
      const week = parseInt(savedWeek);
      if (week > 0 && week <= 40) {
        setCurrentWeek(week);
      }
    }
    
    // 2. Load risk data
    const riskData = JSON.parse(
      localStorage.getItem(`riskData_${currentUser.email}`)
    ) || JSON.parse(localStorage.getItem("riskData")) || null;

    // 3. Also check riskData vitals for week
    if (riskData?.vitals?.week) {
      const weekFromVitals = parseInt(riskData.vitals.week);
      if (weekFromVitals > 0 && weekFromVitals <= 40) {
        setCurrentWeek(weekFromVitals);
      }
    }

    if (riskData) {
      setRiskLevel(riskData.risk || "Low");
      const score = calculateHealthScore(riskData.risk, riskData.score);
      setHealthScore(score);
      if (riskData.vitals?.weight) {
        setUserWeight(`${riskData.vitals.weight} kg`);
      }
    }

    // 4. Load heart rate
    const hr = Number(localStorage.getItem("heartRate")) || 0;
    if (hr > 0) setHeartRate(hr);
  }, [calculateHealthScore]);

  const refreshPregnancyTiming = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const response = await fetch(apiUrl("/users/me/overview"), { headers: { Authorization: `Bearer ${token}` } });
      const overview = response.ok ? await response.json() : null;
      const week = overview?.pregnancy_timing?.pregnancy_week;
      if (week) {
        setCurrentWeek(week);
        localStorage.setItem("pregnancyWeek", String(week));
      }
    } catch (error) { console.error("Unable to refresh pregnancy timing", error); }
  }, []);

  // ===== GET RISK COLOR =====
  const getRiskColor = (risk) => {
    switch(risk) {
      case "High": return "text-red-500";
      case "Moderate": return "text-orange-500";
      case "Medium": return "text-orange-500";
      case "Low": return "text-green-500";
      default: return "text-green-500";
    }
  };

  const getRiskEmoji = (risk) => {
    switch(risk) {
      case "High": return "🔴";
      case "Moderate": return "🟠";
      case "Medium": return "🟠";
      case "Low": return "🟢";
      default: return "🟢";
    }
  };

  // ===== HEART RATE CAMERA FUNCTIONS =====
  const startHeartRateMonitoring = async () => {
    try {
      setCameraError(null);
      setHeartRateStatus("📸 Starting camera...");
      
      if (streamRef.current) {
        stopHeartRateMonitoring();
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: "environment",
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
        audio: false,
      });
      
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
          setIsCameraReady(true);
          setHeartRateStatus("📸 Camera ready - Place finger on lens");
          showNotification("📸 Camera ready! Place your finger on the lens.");
          processFrames();
        };
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      setCameraError("Camera access denied. Please allow camera access.");
      setHeartRateStatus("❌ Camera access denied");
      showNotification("❌ Please allow camera access in browser settings");
      setIsMonitoringHeart(false);
      setIsCameraReady(false);
    }
  };

  const processFrames = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (!video || !canvas || !isMonitoringHeart) return;
    
    const ctx = canvas.getContext("2d");
    canvas.width = 160;
    canvas.height = 120;
    
    const values = [];
    const peaks = [];
    let lastPeakTime = 0;
    let stableReadings = 0;
    let lastValidBpm = 0;
    
    const processFrame = () => {
      if (!isMonitoringHeart || isStopping) {
        return;
      }
      
      try {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        let total = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          total += data[i];
          count++;
        }
        const avg = total / count;
        
        values.push(avg);
        if (values.length > 100) values.shift();
        
        if (values.length > 20) {
          const current = values[values.length - 1];
          const prev = values[values.length - 2];
          const prevPrev = values[values.length - 3];
          
          const recentAvg = values.slice(-20).reduce((a, b) => a + b, 0) / Math.min(values.length, 20);
          const threshold = recentAvg * 0.05 + 5;
          
          if (current > prev && prev > prevPrev && current > threshold + 10) {
            const now = Date.now();
            const timeSinceLastPeak = now - lastPeakTime;
            
            if (timeSinceLastPeak > 300 && timeSinceLastPeak < 2000) {
              peaks.push(now);
              if (peaks.length > 20) peaks.shift();
              
              if (peaks.length >= 4) {
                const totalTime = peaks[peaks.length - 1] - peaks[0];
                const avgInterval = totalTime / (peaks.length - 1);
                const bpm = Math.round(60000 / avgInterval);
                
                if (bpm >= 40 && bpm <= 200) {
                  if (Math.abs(bpm - lastValidBpm) < 5) {
                    stableReadings++;
                    if (stableReadings >= 3) {
                      setHeartRate(bpm);
                      setHeartRateStatus(`❤️ ${bpm} BPM`);
                      
                      setHeartRateHistory(prev => {
                        const newHistory = [...prev, bpm];
                        if (newHistory.length > 10) newHistory.shift();
                        return newHistory;
                      });
                    }
                  } else {
                    stableReadings = 0;
                    lastValidBpm = bpm;
                  }
                  
                  if (heartRateHistory.length >= 5 && stableReadings >= 3) {
                    setHeartRateStatus(`✅ ${heartRateHistory.length} readings captured`);
                    if (stopTimeoutRef.current) clearTimeout(stopTimeoutRef.current);
                    stopTimeoutRef.current = setTimeout(() => {
                      if (isMonitoringHeart) {
                        stopHeartRateMonitoring();
                        showNotification("✅ Heart rate monitoring complete!");
                      }
                    }, 3000);
                  }
                }
              }
              lastPeakTime = now;
            }
          }
        }
      } catch (e) {
        console.error("Frame processing error:", e);
      }
      
      if (isMonitoringHeart && !isStopping) {
        animationFrameRef.current = requestAnimationFrame(processFrame);
      }
    };
    
    if (isMonitoringHeart && !isStopping) {
      animationFrameRef.current = requestAnimationFrame(processFrame);
    }
  };

  const toggleHeartMonitor = async () => {
    if (isMonitoringHeart) {
      stopHeartRateMonitoring();
    } else {
      setIsMonitoringHeart(true);
      setHeartRate(0);
      setHeartRateHistory([]);
      setHeartRateStatus("Starting...");
      setCameraError(null);
      await startHeartRateMonitoring();
    }
  };

  const stopHeartRateMonitoring = () => {
    setIsStopping(true);
    setHeartRateStatus("⏹️ Stopping...");
    
    if (stopTimeoutRef.current) {
      clearTimeout(stopTimeoutRef.current);
      stopTimeoutRef.current = null;
    }
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    
    if (streamRef.current) {
      try {
        streamRef.current.getTracks().forEach(track => {
          track.stop();
          track.enabled = false;
        });
        streamRef.current = null;
      } catch (e) {
        console.error("Error stopping stream:", e);
      }
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current.onloadedmetadata = null;
    }
    
    setIsMonitoringHeart(false);
    setIsCameraReady(false);
    setIsStopping(false);
    setCameraError(null);
    valuesRef.current = [];
    peaksRef.current = [];
    lastPeakTimeRef.current = 0;
    
    setHeartRateStatus("⏹️ Monitoring stopped");
    showNotification("Heart rate monitoring stopped ⏹️");
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (stopTimeoutRef.current) {
        clearTimeout(stopTimeoutRef.current);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (streamRef.current) {
        try {
          streamRef.current.getTracks().forEach(track => {
            track.stop();
            track.enabled = false;
          });
        } catch (e) {
          console.error("Cleanup error:", e);
        }
      }
    };
  }, []);

  // ===== CONTRACTION TIMER FUNCTIONS =====
  const startTimer = () => {
    setIsTimerRunning(true);
    const id = setInterval(() => {
      setTimerSeconds(prev => prev + 1);
    }, 1000);
    setIntervalId(id);
  };

  const stopTimer = () => {
    setIsTimerRunning(false);
    if (intervalId) {
      clearInterval(intervalId);
      setIntervalId(null);
    }
    const duration = timerSeconds;
    setContractionDuration(duration);
    setContractions([...contractions, { 
      id: Date.now(), 
      duration: duration, 
      time: new Date().toLocaleTimeString(),
      date: new Date().toLocaleDateString()
    }]);
    setTimerSeconds(0);
    showNotification(`Contraction recorded: ${duration} seconds ⏱️`);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    if (intervalId) {
      clearInterval(intervalId);
      setIntervalId(null);
    }
    setTimerSeconds(0);
  };

  const deleteContraction = (id) => {
    if (window.confirm("Delete this contraction record?")) {
      setContractions(contractions.filter(c => c.id !== id));
      showNotification("Contraction record deleted 🗑️");
    }
  };

  // ===== WATER INTAKE FUNCTIONS =====
  const addWater = () => {
    if (waterIntake < waterGoal) {
      setWaterIntake(prev => prev + 1);
      showNotification(`💧 Water intake: ${waterIntake + 1}/${waterGoal} glasses`);
    } else {
      showNotification("🎉 You've reached your water goal for today!");
    }
  };

  const resetWater = () => {
    if (window.confirm("Reset water intake for today?")) {
      setWaterIntake(0);
      showNotification("Water intake reset 🔄");
    }
  };

  // ===== MEDICINE FUNCTIONS =====
  const addMedicine = () => {
    if (newMedicine.name && newMedicine.dosage && newMedicine.time) {
      setMedicines([
        ...medicines,
        { 
          id: Date.now(), 
          ...newMedicine, 
          taken: false 
        }
      ]);
      setNewMedicine({ name: "", dosage: "", time: "" });
      setShowMedicineForm(false);
      showNotification("Medicine added 💊");
    }
  };

  const toggleMedicine = (id) => {
    setMedicines(
      medicines.map(m => 
        m.id === id ? { ...m, taken: !m.taken } : m
      )
    );
    const med = medicines.find(m => m.id === id);
    showNotification(med?.taken ? `Medication marked as not taken ❌` : `💊 ${med?.name} taken!`);
  };

  const deleteMedicine = (id) => {
    if (window.confirm("Delete this medicine?")) {
      setMedicines(medicines.filter(m => m.id !== id));
      showNotification("Medicine deleted 🗑️");
    }
  };

  // ===== REMINDER FUNCTIONS =====
  const addReminder = () => {
    if (newReminder.trim()) {
      setIsLoading(true);
      setTimeout(() => {
        setReminders([
          ...reminders,
          {
            id: Date.now(),
            text: newReminder,
            time: newReminderTime || "Custom",
            done: false,
          },
        ]);
        setNewReminder("");
        setNewReminderTime("");
        setIsLoading(false);
        showNotification("Reminder added successfully! ✅");
      }, 500);
    }
  };

  const toggleReminder = (id) => {
    setReminders(
      reminders.map((r) =>
        r.id === id ? { ...r, done: !r.done } : r
      )
    );
    const reminder = reminders.find(r => r.id === id);
    showNotification(reminder?.done ? `Marked as incomplete ❌` : `Completed! 🎉`);
  };

  const deleteReminder = (id) => {
    if (window.confirm("Delete this reminder?")) {
      setReminders(reminders.filter((r) => r.id !== id));
      showNotification("Reminder deleted 🗑️");
    }
  };

  const editReminder = (id) => {
    const reminder = reminders.find(r => r.id === id);
    if (reminder) {
      setEditingReminder(reminder);
      setNewReminder(reminder.text);
      setNewReminderTime(reminder.time);
    }
  };

  const saveEditReminder = () => {
    if (editingReminder && newReminder.trim()) {
      setReminders(
        reminders.map((r) =>
          r.id === editingReminder.id
            ? { ...r, text: newReminder, time: newReminderTime || "Custom" }
            : r
        )
      );
      setEditingReminder(null);
      setNewReminder("");
      setNewReminderTime("");
      showNotification("Reminder updated! ✅");
    }
  };

  // ===== CHECKLIST FUNCTIONS =====
  const addChecklistItem = () => {
    if (newChecklistItem.trim()) {
      setChecklist([
        ...checklist,
        { id: Date.now(), text: newChecklistItem, done: false },
      ]);
      setNewChecklistItem("");
      showNotification("Checklist item added! ✅");
    }
  };

  const toggleChecklist = (id) => {
    setChecklist(
      checklist.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    );
    const item = checklist.find(i => i.id === id);
    showNotification(item?.done ? `Marked as incomplete ❌` : `Completed! 🎉`);
  };

  const deleteChecklistItem = (id) => {
    if (window.confirm("Delete this item?")) {
      setChecklist(checklist.filter((item) => item.id !== id));
      showNotification("Item deleted 🗑️");
    }
  };

  // ===== WEEK FUNCTIONS =====
  const updateWeek = (week) => {
    setCurrentWeek(week);
    setShowWeekSelector(false);
    // Save week to localStorage so other pages can access it
    localStorage.setItem("pregnancyWeek", week.toString());
    showNotification(`Updated to week ${week} 📅`);
    
    // Recalculate health score
    const newScore = Math.min(95, Math.max(70, 85 + (week - 24) * 0.5));
    let adjustedScore = newScore;
    if (riskLevel === "High") adjustedScore = newScore - 15;
    else if (riskLevel === "Moderate") adjustedScore = newScore - 8;
    setHealthScore(Math.min(100, Math.max(0, Math.round(adjustedScore))));
  };

  // ===== MOOD FUNCTIONS =====
  const setMoodValue = (value) => {
    setMood(value);
    setShowMoodSelector(false);
    showNotification(`Mood updated: ${value} ${getMoodEmoji(value)}`);
  };

  const getMoodEmoji = (mood) => {
    const emojis = { Happy: "😊", Calm: "😌", Tired: "😴", Anxious: "😰", Excited: "🤩", Relaxed: "🧘" };
    return emojis[mood] || "😊";
  };

  // ===== NOTIFICATION SYSTEM =====
  const [notification, setNotification] = useState(null);
  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  // ===== GET TRIMESTER =====
  const getTrimester = () => {
    if (currentWeek <= 12) return { name: "First", color: "green", emoji: "🌱" };
    if (currentWeek <= 26) return { name: "Second", color: "blue", emoji: "🌿" };
    return { name: "Third", color: "purple", emoji: "🌸" };
  };

  const trimester = getTrimester();

  // ===== CLEANUP =====
  useEffect(() => {
    return () => {
      if (intervalId) clearInterval(intervalId);
      if (stopTimeoutRef.current) clearTimeout(stopTimeoutRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (streamRef.current) {
        try {
          streamRef.current.getTracks().forEach(track => {
            track.stop();
            track.enabled = false;
          });
        } catch (e) {}
      }
    };
  }, [intervalId]);

  // ===== SAVE TO LOCAL STORAGE =====
  useEffect(() => {
    localStorage.setItem("waterIntake", waterIntake.toString());
    localStorage.setItem("medications", JSON.stringify(medicines));
    localStorage.setItem("contractions", JSON.stringify(contractions));
  }, [waterIntake, medicines, contractions]);

  // ===== LOAD DATA ON MOUNT & AUTO-REFRESH =====
  useEffect(() => {
    loadAllData();
    refreshPregnancyTiming();
    
    const interval = setInterval(() => { loadAllData(); refreshPregnancyTiming(); }, 60000);
    window.addEventListener("pregnancyTimingUpdated", refreshPregnancyTiming);
    return () => { clearInterval(interval); window.removeEventListener("pregnancyTimingUpdated", refreshPregnancyTiming); };
  }, [loadAllData, refreshPregnancyTiming]);

  return (
    <div
      className="relative min-h-screen bg-cover bg-center flex"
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

      {/* Hidden video and canvas */}
      <video ref={videoRef} className="hidden" playsInline />
      <canvas ref={canvasRef} className="hidden" />

      <UserSidebar />

      {/* MAIN CONTENT */}
      <div className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 xl:px-10 pt-20 lg:pt-6 pb-12 lg:ml-64 min-h-screen overflow-y-auto max-w-[1600px]">
        {/* Top Bar */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6 sticky top-0 bg-white/40 backdrop-blur-md py-3 px-5 rounded-2xl border border-white/60 shadow-sm z-20">
          <div className="relative">
            <h2 className="text-2xl font-extrabold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent flex items-center gap-2">
              <FaBaby className="text-pink-500 animate-bounce" />
              Pregnancy Toolkit
              <span className="text-xs font-bold text-pink-600 bg-pink-100/80 px-3 py-1 rounded-full border border-pink-200">
                Week {currentWeek} {trimester.emoji}
              </span>
            </h2>
          </div>
          <div className="flex items-center gap-3 bg-gradient-to-r from-pink-500/10 via-white/70 to-sky-500/10 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-white/80">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-sky-400 flex items-center justify-center text-white font-bold text-xs shadow-md shadow-pink-200">
              M
            </div>
            <span className="text-xs font-bold text-gray-700">Mom</span>
            <div className="w-px h-4 bg-pink-200"></div>
            <span className="text-xs font-medium text-gray-500">{trimester.name} Trimester</span>
          </div>
        </div>

        {/* Quick Stats - DYNAMIC */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <QuickStat 
            icon={<FaHeartbeat />} 
            label="Heart Rate" 
            value={heartRate > 0 ? `${heartRate} bpm` : "—"} 
            color="pink" 
          />
          <QuickStat 
            icon={<FaWeight />} 
            label="Weight" 
            value={userWeight || "68 kg"} 
            color="sky" 
          />
          <QuickStat 
            icon={<FaCalendarAlt />} 
            label="Gestational Age" 
            value={`${currentWeek} Weeks`} 
            color="purple" 
          />
          <QuickStat 
            icon={<FaHeart />} 
            label="Risk Level" 
            value={riskLevel || "Low"} 
            color={riskLevel === "High" ? "red" : riskLevel === "Moderate" ? "orange" : "green"} 
          />
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6 bg-gradient-to-r from-pink-500/10 via-white/70 to-sky-500/10 backdrop-blur-md p-2 rounded-2xl border border-white/70 shadow-sm">
          <TabButton label="Overview" icon={<FaBaby />} active={activeTab === "overview"} onClick={() => setActiveTab("overview")} />
          <TabButton label="Contractions" icon={<FaStopwatch />} active={activeTab === "contractions"} onClick={() => setActiveTab("contractions")} />
          <TabButton label="Heart Rate" icon={<FaHeartbeat />} active={activeTab === "heartrate"} onClick={() => setActiveTab("heartrate")} />
          <TabButton label="Hydration" icon={<FaTint />} active={activeTab === "water"} onClick={() => setActiveTab("water")} />
          <TabButton label="Medicines" icon={<FaPills />} active={activeTab === "medicines"} onClick={() => setActiveTab("medicines")} />
          <TabButton label="Reminders" icon={<FaBell />} active={activeTab === "reminders"} onClick={() => setActiveTab("reminders")} />
          <TabButton label="Checklist" icon={<FaCheckCircle />} active={activeTab === "checklist"} onClick={() => setActiveTab("checklist")} />
        </div>

        {/* Tab Content */}
        <div className="space-y-6 pb-6">
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <>
              <div className="bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 shadow-[0_8px_32px_rgba(244,114,182,0.06)] border border-white/70">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <FaCalendarAlt className="text-pink-500" />
                    Week {currentWeek} Overview & Development
                  </h3>
                  <div className="flex items-center gap-2 bg-white/70 px-3 py-1 rounded-full border border-pink-100">
                    <span className="text-xs text-gray-500">Risk Level:</span>
                    <span className={`text-xs font-bold ${getRiskColor(riskLevel)}`}>
                      {getRiskEmoji(riskLevel)} {riskLevel}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white/60 backdrop-blur-md rounded-2xl p-4 border border-white/80 shadow-xs">
                    <p className="text-xs text-gray-500 font-medium">Trimester Status</p>
                    <p className="text-lg font-bold text-gray-800 mt-0.5">{trimester.name} {trimester.emoji}</p>
                    <p className="text-xs text-pink-600 font-semibold mt-1">Week {currentWeek} of 40</p>
                  </div>
                  <div className="bg-white/60 backdrop-blur-md rounded-2xl p-4 border border-white/80 shadow-xs">
                    <p className="text-xs text-gray-500 font-medium">Health Vitality Score</p>
                    <p className="text-lg font-bold text-gray-800 mt-0.5">{healthScore}%</p>
                    <div className="w-full bg-gray-200/80 rounded-full h-2 mt-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-1000 ${
                          healthScore >= 80 ? "bg-gradient-to-r from-emerald-400 to-green-500" :
                          healthScore >= 60 ? "bg-gradient-to-r from-amber-400 to-yellow-500" :
                          "bg-gradient-to-r from-rose-400 to-red-500"
                        }`}
                        style={{ width: `${healthScore}%` }}
                      />
                    </div>
                  </div>
                  <div 
                    onClick={() => setShowMoodSelector(prev => !prev)} 
                    className="bg-white/60 backdrop-blur-md rounded-2xl p-4 border border-white/80 shadow-xs cursor-pointer hover:bg-white/80 hover:shadow-md transition-all relative"
                  >
                    <p className="text-xs text-gray-500 font-medium">Daily Mood Reflection</p>
                    <p className="text-lg font-bold text-gray-800 mt-0.5">{getMoodEmoji(mood)} {mood}</p>
                    <p className="text-xs text-purple-600 font-semibold mt-1">Tap to change mood</p>
                    {showMoodSelector && (
                      <div className="absolute top-full left-0 mt-2 z-30 bg-white/95 backdrop-blur-xl shadow-xl rounded-2xl p-3 border border-purple-100 flex gap-2 flex-wrap">
                        {["Happy", "Calm", "Tired", "Anxious", "Excited", "Relaxed"].map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMoodValue(m);
                            }}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-purple-50 hover:bg-purple-100 text-purple-700 transition-colors"
                          >
                            {getMoodEmoji(m)} {m}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Weekly AI Insight Card */}
              <div className="relative overflow-hidden bg-gradient-to-r from-pink-500/90 via-pink-400/90 to-sky-400/90 backdrop-blur-xl rounded-3xl p-6 text-white shadow-xl shadow-pink-500/15 border border-white/30">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center flex-shrink-0 shadow-inner">
                    <FaLightbulb className="text-2xl text-white" />
                  </div>
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/25 text-xs font-semibold uppercase tracking-wider">Weekly Maternal Tip</span>
                    <h4 className="font-bold text-xl mt-1">Baby's Sensory Milestones</h4>
                    <p className="text-white/95 text-sm mt-1 leading-relaxed">
                      At week {currentWeek}, your baby is reacting to sounds and voices. Talk, sing, and stay well hydrated with at least 8-10 glasses of water. Remember to track resting kick counts! 💕
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Launchpad Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button onClick={() => setActiveTab("contractions")} className="bg-gradient-to-br from-pink-500/10 via-white/70 to-sky-500/10 backdrop-blur-2xl p-4 rounded-2xl shadow-sm border border-white/70 hover:shadow-xl transition-all hover:-translate-y-1 text-center">
                  <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-500 flex items-center justify-center mx-auto mb-2 text-xl border border-pink-100">
                    <FaStopwatch />
                  </div>
                  <p className="text-sm font-bold text-gray-800">Contraction Timer</p>
                  <p className="text-xs text-gray-500">Track intervals</p>
                </button>
                <button onClick={() => setActiveTab("heartrate")} className="bg-gradient-to-br from-pink-500/10 via-white/70 to-sky-500/10 backdrop-blur-2xl p-4 rounded-2xl shadow-sm border border-white/70 hover:shadow-xl transition-all hover:-translate-y-1 text-center">
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-2 text-xl border border-red-100">
                    <FaHeartbeat />
                  </div>
                  <p className="text-sm font-bold text-gray-800">Heart Rate Cam</p>
                  <p className="text-xs text-gray-500">Instant BPM check</p>
                </button>
                <button onClick={() => setActiveTab("water")} className="bg-gradient-to-br from-pink-500/10 via-white/70 to-sky-500/10 backdrop-blur-2xl p-4 rounded-2xl shadow-sm border border-white/70 hover:shadow-xl transition-all hover:-translate-y-1 text-center">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center mx-auto mb-2 text-xl border border-sky-100">
                    <FaTint />
                  </div>
                  <p className="text-sm font-bold text-gray-800">Water Hydration</p>
                  <p className="text-xs text-gray-500">Daily intake tracker</p>
                </button>
                <button onClick={() => setActiveTab("checklist")} className="bg-gradient-to-br from-pink-500/10 via-white/70 to-sky-500/10 backdrop-blur-2xl p-4 rounded-2xl shadow-sm border border-white/70 hover:shadow-xl transition-all hover:-translate-y-1 text-center">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-500 flex items-center justify-center mx-auto mb-2 text-xl border border-purple-100">
                    <FaCheckCircle />
                  </div>
                  <p className="text-sm font-bold text-gray-800">Wellness Checklist</p>
                  <p className="text-xs text-gray-500">Daily routines</p>
                </button>
              </div>
            </>
          )}

          {/* CONTRACTIONS TAB */}
          {activeTab === "contractions" && (
            <div className="bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 shadow-sm border border-white/70">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <FaStopwatch className="text-pink-500" />
                Contraction Frequency & Duration Timer
              </h3>
              
              <div className="text-center mb-8">
                {/* Glowing stopwatch dial */}
                <div className="relative w-52 h-52 mx-auto mb-6 flex items-center justify-center">
                  <div className={`absolute inset-0 rounded-full border-4 ${
                    isTimerRunning ? "border-pink-500 animate-ping opacity-30" : "border-pink-200"
                  }`}></div>
                  <div className="w-48 h-48 rounded-full bg-gradient-to-br from-pink-500/10 via-white/80 to-sky-500/10 backdrop-blur-xl border border-white/80 shadow-lg flex flex-col items-center justify-center">
                    <span className="text-xs font-bold uppercase tracking-widest text-pink-500 mb-1">Duration</span>
                    <span className="text-4xl font-extrabold text-gray-800 font-mono tracking-wider">
                      {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
                    </span>
                    <span className="text-[11px] text-gray-400 mt-1">mm:ss</span>
                  </div>
                </div>

                <div className="flex justify-center gap-4">
                  {!isTimerRunning ? (
                    <button onClick={startTimer} className="bg-gradient-to-r from-emerald-500 to-green-500 text-white px-8 py-3 rounded-2xl font-bold hover:scale-105 shadow-md shadow-emerald-200 transition-all flex items-center gap-2">
                      <FaPlay /> Start Contraction
                    </button>
                  ) : (
                    <button onClick={stopTimer} className="bg-gradient-to-r from-rose-500 to-pink-500 text-white px-8 py-3 rounded-2xl font-bold hover:scale-105 shadow-md shadow-pink-200 transition-all flex items-center gap-2">
                      <FaPause /> Stop & Record
                    </button>
                  )}
                  <button onClick={resetTimer} className="bg-white/80 text-gray-700 px-6 py-3 rounded-2xl font-semibold hover:bg-white border border-gray-200 transition-all flex items-center gap-2">
                    <FaRedo /> Reset
                  </button>
                </div>
              </div>

              {contractionDuration > 0 && (
                <div className="bg-pink-50/70 border border-pink-100 rounded-2xl p-4 mb-4 text-center">
                  <p className="text-gray-700 font-medium">Last recorded contraction duration: <span className="font-extrabold text-pink-600">{contractionDuration} seconds</span></p>
                </div>
              )}

              <div className="mt-6">
                <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <span>Logged Contractions</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-pink-100 text-pink-600">{contractions.length}</span>
                </h4>
                {contractions.length === 0 ? (
                  <p className="text-center text-gray-400 py-6 bg-white/40 rounded-2xl border border-dashed border-pink-100">No contractions recorded yet. Press Start when you feel a wave.</p>
                ) : (
                  <div className="space-y-2.5 max-h-60 overflow-y-auto">
                    {contractions.slice().reverse().map((c) => (
                      <div key={c.id} className="flex justify-between items-center bg-white/60 backdrop-blur-md p-3.5 rounded-2xl border border-white/70">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-xl bg-pink-50 text-pink-500 font-extrabold text-xs flex items-center justify-center border border-pink-100">{c.duration}s</span>
                          <div>
                            <span className="text-sm font-bold text-gray-800">{c.time}</span>
                            <span className="text-xs text-gray-400 ml-2">{c.date}</span>
                          </div>
                        </div>
                        <button onClick={() => deleteContraction(c.id)} className="text-red-400 hover:text-red-600 p-2 transition-colors">
                          <FaTrash />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* HEART RATE TAB */}
          {activeTab === "heartrate" && (
            <div className="bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 shadow-sm border border-white/70">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <FaHeartbeat className="text-red-500" />
                Optical Camera Heart Rate Sensor
              </h3>
              
              <div className="text-center mb-6">
                <div className="text-6xl font-extrabold text-red-500 mb-1 tracking-tight font-mono">
                  {heartRate > 0 ? heartRate : "—"}
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Beats Per Minute (BPM)</p>
                <p className="text-sm font-medium text-gray-600 mt-2">{heartRateStatus}</p>
                {cameraError && (
                  <p className="text-sm font-semibold text-red-500 mt-2">{cameraError}</p>
                )}
                {isMonitoringHeart && heartRateHistory.length > 0 && (
                  <p className="text-xs font-bold text-emerald-600 mt-1">
                    📊 {heartRateHistory.length} readings captured
                  </p>
                )}
              </div>

              {isMonitoringHeart && (
                <div className="bg-gray-900/90 backdrop-blur-xl rounded-3xl p-6 mb-4 text-center border border-white/20">
                  <FaCamera className="text-4xl text-pink-400 mb-3 animate-pulse mx-auto" />
                  <p className="text-sm font-bold text-white">📸 {isCameraReady ? "Optical Camera Active" : "Initializing camera sensor..."}</p>
                  <p className="text-xs text-gray-300 mt-1">Place index fingertip gently over lens & hold steady for 10-15s</p>
                  <p className="text-xs font-semibold text-emerald-400 mt-2">
                    {heartRate > 0 ? `❤️ ${heartRate} BPM detected` : "Searching for pulse rhythm..."}
                  </p>
                  {heartRateHistory.length > 0 && (
                    <p className="text-xs text-sky-400 mt-1">
                      Auto-stabilizing reading...
                    </p>
                  )}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={toggleHeartMonitor}
                  className={`flex-1 py-3.5 rounded-2xl font-bold transition-all shadow-md ${
                    isMonitoringHeart
                      ? "bg-rose-500 text-white hover:bg-rose-600 shadow-rose-200"
                      : "bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white hover:scale-105 shadow-pink-200"
                  }`}
                >
                  {isMonitoringHeart ? (
                    <>
                      <FaStop className="inline mr-2" /> Stop Sensor
                    </>
                  ) : (
                    <>
                      <FaCamera className="inline mr-2" /> Start Optical Heart Rate Check
                    </>
                  )}
                </button>
              </div>

              <div className="mt-4 text-xs text-gray-600 bg-sky-50/70 border border-sky-100 p-3.5 rounded-2xl">
                <p className="flex items-center gap-2">💡 <span>Place your index fingertip gently over the camera lens. Keep still for 10-15 seconds while the optical pulse detection stabilizes.</span></p>
              </div>

              {heartRateHistory.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-bold text-gray-800 mb-3">Heart Rate History</h4>
                  <div className="flex gap-2.5 flex-wrap">
                    {heartRateHistory.map((rate, index) => (
                      <div key={index} className="bg-white/70 border border-white/80 px-4 py-2 rounded-2xl text-center shadow-xs">
                        <div className="text-base font-extrabold text-pink-600">{rate} <span className="text-xs font-normal text-gray-400">bpm</span></div>
                        <div className="text-[10px] text-gray-400">Reading {index + 1}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* WATER TAB */}
          {activeTab === "water" && (
            <div className="bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 shadow-sm border border-white/70">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <FaTint className="text-sky-500" />
                Maternal Hydration Tracker
              </h3>
              
              <div className="text-center mb-6">
                <div className="text-6xl font-extrabold text-sky-500 mb-1 font-mono">{waterIntake}</div>
                <p className="text-sm font-medium text-gray-500">out of {waterGoal} recommended glasses (2.5L)</p>
                <div className="w-full bg-sky-100/70 rounded-full h-4 mt-4 overflow-hidden p-0.5 border border-sky-200">
                  <div 
                    className="bg-gradient-to-r from-sky-400 to-sky-600 h-full rounded-full transition-all duration-500 shadow-sm" 
                    style={{ width: `${Math.min(100, (waterIntake / waterGoal) * 100)}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex gap-4">
                <button onClick={addWater} className="flex-1 bg-gradient-to-r from-sky-400 to-sky-600 text-white py-3.5 rounded-2xl font-bold hover:scale-105 shadow-md shadow-sky-200 transition-all flex items-center justify-center gap-2">
                  <FaTint /> Log 1 Glass of Water
                </button>
                <button onClick={resetWater} className="bg-white/80 text-gray-700 px-6 py-3.5 rounded-2xl font-semibold hover:bg-white border border-gray-200 transition-all">
                  Reset
                </button>
              </div>
            </div>
          )}

          {/* MEDICINES TAB */}
          {activeTab === "medicines" && (
            <div className="bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 shadow-sm border border-white/70">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <FaPills className="text-purple-500" />
                  Medicines & Vitamins Tracker
                </h3>
                <button
                  onClick={() => setShowMedicineForm(!showMedicineForm)}
                  className="bg-gradient-to-r from-pink-500 to-sky-400 text-white px-4 py-2 rounded-2xl text-xs font-bold hover:scale-105 shadow-sm transition-all flex items-center gap-2"
                >
                  <FaPlus /> Add Medicine
                </button>
              </div>

              {showMedicineForm && (
                <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl mb-4 border border-pink-100">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Medicine name"
                      value={newMedicine.name}
                      onChange={(e) => setNewMedicine({...newMedicine, name: e.target.value})}
                      className="rounded-xl border border-pink-100 bg-white px-4 py-2 text-sm outline-none focus:border-pink-400"
                    />
                    <input
                      type="text"
                      placeholder="Dosage (e.g. 1 tab)"
                      value={newMedicine.dosage}
                      onChange={(e) => setNewMedicine({...newMedicine, dosage: e.target.value})}
                      className="rounded-xl border border-pink-100 bg-white px-4 py-2 text-sm outline-none focus:border-pink-400"
                    />
                    <input
                      type="text"
                      placeholder="Time (e.g. 8:00 AM)"
                      value={newMedicine.time}
                      onChange={(e) => setNewMedicine({...newMedicine, time: e.target.value})}
                      className="rounded-xl border border-pink-100 bg-white px-4 py-2 text-sm outline-none focus:border-pink-400"
                    />
                  </div>
                  <button onClick={addMedicine} className="mt-3 bg-gradient-to-r from-pink-500 to-sky-400 text-white px-6 py-2 rounded-xl text-xs font-bold hover:opacity-90 transition-all">
                    Save Medicine
                  </button>
                </div>
              )}

              <div className="space-y-3">
                {medicines.map((med) => (
                  <div key={med.id} className={`flex items-center gap-4 p-4 rounded-2xl transition-all border ${med.taken ? "bg-emerald-50/70 border-emerald-200" : "bg-white/60 border-white/80"}`}>
                    <button onClick={() => toggleMedicine(med.id)} className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${med.taken ? "bg-emerald-500 border-emerald-500 text-white" : "border-gray-300 hover:border-pink-500"}`}>
                      {med.taken && <FaCheckCircle className="text-white text-xs" />}
                    </button>
                    <div className="flex-1">
                      <p className={`font-bold text-sm ${med.taken ? "text-gray-400 line-through" : "text-gray-800"}`}>{med.name}</p>
                      <div className="flex gap-3 text-xs text-gray-500 mt-0.5">
                        <span>💊 {med.dosage}</span>
                        <span>⏰ {med.time}</span>
                      </div>
                    </div>
                    <button onClick={() => deleteMedicine(med.id)} className="text-red-400 hover:text-red-600 transition-colors p-2">
                      <FaTrash className="text-xs" />
                    </button>
                  </div>
                ))}
                {medicines.length === 0 && (
                  <p className="text-center text-gray-400 py-6 bg-white/40 rounded-2xl border border-dashed border-pink-100">No medicines added yet</p>
                )}
              </div>
            </div>
          )}

          {/* REMINDERS TAB */}
          {activeTab === "reminders" && (
            <div className="bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 shadow-sm border border-white/70">
              <div className="flex flex-wrap gap-3 mb-6">
                <input type="text" value={newReminder} onChange={(e) => setNewReminder(e.target.value)} placeholder={editingReminder ? "Edit reminder..." : "Add reminder..."} className="flex-1 min-w-[200px] rounded-2xl border border-pink-100 bg-white/90 px-4 py-3 outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 text-sm transition-all" />
                <input type="text" value={newReminderTime} onChange={(e) => setNewReminderTime(e.target.value)} placeholder="Time" className="w-36 rounded-2xl border border-pink-100 bg-white/90 px-4 py-3 outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 text-sm transition-all" />
                {editingReminder ? (
                  <button onClick={saveEditReminder} className="bg-gradient-to-r from-emerald-500 to-green-500 text-white px-6 py-3 rounded-2xl font-bold text-xs hover:scale-105 transition-all flex items-center gap-2">
                    <FaEdit /> Save
                  </button>
                ) : (
                  <button onClick={addReminder} disabled={isLoading} className="bg-gradient-to-r from-pink-500 to-sky-400 text-white px-6 py-3 rounded-2xl font-bold text-xs hover:scale-105 transition-all flex items-center gap-2 disabled:opacity-50 shadow-md shadow-pink-200">
                    {isLoading ? <FaSpinner className="animate-spin" /> : <FaPlus />}
                    {isLoading ? "Adding..." : "Add"}
                  </button>
                )}
              </div>
              <div className="space-y-3">
                {reminders.map((reminder) => (
                  <div key={reminder.id} className={`flex items-center gap-4 p-4 rounded-2xl transition-all border ${reminder.done ? "bg-emerald-50/70 border-emerald-200" : "bg-white/60 border-white/80"}`}>
                    <button onClick={() => toggleReminder(reminder.id)} className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${reminder.done ? "bg-emerald-500 border-emerald-500 text-white" : "border-pink-300 hover:border-pink-500"}`}>
                      {reminder.done && <FaCheckCircle className="text-white text-xs" />}
                    </button>
                    <span className={`flex-1 font-bold text-sm ${reminder.done ? "text-gray-400 line-through" : "text-gray-800"}`}>{reminder.text}</span>
                    <span className="text-xs text-gray-500 flex items-center gap-1"><FaClock className="text-pink-400" /> {reminder.time}</span>
                    <button onClick={() => editReminder(reminder.id)} className="text-sky-500 hover:text-sky-700 p-2"><FaEdit className="text-xs" /></button>
                    <button onClick={() => deleteReminder(reminder.id)} className="text-red-400 hover:text-red-600 p-2"><FaTrash className="text-xs" /></button>
                  </div>
                ))}
                {reminders.length === 0 && <p className="text-center text-gray-400 py-8 bg-white/40 rounded-2xl border border-dashed border-pink-100">No reminders yet. Add one above! ✨</p>}
              </div>
            </div>
          )}

          {/* CHECKLIST TAB */}
          {activeTab === "checklist" && (
            <div className="bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 shadow-sm border border-white/70">
              <div className="flex flex-wrap gap-3 mb-6">
                <input type="text" value={newChecklistItem} onChange={(e) => setNewChecklistItem(e.target.value)} placeholder="Add checklist item..." className="flex-1 min-w-[200px] rounded-2xl border border-pink-100 bg-white/90 px-4 py-3 outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 text-sm transition-all" />
                <button onClick={addChecklistItem} className="bg-gradient-to-r from-pink-500 to-sky-400 text-white px-6 py-3 rounded-2xl font-bold text-xs hover:scale-105 transition-all flex items-center gap-2 shadow-md shadow-pink-200"><FaPlus /> Add</button>
              </div>
              <div className="space-y-3">
                {checklist.map((item) => (
                  <div key={item.id} className={`flex items-center gap-3 p-4 rounded-2xl transition-all border ${item.done ? "bg-emerald-50/70 border-emerald-200" : "bg-white/60 border-white/80"}`}>
                    <button onClick={() => toggleChecklist(item.id)} className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${item.done ? "bg-emerald-500 border-emerald-500" : "border-gray-300 hover:border-pink-500"}`}>
                      {item.done && <FaCheckCircle className="text-white text-xs" />}
                    </button>
                    <span className={`flex-1 text-sm font-semibold ${item.done ? "text-gray-400 line-through" : "text-gray-800"}`}>{item.text}</span>
                    <button onClick={() => deleteChecklistItem(item.id)} className="text-red-400 hover:text-red-600 p-2"><FaTrash className="text-xs" /></button>
                  </div>
                ))}
                {checklist.length === 0 && <p className="text-center text-gray-400 py-8 bg-white/40 rounded-2xl border border-dashed border-pink-100">No items yet. Add one above! ✨</p>}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-400 border-t border-pink-100/50 pt-6">
          <p>© 2026 GlowCare — Safe Pregnancy, Smart Monitoring 🤰</p>
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-20 right-4 z-50 bg-white/95 backdrop-blur-2xl rounded-2xl shadow-2xl p-4 px-6 border border-pink-100 animate-slideIn max-w-md">
          <p className="text-gray-800 font-medium">{notification}</p>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(100px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

/* ===== COMPONENTS ===== */

const TabButton = ({ label, icon, active, onClick }) => (
  <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold transition-all duration-300 text-xs ${active ? "bg-gradient-to-r from-pink-500 to-sky-400 text-white shadow-md shadow-pink-200" : "bg-white/60 text-gray-600 hover:bg-white hover:text-gray-900"}`}>
    <span className="text-sm">{icon}</span>
    <span>{label}</span>
  </button>
);

const QuickStat = ({ icon, label, value, color }) => {
  const colorMap = {
    pink: "text-pink-500 bg-pink-50 border-pink-100",
    sky: "text-sky-500 bg-sky-50 border-sky-100",
    purple: "text-purple-500 bg-purple-50 border-purple-100",
    green: "text-emerald-500 bg-emerald-50 border-emerald-100",
    red: "text-rose-500 bg-rose-50 border-rose-100",
    orange: "text-amber-500 bg-amber-50 border-amber-100",
  };

  return (
    <div className="bg-gradient-to-br from-pink-500/10 via-white/70 to-sky-500/10 backdrop-blur-2xl rounded-2xl p-4 shadow-sm border border-white/70 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <div className="flex items-center gap-2.5">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base border shadow-xs ${colorMap[color] || "text-pink-500 bg-pink-50 border-pink-100"}`}>
          {icon}
        </div>
        <p className="text-xs font-semibold text-gray-500">{label}</p>
      </div>
      <p className="text-xl font-extrabold text-gray-800 mt-2">{value}</p>
    </div>
  );
};

export default PregnancyToolkit;
