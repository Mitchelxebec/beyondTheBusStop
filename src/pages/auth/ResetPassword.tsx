import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { resetPassword } from "../../services/auth";
import { loginPathFor, toUserRole } from "../../lib/authRole";
import { BackButton, PrimaryButton, TextInput } from "../../components";
import { AuthHeading, AuthShell, EyeIcon, LockIcon } from "./_shared";

const schema = z.object({
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirm:  z.string(),
}).refine(d => d.password === d.confirm, {
  message: "Passwords don't match",
  path: ["confirm"],
});
type FormValues = z.infer<typeof schema>;

/* Password strength bar */
const getStrength = (pw: string): number => {
  let score = 0;
  if (pw.length >= 6)  score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw))    score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score; // 0–5
};

const strengthLabel = ["", "Weak", "Fair", "Good", "Strong", "Very strong"];
const strengthColor  = ["", "bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-brand-500", "bg-brand-500"];

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { email, otp, role: stateRole } = (location.state ?? {}) as {
    email?: string; otp?: string; role?: string;
  };
  const role = toUserRole(stateRole ?? searchParams.get("role")) ?? "commuter";

  const [showPw, setShowPw]      = useState(false);
  const [showConfirm, setConfirm] = useState(false);
  const [pwValue, setPwValue]    = useState("");

  const { mutate, isPending, error } = useMutation({
    mutationFn: resetPassword,
    // replace: don't leave the OTP sitting in this history entry's state
    onSuccess: () => navigate("/auth/reset-success", { replace: true, state: { role } }),
  });

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = (values: FormValues) => {
    if (!email || !otp) return;
    mutate({ email, otp, newPassword: values.password });
  };

  const strength = getStrength(pwValue);

  // Reached without a verified code (e.g. opened directly): restart the flow.
  if (!email || !otp) {
    return (
      <Navigate
        to="/auth/forgot-password"
        replace
        state={{ role, notice: "Your reset session has expired. Enter your email to get a new code." }}
      />
    );
  }

  return (
    <AuthShell>
        <BackButton onClick={() => navigate(loginPathFor(role))} />

        <AuthHeading title="Set a new password" subtitle="Use at least 6 characters. A longer password is stronger." />

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4 w-full"
          noValidate
        >
          {/* New password + strength bar */}
          <div className="flex flex-col gap-1.5">
            <TextInput
              label="New password"
              type={showPw ? "text" : "password"}
              placeholder="••••••••"
              leadingIcon={<LockIcon />}
              error={!!errors.password}
              helperText={errors.password?.message}
              trailingIcon={
                <button type="button" aria-label={showPw ? "Hide" : "Show"}
                  onClick={() => setShowPw(v => !v)}
                  className="text-ink-faint transition-colors hover:text-ink">
                  <EyeIcon open={showPw} />
                </button>
              }
              {...register("password", {
                onChange: e => setPwValue(e.target.value),
              })}
            />
            {/* Strength bar */}
            {pwValue && (
              <div className="flex items-center gap-2">
                <div className="flex gap-1 flex-1">
                  {[1,2,3,4,5].map(n => (
                    <div
                      key={n}
                      className={`h-1 flex-1 rounded-full transition-all duration-300 ${n <= strength ? strengthColor[strength] : "bg-line"}`}
                    />
                  ))}
                </div>
                <span className={`text-[10px] font-semibold shrink-0 ${strength >= 4 ? "text-brand-500" : strength >= 2 ? "text-orange-400" : "text-red-400"}`}>
                  {strengthLabel[strength]}
                </span>
              </div>
            )}
          </div>

          <TextInput
            label="Confirm password"
            type={showConfirm ? "text" : "password"}
            placeholder="••••••••"
            leadingIcon={<LockIcon />}
            error={!!errors.confirm}
            helperText={errors.confirm?.message}
            trailingIcon={
              <button type="button" aria-label={showConfirm ? "Hide" : "Show"}
                onClick={() => setConfirm(v => !v)}
                className="text-ink-faint transition-colors hover:text-ink">
                <EyeIcon open={showConfirm} />
              </button>
            }
            {...register("confirm")}
          />

          {error && (
            <p role="alert" className="rounded-xl border border-danger/20 bg-danger-50 px-4 py-3 text-sm text-danger">
              {error instanceof Error ? error.message : "Something went wrong."}
            </p>
          )}

          <PrimaryButton width="full" type="submit" disabled={isPending} className="mt-2">
            {isPending ? "Updating…" : "Update password"}
          </PrimaryButton>
        </form>

    </AuthShell>
  );
};

export default ResetPassword;
