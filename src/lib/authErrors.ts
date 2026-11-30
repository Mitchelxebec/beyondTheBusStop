/**
 * Detect the backend's "email not verified" login error.
 * The exact wording isn't documented, so match on the common phrasings.
 */
export const isUnverifiedEmailError = (err: unknown): boolean => {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes("not verified") ||
    msg.includes("unverified") ||
    msg.includes("verify your email") ||
    msg.includes("verify your account") ||
    msg.includes("email verification")
  );
};
