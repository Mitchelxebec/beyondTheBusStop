import { Link } from "react-router-dom";
import { Bus, ChevronRight, Store } from "lucide-react";
import { AuthHeading, AuthShell } from "./_shared";

const OPTIONS = [
  {
    to: "/auth/commuter/register",
    icon: <Bus className="h-5 w-5" />,
    title: "I'm a commuter",
    body: "Check fares and routes, save trips and share your journey.",
  },
  {
    to: "/auth/vendor/register",
    icon: <Store className="h-5 w-5" />,
    title: "I run a business",
    body: "Get your shop in front of commuters nearby. First week free.",
  },
];

/** Sign-up chooser. Login doesn't need this: one login works for every account. */
const RoleSelect = () => (
  <AuthShell>
    <AuthHeading title="Create your account" subtitle="It's free. Pick the one that fits you." />

    <div className="flex flex-col gap-3">
      {OPTIONS.map((option) => (
        <Link
          key={option.to}
          to={option.to}
          className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-4 transition-[border-color,box-shadow,transform] duration-200 hover:border-ink-faint hover:shadow-[0_8px_24px_-12px_rgba(17,24,39,0.25)] active:scale-[0.99]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-ink">{option.icon}</span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-ink">{option.title}</span>
            <span className="mt-0.5 block text-sm text-ink-muted">{option.body}</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-ink-faint transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      ))}
    </div>

    <p className="text-center text-sm text-ink-muted">
      Already have an account?{" "}
      <Link to="/auth/login" className="font-semibold text-ink hover:underline">
        Log in
      </Link>
    </p>
  </AuthShell>
);

export default RoleSelect;
