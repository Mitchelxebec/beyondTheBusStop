import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  TrendingUp,
  Banknote,
  ShieldCheck,
  Store,
  Search,
  ClipboardCheck,
  Bus,
  MapPin,
  ArrowRightLeft,
  Coins,
  Menu,
  X,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import btbsLogo from "../assets/btbs.png";
import heroBg from "../assets/splash-screen-hero-bg.png";

const SplashScreen = () => {
  const navigate = useNavigate();
  const { isAuthenticated, session } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Redirect authenticated users immediately to their respective dashboard
  if (isAuthenticated) {
    const home = session?.role === "business" ? "/vendor/home" : "/home";
    return <Navigate to={home} replace />;
  }

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col font-sans selection:bg-[#F5B800]/30 selection:text-gray-900">
      {/* ─── Header Navigation ────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-[#0B0F17]/95 backdrop-blur-md border-b border-white/10 transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          {/* Brand Logo */}
          <a
            href="#hero"
            onClick={(e) => handleNavClick(e, "hero")}
            className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-[#F5B800] rounded-lg p-1"
            aria-label="Beyond The Bus Stop Home"
          >
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center p-1 shadow-sm shrink-0">
              <img
                src={btbsLogo}
                alt="BTBS Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-white text-xs sm:text-sm font-bold tracking-wider uppercase leading-tight group-hover:text-[#F5B800] transition-colors">
                Beyond The Bus Stop
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Landing page navigation">
            <a
              href="#routes-preview"
              onClick={(e) => handleNavClick(e, "routes-preview")}
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
            >
              Routes
            </a>
            <a
              href="#safety"
              onClick={(e) => handleNavClick(e, "safety")}
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
            >
              Safety
            </a>
            <a
              href="#business"
              onClick={(e) => handleNavClick(e, "business")}
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
            >
              Business
            </a>
            <a
              href="#about"
              onClick={(e) => handleNavClick(e, "about")}
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
            >
              About
            </a>
          </nav>

          {/* Header Action Button */}
          <div className="hidden md:flex items-center">
            <button
              type="button"
              onClick={() => navigate("/auth/role-select")}
              className="bg-[#F5B800] hover:bg-[#FFCA28] text-[#1A1A1A] font-semibold text-sm px-5 py-2.5 rounded-full shadow-[0_2px_10px_rgba(245,184,0,0.35)] active:scale-[0.98] transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#F5B800] focus:ring-offset-2 focus:ring-offset-[#0B0F17]"
            >
              Launch App
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="md:hidden p-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors focus:outline-none"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0B0F17] border-b border-white/10 px-4 pt-3 pb-6 flex flex-col gap-3">
            <a
              href="#routes-preview"
              onClick={(e) => handleNavClick(e, "routes-preview")}
              className="px-3 py-2 rounded-lg text-base font-medium text-gray-200 hover:bg-white/10 hover:text-white transition-colors"
            >
              Routes
            </a>
            <a
              href="#safety"
              onClick={(e) => handleNavClick(e, "safety")}
              className="px-3 py-2 rounded-lg text-base font-medium text-gray-200 hover:bg-white/10 hover:text-white transition-colors"
            >
              Safety
            </a>
            <a
              href="#business"
              onClick={(e) => handleNavClick(e, "business")}
              className="px-3 py-2 rounded-lg text-base font-medium text-gray-200 hover:bg-white/10 hover:text-white transition-colors"
            >
              Business
            </a>
            <a
              href="#about"
              onClick={(e) => handleNavClick(e, "about")}
              className="px-3 py-2 rounded-lg text-base font-medium text-gray-200 hover:bg-white/10 hover:text-white transition-colors"
            >
              About
            </a>
            <div className="pt-3 border-t border-white/10 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/auth/role-select");
                }}
                className="w-full bg-[#F5B800] hover:bg-[#FFCA28] text-[#1A1A1A] font-semibold text-sm py-3 rounded-full shadow-md text-center active:scale-[0.98] transition-all cursor-pointer"
              >
                Launch App
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ─── Hero Section ─────────────────────────────────────────────────── */}
      <section
        id="hero"
        className="relative bg-[#0B0F17] py-16 sm:py-20 lg:py-24 overflow-hidden min-h-[85vh] flex items-center"
      >
        {/* CSS Gradient fallback background */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 90% 90% at 50% 30%, rgba(15,23,42,0.6) 0%, rgba(11,15,23,0.95) 100%)",
          }}
          aria-hidden="true"
        />

        {/* Full-bleed background photo */}
        <img
          src={heroBg}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none opacity-30 mix-blend-luminosity"
          draggable={false}
        />

        {/* Ambient glow */}
        <div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[36rem] h-[36rem] bg-[#009688]/10 rounded-full blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Copy & Actions */}
            <div className="lg:col-span-6 xl:col-span-7 flex flex-col gap-6 text-left">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-serif font-bold text-white leading-[1.15] tracking-tight">
                Know Your Route<br className="hidden sm:inline" /> Before You Ride.
              </h1>

              <p className="text-sm sm:text-base text-gray-300 max-w-lg leading-relaxed font-normal">
                Real-time transport insights, fare verification, and community-driven safety for the Lagos commuter. Navigate the city with confidence.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => navigate("/onboarding")}
                  className="bg-[#F5B800] hover:bg-[#FFCA28] text-[#1A1A1A] font-semibold text-sm px-6 py-3.5 rounded-full flex items-center gap-2 shadow-[0_4px_16px_rgba(245,184,0,0.35)] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/auth/vendor/register")}
                  className="bg-[#009688] hover:bg-[#00897B] text-white font-semibold text-sm px-6 py-3.5 rounded-full flex items-center justify-center shadow-[0_4px_16px_rgba(0,150,136,0.3)] active:scale-[0.98] transition-all cursor-pointer"
                >
                  Partner with Us
                </button>
              </div>

              {/* Social Proof Avatars */}
              <div className="flex items-center gap-3 pt-4">
                <div className="flex -space-x-2 overflow-hidden">
                  <div className="inline-block h-8 w-8 rounded-full ring-2 ring-[#0B0F17] bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center text-xs shadow-inner">
                    <span role="img" aria-label="Commuter user">🧑🏾</span>
                  </div>
                  <div className="inline-block h-8 w-8 rounded-full ring-2 ring-[#0B0F17] bg-gradient-to-tr from-teal-500 to-emerald-300 flex items-center justify-center text-xs shadow-inner">
                    <span role="img" aria-label="Commuter user">👩🏾</span>
                  </div>
                  <div className="inline-block h-8 w-8 rounded-full ring-2 ring-[#0B0F17] bg-gradient-to-tr from-blue-500 to-indigo-300 flex items-center justify-center text-xs shadow-inner">
                    <span role="img" aria-label="Commuter user">👨🏾</span>
                  </div>
                </div>
                <span className="text-xs sm:text-sm text-gray-300 font-normal">
                  Join <strong className="text-white font-semibold">10,000+</strong> daily commuters
                </span>
              </div>
            </div>

            {/* Right App Route Preview Mockup */}
            <div id="routes-preview" className="lg:col-span-6 xl:col-span-5 scroll-mt-24">
              <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-white/20 transition-all transform hover:scale-[1.01] duration-300">
                {/* Mockup Browser Window Header */}
                <div className="bg-gray-100 border-b border-gray-200 px-4 py-3 flex items-center gap-2">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                  </div>
                  <div className="flex-1 text-center">
                    <span className="bg-white text-gray-500 text-[10px] sm:text-[11px] font-mono px-3 py-1 rounded-md border border-gray-200 inline-block w-full max-w-[240px] truncate">
                      app.beyondthebusstop.com/route/egbeda-ikeja
                    </span>
                  </div>
                </div>

                {/* Simulated Lagos Route Map Preview */}
                <div className="relative h-44 bg-[#0e1726] overflow-hidden">
                  {/* Stylized vector map lines */}
                  <svg
                    className="absolute inset-0 w-full h-full opacity-60"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                        <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                    {/* Water / Lagoon representation */}
                    <path
                      d="M0 100 Q 80 40 180 80 T 360 40 L 400 180 L 0 180 Z"
                      fill="#0284C7"
                      fillOpacity="0.25"
                    />
                    {/* Primary roads */}
                    <path d="M-20 60 Q 120 120 280 50 T 450 70" stroke="rgba(255,255,255,0.2)" strokeWidth="4" fill="none" />
                    <path d="M80 180 Q 140 80 200 20 T 340 0" stroke="rgba(255,255,255,0.18)" strokeWidth="3" fill="none" />
                    {/* Active Transit Route Line */}
                    <path
                      d="M 100 110 Q 180 90 280 45"
                      stroke="#009688"
                      strokeWidth="4"
                      strokeDasharray="6 4"
                      fill="none"
                    />
                  </svg>

                  {/* Start Point Marker (Egbeda) */}
                  <div className="absolute top-[102px] left-[92px] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                    <span className="w-4 h-4 rounded-full bg-red-500 ring-4 ring-red-500/30 animate-pulse" />
                    <span className="w-2 h-2 rounded-full bg-white absolute" />
                  </div>

                  {/* Destination Point Marker (Ikeja) */}
                  <div className="absolute top-[45px] left-[280px] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                    <span className="w-5 h-5 rounded-full bg-[#009688] ring-4 ring-[#009688]/40" />
                    <span className="w-2.5 h-2.5 rounded-full bg-white absolute" />
                  </div>

                  {/* Mini Map Legend */}
                  <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-xs text-[10px] text-gray-300 px-2 py-0.5 rounded border border-white/10">
                    Lagos Transit Grid
                  </div>
                </div>

                {/* Route Info Body */}
                <div className="p-5 flex flex-col gap-4">
                  {/* Route Header + Bookmark */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                        <span>Egbeda</span>
                        <span className="text-gray-400 font-normal">→</span>
                        <span>Ikeja</span>
                      </h2>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="inline-flex items-center gap-1 bg-[#E6FAF6] text-[#00897B] text-[11px] font-semibold px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3 text-[#00897B]" />
                          95% Verified
                        </span>
                        <span className="text-[11px] text-gray-500">Updated 5 mins ago</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsSaved((prev) => !prev)}
                      className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                        isSaved
                          ? "bg-amber-50 border-amber-300 text-amber-600"
                          : "bg-gray-50 border-gray-200 text-gray-400 hover:text-gray-600"
                      }`}
                      aria-label={isSaved ? "Saved route" : "Save route"}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? "fill-amber-500" : ""}`} />
                    </button>
                  </div>

                  {/* Info Strips (Teal Cards) */}
                  <div className="flex flex-col gap-2.5">
                    {/* Boarding Point */}
                    <div className="bg-[#009688] text-white p-3 rounded-xl flex items-center gap-3 shadow-xs">
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                        <ArrowRightLeft className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-white/80">
                          BOARDING POINT
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-white truncate">
                          Egbeda Bus Stop
                        </span>
                      </div>
                    </div>

                    {/* Drop-off Point */}
                    <div className="bg-[#009688] text-white p-3 rounded-xl flex items-center gap-3 shadow-xs">
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                        <MapPin className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-white/80">
                          DROP-OFF POINT
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-white truncate">
                          Computer Village
                        </span>
                      </div>
                    </div>

                    {/* Estimated Fare */}
                    <div className="bg-[#009688] text-white p-3 rounded-xl flex items-center gap-3 shadow-xs">
                      <div className="w-8 h-8 rounded-lg bg-[#F5B800] flex items-center justify-center shrink-0">
                        <Coins className="w-4 h-4 text-[#1A1A1A]" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-white/80">
                          ESTIMATED FARE
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-white truncate">
                          ₦300 - ₦500
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Why Choose BTBS Section ──────────────────────────────────────── */}
      <section
        id="about"
        className="bg-[#F8FAFC] py-20 px-4 sm:px-6 lg:px-8 border-b border-gray-100 scroll-mt-16"
      >
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="font-serif font-bold text-2xl sm:text-3xl md:text-4xl text-gray-900 tracking-tight">
            Why Choose Beyond The Bus Stop?
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-2.5 max-w-xl mx-auto">
            Empowering your daily commute with crowdsourced intelligence and verified data.
          </p>

          {/* 4 Feature Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12 text-left">
            {/* Card 1 */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col">
              <div className="w-11 h-11 rounded-xl bg-[#FFF8E6] text-[#D97706] flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-gray-900 text-base mt-4 mb-2">
                Real-time Insights
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Access up-to-the-minute updates on traffic, route availability, and bus terminal conditions directly from fellow commuters.
              </p>
            </div>

            {/* Card 2 */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col">
              <div className="w-11 h-11 rounded-xl bg-[#E6FAF6] text-[#00897B] flex items-center justify-center shrink-0">
                <Banknote className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-gray-900 text-base mt-4 mb-2">
                Fare Verification
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Know the standard fare before you board. Avoid price gouging during peak hours or bad weather with community-verified pricing.
              </p>
            </div>

            {/* Card 3 (Safety Anchor) */}
            <div
              id="safety"
              className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col scroll-mt-24"
            >
              <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-gray-900 text-base mt-4 mb-2">
                Community Safety
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Travel safer with verified routes, reported incident areas, and a community looking out for each other on the road.
              </p>
            </div>

            {/* Card 4 (Vendor Entry Point) */}
            <div
              onClick={() => navigate("/auth/vendor/register")}
              className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs hover:shadow-md transition-all flex flex-col relative cursor-pointer group"
            >
              <span className="absolute top-4 right-4 bg-[#F5B800] text-gray-900 text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase">
                FREE TRIAL
              </span>
              <div className="w-11 h-11 rounded-xl bg-[#FFF8E6] text-[#D97706] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Store className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-gray-900 text-base mt-4 mb-2 group-hover:text-[#009688] transition-colors">
                List Your Business
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Reach thousands of commuters daily. Start your 7-Day Free Pro Trial today and get featured on our route maps.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── How It Works Section ─────────────────────────────────────────── */}
      <section id="how-it-works" className="bg-white py-20 px-4 sm:px-6 lg:px-8 border-b border-gray-100">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="font-serif font-bold text-2xl sm:text-3xl md:text-4xl text-gray-900 tracking-tight">
            How It Works
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-2">
            Three simple steps to a smoother journey.
          </p>

          {/* Stepper */}
          <div className="relative mt-14">
            {/* Desktop connecting horizontal line */}
            <div
              className="hidden md:block absolute top-7 left-[15%] right-[15%] h-0.5 bg-gray-200 -z-0"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6 relative z-10">
              {/* Step 1 */}
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full border-2 border-teal-200 bg-white text-[#00897B] shadow-sm flex items-center justify-center">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-900 text-base mt-4 mb-1">
                  1. Search Your Route
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 max-w-xs leading-relaxed">
                  Enter your starting point and destination to find the best available transport options.
                </p>
              </div>

              {/* Step 2 */}
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full border-2 border-amber-200 bg-white text-[#D97706] shadow-sm flex items-center justify-center">
                  <ClipboardCheck className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-900 text-base mt-4 mb-1">
                  2. Verify Details
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 max-w-xs leading-relaxed">
                  Check community-reported fares, bus availability, and real-time traffic conditions.
                </p>
              </div>

              {/* Step 3 */}
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full border-2 border-blue-200 bg-white text-[#2563EB] shadow-sm flex items-center justify-center">
                  <Bus className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-900 text-base mt-4 mb-1">
                  3. Ride with Confidence
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 max-w-xs leading-relaxed">
                  Board your transport knowing exactly what to expect on your journey.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Business Banner Section ──────────────────────────────────────── */}
      <section
        id="business"
        className="bg-[#009688] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 text-center text-white scroll-mt-16"
      >
        <div className="max-w-3xl mx-auto flex flex-col items-center gap-4">
          <h2 className="font-serif font-bold text-2xl sm:text-3xl md:text-4xl text-white tracking-tight">
            Are you a Business Owner or Transport Operator?
          </h2>
          <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl mt-1">
            Register to list your services and connect directly with thousands of daily commuters. Access our Vendor Portal today and enjoy 7 days of Pro features for free.
          </p>
          <div className="pt-4">
            <button
              type="button"
              onClick={() => navigate("/auth/vendor/register")}
              className="bg-[#F5B800] hover:bg-[#FFCA28] text-[#1A1A1A] font-semibold text-sm px-8 py-3.5 rounded-full shadow-lg active:scale-[0.98] transition-all cursor-pointer"
            >
              Join as a Vendor
            </button>
          </div>
        </div>
      </section>

      {/* ─── Footer Section ───────────────────────────────────────────────── */}
      <footer className="bg-[#0B0F17] py-10 px-4 sm:px-6 lg:px-8 border-t border-white/5 text-center">
        <div className="max-w-6xl mx-auto flex flex-col items-center justify-center gap-3">
          {/* BTBS Brand Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center p-0.5">
              <img src={btbsLogo} alt="BTBS Logo" className="w-full h-full object-contain" />
            </div>
            <span className="text-white text-xs font-bold tracking-wider uppercase">
              Beyond The Bus Stop
            </span>
          </div>

          {/* Dynamic Copyright Year */}
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} Beyond The Bus Stop. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default SplashScreen;
