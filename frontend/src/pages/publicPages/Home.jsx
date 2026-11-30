import React from "react";
import { Link } from "react-router-dom";
import {
  FaUserMd,
  FaArrowRight,
  FaPlayCircle,
  FaQuoteLeft,
  FaShieldAlt,
  FaChartLine,
  FaBell,
  FaHeartbeat,
} from "react-icons/fa";
import { Search, Bot, Activity } from "lucide-react";

import bg from "../../assets/images/bg.png";
import hero from "../../assets/images/hero-mother.png";

// React Bits Animations & Effects
import GradientText from "../../components/reactbits/GradientText";
import ShinyText from "../../components/reactbits/ShinyText";
import SpotlightCard from "../../components/reactbits/SpotlightCard";
import TiltedCard from "../../components/reactbits/TiltedCard";
import Magnet from "../../components/reactbits/Magnet";
import CountUp from "../../components/reactbits/CountUp";

// Featured Sections
import CircularOrbit from "../../components/reactbits/CircularOrbit";
import FlipCardsSection from "../../components/reactbits/FlipCard";

const Home = () => {
  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{ backgroundImage: `url(${bg})`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      {/* Background Video / Graphic Overlay - PRESERVED & ENHANCED */}
      <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px]"></div>

      {/* Floating Animated Gradient Blobs (Pink, Sky Blue, Purple) */}
      <div className="pointer-events-none absolute top-12 left-6 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-pink-400/25 blur-[120px] animate-pulse"></div>
      <div
        className="pointer-events-none absolute bottom-12 right-6 w-80 sm:w-[520px] h-80 sm:h-[520px] rounded-full bg-sky-400/25 blur-[140px] animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>
      <div
        className="pointer-events-none absolute top-1/2 left-1/3 w-64 sm:w-96 h-64 sm:h-96 rounded-full bg-purple-400/20 blur-[130px] animate-pulse"
        style={{ animationDelay: "1s" }}
      ></div>

      <div className="relative z-10">
        {/* ========================================================================= */}
        {/* 1. HERO SECTION – ULTRA-PREMIUM GLASSMORPHISM DESIGN (Reference Image 1) */}
        {/* ========================================================================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 lg:pt-32 pb-8 sm:pb-12">
          {/* Main Floating Glassmorphic Container */}
          <div className="relative rounded-[36px] sm:rounded-[48px] bg-white/45 backdrop-blur-2xl border border-white/80 p-6 sm:p-10 md:p-14 shadow-2xl overflow-hidden">
            {/* Soft inner ambient lights */}
            <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-gradient-to-br from-pink-400/30 to-purple-400/20 blur-3xl"></div>
            <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-gradient-to-tr from-sky-400/30 to-indigo-400/20 blur-3xl"></div>

            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
              {/* LEFT CONTENT (7 Cols) */}
              <div className="lg:col-span-7 text-center lg:text-left">
                {/* Platform Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/75 backdrop-blur-md border border-pink-200/80 shadow-sm mb-6">
                  <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-ping"></span>
                  <span className="text-xs sm:text-sm font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                    AI-Powered Maternal Healthcare Platform
                  </span>
                </div>

                {/* Main Heading */}
                <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold leading-[1.12] tracking-tight">
                  <span className="text-slate-800">Smart Pregnancy</span>
                  <br />
                  <GradientText
                    colors={["#ec4899", "#a855f7", "#38bdf8", "#ec4899"]}
                    animationSpeed={6}
                    className="mt-1"
                  >
                    Monitoring Platform
                  </GradientText>
                </h1>

                {/* Description */}
                <p className="mt-4 sm:mt-6 text-slate-600 text-base sm:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
                  Detect risks early, track maternal health in real-time, and connect
                  with doctors instantly using ML-powered insights designed for safe
                  motherhood.
                </p>

                {/* CTA Buttons with Magnetic Interactions */}
                <div className="flex flex-col sm:flex-row gap-3.5 sm:gap-4 mt-6 sm:mt-8 justify-center lg:justify-start items-center">
                  <Magnet strength={15}>
                    <Link
                      to="/starting"
                      className="group flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-pink-500 via-pink-400 to-purple-500 text-white font-bold text-base sm:text-lg shadow-xl hover:shadow-pink-400/40 hover:scale-[1.03] active:scale-95 transition-all duration-300"
                    >
                      <ShinyText text="Get Started" speed={3} className="text-white" />
                      <FaArrowRight className="group-hover:translate-x-1 transition-transform duration-300" />
                    </Link>
                  </Magnet>

                  <Magnet strength={12}>
                    <Link
                      to="/about"
                      className="flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl border-2 border-white/80 bg-white/70 backdrop-blur-md font-bold text-slate-700 hover:bg-white hover:border-pink-300 hover:text-pink-600 hover:shadow-lg transition-all duration-300 text-base sm:text-lg"
                    >
                      <FaPlayCircle className="text-pink-500 text-xl" />
                      <span>Learn More</span>
                    </Link>
                  </Magnet>
                </div>

                {/* Animated Stats Badges */}
                <div className="mt-8 sm:mt-12 grid grid-cols-3 gap-3 sm:gap-4 pt-6 border-t border-slate-200/50">
                  <div className="bg-white/60 backdrop-blur-md rounded-2xl p-3 sm:p-4 text-center border border-white/60 shadow-sm">
                    <div className="text-2xl sm:text-3xl font-extrabold text-pink-600">
                      <CountUp to={24} duration={2} suffix="-Feature" />
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-500 font-semibold mt-0.5">
                      XGBoost screening
                    </div>
                  </div>

                  <div className="bg-white/60 backdrop-blur-md rounded-2xl p-3 sm:p-4 text-center border border-white/60 shadow-sm">
                    <div className="text-2xl sm:text-3xl font-extrabold text-purple-600">
                      <CountUp to={99.82} duration={2.2} decimals={1} suffix="%" />
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-500 font-semibold mt-0.5">
                      Model accuracy
                    </div>
                  </div>

                  <div className="bg-white/60 backdrop-blur-md rounded-2xl p-3 sm:p-4 text-center border border-white/60 shadow-sm">
                    <div className="text-2xl sm:text-3xl font-extrabold text-sky-600">
                      24/7
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-500 font-semibold mt-0.5">
                      Vitals monitoring
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT CONTENT (5 Cols) – Tilted Glass Cards (Inspired by Reference Image 1) */}
              <div className="lg:col-span-5 relative flex justify-center items-center mt-6 lg:mt-0">
                {/* Glowing Orb Behind */}
                <div className="absolute w-72 sm:w-96 h-72 sm:h-96 bg-gradient-to-tr from-pink-400/40 via-purple-400/30 to-sky-400/30 rounded-full blur-2xl"></div>

                <div className="relative w-full max-w-md">
                  {/* Mother Hero Image with subtle glow */}
                  <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-white/80 group">
                    <img
                      src={hero}
                      alt="Pregnant mother with glowing care"
                      className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent"></div>
                  </div>

                  {/* FLOATING TILTED GLASS CARD 1 (Top Right Badge - Reference Image 1 Inspired) */}
                  <div className="absolute -top-4 -right-4 sm:-right-8 z-20">
                    <TiltedCard maxTilt={12} scale={1.05}>
                      <div className="px-4 py-3 rounded-2xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-2xl flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center text-white shadow-md">
                          <FaHeartbeat className="text-lg animate-pulse" />
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider font-extrabold text-pink-600">
                            LIVE VITALS
                          </p>
                          <p className="text-xs font-bold text-slate-800">
                            118/78 mmHg • 98.6°F
                          </p>
                          <p className="text-[9px] text-emerald-600 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Status: Normal
                          </p>
                        </div>
                      </div>
                    </TiltedCard>
                  </div>

                  {/* FLOATING TILTED GLASS CARD 2 (Bottom Left Badge - Reference Image 1 Inspired) */}
                  <div className="absolute -bottom-6 -left-4 sm:-left-8 z-20">
                    <TiltedCard maxTilt={12} scale={1.05}>
                      <div className="px-4 py-3 rounded-2xl bg-white/85 backdrop-blur-2xl border border-white/90 shadow-2xl flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-500 to-sky-400 flex items-center justify-center text-white shadow-md">
                          <Bot className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider font-extrabold text-purple-600">
                            CLINICAL AI
                          </p>
                          <p className="text-xs font-bold text-slate-800">
                            XGBoost 99.82% Confidence
                          </p>
                          <p className="text-[9px] text-purple-500 font-bold">
                            Low Maternal Risk Tier
                          </p>
                        </div>
                      </div>
                    </TiltedCard>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 2. CIRCULAR MOTION CARDS – MAIN FEATURE (Interactive Healthcare Orbit)   */}
        {/* ========================================================================= */}
        <section className="relative z-10 my-4 sm:my-8">
          <CircularOrbit />
        </section>

        {/* ========================================================================= */}
        {/* 3. 3D FLIP CARDS SECTION (Reference Image 2 Inspired)                     */}
        {/* ========================================================================= */}
        <section className="relative z-10">
          <FlipCardsSection />
        </section>

        {/* ========================================================================= */}
        {/* 4. FEATURES SECTION – EVERYTHING YOU NEED FOR SAFE PREGNANCY              */}
        {/* ========================================================================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative z-10">
          <div className="text-center mb-10 sm:mb-14">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-800">
              Everything You Need for{" "}
              <GradientText colors={["#ec4899", "#a855f7", "#38bdf8"]}>
                Safe Pregnancy
              </GradientText>
            </h2>
            <p className="text-slate-500 text-base sm:text-lg mt-3 max-w-xl mx-auto">
              One platform. Complete maternal health monitoring.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            <SpotlightCard className="p-6 sm:p-7">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-400 to-sky-500 flex items-center justify-center text-white text-2xl shadow-lg mb-5">
                <FaUserMd />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Doctor Support</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Connect with certified healthcare professionals instantly
              </p>
            </SpotlightCard>

            <SpotlightCard className="p-6 sm:p-7">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-400 to-teal-500 flex items-center justify-center text-white text-2xl shadow-lg mb-5">
                <FaShieldAlt />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Secure Records</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Bank-grade encryption for your sensitive health data
              </p>
            </SpotlightCard>

            <SpotlightCard className="p-6 sm:p-7">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl shadow-lg mb-5">
                <FaChartLine />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">ML Predictions</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Early risk detection using advanced machine learning
              </p>
            </SpotlightCard>

            <SpotlightCard className="p-6 sm:p-7">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 flex items-center justify-center text-white text-2xl shadow-lg mb-5">
                <FaBell />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Instant Alerts</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Real-time notifications for critical health changes
              </p>
            </SpotlightCard>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 5. STORY / WHY GLOWCARE EXISTS SECTION                                    */}
        {/* ========================================================================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 relative z-10">
          <div className="relative">
            <div className="absolute -inset-1 rounded-3xl sm:rounded-[40px] bg-gradient-to-r from-pink-300 via-purple-300 to-sky-300 blur-xl opacity-30"></div>

            <div className="relative bg-white/80 backdrop-blur-2xl rounded-3xl sm:rounded-[40px] p-6 sm:p-10 md:p-14 border border-white/80 shadow-2xl">
              <div className="flex items-start gap-6">
                <div className="hidden md:block flex-shrink-0">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center shadow-lg text-white text-2xl">
                    <FaQuoteLeft />
                  </div>
                </div>

                <div className="flex-1">
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-800">
                    Why{" "}
                    <GradientText colors={["#ec4899", "#a855f7", "#38bdf8"]}>
                      GlowCare
                    </GradientText>{" "}
                    Exists
                  </h2>

                  <div className="mt-4 sm:mt-6 space-y-4 text-slate-600 leading-relaxed text-base sm:text-lg">
                    <p>
                      Pregnancy complications often develop silently. GlowCare uses ML to
                      continuously monitor health signals and detect early warning signs
                      before they become critical.
                    </p>
                    <p>
                      Our goal is to reduce maternal risk through early intervention and
                      real-time monitoring. This system helps doctors make faster decisions
                      and gives mothers peace of mind throughout their journey.
                    </p>
                  </div>

                  <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                    <div className="flex items-center gap-3 bg-white/70 backdrop-blur-md rounded-2xl px-4 py-3.5 border border-pink-100 shadow-sm">
                      <Search className="w-5 h-5 text-pink-500" />
                      <span className="font-bold text-slate-700 text-sm sm:text-base">
                        Early Detection
                      </span>
                    </div>

                    <div className="flex items-center gap-3 bg-white/70 backdrop-blur-md rounded-2xl px-4 py-3.5 border border-purple-100 shadow-sm">
                      <Bot className="w-5 h-5 text-purple-500" />
                      <span className="font-bold text-slate-700 text-sm sm:text-base">
                        ML-Powered
                      </span>
                    </div>

                    <div className="flex items-center gap-3 bg-white/70 backdrop-blur-md rounded-2xl px-4 py-3.5 border border-sky-100 shadow-sm">
                      <Activity className="w-5 h-5 text-sky-500" />
                      <span className="font-bold text-slate-700 text-sm sm:text-base">
                        24/7 Support
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 6. CTA BANNER – READY TO START YOUR JOURNEY?                              */}
        {/* ========================================================================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-16 sm:pb-20 relative z-10">
          <div className="relative overflow-hidden rounded-3xl sm:rounded-[44px] bg-gradient-to-r from-pink-500 via-purple-500 to-sky-400 p-8 sm:p-14 text-center shadow-2xl">
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="relative z-10 max-w-3xl mx-auto">
              <h3 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white mb-4 sm:mb-5">
                🤰 Ready to Start Your Journey?
              </h3>
              <p className="text-white/95 text-base sm:text-lg mb-8 leading-relaxed">
                Join thousands of mothers who trust GlowCare for their maternal health monitoring.
              </p>
              <Magnet strength={15}>
                <Link
                  to="/starting"
                  className="inline-flex items-center justify-center gap-3 px-9 py-4 rounded-2xl bg-white text-pink-600 font-extrabold text-base sm:text-lg shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300"
                >
                  <span>Get Started Now</span>
                  <FaArrowRight />
                </Link>
              </Magnet>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
