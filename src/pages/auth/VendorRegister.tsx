import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation, useNavigate } from "react-router-dom";
import { PrimaryButton, TextInput } from "../../components";
import { EyeIcon, LockIcon, MailIcon, AuthShell, AuthHeading } from "./_shared";
import { useRegisterBusiness } from "../../hooks/useRegister";

const CATEGORIES = [
  "Food & Drinks",
  "Clothing & Fashion",
  "Electronics & Repairs",
  "Health & Pharmacy",
  "Transport Services",
  "Market & Grocery",
  "Other",
];

const schema = z.object({
  businessName: z.string().min(2, "Enter your business name"),
  email:        z.string().email("Enter a valid email"),
  password:     z.string().min(6, "Password must be at least 6 characters"),
  category:     z.string().min(1, "Select a category"),
});
type FormValues = z.infer<typeof schema>;

const VendorRegister = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;
  const { mutate: doRegister, isPending, error } = useRegisterBusiness();


  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { category: "" },
  });

  const onSubmit = (values: FormValues) => doRegister(values);

  return (
    <AuthShell>
      {notice && (
        <div role="status" className="w-full px-4 py-3 rounded-xl bg-brand-50 border border-brand-600/40 text-xs text-brand-700 font-medium text-center">
          {notice}
        </div>
      )}

      <AuthHeading title="Register your business" subtitle="Start with a free week of Boosted Placement. No card needed." />

      <form onSubmit={handleSubmit(onSubmit)} className="flex w-full flex-col gap-4" noValidate>
        <TextInput
          label="Business Name"
          type="text"
          placeholder="e.g. Iya Basira Foods"
          error={!!errors.businessName} helperText={errors.businessName?.message}
          {...register("businessName")}
        />

        <TextInput
          label="Email"
          type="email"
          inputMode="email"
          placeholder="hello@business.com"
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

        {/* Category select */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="category" className="text-sm font-medium text-ink">
            Category
          </label>
          <div className={`relative bg-gray-50 border rounded-lg transition-colors ${errors.category ? "border-red-400" : "border-gray-200 focus-within:border-gray-400"}`}>
            <select
              id="category"
              className="w-full bg-transparent text-sm text-gray-900 px-3.5 py-2.5 outline-none appearance-none cursor-pointer"
              {...register("category")}
            >
              <option value="" disabled>Select Category</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <svg className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400"
              width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          {errors.category && (
            <p className="text-xs text-red-500 px-0.5">{errors.category.message}</p>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-danger/20 bg-danger-50 px-4 py-3 text-sm text-danger">
            {error instanceof Error ? error.message : "Registration failed. Try again."}
          </p>
        )}

        <div className="mt-2 flex w-full flex-col items-center gap-3">
          <PrimaryButton width="full" type="submit" disabled={isPending}>
            {isPending ? "Registering…" : "Register Business"}
          </PrimaryButton>
        </div>
      </form>

      <p className="text-center text-sm text-ink-muted">
        Already have a business account?{" "}
        <button type="button" onClick={() => navigate("/auth/login")}
          className="font-semibold text-ink hover:underline">
          Log in
        </button>
      </p>

    </AuthShell>
  );
};

export default VendorRegister;
