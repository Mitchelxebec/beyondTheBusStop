import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, type RouteObject } from "react-router-dom";
import PageLoader from "./components/PageLoader";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";

// ── Lazy page imports ─────────────────────────────────────────────────────
const SplashScreen          = lazy(() => import("./pages/SplashScreen"));
const Onboarding1           = lazy(() => import("./pages/auth/Onboarding1"));
const Onboarding2           = lazy(() => import("./pages/auth/Onboarding2"));
const Onboarding3           = lazy(() => import("./pages/auth/Onboarding3"));
const RoleSelect            = lazy(() => import("./pages/auth/RoleSelect"));
const Login                 = lazy(() => import("./pages/auth/Login"));
const CommuterRegister      = lazy(() => import("./pages/auth/CommuterRegister"));
const VendorRegister        = lazy(() => import("./pages/auth/VendorRegister"));
const VerifyEmail           = lazy(() => import("./pages/auth/VerifyEmail"));
const ForgotPassword        = lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPassword         = lazy(() => import("./pages/auth/ResetPassword"));
const ResetSuccess          = lazy(() => import("./pages/auth/ResetSuccess"));
const ResetOtp              = lazy(() => import("./pages/auth/ResetOtp"));
const CommuterHomeDashboard = lazy(() => import("./pages/CommuterHomeDashboard"));
const VendorDashboard       = lazy(() => import("./pages/VendorDashboard"));
const VendorRoutes          = lazy(() => import("./pages/vendor/VendorRoutes"));
const VendorAnalytics        = lazy(() => import("./pages/vendor/VendorAnalytics"));
const VendorUpgrade         = lazy(() => import("./pages/vendor/VendorUpgrade"));
const VendorProfile         = lazy(() => import("./pages/vendor/VendorProfile"));
const CreateListing         = lazy(() => import("./pages/vendor/CreateListing"));
const SubscriptionManagement = lazy(() => import("./pages/vendor/SubscriptionManagement"));
const SearchResults         = lazy(() => import("./pages/commuter/SearchResults"));
const CommuterProfile       = lazy(() => import("./pages/commuter/CommuterProfile"));
const SavedRoutes           = lazy(() => import("./pages/commuter/SavedRoutes"));
const ShareTrip             = lazy(() => import("./pages/commuter/ShareTrip"));
const RouteDetails          = lazy(() => import("./pages/commuter/RouteDetails"));
const RouteNearbyEssentials = lazy(() => import("./pages/commuter/RouteNearbyEssentials"));
const PublicTrip            = lazy(() => import("./pages/commuter/PublicTrip"));

const NotFound              = lazy(() => import("./pages/NotFound"));
const Notifications         = lazy(() => import("./pages/Notifications"));
const SubscriptionTrialOffer = lazy(() => import("./pages/vendor/SubscriptionTrialOffer"));
const MyListings             = lazy(() => import("./pages/vendor/MyListings"));

/** Keeps ?return= and other query params when redirecting old login URLs */
const LoginRedirect = () => <Navigate to={`/auth/login${window.location.search}`} replace />;

const s = (el: React.ReactNode) => (
  <Suspense fallback={<PageLoader />}>{el}</Suspense>
);

// Guest-only wrapper (kicks logged-in users to their home)
const guest = (el: React.ReactNode) => (
  <Suspense fallback={<PageLoader />}>
    <GuestRoute>{el}</GuestRoute>
  </Suspense>
);

// Auth-required wrapper, optional role check
const auth = (el: React.ReactNode, role?: "commuter" | "business") => (
  <Suspense fallback={<PageLoader />}>
    <ProtectedRoute role={role}>{el}</ProtectedRoute>
  </Suspense>
);


// Dev-only routes. `import.meta.env.DEV` is statically false in production, so
// this array (and the showcase chunk) is dropped from the build entirely.
const devRoutes: RouteObject[] = import.meta.env.DEV
  ? (() => {
      const ComponentShowcase = lazy(() => import("./pages/ComponentShowcase"));
      return [
        { path: "/components-showcase",     element: s(<ComponentShowcase />) },
        { path: "/dev/vendor",              element: s(<VendorDashboard />) },
        { path: "/dev/vendor-routes",       element: s(<VendorRoutes />) },
        { path: "/dev/vendor-upgrade",       element: s(<VendorUpgrade />) },
        { path: "/dev/vendor-analytics",     element: s(<VendorAnalytics />) },
        { path: "/dev/profile",             element: s(<CommuterProfile />) },
        { path: "/dev/saved-routes",        element: s(<SavedRoutes />) },
        { path: "/dev/routes/:id",          element: s(<RouteDetails />) },
        { path: "/dev/create-listing",      element: s(<CreateListing />) },
        { path: "/dev/subscription",         element: s(<SubscriptionManagement />) },
        { path: "/dev/subscription-trialOffer", element: s(<SubscriptionTrialOffer />) },
        { path: "/dev/my-listings",            element: s(<MyListings />) },
        { path: "/dev/share",               element: s(<ShareTrip />) },
      ];
    })()
  : [];

export const router = createBrowserRouter([
  // ── Public (no auth needed) ───────────────────────────────────────────────
  { path: "/trip/:shareToken",        element: s(<PublicTrip />) },
  { path: "/",                        element: s(<SplashScreen />) },
  { path: "/onboarding",              element: <Navigate to="/onboarding/1" replace /> },
  { path: "/onboarding/1",            element: s(<Onboarding1 />) },
  { path: "/onboarding/2",            element: s(<Onboarding2 />) },
  { path: "/onboarding/3",            element: s(<Onboarding3 />) },

  // ── Guest-only (logged-in users bounce to their home) ──────────────────────
  { path: "/auth/role-select",        element: guest(<RoleSelect />) },
  { path: "/auth/login",              element: guest(<Login />) },
  // Old role-specific login URLs (emails, bookmarks) still work
  { path: "/auth/commuter/login",     element: <LoginRedirect /> },
  { path: "/auth/commuter/register",  element: guest(<CommuterRegister />) },
  { path: "/auth/vendor/login",       element: <LoginRedirect /> },
  { path: "/auth/vendor/register",    element: guest(<VendorRegister />) },
  { path: "/auth/verify-email",       element: guest(<VerifyEmail />) },
  { path: "/auth/forgot-password",    element: guest(<ForgotPassword />) },
  { path: "/auth/reset-otp",          element: guest(<ResetOtp />) },
  { path: "/auth/reset-password",     element: guest(<ResetPassword />) },
  { path: "/auth/reset-success",      element: guest(<ResetSuccess />) },

  // ── Protected: commuter only ───────────────────────────────────────────────
  { path: "/home",                    element: auth(<CommuterHomeDashboard />, "commuter") },
  { path: "/commuter/home",           element: <Navigate to="/home" replace /> },

  // ── Protected: business / vendor only ──────────────────────────────────────
  { path: "/vendor/home",             element: auth(<VendorDashboard />, "business") },
  { path: "/vendor/dashboard",        element: <Navigate to="/vendor/home" replace /> },
  { path: "/vendor/upgrade",          element: auth(<VendorUpgrade />, "business") },
  { path: "/vendor/analytics",        element: auth(<VendorAnalytics />, "business") },
  { path: "/vendor/profile",          element: auth(<VendorProfile />, "business") },
  { path: "/vendor/create-listing",   element: auth(<CreateListing />, "business") },
  { path: "/vendor/subscription",      element: auth(<SubscriptionManagement />, "business") },
  { path: "/vendor/subscription/trial", element: auth(<SubscriptionTrialOffer />, "business") },
  { path: "/vendor/listings",           element: auth(<MyListings />, "business") },

  // ── Shared: both commuter and business roles ───────────────────────────────
  { path: "/routes",                  element: auth(<VendorRoutes />) },
  { path: "/vendor/routes",           element: auth(<VendorRoutes />) },
  // Route search and details are open to everyone (PRD: no account needed to
  // look up routes and fares); confirming a fare or sharing a trip asks to log in.
  { path: "/search",                  element: s(<SearchResults />) },
  { path: "/routes/search",           element: s(<SearchResults />) },
  { path: "/routes/saved",            element: auth(<SavedRoutes />, "commuter") },
  { path: "/saved-routes",            element: auth(<SavedRoutes />, "commuter") },
  { path: "/routes/:id",              element: s(<RouteDetails />) },
  { path: "/routes/:id/nearby-essentials", element: s(<RouteNearbyEssentials />) },
  { path: "/notifications",           element: auth(<Notifications />) },
  { path: "/share",                   element: auth(<ShareTrip />, "commuter") },

  { path: "/profile",                 element: auth(<CommuterProfile />, "commuter") },

  // ── Dev (unguarded) — only registered in `vite dev`, absent from prod builds
  ...devRoutes,

  // ── Catch-all ─────────────────────────────────────────────────────────────
  { path: "*",                        element: s(<NotFound />) },
]);
