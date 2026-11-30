import CityMap from "../../components/landing/CityMap";

/** Shared atoms used across all auth pages. Not exported from components — auth-only. */

export const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">
    <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" />
    <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
    <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" />
    <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z" />
  </svg>
);

export const EyeIcon = ({ open }: { open: boolean }) =>
  open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" strokeLinecap="round" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

export const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 11V7a5 5 0 0110 0v4" />
  </svg>
);

export const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

export const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

/** Divider between primary and secondary actions */
export const OrDivider = () => (
  <div className="flex w-full items-center gap-3">
    <div className="h-px flex-1 bg-line" />
    <span className="text-xs text-ink-faint">or</span>
    <div className="h-px flex-1 bg-line" />
  </div>
);

/**
 * Shared layout for every auth screen (login, sign-up, verify, reset).
 * Phone: logo bar on top, form below. Desktop: form on the left, a quiet
 * brand panel on the right. Content animates in once.
 */
export const AuthShell = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-dvh bg-white">
    <div className="flex flex-1 flex-col px-5 safe-top sm:px-10">
      <header className="flex h-16 items-center sm:h-20">
        <a href="/" className="flex items-center gap-2" aria-label="Beyond the Bus Stop home">
          <img src="/icons/logo-mark.svg" alt="" className="h-7 w-7" />
          <span className="text-[17px] font-semibold tracking-tight text-ink">BTBS</span>
        </a>
      </header>
      <main className="flex flex-1 items-center justify-center pb-12 pt-4">
        <div className="auth-stack flex w-full max-w-[400px] flex-col items-stretch gap-6">{children}</div>
      </main>
    </div>

    <aside className="relative hidden w-[44%] max-w-[640px] overflow-hidden bg-surface lg:block" aria-hidden="true">
      <div className="absolute inset-x-0 top-10 opacity-90">
        <CityMap />
      </div>
      <div className="relative flex h-full flex-col justify-end p-12">
        <div className="float-soft mb-10 w-[260px] self-end rounded-2xl bg-white p-5 shadow-[0_20px_50px_-15px_rgba(17,24,39,0.25)] ring-1 ring-black/5">
          <p className="text-xs text-ink-muted">Ojota → CMS · Danfo</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-ink">₦600–700</p>
          <div className="mt-3 h-1.5 rounded-full bg-line">
            <div className="h-1.5 w-4/5 rounded-full bg-brand-500" />
          </div>
          <p className="mt-2 text-xs font-medium text-brand-700">High confidence · 10 riders this week</p>
        </div>
        <p className="max-w-sm text-[28px] font-semibold leading-tight tracking-tight text-ink">
          Know the fare, before you board.
        </p>
        <p className="mt-3 max-w-sm text-ink-muted">Fares confirmed by Lagos commuters, updated every time someone rides.</p>
      </div>
    </aside>
  </div>
);

/** Consistent page heading for auth screens */
export const AuthHeading = ({ title, subtitle }: { title: string; subtitle?: React.ReactNode }) => (
  <div className="flex flex-col gap-1.5">
    <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-ink">{title}</h1>
    {subtitle && <p className="text-[15px] text-ink-muted">{subtitle}</p>}
  </div>
);
