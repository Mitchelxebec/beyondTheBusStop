import { useLocation, useNavigate } from "react-router-dom";
import { PrimaryButton } from "../../components";
import { loginPathFor, toUserRole } from "../../lib/authRole";
import { AuthHeading, AuthShell } from "./_shared";

/* Animated sparkle dots */
const ResetSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const role = toUserRole((location.state as { role?: string } | null)?.role);

  return (
    <AuthShell>
      <span className="success-pop flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-8 ring-brand-50/50">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </span>
      <AuthHeading title="Password updated" subtitle="You can log in with your new password now." />
      <PrimaryButton width="full" onClick={() => navigate(loginPathFor(role), { replace: true })}>
        Log in
      </PrimaryButton>
    </AuthShell>
  );
};

export default ResetSuccess;
