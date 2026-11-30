import type { ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Bell } from "lucide-react";
import { DEFAULT_NAV_ITEMS } from "./navItems";
import { useAuth } from "../contexts/AuthContext";
import { useUnreadCount } from "../hooks/useNotifications";

// ─── Public interface ──────────────────────────────────────────────────────────

export interface NavItem {
  label: string;
  path: string;
  /** Component reference — rendered fresh each time, never a stale JSX object */
  Icon?: () => ReactNode;
}

interface NavBarProps {
  items?: NavItem[];
}

const HeaderBell = () => {
  const { data: unread = 0 } = useUnreadCount();
  return (
    <NavLink
      to="/notifications"
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
      className={({ isActive }) =>
        `relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-surface ${
          isActive ? "text-ink" : "text-ink-soft"
        }`
      }
    >
      <Bell className="h-5 w-5" />
      {unread > 0 && (
        <span className="absolute right-1 top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </NavLink>
  );
};

/**
 * App navigation.
 * Phone: slim top bar (logo + notifications) and a bottom tab bar, like a native app.
 * Desktop: one top bar with the section links.
 * (Name kept for existing imports.)
 */
const BottomNavBar = ({ items = DEFAULT_NAV_ITEMS }: NavBarProps) => {
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  // Longest matching path wins, so /routes/saved highlights "Saved", not "Routes"
  const activeIndex = items.reduce(
    (best, item, i) =>
      (pathname === item.path || pathname.startsWith(item.path + "/")) &&
      (best < 0 || item.path.length > items[best].path.length)
        ? i
        : best,
    -1
  );
  const home = items[0]?.path ?? "/home";

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line/80 bg-white/85 backdrop-blur-xl safe-top" aria-label="Site header">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <NavLink to={isAuthenticated ? home : "/"} className="flex items-center gap-2" aria-label="Beyond the Bus Stop home">
            <img src="/icons/logo-mark.svg" alt="" className="h-7 w-7" />
            <span className="text-[17px] font-semibold tracking-tight text-ink">BTBS</span>
          </NavLink>

          <nav className={`hidden items-center gap-1 ${isAuthenticated ? "md:flex" : ""}`} aria-label="Main navigation">
            {items.map(({ label, path }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive ? "bg-surface text-ink" : "text-ink-muted hover:text-ink"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            {isAuthenticated ? (
              <HeaderBell />
            ) : (
              <>
                <NavLink to="/auth/login" className="rounded-full px-3 py-2 text-sm font-medium text-ink-soft hover:text-ink">
                  Log in
                </NavLink>
                <NavLink to="/auth/role-select" className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-black">
                  Sign up
                </NavLink>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Phone tab bar: floating "liquid glass" capsule (iOS style). Guests browsing
          routes don't get it: every tab needs an account. */}
      {isAuthenticated && (
      <nav
        className="app-tabbar pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 md:hidden"
        style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
        aria-label="Main navigation"
      >
        <div
          className="glass-bar pointer-events-auto relative grid h-[62px] w-full max-w-[380px] rounded-full p-1"
          style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
        >
          {/* Sliding highlight behind the active tab */}
          {activeIndex >= 0 && (
            <span
              aria-hidden="true"
              className="glass-lens absolute inset-y-1 left-1 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.32,1.4,0.5,1)]"
              style={{
                width: `calc((100% - 0.5rem) / ${items.length})`,
                transform: `translateX(${activeIndex * 100}%)`,
              }}
            />
          )}
          {items.map(({ label, path, Icon }, index) => (
            <NavLink
              key={path}
              to={path}
              className={`relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full text-[10.5px] font-medium transition-colors duration-300 active:scale-95 ${
                index === activeIndex ? "text-ink" : "text-ink-soft/80"
              }`}
            >
              <span className={`transition-transform duration-300 [&_svg]:h-[22px] [&_svg]:w-[22px] ${index === activeIndex ? "scale-105" : ""}`}>
                {Icon && <Icon />}
              </span>
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
      )}
    </>
  );
};

export default BottomNavBar;
