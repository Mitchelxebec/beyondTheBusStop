export type UserRole = "commuter" | "business";

/* ── Login ──────────────────────────────────────────────────────────────── */

export interface LoginPayload {
  email: string;
  password: string;
  expectedRole?: UserRole;
}

/** User object returned inside login/register responses */
export interface AuthUser {
  id: string;
  _id?: string;
  fullName?: string;
  businessName?: string;
  category?: string;
  businessAddress?: string | null;
  profilePicture?: string | null;
  email: string;
  role: UserRole;
  token: string; // JWT lives inside user object per this API
}

export interface LoginResponse {
  message: string;
  user: AuthUser;
}

/* ── Register commuter ───────────────────────────────────────────────────── */

export interface RegisterCommuterPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface RegisterCommuterResponse {
  message: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    role: "commuter";
  };
}

/* ── Register business ───────────────────────────────────────────────────── */

export interface RegisterBusinessPayload {
  businessName: string;
  email: string;
  password: string;
  category: string;
}

export interface RegisterBusinessResponse {
  success: boolean;
  message: string;
  user: {
    id: string;
    businessName: string;
    email: string;
    category: string;
    role: "business";
  };
}

/* ── OTP ─────────────────────────────────────────────────────────────────── */

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

/**
 * The documented response is `{ success, message }`. Some backend versions may
 * also log the user straight in, so token/user are optional and only used when
 * present (token may be top-level or inside `user`, as with login).
 */
export interface VerifyOtpResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: Partial<AuthUser> & { role?: string; token?: string };
}

/* ── Password reset ──────────────────────────────────────────────────────── */

export interface ForgotPasswordPayload {
  email: string;
}

export interface VerifyResetOtpPayload {
  email: string;
  otp: string;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword: string;
}

export interface MessageResponse {
  success?: boolean;
  message: string;
}

/* ── Profile ─────────────────────────────────────────────────────────────── */

export interface ProfileData {
  role: UserRole;
  _id: string;
  fullName?: string;
  businessName?: string;
  category?: string;
  businessAddress?: string | null;
  profilePicture?: string | null;
  email: string;
  isVerified: boolean;
  timestamp: string;
}

export interface ProfileResponse {
  success: boolean;
  data: ProfileData;
}

/* ── Update Profile ───────────────────────────────────────────────────────── */

export interface UpdateBusinessProfilePayload {
  businessName?: string;
  category?: string;
  businessAddress?: string | null;
}

export interface UpdateCommuterProfilePayload {
  fullName?: string;
}

export type UpdateProfilePayload =
  | UpdateBusinessProfilePayload
  | UpdateCommuterProfilePayload;

export interface UpdateProfileResponse {
  success: boolean;
  message: string;
  user: {
    id: string;
    fullName?: string;
    businessName?: string;
    category?: string;
    businessAddress?: string | null;
    email: string;
    role: UserRole;
    profilePicture?: string | null;
  };
}

/* ── Upload Profile Avatar ────────────────────────────────────────────────── */

export interface UploadAvatarResponse {
  success: boolean;
  message: string;
  profilePicture: string;
  user: {
    id: string;
    fullName?: string;
    businessName?: string;
    category?: string;
    businessAddress?: string | null;
    email: string;
    role: UserRole;
    profilePicture: string;
  };
}

/* ── Session (stored in context / localStorage) ───────────────────────────── */

export interface AuthSession {
  token: string;
  user: AuthUser;
  role: UserRole;
}

