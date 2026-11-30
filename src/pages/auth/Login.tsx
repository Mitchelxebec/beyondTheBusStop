import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { PrimaryButton, TextInput } from "../../components";
import { AuthHeading, AuthShell, EyeIcon, LockIcon, MailIcon } from "./_shared";
import { useLogin } from "../../hooks/useLogin";
import { isUnverifiedEmailError } from "../../lib/authErrors";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
type FormValues = z.infer<typeof schema>;

/**
 * One login for every account. The server knows whether the account is a
 * commuter or a business and the app routes to the right home afterwards.
 */
const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const sessionExpired = searchParams.get("session_expired") === "1";
  const justVerified = searchParams.get("verified") === "1";
  const prefillEmail = (location.state as { email?: string } | null)?.email;
  const returnPath = searchParams.get("return");

  const { mutate: doLogin, isPending, error, variables } = useLogin(undefined, returnPath);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: prefillEmail ?? "" } });

  return (
    <AuthShell>
      {sessionExpired && (
        <div className="rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink-soft">
          Your session expired. Log in again to continue.
        </div>
      )}
      {justVerified && (
        <div role="status" className="rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">
          Email verified. You can log in now.
        </div>
      )}

      <AuthHeading title="Welcome back" subtitle="Log in to your commuter or business account." />

      <form onSubmit={handleSubmit((values) => doLogin(values))} className="flex flex-col gap-4" noValidate>
        <TextInput
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          leadingIcon={<MailIcon />}
          error={!!errors.email?.message}
          helperText={errors.email?.message}
          {...register("email")}
        />

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium text-ink">
              Password
            </label>
            <Link to="/auth/forgot-password" className="text-sm font-medium text-brand-700 hover:text-brand-800">
              Forgot password?
            </Link>
          </div>
          <TextInput
            label=""
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Your password"
            leadingIcon={<LockIcon />}
            error={!!errors.password?.message}
            helperText={errors.password?.message}
            trailingIcon={
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
                className="text-ink-faint transition-colors hover:text-ink"
              >
                <EyeIcon open={showPassword} />
              </button>
            }
            {...register("password")}
          />
        </div>

        {error && (
          <div role="alert" className="flex flex-col gap-2 rounded-xl border border-danger/20 bg-danger-50 px-4 py-3 text-sm text-danger">
            <p>{error instanceof Error ? error.message : "Login failed. Try again."}</p>
            {isUnverifiedEmailError(error) && variables?.email && (
              <button
                type="button"
                onClick={() => navigate("/auth/verify-email", { state: { email: variables.email, resend: true } })}
                className="self-start font-semibold underline underline-offset-2"
              >
                Verify your email
              </button>
            )}
          </div>
        )}

        <PrimaryButton width="full" type="submit" disabled={isPending} className="mt-2">
          {isPending ? "Logging in…" : "Log in"}
        </PrimaryButton>
      </form>

      <p className="text-center text-sm text-ink-muted">
        New to BTBS?{" "}
        <Link to="/auth/role-select" className="font-semibold text-ink hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
};

export default Login;
