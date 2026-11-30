import { Phone, Mail, X, HelpCircle, Clock, ShieldCheck } from "lucide-react";

import {
  SUPPORT_PHONE_DISPLAY,
  SUPPORT_TEL_HREF,
  SUPPORT_EMAIL,
  SUPPORT_MAILTO_HREF,
} from "../lib/support";

export interface HelpSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  role?: "commuter" | "vendor" | "general";
}

/**
 * HelpSupportModal
 *
 * Shared support modal providing assistance details and tap-to-call /
 * email actions when VITE_SUPPORT_PHONE / VITE_SUPPORT_EMAIL are configured.
 */
const HelpSupportModal = ({
  isOpen,
  onClose,
  title = "Help & Support",
  subtitle = "We're here to help you get the most out of Beyond The Bus Stop.",
  role = "general",
}: HelpSupportModalProps) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-surface rounded-3xl max-w-sm sm:max-w-md w-full shadow-2xl flex flex-col overflow-hidden border border-black/10 animate-in fade-in zoom-in-95 duration-150 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-white border-b border-black/5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/15 flex items-center justify-center text-brand-700 shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 id="help-modal-title" className="text-base font-bold text-ink m-0">
                {title}
              </h3>
              <p className="text-[11px] text-ink-muted m-0 mt-0.5">
                Support & Contact
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help modal"
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 active:scale-95 flex items-center justify-center text-gray-600 transition-all shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 flex flex-col gap-4">
          <p className="text-xs sm:text-sm text-ink-soft m-0 leading-relaxed">
            {subtitle}
          </p>

          {/* Key Information Cards */}
          <div className="flex flex-col gap-2.5 bg-white rounded-2xl p-4 border border-black/5">
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-ink">24/7 Assistance</span>
                <span className="text-[11px] text-ink-muted">
                  {role === "vendor"
                    ? "Assistance with business listings, promotions, and billing."
                    : role === "commuter"
                    ? "Assistance with route planning, saved corridors, and safety."
                    : "Immediate help with your account and inquiries."}
                </span>
              </div>
            </div>

            {SUPPORT_TEL_HREF && (
              <>
                <div className="h-px bg-neutral-100" />

                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-ink">Direct Phone Support</span>
                    <span className="text-[11px] text-ink-muted">
                      Call our dedicated helpline directly from your phone.
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Tap-to-Call Primary Action */}
          {SUPPORT_TEL_HREF && (
            <a
              href={SUPPORT_TEL_HREF}
              id="support-call-link"
              className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl bg-ink text-white font-bold text-sm hover:bg-black active:scale-[0.99] transition-all shadow-sm text-center"
            >
              <Phone className="w-4 h-4" />
              <span>Call Support ({SUPPORT_PHONE_DISPLAY})</span>
            </a>
          )}

          {SUPPORT_MAILTO_HREF && (
            <a
              href={SUPPORT_MAILTO_HREF}
              id="support-email-link"
              className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-white border border-brand-700/30 text-brand-700 font-bold text-sm hover:bg-brand-800/5 active:scale-[0.99] transition-all text-center"
            >
              <Mail className="w-4 h-4" />
              <span>Email Support ({SUPPORT_EMAIL})</span>
            </a>
          )}

          {!SUPPORT_TEL_HREF && !SUPPORT_MAILTO_HREF && (
            <p className="text-[11px] text-ink-muted text-center m-0">
              Support contact details are not available right now.
            </p>
          )}

          {/* Dismiss / Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl border border-gray-200 text-xs font-semibold text-ink-soft hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpSupportModal;
