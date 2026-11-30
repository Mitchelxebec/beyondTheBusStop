import React, { useState } from "react";
import { useDialogA11y } from "../hooks/useDialogA11y";
import { X, User, AlertCircle } from "lucide-react";
import { updateProfile } from "../services/auth";
import { useAuth } from "../contexts/AuthContext";
import PrimaryButton from "./PrimaryButton";
import SecondaryButton from "./SecondaryButton";

interface EditCommuterProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFullName?: string;
  onSuccess?: () => void;
}

/** Form is mounted only while open, so it re-reads initialFullName on every open. */
export const EditCommuterProfileModal: React.FC<EditCommuterProfileModalProps> = (props) =>
  props.isOpen ? <EditCommuterProfileModalContent {...props} /> : null;

const EditCommuterProfileModalContent: React.FC<EditCommuterProfileModalProps> = ({
  onClose,
  initialFullName = "",
  onSuccess,
}) => {
  const { session, setSession } = useAuth();
  const [fullName, setFullName] = useState(initialFullName);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const dialogRef = useDialogA11y<HTMLDivElement>(true, () => {
    if (!isSubmitting) onClose();
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMessage("Full name cannot be empty.");
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const res = await updateProfile({
        fullName: fullName.trim(),
      });

      // Update context session state
      if (session) {
        setSession({
          ...session,
          user: {
            ...session.user,
            fullName: res.user.fullName || fullName.trim(),
          },
        });
      }

      if (onSuccess) {
        onSuccess();
      }
      onClose();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Failed to update profile name.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-commuter-title"
        className="bg-white rounded-t-3xl sm:rounded-2xl max-w-md w-full shadow-2xl flex flex-col overflow-hidden border border-black/10 animate-in slide-in-from-bottom-5 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-black/5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-700/10 flex items-center justify-center text-brand-700 shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 id="edit-commuter-title" className="text-base font-bold text-ink m-0">
                Edit Profile Name
              </h3>
              <p className="text-xs text-ink-muted m-0 mt-0.5">
                Update your display name
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-ink-soft hover:text-ink hover:bg-line transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 flex flex-col gap-4">
          {errorMessage && (
            <div role="alert" className="bg-danger-50 text-danger text-xs font-semibold p-3 rounded-xl flex items-center gap-2 border border-danger/20">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-commuter-name" className="text-xs font-bold text-ink">
              Full Name
            </label>
            <input
              id="edit-commuter-name"
              data-autofocus
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Tunde Bakare"
              className="w-full text-xs p-3 rounded-xl border border-neutral-200 focus:border-brand-700 focus:ring-1 focus:ring-brand-700 outline-none transition-all text-ink"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <SecondaryButton
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              width="full"
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              disabled={isSubmitting}
              width="full"
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCommuterProfileModal;
