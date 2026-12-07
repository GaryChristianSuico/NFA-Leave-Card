import { Component, type ErrorInfo, type ReactNode } from 'react';
import { NfaLogo } from './NfaLogo';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage =
        'Something went wrong while communicating with the database. Please reload to continue.';

      try {
        const parsed = JSON.parse(this.state.errorMessage) as { error?: string };
        if (parsed.error?.includes('Quota exceeded')) {
          friendlyMessage =
            'Daily database quota has been reached. Quota resets daily at midnight Pacific Time.';
        } else if (parsed.error) {
          friendlyMessage = parsed.error;
        }
      } catch {
        if (this.state.errorMessage) {
          friendlyMessage = this.state.errorMessage;
        }
      }

      return (
        <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-lg p-8 text-center space-y-4 shadow-sm">
            <div className="flex justify-center">
              <NfaLogo className="w-12 h-12" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">Unable to Complete Request</h1>
            <p className="text-sm text-slate-600">{friendlyMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#1E3A5F] rounded-md hover:bg-[#294973] transition-colors cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
