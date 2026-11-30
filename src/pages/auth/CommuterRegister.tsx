import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation, useNavigate } from "react-router-dom";
import { PrimaryButton, TextInput } from "../../components";
import { EyeIcon, LockIcon, UserIcon, MailIcon, AuthShell, AuthHeading } from "./_shared";
import { useRegisterCommuter } from "../../hooks/useRegister";

const schema = z.object({
  fullName: z.string().min(2, "Enter your full name"),
  email:    z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
type FormValues = z.infer<typeof schema>;

const CommuterRegister = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;
  const { mutate: doRegister, isPending, error } = useRegisterCommuter();


  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = (values: FormValues) => doRegister(values);

  return (
    <AuthShell>
      {notice && (
        <div role="status" className="w-full px-4 py-3 rounded-xl bg-brand-50 border border-brand-600/40 text-xs text-brand-700 font-medium text-center">
          {notice}
        </div>
      )}

      <AuthHeading title="Create your account" subtitle="Find fair fares and save your routes. It takes a minute." />

      <form onSubmit={handleSubmit(onSubmit)} className="flex w-full flex-col gap-4" noValidate>
        <TextInput
          label="Full name"
          type="text"
          placeholder="Chidi Eze"
          leadingIcon={<UserIcon />}
          error={!!errors.fullName} helperText={errors.fullName?.message}
          {...register("fullName")}
        />

        <TextInput
          label="Email"
          type="email"
          inputMode="email"
          placeholder="hello@commuter.com"
          leadingIcon={<MailIcon />}
          error={!!errors.email} helperText={errors.email?.message}
          {...register("email")}
        />

        <TextInput
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder="••••••••"
          leadingIcon={<LockIcon />}
          error={!!errors.password} helperText={errors.password?.message}
          trailingIcon={
            <button type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(v => !v)}
              className="text-ink-faint transition-colors hover:text-ink">
              <EyeIcon open={showPassword} />
            </button>
          }
          {...register("password")}
        />

        {error && (
          <p role="alert" className="rounded-xl border border-danger/20 bg-danger-50 px-4 py-3 text-sm text-danger">
            {error instanceof Error ? error.message : "Registration failed. Try again."}
          </p>
        )}

        <div className="mt-2 flex w-full flex-col items-center gap-3">
          <PrimaryButton width="full" type="submit" disabled={isPending}>
            {isPending ? "Creating account…" : "Create account"}
          </PrimaryButton>
        </div>
      </form>

      <p className="text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <button type="button" onClick={() => navigate("/auth/login")}
          className="font-semibold text-ink hover:underline">
          Log in
        </button>
      </p>

    </AuthShell>
  );
};

export default CommuterRegister;
