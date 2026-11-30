import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check, Hospital, Menu, Shield, ShoppingBasket, X } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import RouteSearchBox from "../components/RouteSearchBox";
import CityMap from "../components/landing/CityMap";
import Reveal from "../components/Reveal";
import { buildSearchParams } from "../lib/search";
import type { LocationPlace } from "../types/routes";

// Design reference: light, monochrome mobility landing (Dribbble "Ride Sharing
// App Landing Page"): centred headline, black pill CTA, soft 3D city map with a
// route and a floating trip card. Grey panels and lots of white space below.

const NAV = [
  { href: "#plan", label: "Plan a trip" },
  { href: "#features", label: "Features" },
  { href: "#confidence", label: "How fares work" },
  { href: "#business", label: "Business" },
];

const Container = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>
);

const PillLink = ({ to, children, light = false }: { to: string; children: React.ReactNode; light?: boolean }) => (
  <Link
    to={to}
    className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-medium transition ${
      light ? "bg-white text-ink ring-1 ring-line hover:ring-ink-faint" : "bg-ink text-white shadow-[0_10px_30px_-10px_rgba(17,24,39,0.6)] hover:bg-black"
    }`}
  >
    {children}
  </Link>
);

const SectionTitle = ({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) => (
  <div className="mx-auto max-w-2xl text-center">
    <p className="text-sm font-medium text-ink-muted">{kicker}</p>
    <h2 className="mt-3 text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[44px]">{title}</h2>
    {sub && <p className="mt-4 text-[17px] leading-relaxed text-ink-muted">{sub}</p>}
  </div>
);

/** Floating "your route" card that sits on the hero map. */
const TripCard = () => (
  <div className="w-[230px] rounded-2xl bg-white p-4 text-left shadow-[0_20px_50px_-15px_rgba(17,24,39,0.35)] ring-1 ring-black/5">
    <p className="text-[11px] font-medium text-ink-muted">Your route</p>
    <p className="mt-0.5 text-sm font-semibold text-ink">Ojota → CMS · Danfo</p>
    <div className="mt-3 flex items-end justify-between">
      <p className="text-2xl font-semibold tracking-tight text-ink">₦600–700</p>
      <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">High 81%</span>
    </div>
    <div className="mt-3 flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full bg-ink" />
      <span className="h-0.5 flex-1 rounded bg-ink" />
      <span className="h-2 w-2 rounded-full border-2 border-ink bg-white" />
      <span className="h-0.5 flex-1 rounded bg-line" />
      <span className="h-2 w-2 rounded-full bg-brand-600" />
    </div>
    <div className="mt-1.5 flex justify-between text-[10px] text-ink-muted">
      <span>Ojota</span>
      <span>Obalende</span>
      <span>CMS</span>
    </div>
  </div>
);

const SplashScreen = () => {
  const navigate = useNavigate();
  const { isAuthenticated, session } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={session?.role === "business" ? "/vendor/home" : "/home"} replace />;
  }

  // Searching needs no account (PRD): straight to results
  const handleSearch = (origin: LocationPlace, destination: LocationPlace) => {
    navigate(`/search?${buildSearchParams(origin, destination).toString()}`, { state: { origin, destination } });
  };

  return (
    <div className="min-h-dvh bg-white text-ink antialiased">
      {/* ── Navigation ─────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl safe-top">
        <Container className="flex h-16 items-center justify-between sm:h-20">
          <Link to="/" className="flex items-center gap-2" aria-label="Beyond the Bus Stop home">
            <img src="/icons/logo-mark.svg" alt="" className="h-7 w-7" />
            <span className="text-[17px] font-semibold tracking-tight">BTBS</span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="text-sm text-ink-soft transition hover:text-ink">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            <Link to="/auth/login" className="text-sm font-medium text-ink-soft hover:text-ink">
              Log in
            </Link>
            <Link to="/auth/role-select" className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white hover:bg-black">
              Sign up
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="-mr-2 rounded-full p-2 md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </Container>

        {menuOpen && (
          <div className="border-t border-line bg-white md:hidden">
            <Container className="flex flex-col py-2">
              {NAV.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="py-3.5 text-[17px] text-ink">
                  {item.label}
                </a>
              ))}
              <div className="mb-3 mt-2 grid grid-cols-2 gap-3">
                <Link to="/auth/login" className="rounded-full py-3 text-center font-medium ring-1 ring-line">
                  Log in
                </Link>
                <Link to="/auth/role-select" className="rounded-full bg-ink py-3 text-center font-medium text-white">
                  Sign up
                </Link>
              </div>
            </Container>
          </div>
        )}
      </header>

      <main>
        {/* ── Hero ───────────────────────────────────────────────────────── */}
        <section className="relative">
          <Container className="stagger pt-10 text-center sm:pt-16">
            <h1 className="mx-auto max-w-3xl text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[68px]">
              Know the fare,
              <br />
              before you board
            </h1>
            <p className="mx-auto mt-5 max-w-md text-[17px] leading-relaxed text-ink-muted sm:text-lg">
              Danfo and keke routes across Lagos, with the fares riders actually paid and how sure we are.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="#plan"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 text-[15px] font-medium text-white shadow-[0_10px_30px_-10px_rgba(17,24,39,0.6)] transition hover:bg-black"
              >
                Find a route <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#business" className="px-4 py-3 text-[15px] font-medium text-ink-soft hover:text-ink">
                I run a business
              </a>
            </div>
          </Container>

          <div className="relative mt-6 animate-[btbs-fade-up_0.8s_0.25s_cubic-bezier(0.2,0.8,0.2,1)_both] sm:mt-10">
            <CityMap />
            <div className="float-soft absolute right-[6%] top-[8%] z-20 hidden sm:block lg:right-[16%]">
              <TripCard />
            </div>
            <div className="relative z-20 -mt-16 flex justify-center sm:hidden">
              <TripCard />
            </div>
          </div>
        </section>

        {/* ── Plan a trip ────────────────────────────────────────────────── */}
        <section id="plan" className="scroll-mt-24 py-20 sm:py-28">
          <Container>
            <Reveal><SectionTitle kicker="Plan a trip" title="Where are you going?" sub="Free, and you don't need an account to search." /></Reveal>
            <div className="mx-auto mt-10 max-w-xl rounded-[28px] bg-surface p-3 sm:p-4">
              <div className="rounded-[22px] bg-white p-1 ring-1 ring-black/5">
                <RouteSearchBox onSearch={handleSearch} />
              </div>
            </div>
          </Container>
        </section>

        {/* ── Features ───────────────────────────────────────────────────── */}
        <section id="features" className="scroll-mt-24 pb-20 sm:pb-28">
          <Container>
            <Reveal><SectionTitle kicker="Features" title="Everything you need before you step out" /></Reveal>

            <div className="mt-14 grid gap-4 md:grid-cols-3">
              {/* Fare range */}
              <Reveal delay={0} className="flex"><article className="flex flex-1 flex-col rounded-[28px] bg-surface p-7">
                <div className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
                  <p className="text-xs text-ink-muted">Typical fare</p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight">₦550 – ₦700</p>
                  <div className="relative mt-4 h-2 rounded-full bg-line">
                    <span className="absolute inset-y-0 left-[22%] right-[30%] rounded-full bg-ink" />
                    <span className="absolute -top-1 left-[48%] h-4 w-4 rounded-full border-[3px] border-white bg-brand-600 shadow" />
                  </div>
                  <p className="mt-3 text-xs text-ink-muted">Most riders paid ₦650</p>
                </div>
                <h3 className="mt-6 text-lg font-semibold">Fair fare, every time</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">
                  Carry the right cash and spot a "JJC price" before the conductor names it.
                </p>
              </article></Reveal>

              {/* Guidance */}
              <Reveal delay={90} className="flex"><article className="flex flex-1 flex-col rounded-[28px] bg-surface p-7">
                <div className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
                  {[
                    ["Board", "Egbeda bus stop"],
                    ["Change", "Ikeja Along"],
                    ["Get off", "Computer Village"],
                  ].map(([label, place], i) => (
                    <div key={label} className="flex items-center gap-3 py-1.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${i === 2 ? "bg-brand-600" : "bg-ink"}`} />
                      <span className="w-14 text-xs text-ink-muted">{label}</span>
                      <span className="text-sm font-medium">{place}</span>
                    </div>
                  ))}
                </div>
                <h3 className="mt-6 text-lg font-semibold">Know exactly where to stop</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">
                  Where to board, where to change and where to get off. No asking strangers.
                </p>
              </article></Reveal>

              {/* Safety */}
              <Reveal delay={180} className="flex"><article className="flex flex-1 flex-col rounded-[28px] bg-surface p-7">
                <div className="flex flex-col gap-2 rounded-2xl bg-white p-5 ring-1 ring-black/5">
                  {[
                    { icon: <Hospital className="h-4 w-4" />, name: "Hospital", d: "0.4 km" },
                    { icon: <Shield className="h-4 w-4" />, name: "Police station", d: "1.1 km" },
                    { icon: <ShoppingBasket className="h-4 w-4" />, name: "Market", d: "0.9 km" },
                  ].map((row) => (
                    <div key={row.name} className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface">{row.icon}</span>
                      <span className="flex-1 text-sm font-medium">{row.name}</span>
                      <span className="text-xs text-ink-muted">{row.d}</span>
                    </div>
                  ))}
                </div>
                <h3 className="mt-6 text-lg font-semibold">Safety along the way</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">
                  Hospitals, police stations and markets near your stops, a tap away.
                </p>
              </article></Reveal>
            </div>

            {/* Share trip: wide */}
            <Reveal className="mt-4"><article className="grid items-center gap-8 rounded-[28px] bg-surface p-7 sm:p-10 md:grid-cols-2">
              <div>
                <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">Let someone know you're on your way</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-muted sm:text-base">
                  Share your route, fare and arrival time with a trusted contact in one tap. They follow your trip live,
                  no app needed.
                </p>
              </div>
              <div className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-ink-muted">Shared with Mum</p>
                    <p className="text-sm font-semibold">Arriving around 8:40 am</p>
                  </div>
                  <span className="flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-600" /> Live
                  </span>
                </div>
                <div className="mt-5 flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-ink" />
                  <span className="h-1 flex-[3] rounded-full bg-ink" />
                  <span className="h-4 w-4 rounded-full border-[3px] border-white bg-ink shadow" />
                  <span className="h-1 flex-[2] rounded-full bg-line" />
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />
                </div>
              </div>
            </article></Reveal>
          </Container>
        </section>

        {/* ── Confidence ─────────────────────────────────────────────────── */}
        <section id="confidence" className="scroll-mt-24 border-t border-line py-20 sm:py-28">
          <Container className="grid items-center gap-12 md:grid-cols-2">
            <Reveal>
              <p className="text-sm font-medium text-ink-muted">How fares work</p>
              <h2 className="mt-3 text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[44px]">
                Prices from riders, not guesses
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-ink-muted">
                After a trip, riders confirm what they paid. Each route gets a confidence score from how closely those
                fares agree, how many riders confirmed and how recently.
              </p>
              <ul className="mt-6 space-y-3 text-[15px]">
                {["Updated the moment someone confirms", "One confirmation per rider per route, to stop gaming", "Outliers can't drag the range"].map((line) => (
                  <li key={line} className="flex items-center gap-3">
                    <Check className="h-4 w-4 text-brand-600" /> {line}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={120} className="rounded-[28px] bg-surface p-3">
              {[
                { level: "High", note: "Many recent riders agree", score: 81, bar: "bg-brand-600" },
                { level: "Medium", note: "A good guide; carry a little extra", score: 55, bar: "bg-ink-soft" },
                { level: "Unconfirmed", note: "Be the first to confirm", score: 12, bar: "bg-ink-faint" },
              ].map((row) => (
                <div key={row.level} className="m-1 rounded-2xl bg-white p-5 ring-1 ring-black/5">
                  <div className="flex items-baseline justify-between">
                    <p className="font-semibold">{row.level}</p>
                    <p className="text-sm text-ink-muted">{row.score}/100</p>
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-line">
                    <div className={`h-1.5 rounded-full ${row.bar}`} style={{ width: `${row.score}%` }} />
                  </div>
                  <p className="mt-2 text-sm text-ink-muted">{row.note}</p>
                </div>
              ))}
            </Reveal>
          </Container>
        </section>

        {/* ── Business ───────────────────────────────────────────────────── */}
        <section id="business" className="scroll-mt-24 pb-20 sm:pb-28">
          <Container>
            <Reveal className="grid gap-10 rounded-[32px] bg-surface p-8 sm:p-14 md:grid-cols-[1.3fr_1fr] md:items-center">
              <div>
                <p className="text-sm font-medium text-ink-muted">For local businesses</p>
                <h2 className="mt-3 text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[44px]">
                  Be found by the commuters passing your door
                </h2>
                <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-ink-muted">
                  Boosted Placement shows your shop first to riders on nearby routes, clearly labelled, with views and
                  reach you can track.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <PillLink to="/auth/vendor/register">
                    Start a free week <ArrowRight className="h-4 w-4" />
                  </PillLink>
                  <PillLink to="/auth/login" light>
                    Business log in
                  </PillLink>
                </div>
              </div>
              <div className="rounded-3xl bg-white p-7 ring-1 ring-black/5">
                <p className="text-sm text-ink-muted">Boosted Placement</p>
                <p className="mt-2 text-5xl font-semibold tracking-tight">
                  ₦1,500<span className="text-base font-normal text-ink-muted"> /week</span>
                </p>
                <ul className="mt-6 space-y-3 text-[15px]">
                  {["First week free", "Top of nearby results", "Views and reach analytics", "Secure payment with Paystack"].map((perk) => (
                    <li key={perk} className="flex items-center gap-3">
                      <Check className="h-4 w-4 text-brand-600" /> {perk}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </Container>
        </section>

        {/* ── Closing CTA ────────────────────────────────────────────────── */}
        <section className="pb-24 text-center">
          <Container>
            <h2 className="text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[56px]">
              Your next trip
              <br />
              starts here
            </h2>
            <div className="mt-8 flex justify-center">
              <PillLink to="/auth/commuter/register">
                Create a free account <ArrowUpRight className="h-4 w-4" />
              </PillLink>
            </div>
            <p className="mt-4 text-sm text-ink-muted">Add it to your home screen and it works like an app.</p>
          </Container>
        </section>
      </main>

      <footer className="border-t border-line py-10 safe-bottom">
        <Container className="flex flex-col gap-4 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-ink">
            <img src="/icons/logo-mark.svg" alt="" className="h-6 w-6" />
            <span className="font-semibold">Beyond the Bus Stop</span>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#plan" className="hover:text-ink">Plan a trip</a>
            <a href="#business" className="hover:text-ink">Advertise</a>
            <Link to="/auth/login" className="hover:text-ink">Log in</Link>
            <span>© {new Date().getFullYear()} BTBS</span>
          </div>
        </Container>
      </footer>
    </div>
  );
};

export default SplashScreen;
