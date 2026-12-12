import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Permanent store identity once published — change only before the first release.
  appId: 'in.bachelorfood.app',
  appName: 'Bachelor Food',
  webDir: 'dist',
  backgroundColor: '#FFFBF6',
  plugins: {
    SplashScreen: {
      // Stays up until the web app has painted, then hands over to the identical
      // web splash in App.tsx (see hideNativeSplash in src/native.ts).
      launchAutoHide: false,
      backgroundColor: '#F4601A',
      showSpinner: false,
      androidScaleType: 'CENTER',
    },
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT',
      backgroundColor: '#FFFFFF',
    },
  },
};

export default config;
