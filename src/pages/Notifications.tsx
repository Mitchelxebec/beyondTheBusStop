import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck, Coins, Flag, Star, CreditCard, Clock, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { BottomNavBar, VENDOR_NAV_ITEMS } from "../components";
import PushSettingsCard from "../components/PushSettingsCard";
import { useAuth } from "../contexts/AuthContext";
import { useMarkRead, useNotificationList } from "../hooks/useNotifications";
import { formatTimeAgo } from "../types/routes";
import type { AppNotification, NotificationType } from "../services/notifications";

const ICONS: Record<NotificationType, ReactNode> = {
  confirm_fare: <Coins className="h-5 w-5" />,
  report_update: <Flag className="h-5 w-5" />,
  trial_ending: <Clock className="h-5 w-5" />,
  subscription_ending: <Clock className="h-5 w-5" />,
  subscription_expired: <Clock className="h-5 w-5" />,
  payment_success: <CreditCard className="h-5 w-5" />,
  new_review: <Star className="h-5 w-5" />,
  test: <Sparkles className="h-5 w-5" />,
};

const Notifications = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const { data, isLoading, isError, refetch } = useNotificationList();
  const markRead = useMarkRead();

  const notifications = data?.notifications ?? [];
  const unread = data?.unreadCount ?? 0;

  const open = (n: AppNotification) => {
    if (!n.readAt) markRead.mutate(n._id);
    navigate(n.url || "/");
  };

  return (
    <div className="min-h-dvh bg-surface">
      <BottomNavBar items={session?.role === "business" ? VENDOR_NAV_ITEMS : undefined} />

      <main className="mx-auto w-full max-w-2xl px-4 pb-16 pt-20 sm:px-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Notifications</h1>
          {unread > 0 && (
            <button
              type="button"
              onClick={() => markRead.mutate("all")}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50"
            >
              <CheckCheck className="h-4 w-4" /> Mark all read
            </button>
          )}
        </div>

        <PushSettingsCard />

        <section className="mt-6" aria-label="Inbox">
          {isLoading && (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
          )}

          {isError && (
            <div className="rounded-2xl border border-line bg-white p-5 text-center">
              <p className="text-sm text-ink-muted">Couldn't load notifications.</p>
              <button type="button" onClick={() => refetch()} className="mt-2 text-sm font-semibold text-brand-700">
                Try again
              </button>
            </div>
          )}

          {!isLoading && !isError && notifications.length === 0 && (
            <div className="rounded-2xl border border-line bg-white px-5 py-10 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <Bell className="h-6 w-6" />
              </span>
              <p className="mt-3 font-semibold text-ink">You're all caught up</p>
              <p className="mt-1 text-sm text-ink-muted">Fare reminders and updates will show up here.</p>
            </div>
          )}

          <ul className="space-y-2">
            {notifications.map((n) => (
              <li key={n._id}>
                <button
                  type="button"
                  onClick={() => open(n)}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition hover:border-brand-300 ${
                    n.readAt ? "border-line bg-white" : "border-brand-100 bg-brand-50"
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 ring-1 ring-line">
                    {ICONS[n.type] ?? <Bell className="h-5 w-5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-ink">{n.title}</span>
                      <span className="shrink-0 text-xs text-ink-faint">{formatTimeAgo(n.createdAt)}</span>
                    </span>
                    <span className="mt-0.5 block text-sm text-ink-soft">{n.body}</span>
                  </span>
                  {!n.readAt && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-600" aria-label="Unread" />}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
};

export default Notifications;
