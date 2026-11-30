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
  FaBrain,
} from "react-icons/fa";
import { Search, Bot, Activity, ShieldCheck, Sparkles } from "lucide-react";

import bg from "../../assets/images/bg.png";

// React Bits Animations & Effects
import GradientText from "../../components/reactbits/GradientText";
import ShinyText from "../../components/reactbits/ShinyText";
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
      {/* Background Video / Graphic Overlay - Preserved */}
      <div className="absolute inset-0 bg-white/50 backdrop-blur-[3px]"></div>

      {/* Floating Animated Gradient Blobs – Vibrant & Expansive */}
      <div className="pointer-events-none absolute top-8 left-4 w-96 h-96 rounded-full bg-pink-400/30 blur-[140px] animate-pulse"></div>
      <div
        className="pointer-events-none absolute bottom-8 right-4 w-[600px] h-[600px] rounded-full bg-sky-400/30 blur-[160px] animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>
      <div
        className="pointer-events-none absolute top-1/2 left-1/3 w-[500px] h-[500px] rounded-full bg-purple-400/25 blur-[150px] animate-pulse"
        style={{ animationDelay: "1s" }}
      ></div>

      <div className="relative z-10 w-full px-3 sm:px-6 lg:px-8">
        {/* ========================================================================= */}
        {/* 1. HERO SECTION – HIGH OCCUPANCY EXPANSIVE GLASSMORPHISM (Ref Image 1)   */}
        {/* ========================================================================= */}
        <section className="w-full max-w-[96%] xl:max-w-7xl mx-auto pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-16">
          {/* Main Floating Glassmorphic Container – High Occupancy & Frosted Sheen */}
          <div className="relative rounded-[36px] sm:rounded-[52px] bg-white/35 backdrop-blur-3xl border-2 border-white/80 p-6 sm:p-12 lg:p-16 shadow-2xl overflow-hidden min-h-[580px] flex items-center">
            {/* Glowing Internal Gradient Spheres (Like Reference Image 1) */}
            <div className="pointer-events-none absolute -top-20 -left-20 w-80 h-80 rounded-full bg-gradient-to-br from-pink-400/40 via-purple-400/30 to-transparent blur-3xl"></div>
            <div className="pointer-events-none absolute -bottom-28 -right-28 w-[450px] h-[450px] rounded-full bg-gradient-to-tr from-sky-400/40 via-purple-400/30 to-pink-400/30 blur-3xl"></div>

            <div className="grid lg:grid-cols-12 gap-8 lg:gap-14 items-center relative z-10 w-full">
              {/* LEFT CONTENT – Big Bold Typography Occupying Space (7 Cols) */}
              <div className="lg:col-span-7 text-center lg:text-left space-y-5 sm:space-y-6">
                {/* Platform Pill Badge */}
                <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white/60 backdrop-blur-2xl border border-white/90 shadow-lg">
                  <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-ping"></span>
                  <Sparkles className="w-4 h-4 text-pink-500" />
                  <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider bg-gradient-to-r from-pink-600 via-purple-600 to-sky-600 bg-clip-text text-transparent">
                    Smart Maternal Healthcare Platform
                  </span>
                </div>

                {/* Main Heading – Large & Immersive */}
                <h1 className="text-4xl sm:text-6xl md:text-7xl xl:text-8xl font-black leading-[1.08] tracking-tight text-slate-800">
                  <span>Smart Pregnancy</span>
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
                <p className="text-slate-600 text-base sm:text-xl leading-relaxed max-w-2xl mx-auto lg:mx-0 font-medium">
                  Detect risks early, track maternal health in real-time, and connect
                  with doctors instantly using ML-powered insights designed for safe
                  motherhood.
                </p>

                {/* Magnetic CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 pt-2 justify-center lg:justify-start items-center">
                  <Magnet strength={18}>
                    <Link
                      to="/starting"
                      className="group flex items-center justify-center gap-3 px-9 py-4 sm:py-4.5 rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-sky-400 text-white font-extrabold text-base sm:text-lg shadow-2xl hover:shadow-pink-400/50 hover:scale-105 active:scale-95 transition-all duration-300"
                    >
                      <ShinyText text="Get Started" speed={3} className="text-white" />
                      <FaArrowRight className="group-hover:translate-x-1 transition-transform duration-300" />
                    </Link>
                  </Magnet>

                  <Magnet strength={14}>
                    <Link
                      to="/about"
                      className="flex items-center justify-center gap-2.5 px-8 py-4 sm:py-4.5 rounded-full border-2 border-white/90 bg-white/60 backdrop-blur-2xl font-bold text-slate-700 hover:bg-white hover:border-pink-300 hover:text-pink-600 hover:shadow-xl transition-all duration-300 text-base sm:text-lg"
                    >
                      <FaPlayCircle className="text-pink-500 text-xl" />
                      <span>Learn More</span>
                    </Link>
                  </Magnet>
                </div>

                {/* Animated Statistics Row */}
                <div className="grid grid-cols-3 gap-3 sm:gap-5 pt-6 border-t border-slate-200/60 max-w-xl mx-auto lg:mx-0">
                  <div className="bg-white/45 backdrop-blur-2xl rounded-2xl p-3 sm:p-4 text-center border border-white/70 shadow-md hover:bg-white/60 transition-all">
                    <div className="text-2xl sm:text-3xl font-black text-pink-600">
                      <CountUp to={24} duration={2} suffix="-Feature" />
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-500 font-bold mt-0.5">
                      XGBoost screening
                    </div>
                  </div>

                  <div className="bg-white/45 backdrop-blur-2xl rounded-2xl p-3 sm:p-4 text-center border border-white/70 shadow-md hover:bg-white/60 transition-all">
                    <div className="text-2xl sm:text-3xl font-black text-purple-600">
                      <CountUp to={99.82} duration={2.2} decimals={1} suffix="%" />
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-500 font-bold mt-0.5">
                      Model accuracy
                    </div>
                  </div>

                  <div className="bg-white/45 backdrop-blur-2xl rounded-2xl p-3 sm:p-4 text-center border border-white/70 shadow-md hover:bg-white/60 transition-all">
                    <div className="text-2xl sm:text-3xl font-black text-sky-600">
                      24/7
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-500 font-bold mt-0.5">
                      Vitals monitoring
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT CONTENT – Sleek Floating Tilted Glass Cards (Ref Image 1 Design) */}
              <div className="lg:col-span-5 relative flex flex-col justify-center items-center lg:items-end gap-6 mt-4 lg:mt-0">
                {/* Large Background Glowing Orb */}
                <div className="absolute w-[360px] sm:w-[460px] h-[360px] sm:h-[460px] bg-gradient-to-tr from-pink-500/40 via-purple-500/35 to-sky-400/35 rounded-full blur-3xl pointer-events-none"></div>

                {/* TILTED GLASS CARD 1 – Predictive AI Intelligence */}
                <div className="w-full max-w-sm sm:max-w-md relative z-20">
                  <TiltedCard maxTilt={14} scale={1.04}>
                    <div className="p-6 rounded-3xl bg-white/45 backdrop-blur-3xl border-2 border-white/90 shadow-2xl space-y-3 hover:bg-white/60 transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-wider text-pink-600 bg-pink-100/70 px-3 py-1 rounded-full border border-pink-200">
                          PREDICTIVE AI
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center text-white shadow-md">
                          <FaBrain className="text-base" />
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xl font-black text-slate-800">
                          XGBoost Risk Stratification
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          Multi-variable gradient boosting evaluating blood pressure, blood glucose, and fetal kinetics in real-time.
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-500">Evaluation Speed</span>
                        <span className="font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          &lt; 25ms Real-time
                        </span>
                      </div>
                    </div>
                  </TiltedCard>
                </div>

                {/* TILTED GLASS CARD 2 – Clinical Doctor Verification */}
                <div className="w-full max-w-sm sm:max-w-md relative z-20 -mt-2 lg:mr-6">
                  <TiltedCard maxTilt={14} scale={1.04}>
                    <div className="p-6 rounded-3xl bg-white/45 backdrop-blur-3xl border-2 border-white/90 shadow-2xl space-y-3 hover:bg-white/60 transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-wider text-purple-600 bg-purple-100/70 px-3 py-1 rounded-full border border-purple-200">
                          CLINICAL TRUST
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-500 to-sky-400 flex items-center justify-center text-white shadow-md">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xl font-black text-slate-800">
                          Deep Learning OCR Verification
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          Automated 5-stage screening validating medical council registration numbers, qualifications, and certificates.
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-500">Practitioner Standard</span>
                        <span className="font-extrabold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                          100% Verified MDs
                        </span>
                      </div>
                    </div>
                  </TiltedCard>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 2. CIRCULAR MOTION CARDS – MAIN FEATURE (Expanded Healthcare Orbit)      */}
        {/* ========================================================================= */}
        <section className="relative z-10 my-6 sm:my-10">
          <CircularOrbit />
        </section>

        {/* ========================================================================= */}
        {/* 3. 3D FLIP CARDS SECTION (3D Interactive Cards - Ref Image 2)            */}
        {/* ========================================================================= */}
        <section className="relative z-10">
          <FlipCardsSection />
        </section>

        {/* ========================================================================= */}
        {/* 4. EVERYTHING YOU NEED FOR SAFE PREGNANCY – GLASSMORPHISM CARDS           */}
        {/* ========================================================================= */}
        <section className="w-full max-w-[96%] xl:max-w-7xl mx-auto py-14 sm:py-20 relative z-10">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-slate-800 tracking-tight">
              Everything You Need for{" "}
              <GradientText colors={["#ec4899", "#a855f7", "#38bdf8"]}>
                Safe Pregnancy
              </GradientText>
            </h2>
            <p className="text-slate-600 text-base sm:text-lg mt-3 max-w-xl mx-auto">
              One platform. Complete maternal health monitoring.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7">
            {/* Feature 1 */}
            <div className="group relative">
              <div className="absolute -inset-1 rounded-[32px] bg-gradient-to-r from-cyan-400 to-sky-400 blur-xl opacity-0 group-hover:opacity-40 transition-opacity duration-500"></div>
              <div className="relative bg-white/35 backdrop-blur-3xl rounded-[32px] p-7 sm:p-8 text-center border-2 border-white/80 shadow-xl hover:shadow-2xl hover:bg-white/50 hover:-translate-y-2 transition-all duration-300">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-400 to-sky-500 flex items-center justify-center mx-auto mb-5 text-white text-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <FaUserMd />
                </div>
                <h3 className="text-xl font-extrabold text-slate-800 mb-2">Doctor Support</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Connect with certified healthcare professionals instantly
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="group relative">
              <div className="absolute -inset-1 rounded-[32px] bg-gradient-to-r from-emerald-400 to-teal-400 blur-xl opacity-0 group-hover:opacity-40 transition-opacity duration-500"></div>
              <div className="relative bg-white/35 backdrop-blur-3xl rounded-[32px] p-7 sm:p-8 text-center border-2 border-white/80 shadow-xl hover:shadow-2xl hover:bg-white/50 hover:-translate-y-2 transition-all duration-300">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-400 to-teal-500 flex items-center justify-center mx-auto mb-5 text-white text-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <FaShieldAlt />
                </div>
                <h3 className="text-xl font-extrabold text-slate-800 mb-2">Secure Records</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Bank-grade encryption for your sensitive health data
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="group relative">
              <div className="absolute -inset-1 rounded-[32px] bg-gradient-to-r from-purple-400 to-pink-400 blur-xl opacity-0 group-hover:opacity-40 transition-opacity duration-500"></div>
              <div className="relative bg-white/35 backdrop-blur-3xl rounded-[32px] p-7 sm:p-8 text-center border-2 border-white/80 shadow-xl hover:shadow-2xl hover:bg-white/50 hover:-translate-y-2 transition-all duration-300">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-5 text-white text-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <FaChartLine />
                </div>
                <h3 className="text-xl font-extrabold text-slate-800 mb-2">ML Predictions</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Early risk detection using advanced machine learning
                </p>
              </div>
            </div>

            {/* Feature 4 */}
            <div className="group relative">
              <div className="absolute -inset-1 rounded-[32px] bg-gradient-to-r from-rose-400 to-pink-400 blur-xl opacity-0 group-hover:opacity-40 transition-opacity duration-500"></div>
              <div className="relative bg-white/35 backdrop-blur-3xl rounded-[32px] p-7 sm:p-8 text-center border-2 border-white/80 shadow-xl hover:shadow-2xl hover:bg-white/50 hover:-translate-y-2 transition-all duration-300">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 flex items-center justify-center mx-auto mb-5 text-white text-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <FaBell />
                </div>
                <h3 className="text-xl font-extrabold text-slate-800 mb-2">Instant Alerts</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Real-time notifications for critical health changes
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 5. WHY GLOWCARE EXISTS – LARGE GLASSMORPHISM CONTAINER                   */}
        {/* ========================================================================= */}
        <section className="w-full max-w-[96%] xl:max-w-7xl mx-auto py-12 sm:py-20 relative z-10">
          <div className="relative rounded-[36px] sm:rounded-[52px] bg-white/35 backdrop-blur-3xl p-8 sm:p-14 lg:p-16 border-2 border-white/80 shadow-2xl hover:shadow-pink-200/50 transition-all duration-500">
            <div className="flex items-start gap-8">
              <div className="hidden md:block flex-shrink-0">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-pink-500 via-purple-500 to-sky-400 flex items-center justify-center shadow-xl text-white text-3xl">
                  <FaQuoteLeft />
                </div>
              </div>

              <div className="flex-1 space-y-5">
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight">
                  Why{" "}
                  <GradientText colors={["#ec4899", "#a855f7", "#38bdf8"]}>
                    GlowCare
                  </GradientText>{" "}
                  Exists
                </h2>

                <div className="space-y-4 text-slate-600 leading-relaxed text-base sm:text-lg">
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

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                  <div className="flex items-center gap-3.5 bg-white/50 backdrop-blur-2xl rounded-2xl px-5 py-4 border border-white/90 shadow-md hover:bg-white/70 hover:scale-[1.02] transition-all">
                    <Search className="w-5 h-5 text-pink-500" />
                    <span className="font-extrabold text-slate-800 text-sm sm:text-base">
                      Early Detection
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5 bg-white/50 backdrop-blur-2xl rounded-2xl px-5 py-4 border border-white/90 shadow-md hover:bg-white/70 hover:scale-[1.02] transition-all">
                    <Bot className="w-5 h-5 text-purple-500" />
                    <span className="font-extrabold text-slate-800 text-sm sm:text-base">
                      ML-Powered
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5 bg-white/50 backdrop-blur-2xl rounded-2xl px-5 py-4 border border-white/90 shadow-md hover:bg-white/70 hover:scale-[1.02] transition-all">
                    <Activity className="w-5 h-5 text-sky-500" />
                    <span className="font-extrabold text-slate-800 text-sm sm:text-base">
                      24/7 Support
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 6. READY TO START YOUR JOURNEY? – GLOWING GLASSMORPHIC CTA               */}
        {/* ========================================================================= */}
        <section className="w-full max-w-[96%] xl:max-w-7xl mx-auto py-10 sm:py-16 pb-20 sm:pb-28 relative z-10">
          <div className="relative overflow-hidden rounded-[36px] sm:rounded-[52px] bg-gradient-to-r from-pink-500/70 via-purple-500/70 to-sky-400/70 backdrop-blur-3xl border-2 border-white/70 p-10 sm:p-16 text-center shadow-2xl hover:shadow-pink-300/60 transition-all duration-500">
            {/* Soft inner ambient lights */}
            <div className="pointer-events-none absolute top-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-3xl"></div>
            <div className="pointer-events-none absolute bottom-0 left-0 w-96 h-96 bg-white/20 rounded-full blur-3xl"></div>

            <div className="relative z-10 max-w-3xl mx-auto space-y-6">
              <h3 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight">
                🤰 Ready to Start Your Journey?
              </h3>
              <p className="text-white/95 text-base sm:text-xl leading-relaxed font-medium">
                Join thousands of mothers who trust GlowCare for their maternal health monitoring.
              </p>
              <div className="pt-2">
                <Magnet strength={20}>
                  <Link
                    to="/starting"
                    className="inline-flex items-center justify-center gap-3 px-10 py-4.5 rounded-full bg-white text-pink-600 font-black text-base sm:text-lg shadow-2xl hover:shadow-white/50 hover:scale-105 active:scale-95 transition-all duration-300"
                  >
                    <span>Get Started Now</span>
                    <FaArrowRight />
                  </Link>
                </Magnet>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
