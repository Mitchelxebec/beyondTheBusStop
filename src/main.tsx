import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import { router } from "./routes.tsx";
import { AuthProvider } from "./contexts/AuthContext.tsx";
import InstallPrompt from "./components/InstallPrompt.tsx";
import { clearAppBadge, syncPushSubscription } from "./lib/push.ts";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
        <InstallPrompt />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);

const registerServiceWorker = () => {
  if (!("serviceWorker" in navigator)) return;

  navigator.serviceWorker
    .register("/sw.js")
    .then(() => syncPushSubscription())
    .catch((error) => console.warn("[SW]", error));

  navigator.serviceWorker.addEventListener("message", (event) => {
    // Notification tapped while the app was open: go to its screen
    if (event.data?.type === "navigate" && typeof event.data.url === "string") {
      const url = new URL(event.data.url, window.location.origin);
      if (url.origin === window.location.origin) router.navigate(url.pathname + url.search);
    }
    // The browser rotated the push subscription
    if (event.data?.type === "resubscribe") void syncPushSubscription();
  });
};

// Opening the app counts as seeing the alerts: clear the home-screen badge
clearAppBadge();
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") clearAppBadge();
});

if (document.readyState === "complete") {
  registerServiceWorker();
} else {
  window.addEventListener("load", () => {
    registerServiceWorker();
  });
}
