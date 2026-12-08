import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  Mail,
  UserPlus,
  WifiOff,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  validatePasswordResetInput,
  validateSignInInput,
  validateSignUpInput,
  type AuthValidationErrors,
} from '../utils/authHelpers';
import { NfaLogo } from './NfaLogo';
import { OfflineIndicator } from './OfflineIndicator';
import { PWAInstallButton } from './PWAInstallButton';

type AuthMode = 'signin' | 'signup' | 'forgot';

interface GoogleSignInGateProps {
  isSigningIn: boolean;
  errorMessage: string | null;
  onGoogleSignIn: () => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (displayName: string, email: string, password: string) => Promise<void>;
  onPasswordReset: (email: string) => Promise<void>;
  onClearError: () => void;
}

export function GoogleSignInGate({
  isSigningIn,
  errorMessage,
  onGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onPasswordReset,
  onClearError,
}: GoogleSignInGateProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<AuthValidationErrors>({});
  const [resetSentMessage, setResetSentMessage] = useState<string | null>(null);
  const isOnline = useOnlineStatus();

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setResetSentMessage(null);
    onClearError();
  };

  const handleSignInSubmit = async (e: FormEvent) => {
    e.preventDefault();
    onClearError();
    const validation = validateSignInInput(email, password);
    if (Object.keys(validation).length > 0) {
      setFieldErrors(validation);
      return;
    }
    setFieldErrors({});
    await onEmailSignIn(email, password);
  };

  const handleSignUpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    onClearError();
    const validation = validateSignUpInput(displayName, email, password, confirmPassword);
    if (Object.keys(validation).length > 0) {
      setFieldErrors(validation);
      return;
    }
    setFieldErrors({});
    await onEmailSignUp(displayName, email, password);
  };

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    onClearError();
    setResetSentMessage(null);
    const validation = validatePasswordResetInput(email);
    if (Object.keys(validation).length > 0) {
      setFieldErrors(validation);
      return;
    }
    setFieldErrors({});
    try {
      await onPasswordReset(email);
      setResetSentMessage(
        `If an account exists for ${email.trim().toLowerCase()}, a password reset link has been sent. Please check your inbox and spam folder.`,
      );
    } catch {
      // Error surfaced via errorMessage prop from App
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <NfaLogo className="w-12 h-12 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
                National Food Authority
              </p>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight truncate">
                NFA Leave Card
              </h1>
            </div>
          </div>
          <PWAInstallButton />
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          {mode !== 'forgot' ? (
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                data-testid="tab-signin"
                disabled={isSigningIn}
                onClick={() => switchMode('signin')}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-white text-[#1E3A5F] shadow-xs hover:bg-slate-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                data-testid="tab-signup"
                disabled={isSigningIn}
                onClick={() => switchMode('signup')}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-[#1E3A5F] shadow-xs hover:bg-slate-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                }`}
              >
                Create Account
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#1E3A5F]" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900">Reset Your Password</h2>
              </div>
              <button
                type="button"
                onClick={() => switchMode('signin')}
                disabled={isSigningIn}
                data-testid="back-to-signin-button"
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-md hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back</span>
              </button>
            </div>
          )}

          <p className="text-xs text-slate-600 leading-relaxed">
            {mode === 'signin' &&
              'Sign in with your email and password or Google account. Admins can manage leave cards; linked employees can view their own card in read-only mode.'}
            {mode === 'signup' &&
              'Create an account with your work or personal email. You will verify your email once before accessing your leave card.'}
            {mode === 'forgot' &&
              'Enter your registered email address and we will send a link to reset your password.'}
          </p>

          {!isOnline && (
            <div
              role="status"
              className="flex items-start gap-2 p-3 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-800 leading-relaxed"
            >
              <WifiOff className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
              <span>
                You are currently offline. Sign in once while connected to the internet to cache leave cards and continue working offline anytime.
              </span>
            </div>
          )}

          {resetSentMessage && (
            <div
              role="status"
              data-testid="reset-success-alert"
              className="flex items-start gap-2 p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 leading-relaxed"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
              <span>{resetSentMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              data-testid="auth-error-alert"
              className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed"
            >
              {errorMessage}
            </div>
          )}

          {mode === 'signin' && (
            <form onSubmit={(e) => void handleSignInSubmit(e)} noValidate className="space-y-3.5">
              <div>
                <label htmlFor="signin-email" className="block text-xs font-medium text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  id="signin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="signin-password" className="block text-xs font-medium text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    disabled={isSigningIn}
                    data-testid="forgot-password-button"
                    className="px-2 py-0.5 text-xs font-medium text-[#1E3A5F] rounded hover:bg-slate-100 hover:text-[#162D4A] transition-colors cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }
                    }}
                    placeholder="Enter your password"
                    className="w-full pl-3 pr-10 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-1.5 my-auto h-7 w-7 inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSigningIn}
                data-testid="email-signin-submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1E3A5F] rounded-lg hover:bg-[#294973] active:bg-[#162D4A] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{isSigningIn ? 'Signing in...' : 'Sign In with Email'}</span>
              </button>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={(e) => void handleSignUpSubmit(e)} noValidate className="space-y-3.5">
              <div>
                <label htmlFor="signup-name" className="block text-xs font-medium text-slate-700 mb-1">
                  Full Name <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    if (fieldErrors.displayName) {
                      setFieldErrors((prev) => ({ ...prev, displayName: undefined }));
                    }
                  }}
                  placeholder="Juan Dela Cruz"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                />
                {fieldErrors.displayName && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.displayName}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-xs font-medium text-slate-700 mb-1">
                  Email Address <span className="text-red-600">*</span>
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-xs font-medium text-slate-700 mb-1">
                  Password <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }
                    }}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-3 pr-10 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-1.5 my-auto h-7 w-7 inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-confirm-password" className="block text-xs font-medium text-slate-700 mb-1">
                  Confirm Password <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <input
                    id="signup-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword) {
                        setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                      }
                    }}
                    placeholder="Re-enter your password"
                    className="w-full pl-3 pr-10 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute inset-y-0 right-1.5 my-auto h-7 w-7 inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.confirmPassword}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSigningIn}
                data-testid="email-signup-submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1E3A5F] rounded-lg hover:bg-[#294973] active:bg-[#162D4A] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>{isSigningIn ? 'Creating account...' : 'Create Account'}</span>
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={(e) => void handleResetSubmit(e)} noValidate className="space-y-3.5">
              <div>
                <label htmlFor="reset-email" className="block text-xs font-medium text-slate-700 mb-1">
                  Account Email Address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSigningIn}
                data-testid="reset-password-submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1E3A5F] rounded-lg hover:bg-[#294973] active:bg-[#162D4A] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>{isSigningIn ? 'Sending reset link...' : 'Send Password Reset Link'}</span>
              </button>
            </form>
          )}

          {mode !== 'forgot' && (
            <>
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200" />
                <span className="shrink mx-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  or
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <button
                type="button"
                onClick={() => void onGoogleSignIn()}
                disabled={isSigningIn}
                data-testid="google-signin-button"
                className="w-full inline-flex items-center justify-center gap-3 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:border-slate-400 active:bg-slate-100 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-xs"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>{isSigningIn ? 'Signing in...' : 'Continue with Google'}</span>
              </button>
            </>
          )}
        </div>
      </div>
      <OfflineIndicator />
    </div>
  );
}
