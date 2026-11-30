import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { forgotPassword } from "../../services/auth";
import { loginPathFor, toUserRole } from "../../lib/authRole";
import { BackButton, PrimaryButton, TextInput } from "../../components";
import { AuthHeading, AuthShell, MailIcon } from "./_shared";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
});
type FormValues = z.infer<typeof schema>;

const ForgotPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const state = (location.state ?? {}) as { role?: string; notice?: string };
  const role = toUserRole(state.role ?? searchParams.get("role")) ?? "commuter";
  const loginPath = loginPathFor(role);

  const { mutate, isPending, error } = useMutation({
    mutationFn: (payload: FormValues) => forgotPassword(payload),
    onSuccess: (_data, variables) => {
      navigate("/auth/reset-otp", { state: { email: variables.email, role } });
    },
  });

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  return (
    <AuthShell>
      <BackButton onClick={() => navigate(loginPath)} />

      {state.notice && (
        <div role="status" className="rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">
          {state.notice}
        </div>
      )}

      <AuthHeading
        title="Forgot your password?"
        subtitle="Enter your email and we'll send you a 6-digit code to reset it."
      />

      <form onSubmit={handleSubmit((v) => mutate(v))} className="flex w-full flex-col gap-4" noValidate>
        <TextInput
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          leadingIcon={<MailIcon />}
          error={!!errors.email}
          helperText={errors.email?.message}
          {...register("email")}
        />

        {error && (
          <p role="alert" className="rounded-xl border border-danger/20 bg-danger-50 px-4 py-3 text-sm text-danger">
            {error instanceof Error ? error.message : "Something went wrong."}
          </p>
        )}

        <PrimaryButton width="full" type="submit" disabled={isPending} className="mt-2">
          {isPending ? "Sending…" : "Send code"}
        </PrimaryButton>
      </form>

      <p className="text-center text-sm text-ink-muted">
        Remembered it?{" "}
        <button type="button" onClick={() => navigate(loginPath)} className="font-semibold text-ink hover:underline">
          Log in
        </button>
      </p>
    </AuthShell>
  );
};

export default ForgotPassword;
