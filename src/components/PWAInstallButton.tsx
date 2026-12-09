import { useState } from 'react';
import { CheckCircle2, Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isMobileOrTablet, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled || isMobileOrTablet) {
    return null;
  }

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
  const hasOfflineWorker =
    typeof navigator !== 'undefined' &&
    'serviceWorker' in navigator &&
    Boolean(navigator.serviceWorker.controller);

  const handleClick = () => {
    if (isInstallable) {
      void install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install NFA Leave Card app for offline access"
        title="Install app for offline access"
        data-testid="pwa-install-button"
        className="no-print hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#1E3A5F] bg-[#1E3A5F]/[0.07] border border-[#1E3A5F]/25 rounded-md hover:bg-[#1E3A5F]/15 hover:border-[#1E3A5F]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Install App</span>
      </button>

      {showGuide && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
        >
          <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Download className="w-4 h-4 text-[#1E3A5F]" aria-hidden="true" />
                <h3 id="pwa-install-guide-title" className="text-base font-semibold text-slate-900">
                  Install NFA Leave Card for Offline Use
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close installation instructions"
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {isInIframe && (
              <div className="p-3 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                <strong>Inside embedded preview:</strong> Browsers do not allow installing apps from inside a preview frame. Open your live site in its own browser tab first (your GitHub Pages URL or Shared App URL), then install it from there.
              </div>
            )}

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <div>
                <p className="font-semibold text-slate-800 mb-1">On Desktop Web (Chrome / Edge):</p>
                <p>
                  Click the <strong>Install icon</strong> in the right side of the address bar, or open menu (<strong>⋮</strong>) → <strong>Cast, save, and share</strong> → <strong>Install page as app...</strong>.
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-800 mb-1">On Mobile / Tablet:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>
                    <strong>Android (Chrome):</strong> Open the browser menu (<strong>⋮</strong>) → <strong>Add to Home screen</strong> / <strong>Install app</strong>.
                  </li>
                  <li>
                    <strong>iPhone / iPad (Safari):</strong> Tap <strong>Share</strong> → <strong>Add to Home Screen</strong>.
                  </li>
                </ul>
              </div>
              <p className="text-slate-500">
                Sign in once while online so employee leave cards are cached locally for offline access.
              </p>
            </div>

            <div className="flex items-center gap-2 p-2.5 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${hasOfflineWorker ? 'text-emerald-600' : 'text-slate-400'}`}
                aria-hidden="true"
              />
              <span>
                {hasOfflineWorker
                  ? 'Offline cache service worker is active on this browser.'
                  : 'Offline cache activates automatically once opened in a full browser tab.'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2 text-xs font-semibold text-white bg-[#1E3A5F] rounded-lg hover:bg-[#294973] transition-colors cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}
