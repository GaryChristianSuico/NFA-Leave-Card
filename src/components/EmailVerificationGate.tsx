import { useState } from 'react';
import { CheckCircle2, LogOut, MailCheck, Send } from 'lucide-react';
import { NfaLogo } from './NfaLogo';

interface EmailVerificationGateProps {
  email: string;
  isChecking: boolean;
  isResending: boolean;
  errorMessage: string | null;
  statusMessage: string | null;
  onCheckVerified: () => Promise<void>;
  onResendEmail: () => Promise<void>;
  onSignOut: () => void;
}

export function EmailVerificationGate({
  email,
  isChecking,
  isResending,
  errorMessage,
  statusMessage,
  onCheckVerified,
  onResendEmail,
  onSignOut,
}: EmailVerificationGateProps) {
  const [localError, setLocalError] = useState<string | null>(null);

  const handleCheck = async () => {
    setLocalError(null);
    try {
      await onCheckVerified();
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to check verification status.');
    }
  };

  const handleResend = async () => {
    setLocalError(null);
    try {
      await onResendEmail();
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to resend verification email.');
    }
  };

  const displayError = errorMessage || localError;

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/70 flex items-center gap-3.5">
          <NfaLogo className="w-11 h-11 shrink-0" />
          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
              National Food Authority
            </p>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">
              Verify Your Email Address
            </h1>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-lg bg-[#1E3A5F]/[0.06] border border-[#1E3A5F]/15">
            <MailCheck className="w-5 h-5 text-[#1E3A5F] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs text-slate-700 leading-relaxed">
              We sent a verification link to <strong className="text-slate-900">{email}</strong>.
              Click the link in your inbox (or spam folder) to activate secure access to the leave ledger.
            </div>
          </div>

          {statusMessage && (
            <div
              role="status"
              className="flex items-start gap-2 p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 leading-relaxed"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}

          {displayError && (
            <div
              role="alert"
              className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed"
            >
              {displayError}
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => void handleCheck()}
              disabled={isChecking || isResending}
              data-testid="check-verified-button"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1E3A5F] rounded-lg hover:bg-[#294973] active:bg-[#162D4A] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{isChecking ? 'Checking verification...' : "I've Verified — Continue"}</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => void handleResend()}
                disabled={isChecking || isResending}
                data-testid="resend-verification-button"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 hover:text-slate-900 hover:border-slate-400 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isResending ? 'Sending...' : 'Resend Email'}</span>
              </button>

              <button
                type="button"
                onClick={onSignOut}
                disabled={isChecking}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 hover:text-slate-900 hover:border-slate-400 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
