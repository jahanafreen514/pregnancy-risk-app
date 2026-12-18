import React, { useState, useEffect, Suspense, lazy } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";

import { AnimatePresence } from "framer-motion";

import Navbar from "./components/Navbar";
import DoctorSidebar from "./components/DoctorSidebar";
import FloatingChatbot from "./components/FloatingChatbot";
import "./index.css";

// Public Pages (Lazy Loaded)
const Splash = lazy(() => import("./pages/publicPages/Splash"));
const Home = lazy(() => import("./pages/publicPages/Home"));
const About = lazy(() => import("./pages/publicPages/About"));
const Contact = lazy(() => import("./pages/publicPages/Contact"));

// Auth Pages (Lazy Loaded)
const Login = lazy(() => import("./pages/auth/Login"));
const Register = lazy(() => import("./pages/auth/Register"));
const AdminLogin = lazy(() => import("./pages/auth/AdminLogin"));
const DoctorLogin = lazy(() => import("./pages/auth/DoctorLogin"));
const DoctorRegister = lazy(() => import("./pages/auth/DoctorRegister"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const VerifyEmail = lazy(() => import("./pages/auth/VerifyEmail"));

// User Pages (Lazy Loaded)
const Dashboard = lazy(() => import("./pages/user/Dashboard"));
const PregnancyToolkit = lazy(() => import("./pages/user/PregnancyToolkit"));
const Alerts = lazy(() => import("./pages/user/Alerts"));
const Symptoms = lazy(() => import("./pages/user/Symptoms"));
const Suggestions = lazy(() => import("./pages/user/Suggestions"));
const Prediction = lazy(() => import("./pages/user/Prediction"));
const Profile = lazy(() => import("./pages/user/Profile"));
const EditProfile = lazy(() => import("./pages/user/EditProfile"));
const Reports = lazy(() => import("./pages/user/Reports"));
const Reminders = lazy(() => import("./pages/user/Reminders"));
const Prescriptions = lazy(() => import("./pages/user/Prescriptions"));
const UserSettings = lazy(() => import("./pages/user/UserSettings"));
const DocumentExplainer = lazy(() => import("./pages/user/DocumentExplainer"));
const AIAssistant = lazy(() => import("./pages/user/AIAssistant"));

// Extra Pages (Lazy Loaded)
const Appointment = lazy(() => import("./pages/extra/Appointment"));
const Doctors = lazy(() => import("./pages/extra/Doctors"));
const Starting = lazy(() => import("./pages/extra/Starting"));
const OnlineCall = lazy(() => import("./pages/extra/OnlineCall"));
const Feedback = lazy(() => import("./pages/shared/Feedback"));

// Admin Pages (Lazy Loaded)
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminAlerts = lazy(() => import("./pages/admin/AdminAlerts"));
const AdminFeedback = lazy(() => import("./pages/admin/AdminFeedback"));
const AdminReports = lazy(() => import("./pages/admin/AdminReports"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminDoctors = lazy(() => import("./pages/admin/AdminDoctors"));
const DoctorVerification = lazy(() => import("./pages/admin/DoctorVerification"));
const AdminSystemStatus = lazy(() => import("./pages/admin/AdminSystemStatus"));

// Doctor Pages (Lazy Loaded)
const DoctorDashboard = lazy(() => import("./pages/Doctor/DoctorDashboard"));
const DoctorPatients = lazy(() => import("./pages/Doctor/DoctorPatients"));
const DoctorAppointments = lazy(() => import("./pages/Doctor/DoctorAppointments"));
const DoctorReports = lazy(() => import("./pages/Doctor/DoctorReports"));
const DoctorProfile = lazy(() => import("./pages/Doctor/DoctorProfile"));
const DoctorSettings = lazy(() => import("./pages/Doctor/DoctorSettings"));
const DoctorPrescriptions = lazy(() => import("./pages/Doctor/DoctorPrescriptions"));
const DoctorNotifications = lazy(() => import("./pages/Doctor/DoctorNotifications"));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50/50 via-white to-sky-50/50">
    <div className="relative flex flex-col items-center">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-sky-400 animate-pulse flex items-center justify-center text-white shadow-lg shadow-pink-200/50">
        <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
      </div>
      <p className="mt-3 text-xs font-bold text-slate-500 tracking-wider uppercase">Loading GlowCare...</p>
    </div>
  </div>
);

function RoleRoute({ roles, children }) {
  const user = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!user || !localStorage.getItem("token")) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) {
    const destination = user.role === "admin" ? "/admin-dashboard" : user.role === "doctor" ? "/doctor-dashboard" : "/dashboard";
    return <Navigate to={destination} replace />;
  }
  return children;
}

function AppLayout({ darkMode, setDarkMode }) {

  const location = useLocation();
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  const showDoctorMobileNav = currentUser?.role === "doctor" && location.pathname.startsWith("/doctor-");
  const isUserRole =
    Boolean(currentUser) &&
    Boolean(localStorage.getItem("token")) &&
    (currentUser.role === "user" || currentUser.role === "patient");
  const hideChatbotPaths = [
    "/",
    "/login",
    "/register",
    "/doctor-login",
    "/doctor-register",
    "/admin-login",
    "/forgot-password",
    "/verify-email",
    "/starting",
    "/home",
    "/about",
    "/contact",
  ];
  const showFloatingChatbot =
    isUserRole &&
    !hideChatbotPaths.includes(location.pathname) &&
    !location.pathname.startsWith("/admin") &&
    !location.pathname.startsWith("/doctor-") &&
    !location.pathname.startsWith("/call/");


  const showNavbarPages = [
    "/home",
    "/about",
    "/contact",
  ];


  const showNavbar = showNavbarPages.includes(
    location.pathname
  );


  return (
    <>

      {
        showNavbar && (
          <Navbar
            darkMode={darkMode}
            setDarkMode={setDarkMode}
          />
        )
      }

      {showDoctorMobileNav && <DoctorSidebar />}


      <div className={`min-h-screen bg-white dark:bg-gray-900 transition-all ${showDoctorMobileNav ? "doctor-shell" : ""}`}>


        <AnimatePresence
          mode="wait"
        >
          <Suspense fallback={<PageLoader />}>
            <Routes
              location={location}
              key={location.pathname}
            >



            {/* ================= SPLASH ================= */}

            <Route
              path="/"
              element={<Splash />}
            />



            {/* ================= AUTH ================= */}

            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />

            <Route
              path="/doctor-login"
              element={<DoctorLogin />}
            />

            <Route
              path="/doctor-register"
              element={<DoctorRegister />}
            />


            <Route
              path="/admin-login"
              element={<AdminLogin />}
            />


            <Route
              path="/forgot-password"
              element={<ForgotPassword />}
            />
            <Route path="/verify-email" element={<VerifyEmail />} />





            {/* ================= PUBLIC ================= */}


            <Route
              path="/home"
              element={<Home />}
            />


            <Route
              path="/about"
              element={<About />}
            />


            <Route
              path="/contact"
              element={<Contact />}
            />





            {/* ================= USER ================= */}



            <Route
              path="/dashboard"
              element={<RoleRoute roles={["user", "patient"]}><Dashboard /></RoleRoute>}
            />


            <Route
              path="/toolkit"
              element={<RoleRoute roles={["user", "patient"]}><PregnancyToolkit /></RoleRoute>}
            />


            <Route
              path="/alerts"
              element={<RoleRoute roles={["user", "patient"]}><Alerts /></RoleRoute>}
            />


            <Route
              path="/symptoms"
              element={<RoleRoute roles={["user", "patient"]}><Symptoms /></RoleRoute>}
            />


            <Route
              path="/suggestions"
              element={<RoleRoute roles={["user", "patient"]}><Suggestions /></RoleRoute>}
            />


            <Route
              path="/prediction"
              element={<RoleRoute roles={["user", "patient"]}><Prediction /></RoleRoute>}
            />


            <Route
              path="/reports"
              element={<RoleRoute roles={["user", "patient"]}><Reports /></RoleRoute>}
            />
            <Route path="/reminders" element={<RoleRoute roles={["user", "patient"]}><Reminders /></RoleRoute>} />
            <Route path="/prescriptions" element={<RoleRoute roles={["user", "patient"]}><Prescriptions /></RoleRoute>} />
            <Route path="/document-explainer" element={<RoleRoute roles={["user", "patient"]}><DocumentExplainer /></RoleRoute>} />
            <Route path="/ai-assistant" element={<RoleRoute roles={["user", "patient"]}><AIAssistant /></RoleRoute>} />
            <Route path="/settings" element={<RoleRoute roles={["user", "patient"]}><UserSettings /></RoleRoute>} />


            <Route
              path="/profile"
              element={<RoleRoute roles={["user", "patient", "doctor", "admin"]}><Profile /></RoleRoute>}
            />


            <Route
              path="/profile/edit"
              element={<RoleRoute roles={["user", "patient"]}><EditProfile /></RoleRoute>}
            />


            <Route
              path="/starting"
              element={<Starting />}
            />





            {/* ================= EXTRA ================= */}


            <Route
              path="/appointment"
              element={<RoleRoute roles={["user", "patient"]}><Appointment /></RoleRoute>}
            />


            <Route
              path="/doctors"
              element={<Doctors />}
            />
            <Route path="/call/:appointmentId" element={<RoleRoute roles={["user", "patient", "doctor"]}><OnlineCall /></RoleRoute>} />
            <Route path="/share-feedback" element={<RoleRoute roles={["user", "patient", "doctor"]}><Feedback /></RoleRoute>} />





            {/* ================= DOCTOR ================= */}



            <Route
              path="/doctor-dashboard"
              element={<RoleRoute roles={["doctor"]}><DoctorDashboard /></RoleRoute>}
            />


            <Route
              path="/doctor-patients"
              element={<RoleRoute roles={["doctor"]}><DoctorPatients /></RoleRoute>}
            />


            <Route
              path="/doctor-appointments"
              element={<RoleRoute roles={["doctor"]}><DoctorAppointments /></RoleRoute>}
            />


            <Route
              path="/doctor-reports"
              element={<RoleRoute roles={["doctor"]}><DoctorReports /></RoleRoute>}
            />


            <Route
              path="/doctor-profile"
              element={<RoleRoute roles={["doctor"]}><DoctorProfile /></RoleRoute>}
            />


            <Route
              path="/doctor-settings"
              element={<RoleRoute roles={["doctor"]}><DoctorSettings /></RoleRoute>}
            />


            <Route
              path="/doctor-prescriptions"
              element={<RoleRoute roles={["doctor"]}><DoctorPrescriptions /></RoleRoute>}
            />


            <Route
              path="/doctor-notifications"
              element={<RoleRoute roles={["doctor"]}><DoctorNotifications /></RoleRoute>}
            />





            {/* ================= ADMIN ================= */}



            <Route
              path="/admin-dashboard"
              element={<RoleRoute roles={["admin"]}><AdminDashboard /></RoleRoute>}
            />


            <Route
              path="/admin-users"
              element={<RoleRoute roles={["admin"]}><AdminUsers /></RoleRoute>}
            />


            <Route
              path="/admin-doctors"
              element={<RoleRoute roles={["admin"]}><AdminDoctors /></RoleRoute>}
            />


            <Route
              path="/admin/doctor-verification"
              element={<RoleRoute roles={["admin"]}><DoctorVerification /></RoleRoute>}
            />


            <Route
              path="/admin-alerts"
              element={<RoleRoute roles={["admin"]}><AdminAlerts /></RoleRoute>}
            />


            <Route
              path="/feedback"
              element={<RoleRoute roles={["admin"]}><AdminFeedback /></RoleRoute>}
            />


            <Route
              path="/admin-reports"
              element={<RoleRoute roles={["admin"]}><AdminReports /></RoleRoute>}
            />


            <Route
              path="/admin-settings"
              element={<RoleRoute roles={["admin"]}><AdminSettings /></RoleRoute>}
            />


            <Route
              path="/admin-systemstatus"
              element={<RoleRoute roles={["admin"]}><AdminSystemStatus /></RoleRoute>}
            />



            </Routes>
          </Suspense>
        </AnimatePresence>


      </div>

      {showFloatingChatbot && <FloatingChatbot />}

    </>
  );
}
function App() {

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("theme") === "dark"
  );



  useEffect(() => {

    if (darkMode) {

      document.documentElement.classList.add(
        "dark"
      );
      document.body.classList.add("dark");
      localStorage.setItem("theme", "dark");

    } else {

      document.documentElement.classList.remove(
        "dark"
      );
      document.body.classList.remove("dark");
      localStorage.setItem("theme", "light");

    }

  }, [darkMode]);



  return (

    <BrowserRouter>

      <AppLayout
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

    </BrowserRouter>

  );

}



export default App;
