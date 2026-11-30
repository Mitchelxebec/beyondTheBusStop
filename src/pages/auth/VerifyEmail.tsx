import { useRef, useEffect } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { verifyOtp, resendOtp } from "../../services/auth";
import { useAuth } from "../../contexts/AuthContext";
import { useOtpInput } from "../../hooks/useOtpInput";
import { useCountdown } from "../../hooks/useCountdown";
import { homePathFor, loginPathFor, registerPathFor, toUserRole } from "../../lib/authRole";
import type { AuthUser, UserRole } from "../../types/auth";
import { AuthHeading, AuthShell } from "./_shared";

const OTP_LENGTH = 6;
const COUNTDOWN_SECONDS = 60;

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, setSession } = useAuth();

  const state = (location.state ?? {}) as { email?: string; role?: string; resend?: boolean };
  const email = state.email ?? "";
  const role: UserRole = toUserRole(state.role) ?? session?.role ?? "commuter";

  const { digits, code, isComplete, inputProps, handlePaste } = useOtpInput(OTP_LENGTH);
  const { countdown, restart: restartCountdown } = useCountdown(COUNTDOWN_SECONDS);

  const { mutate: doVerify, isPending, error } = useMutation({
    mutationFn: () => verifyOtp({ email, otp: code }),
    onSuccess: (data) => {
      // If the backend logs the user in on verification, use that session;
      // otherwise send them to log in with a "verified" notice.
      const token = data.token ?? data.user?.token;
      if (token && data.user) {
        const userRole = toUserRole(data.user.role) ?? role;
        const user = { ...data.user, email: data.user.email ?? email, token, role: userRole } as AuthUser;
        setSession({ token, user, role: userRole });
        navigate(homePathFor(userRole), { replace: true });
        return;
      }
      navigate(`${loginPathFor(role)}?verified=1`, { replace: true, state: { email } });
    },
  });

  const {
    mutate: doResend,
    reset: resetResend,
    isPending: resending,
    isSuccess: resent,
    error: resendError,
  } = useMutation({
    mutationFn: () => resendOtp(email),
    onSuccess: () => restartCountdown(),
    // Don't throw — backend endpoint may not be deployed yet
    onError: () => {},
  });

  // When the countdown runs out, clear the last resend result so the
  // "Resend code now" button is always available again.
  useEffect(() => {
    if (countdown === 0) resetResend();
  }, [countdown, resetResend]);

  // Arriving from a login attempt on an unverified account: send a fresh code.
  const autoResent = useRef(false);
  useEffect(() => {
    if (state.resend && email && !autoResent.current) {
      autoResent.current = true;
      doResend();
    }
  }, [state.resend, email, doResend]);

  const canResend    = countdown === 0 && !resending;
  const pad          = (n: number) => String(n).padStart(2, "0");

  // No email to verify (e.g. page opened directly): send them somewhere useful.
  if (!email) {
    return (
      <Navigate
        to={registerPathFor(role)}
        replace
        state={{ notice: "We couldn't tell which email to verify. Create an account, or log in to get a new verification code." }}
      />
    );
  }

  return (
    <AuthShell>

        <AuthHeading
          title="Check your email"
          subtitle={<>We sent a 6-digit code to <span className="font-semibold text-ink">{email}</span></>}
        />

        {/* OTP boxes */}
        <div
          className="grid w-full grid-cols-6 gap-2 sm:gap-3"
          role="group"
          aria-label="Verification code"
          onPaste={handlePaste}
        >
          {Array.from({ length: OTP_LENGTH }).map((_, i) => (
            <input
              key={i}
              {...inputProps(i)}
              className={`h-14 w-full min-w-0 rounded-xl border bg-white text-center text-xl font-semibold text-ink outline-none transition-[border-color,box-shadow,transform] duration-150 ${
                digits[i] ? "border-ink" : "border-line focus:border-ink focus:ring-4 focus:ring-ink/5"
              }`}
            />
          ))}
        </div>

        {/* Countdown + resend */}
        <div className="flex flex-col items-center gap-1.5 text-sm">
          {countdown > 0 ? (
            <>
              {resent && (
                <span className="font-medium text-brand-700">Code sent again</span>
              )}
              <p className="text-ink-muted">
                Resend code in{" "}
                <span className="font-semibold tabular-nums text-ink">
                  0:{pad(countdown)}
                </span>
              </p>
            </>
          ) : (
            <>
              {resendError && (
                <span className="text-center text-ink-muted">
                  Resend unavailable right now.<br />Check your inbox or try again.
                </span>
              )}
              <button
                type="button"
                disabled={!canResend}
                onClick={() => doResend()}
                className="font-semibold text-ink underline-offset-2 hover:underline disabled:opacity-40"
              >
                {resending ? "Sending…" : "Resend code now"}
              </button>
            </>
          )}
        </div>

        {/* Error */}
        {error && (
          <p role="alert" className="rounded-xl border border-danger/20 bg-danger-50 px-4 py-3 text-sm text-danger">
            {error instanceof Error ? error.message : "Something went wrong. Please try again."}
          </p>
        )}

        {/* CTA */}
        <button
          type="button"
          disabled={!isComplete || isPending}
          onClick={() => doVerify()}
          className="h-12 w-full rounded-full bg-ink text-[15px] font-medium text-white shadow-[0_10px_24px_-12px_rgba(17,24,39,0.7)] transition-[transform,background-color] duration-150 hover:bg-black active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          {isPending ? "Verifying…" : "Verify email"}
        </button>

    </AuthShell>
  );
};

export default VerifyEmail;
