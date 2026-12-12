/**
 * Native-app (Capacitor) behaviour. Every function is a no-op on the website.
 */
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';

export const isNativeApp = Capacitor.isNativePlatform();

/** Fired to ask open overlays (mobile menu) to close. Listeners call preventDefault() if they handled it. */
export const CLOSE_OVERLAY_EVENT = 'bf:close-overlay';

/**
 * Hide the native splash once the web app has painted. The web splash in App.tsx
 * uses the same orange and logo, so the hand-over is seamless and there is no blank
 * screen while the WebView boots (capacitor.config.ts sets launchAutoHide: false).
 */
export function hideNativeSplash() {
  if (!isNativeApp) return;
  requestAnimationFrame(() => {
    SplashScreen.hide({ fadeOutDuration: 200 }).catch(() => {});
  });
}

/**
 * Android hardware back button: close the mobile menu if it is open, otherwise go
 * back in the app's history, and only leave the app from the first screen.
 */
export function setupBackButton(): () => void {
  if (!isNativeApp) return () => {};
  const handle = CapApp.addListener('backButton', ({ canGoBack }) => {
    const evt = new Event(CLOSE_OVERLAY_EVENT, { cancelable: true });
    if (!window.dispatchEvent(evt)) return; // an overlay closed itself
    if (canGoBack) window.history.back();
    else CapApp.exitApp();
  });
  return () => { handle.then(h => h.remove()); };
}
