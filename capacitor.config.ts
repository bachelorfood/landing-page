import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Permanent store identity once published — change only before the first release.
  appId: 'in.bachelorfood.app',
  appName: 'Bachelor Food',
  webDir: 'dist',
  backgroundColor: '#FFFBF6',
  plugins: {
    SplashScreen: {
      // Native splash hands over to the web splash (same orange + logo) in App.tsx.
      launchShowDuration: 600,
      launchAutoHide: true,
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
