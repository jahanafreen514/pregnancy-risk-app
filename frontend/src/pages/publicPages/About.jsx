import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaHeartbeat,
  FaBaby,
  FaShieldAlt,
  FaChartLine,
  FaBell,
  FaUserMd,
  FaCalendarAlt,
  FaClipboardList,
  FaRocket,
  FaArrowRight,
  FaRobot,
  FaShieldVirus,
} from "react-icons/fa";
import bg from "../../assets/images/bg.png";
import { apiUrl } from "../../config/runtime";

// React Bits
import GradientText from "../../components/reactbits/GradientText";
import Magnet from "../../components/reactbits/Magnet";

const About = () => {
  const [systemInfo, setSystemInfo] = useState(null);

  useEffect(() => {
    fetch(apiUrl("/contact/about"))
      .then((response) => (response.ok ? response.json() : null))
      .then(setSystemInfo)
      .catch(() => setSystemInfo(null));
  }, []);

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-cover bg-center"
      style={{
        backgroundImage: `url(${bg})`,
      }}
    >
      {/* Background Overlay */}
      <div className="absolute inset-0 bg-white/50 backdrop-blur-[3px]"></div>

      {/* Floating Animated Gradient Blobs */}
      <div className="pointer-events-none absolute top-12 left-8 w-96 h-96 rounded-full bg-pink-400/25 blur-[140px] animate-pulse"></div>
      <div
        className="pointer-events-none absolute bottom-12 right-8 w-[550px] h-[550px] rounded-full bg-sky-400/25 blur-[150px] animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 w-80 h-80 rounded-full bg-purple-400/20 blur-[130px] animate-pulse"
        style={{ animationDelay: "1s" }}
      ></div>

      <div className="relative z-10 w-full max-w-[96%] xl:max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-16">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-pink-400 blur-2xl opacity-60 animate-pulse"></div>
              <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-pink-500 via-purple-500 to-sky-400 flex items-center justify-center shadow-2xl animate-float">
                <FaHeartbeat className="text-white text-3xl animate-pulse" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl sm:text-6xl font-black text-slate-800 tracking-tight">
            About{" "}
            <GradientText colors={["#ec4899", "#a855f7", "#38bdf8"]}>
              GlowCare
            </GradientText>
          </h1>
          <p className="text-slate-600 text-lg sm:text-xl mt-3 max-w-2xl mx-auto font-medium">
            Revolutionizing Maternal Healthcare with ML-Powered Insights
          </p>
        </div>

        {/* Main Content Space */}
        <div className="space-y-7 sm:space-y-9">
          {/* Mission Section – Pure Glassmorphism */}
          <div className="bg-white/35 backdrop-blur-3xl rounded-[36px] p-8 sm:p-12 border-2 border-white/80 shadow-2xl hover:bg-white/50 hover:shadow-pink-200/50 hover:-translate-y-1.5 transition-all duration-500">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center text-white text-2xl shadow-lg">
                <FaRocket />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">Our Mission</h2>
            </div>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed font-medium">
              GlowCare is dedicated to transforming maternal healthcare by leveraging
              cutting-edge Machine Learning and Artificial Intelligence to provide
              continuous monitoring, early risk detection, and personalized support
              for expectant mothers. Our mission is to reduce maternal mortality rates
              and ensure safe pregnancies through intelligent technology.
            </p>
          </div>

          {/* Live System Info Card – Pure Glassmorphism */}
          <div className="bg-white/35 backdrop-blur-3xl rounded-[32px] p-7 sm:p-9 border-2 border-white/80 shadow-2xl hover:bg-white/50 transition-all duration-500">
            <div className="flex items-center gap-3 mb-3.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping"></span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800">Live System Information</h2>
            </div>
            {systemInfo ? (
              <div className="text-sm sm:text-base text-slate-700 space-y-2 font-medium">
                <p>
                  <strong className="text-slate-800 font-extrabold">Risk tiers:</strong> {systemInfo.risk_classes?.join(", ")}
                </p>
                <p>
                  <strong className="text-slate-800 font-extrabold">Model architecture:</strong> {systemInfo.model_algorithm} · {systemInfo.feature_count} clinical health inputs
                </p>
                <p className="text-xs sm:text-sm text-slate-500 pt-1 leading-relaxed">{systemInfo.disclaimer}</p>
              </div>
            ) : (
              <p className="text-sm text-slate-500 font-medium">System information is currently syncing with cloud...</p>
            )}
          </div>

          {/* Problem Section – Pure Glassmorphism */}
          <div className="bg-white/35 backdrop-blur-3xl rounded-[36px] p-8 sm:p-12 border-2 border-white/80 shadow-2xl hover:bg-white/50 hover:shadow-rose-100/60 hover:-translate-y-1.5 transition-all duration-500">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-rose-500 to-red-500 flex items-center justify-center text-white text-2xl shadow-lg">
                <FaShieldVirus />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">The Problem We Solve</h2>
            </div>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed font-medium">
              Every year, millions of women face pregnancy complications that could
              have been prevented with early detection and timely intervention.
              Traditional healthcare systems often lack the tools for continuous
              monitoring and real-time risk assessment. GlowCare bridges this gap
              by providing:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
              <div className="bg-white/40 backdrop-blur-2xl rounded-2xl p-5 border border-white/90 shadow-sm hover:bg-white/60 hover:scale-[1.02] transition-all duration-300">
                <h4 className="font-extrabold text-slate-800 text-base">⚠️ Late Detection</h4>
                <p className="text-sm text-slate-600 mt-1">Risks identified only during scheduled visits</p>
              </div>
              <div className="bg-white/40 backdrop-blur-2xl rounded-2xl p-5 border border-white/90 shadow-sm hover:bg-white/60 hover:scale-[1.02] transition-all duration-300">
                <h4 className="font-extrabold text-slate-800 text-base">📊 Data Gaps</h4>
                <p className="text-sm text-slate-600 mt-1">Incomplete health data for accurate predictions</p>
              </div>
              <div className="bg-white/40 backdrop-blur-2xl rounded-2xl p-5 border border-white/90 shadow-sm hover:bg-white/60 hover:scale-[1.02] transition-all duration-300">
                <h4 className="font-extrabold text-slate-800 text-base">⏰ Delayed Response</h4>
                <p className="text-sm text-slate-600 mt-1">Slow communication between patients and providers</p>
              </div>
              <div className="bg-white/40 backdrop-blur-2xl rounded-2xl p-5 border border-white/90 shadow-sm hover:bg-white/60 hover:scale-[1.02] transition-all duration-300">
                <h4 className="font-extrabold text-slate-800 text-base">🧠 Limited Insights</h4>
                <p className="text-sm text-slate-600 mt-1">No AI-powered predictive analytics</p>
              </div>
            </div>
          </div>

          {/* How It Works – Pure Glassmorphism with Hover Effects */}
          <div className="bg-white/35 backdrop-blur-3xl rounded-[36px] p-8 sm:p-12 border-2 border-white/80 shadow-2xl hover:bg-white/50 hover:shadow-sky-100/60 transition-all duration-500">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-400 to-indigo-500 flex items-center justify-center text-white text-2xl shadow-lg">
                <FaRobot />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">How GlowCare Works</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white/40 backdrop-blur-2xl rounded-3xl p-7 text-center border-2 border-white/80 shadow-md hover:shadow-2xl hover:bg-white/60 hover:-translate-y-2 transition-all duration-300">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center mx-auto mb-4 text-white text-2xl shadow-lg">
                  <FaClipboardList />
                </div>
                <h4 className="font-extrabold text-slate-800 text-lg">1. Data Collection</h4>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Users input symptoms, vitals, and health data through an intuitive interface
                </p>
              </div>

              <div className="bg-white/40 backdrop-blur-2xl rounded-3xl p-7 text-center border-2 border-white/80 shadow-md hover:shadow-2xl hover:bg-white/60 hover:-translate-y-2 transition-all duration-300">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-sky-400 flex items-center justify-center mx-auto mb-4 text-white text-2xl shadow-lg">
                  <FaChartLine />
                </div>
                <h4 className="font-extrabold text-slate-800 text-lg">2. ML Analysis</h4>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Advanced algorithms analyze patterns and detect risk factors in real-time
                </p>
              </div>

              <div className="bg-white/40 backdrop-blur-2xl rounded-3xl p-7 text-center border-2 border-white/80 shadow-md hover:shadow-2xl hover:bg-white/60 hover:-translate-y-2 transition-all duration-300">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-400 to-blue-500 flex items-center justify-center mx-auto mb-4 text-white text-2xl shadow-lg">
                  <FaBell />
                </div>
                <h4 className="font-extrabold text-slate-800 text-lg">3. Intelligent Alerts</h4>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Instant notifications and recommendations for timely medical intervention
                </p>
              </div>
            </div>
          </div>

          {/* Key Features Grid – Pure Glassmorphism */}
          <div className="bg-white/35 backdrop-blur-3xl rounded-[36px] p-8 sm:p-12 border-2 border-white/80 shadow-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 mb-8 flex items-center gap-3">
              <FaHeartbeat className="text-pink-500 text-3xl" />
              Key Platform Features
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <FeatureCard
                icon={<FaUserMd />}
                title="Doctor Support"
                description="Connect with certified healthcare professionals instantly"
              />
              <FeatureCard
                icon={<FaShieldAlt />}
                title="Secure Records"
                description="Bank-grade encryption for your sensitive health data"
              />
              <FeatureCard
                icon={<FaChartLine />}
                title="ML Predictions"
                description="Early risk detection using advanced algorithms"
              />
              <FeatureCard
                icon={<FaBell />}
                title="Instant Alerts"
                description="Real-time notifications for critical changes"
              />
              <FeatureCard
                icon={<FaCalendarAlt />}
                title="Appointment Management"
                description="Schedule and track all medical appointments"
              />
              <FeatureCard
                icon={<FaBaby />}
                title="Pregnancy Tracking"
                description="Monitor fetal growth and developmental stages"
              />
            </div>
          </div>

          {/* Call to Action – Soft Pastel Glassmorphic Banner */}
          <div className="rounded-[36px] sm:rounded-[48px] bg-gradient-to-r from-pink-100/90 via-purple-100/90 to-sky-100/90 backdrop-blur-3xl border-2 border-white/90 p-8 sm:p-12 text-center text-slate-800 shadow-xl hover:shadow-pink-200/50 transition-all duration-500">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black mb-3 tracking-tight">
              Ready to Start Your Journey?
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mb-6 max-w-xl mx-auto font-medium">
              Join thousands of mothers who trust GlowCare for their pregnancy journey
            </p>
            <Magnet strength={18}>
              <Link
                to="/starting"
                className="inline-flex items-center gap-3 px-9 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-sky-400 text-white font-extrabold text-sm sm:text-base shadow-xl hover:shadow-pink-300 hover:scale-105 active:scale-95 transition-all duration-300"
              >
                <span>Get Started</span>
                <FaArrowRight />
              </Link>
            </Magnet>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-14 text-center text-sm text-slate-400 border-t border-pink-100/60 pt-6">
          <p>© 2026 GlowCare — Safe Pregnancy, Smart Monitoring 🤰</p>
        </div>
      </div>
    </div>
  );
};

/* ===== COMPONENTS ===== */

const FeatureCard = ({ icon, title, description }) => (
  <div className="bg-white/40 backdrop-blur-2xl rounded-3xl p-6 text-center border-2 border-white/80 shadow-md hover:shadow-2xl hover:bg-white/60 hover:-translate-y-2 transition-all duration-300">
    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-100 to-purple-100 flex items-center justify-center mx-auto mb-3.5 text-pink-500 text-2xl shadow-sm">
      {icon}
    </div>
    <h4 className="font-extrabold text-slate-800 text-base">{title}</h4>
    <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">{description}</p>
  </div>
);

export default About;
