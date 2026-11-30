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
import SpotlightCard from "../../components/reactbits/SpotlightCard";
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
      <div className="absolute inset-0 bg-white/65 backdrop-blur-[2px]"></div>

      {/* Floating Blobs */}
      <div className="pointer-events-none absolute top-12 left-8 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-pink-400/20 blur-[130px] animate-pulse"></div>
      <div
        className="pointer-events-none absolute bottom-12 right-8 w-80 sm:w-[500px] h-80 sm:h-[500px] rounded-full bg-sky-400/20 blur-[140px] animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 w-64 sm:w-80 h-64 sm:h-80 rounded-full bg-purple-400/15 blur-[120px] animate-pulse"
        style={{ animationDelay: "1s" }}
      ></div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-12">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-12">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-pink-300 blur-2xl opacity-60 animate-pulse"></div>
              <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-sky-400 flex items-center justify-center shadow-2xl animate-float">
                <FaHeartbeat className="text-white text-3xl animate-pulse" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800">
            About{" "}
            <GradientText colors={["#ec4899", "#a855f7", "#38bdf8"]}>
              GlowCare
            </GradientText>
          </h1>
          <p className="text-slate-600 text-lg mt-3 max-w-2xl mx-auto">
            Revolutionizing Maternal Healthcare with ML-Powered Insights
          </p>
        </div>

        {/* Main Content Space */}
        <div className="space-y-6 sm:space-y-8">
          {/* Mission Section */}
          <div className="bg-white/75 backdrop-blur-2xl rounded-[32px] p-6 sm:p-10 border border-white/80 shadow-2xl hover:shadow-pink-100 transition-all duration-500">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center text-white text-xl shadow-md">
                <FaRocket />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Our Mission</h2>
            </div>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
              GlowCare is dedicated to transforming maternal healthcare by leveraging
              cutting-edge Machine Learning and Artificial Intelligence to provide
              continuous monitoring, early risk detection, and personalized support
              for expectant mothers. Our mission is to reduce maternal mortality rates
              and ensure safe pregnancies through intelligent technology.
            </p>
          </div>

          {/* Live System Info Card */}
          <div className="bg-white/75 backdrop-blur-2xl rounded-[28px] p-6 sm:p-8 border border-white/80 shadow-xl">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              <h2 className="text-lg sm:text-xl font-bold text-slate-800">Live System Information</h2>
            </div>
            {systemInfo ? (
              <div className="text-sm text-slate-600 space-y-1.5">
                <p>
                  <strong className="text-slate-700">Risk tiers:</strong> {systemInfo.risk_classes?.join(", ")}
                </p>
                <p>
                  <strong className="text-slate-700">Model architecture:</strong> {systemInfo.model_algorithm} · {systemInfo.feature_count} clinical health inputs
                </p>
                <p className="text-xs text-slate-400 pt-1">{systemInfo.disclaimer}</p>
              </div>
            ) : (
              <p className="text-sm text-slate-400">System information is currently syncing with cloud...</p>
            )}
          </div>

          {/* Problem Section */}
          <div className="bg-white/75 backdrop-blur-2xl rounded-[32px] p-6 sm:p-10 border border-white/80 shadow-2xl">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-red-500 flex items-center justify-center text-white text-xl shadow-md">
                <FaShieldVirus />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">The Problem We Solve</h2>
            </div>
            <p className="text-slate-600 text-base leading-relaxed">
              Every year, millions of women face pregnancy complications that could
              have been prevented with early detection and timely intervention.
              Traditional healthcare systems often lack the tools for continuous
              monitoring and real-time risk assessment. GlowCare bridges this gap
              by providing:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="bg-rose-50/70 rounded-2xl p-5 border border-rose-100">
                <h4 className="font-bold text-slate-800 text-base">⚠️ Late Detection</h4>
                <p className="text-sm text-slate-500 mt-1">Risks identified only during scheduled visits</p>
              </div>
              <div className="bg-rose-50/70 rounded-2xl p-5 border border-rose-100">
                <h4 className="font-bold text-slate-800 text-base">📊 Data Gaps</h4>
                <p className="text-sm text-slate-500 mt-1">Incomplete health data for accurate predictions</p>
              </div>
              <div className="bg-rose-50/70 rounded-2xl p-5 border border-rose-100">
                <h4 className="font-bold text-slate-800 text-base">⏰ Delayed Response</h4>
                <p className="text-sm text-slate-500 mt-1">Slow communication between patients and providers</p>
              </div>
              <div className="bg-rose-50/70 rounded-2xl p-5 border border-rose-100">
                <h4 className="font-bold text-slate-800 text-base">🧠 Limited Insights</h4>
                <p className="text-sm text-slate-500 mt-1">No AI-powered predictive analytics</p>
              </div>
            </div>
          </div>

          {/* How It Works */}
          <div className="bg-white/75 backdrop-blur-2xl rounded-[32px] p-6 sm:p-10 border border-white/80 shadow-2xl">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-400 to-indigo-500 flex items-center justify-center text-white text-xl shadow-md">
                <FaRobot />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">How GlowCare Works</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <SpotlightCard className="p-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center mx-auto mb-4 text-white text-2xl shadow-lg">
                  <FaClipboardList />
                </div>
                <h4 className="font-bold text-slate-800 text-lg">1. Data Collection</h4>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                  Users input symptoms, vitals, and health data through an intuitive interface
                </p>
              </SpotlightCard>

              <SpotlightCard className="p-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-sky-400 flex items-center justify-center mx-auto mb-4 text-white text-2xl shadow-lg">
                  <FaChartLine />
                </div>
                <h4 className="font-bold text-slate-800 text-lg">2. ML Analysis</h4>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                  Advanced algorithms analyze patterns and detect risk factors in real-time
                </p>
              </SpotlightCard>

              <SpotlightCard className="p-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-400 to-blue-500 flex items-center justify-center mx-auto mb-4 text-white text-2xl shadow-lg">
                  <FaBell />
                </div>
                <h4 className="font-bold text-slate-800 text-lg">3. Intelligent Alerts</h4>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                  Instant notifications and recommendations for timely medical intervention
                </p>
              </SpotlightCard>
            </div>
          </div>

          {/* Key Features Grid */}
          <div className="bg-white/75 backdrop-blur-2xl rounded-[32px] p-6 sm:p-10 border border-white/80 shadow-2xl">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
              <FaHeartbeat className="text-pink-500 text-2xl" />
              Key Platform Features
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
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

          {/* Call to Action */}
          <div className="rounded-[36px] bg-gradient-to-r from-pink-500 via-purple-500 to-sky-400 p-8 sm:p-12 text-center text-white shadow-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold mb-3">
              Ready to Start Your Journey?
            </h2>
            <p className="text-white/90 mb-6 max-w-xl mx-auto">
              Join thousands of mothers who trust GlowCare for their pregnancy journey
            </p>
            <Magnet strength={15}>
              <Link
                to="/starting"
                className="inline-flex items-center gap-3 px-9 py-4 rounded-2xl bg-white text-pink-600 font-extrabold shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
              >
                <span>Get Started</span>
                <FaArrowRight />
              </Link>
            </Magnet>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-slate-400 border-t border-pink-100/60 pt-6">
          <p>© 2026 GlowCare — Safe Pregnancy, Smart Monitoring 🤰</p>
        </div>
      </div>
    </div>
  );
};

/* ===== COMPONENTS ===== */

const FeatureCard = ({ icon, title, description }) => (
  <div className="bg-white/80 backdrop-blur-md rounded-2xl p-5 text-center border border-white/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-pink-100 to-purple-100 flex items-center justify-center mx-auto mb-3 text-pink-500 text-xl shadow-sm">
      {icon}
    </div>
    <h4 className="font-bold text-slate-800 text-base">{title}</h4>
    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{description}</p>
  </div>
);

export default About;
