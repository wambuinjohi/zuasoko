import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.zuasoko.app',
  appName: 'Zuasoko',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    url: 'https://app.zuasoko.com',
    allowNavigation: [
      'app.zuasoko.com',
      'zuasoko.com',
      '*.zuasoko.com'
    ]
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#22c55e',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      androidSpinnerStyle: 'large',
      iosSpinnerStyle: 'small',
      spinnerColor: '#ffffff',
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'default',
      backgroundColor: '#22c55e'
    },
    Keyboard: {
      resize: 'body',
      resizeOnFullScreen: true
    }
  },
  android: {
    buildOptions: {
      keystorePath: 'android/app/release-key.keystore',
      keystoreAlias: 'zuasoko-release',
      releaseType: 'SIGNED_APK'
    }
  }
};

export default config;
