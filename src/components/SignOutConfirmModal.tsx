import { useEffect } from 'react';
import { LogOut, X } from 'lucide-react';

interface SignOutConfirmModalProps {
  isOpen: boolean;
  userEmail?: string | null;
  isSigningOut?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function SignOutConfirmModal({
  isOpen,
  userEmail,
  isSigningOut = false,
  onCancel,
  onConfirm,
}: SignOutConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSigningOut) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSigningOut, onCancel]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signout-confirm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSigningOut) {
          onCancel();
        }
      }}
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="relative px-5 pt-5 pb-4 border-b border-slate-100 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shrink-0">
            <LogOut className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 pr-8">
            <h2 id="signout-confirm-title" className="text-base font-semibold text-slate-900 leading-snug">
              Are you sure you want to log out?
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSigningOut}
            aria-label="Close logout confirmation"
            className="absolute top-3.5 right-3.5 min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-2">
          {userEmail && (
            <p className="text-xs text-slate-600 leading-relaxed">
              Signed in as{' '}
              <span className="font-semibold text-slate-800 break-all">{userEmail}</span>
            </p>
          )}
          <p className="text-xs text-slate-500 leading-relaxed">
            You will need to sign in again to view or manage leave cards.
          </p>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSigningOut}
            data-testid="cancel-signout-button"
            className="min-h-[40px] px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 hover:text-slate-900 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSigningOut}
            data-testid="confirm-signout-button"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-60"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isSigningOut ? 'Logging out...' : 'Log Out'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
