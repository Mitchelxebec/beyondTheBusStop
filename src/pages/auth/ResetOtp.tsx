import { useEffect } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { forgotPassword, verifyResetOtp } from "../../services/auth";
import { BackButton } from "../../components";
import { useOtpInput } from "../../hooks/useOtpInput";
import { useCountdown } from "../../hooks/useCountdown";
import { AuthHeading, AuthShell } from "./_shared";

const OTP_LENGTH = 6;
const COUNTDOWN_SECONDS = 60;

// Lock icon — visually distinct from VerifyEmail's shield
const ResetOtp = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as { email?: string; role?: string };
  const email = state.email ?? "";

  const { digits, code, isComplete, inputProps, handlePaste } = useOtpInput(OTP_LENGTH);
  const { countdown, restart: restartCountdown } = useCountdown(COUNTDOWN_SECONDS);

  // Verify OTP for password reset — uses the dedicated /auth/verify-reset-otp endpoint
  const { mutate: doVerify, isPending, error } = useMutation({
    mutationFn: () => verifyResetOtp({ email, otp: code }),
    onSuccess: () =>
      navigate("/auth/reset-password", { state: { email, otp: code, role: state.role } }),
  });

  // Resend: re-request the reset code (/auth/resend-otp is for email verification)
  const {
    mutate: doResend,
    reset: resetResend,
    isPending: resending,
    isSuccess: resent,
    error: resendError,
  } = useMutation({
    mutationFn: () => forgotPassword({ email }),
    onSuccess: () => restartCountdown(),
    onError: () => {},
  });

  // When the countdown runs out, clear the last resend result so the
  // "Resend code now" button is always available again.
  useEffect(() => {
    if (countdown === 0) resetResend();
  }, [countdown, resetResend]);

  const canResend  = countdown === 0 && !resending;
  const pad        = (n: number) => String(n).padStart(2, "0");

  // No email (e.g. page opened directly): restart the reset flow.
  if (!email) {
    return (
      <Navigate
        to="/auth/forgot-password"
        replace
        state={{ role: state.role, notice: "Enter your email to get a password reset code." }}
      />
    );
  }

  return (
    <AuthShell>
      <BackButton onClick={() => navigate(-1)} />

        <AuthHeading
          title="Enter your code"
          subtitle={<>We sent a password reset code to <span className="font-semibold text-ink">{email}</span></>}
        />

        {/* OTP boxes */}
        <div
          className="grid w-full grid-cols-6 gap-2 sm:gap-3"
          role="group"
          aria-label="Reset code"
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
                <span className="font-semibold tabular-nums text-ink">0:{pad(countdown)}</span>
              </p>
            </>
          ) : (
            <>
              {resendError && (
                <span className="text-center text-ink-muted">
                  {resendError instanceof Error ? resendError.message : "Resend unavailable."} Please try again.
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
          {isPending ? "Verifying…" : "Verify code"}
        </button>

    </AuthShell>
  );
};

export default ResetOtp;
