import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function detectMobileOrTabletDevice(
  userAgent: string,
  maxTouchPoints = 0,
  viewportWidth = 1440,
  isTouchOnlyPointer = false,
): boolean {
  if (viewportWidth < 768) {
    return true;
  }
  const ua = userAgent.toLowerCase();
  if (/android|iphone|ipad|ipod|tablet|mobile|silk|kindle|playbook/i.test(ua)) {
    return true;
  }
  // iPadOS Safari reports Macintosh with touch points
  if (maxTouchPoints > 1 && /macintosh/i.test(ua)) {
    return true;
  }
  if (isTouchOnlyPointer) {
    return true;
  }
  return false;
}

function getIsTouchOnlyPointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return (
    window.matchMedia('(pointer: coarse)').matches &&
    !window.matchMedia('(any-pointer: fine)').matches
  );
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    typeof window !== 'undefined'
      ? detectMobileOrTabletDevice(
          window.navigator.userAgent,
          window.navigator.maxTouchPoints ?? 0,
          window.innerWidth,
          getIsTouchOnlyPointer(),
        )
      : false,
  );

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const updateViewportDevice = () => {
      setIsMobileOrTablet(
        detectMobileOrTabletDevice(
          window.navigator.userAgent,
          window.navigator.maxTouchPoints ?? 0,
          window.innerWidth,
          getIsTouchOnlyPointer(),
        ),
      );
    };

    updateViewportDevice();

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('resize', updateViewportDevice);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('resize', updateViewportDevice);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    isMobileOrTablet,
    install,
  };
}
