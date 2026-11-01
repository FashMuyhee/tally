import { ExpoConfig, ConfigContext } from 'expo/config';

const ANDROID_VERSION = '0.0.4';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Tally',
  slug: 'tally',
  version: '0.0.3',
  runtimeVersion: {
    policy: 'appVersion',
  },
  updates: {
    url: 'https://u.expo.dev/2aaa7447-dcd0-4685-9242-934dcfd3b064',
    checkAutomatically: 'ON_LOAD',
    fallbackToCacheTimeout: 0,
  },
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  scheme: 'tally',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#FAFAF7',
    dark: {
      image: './assets/splash-icon-dark.png',
      backgroundColor: '#0A0A0B',
    },
  },
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.tally.app',
    googleServicesFile: process.env.GOOGLE_SERVICES_PLIST ?? './src/lib/GoogleService-Info.plist',
    infoPlist: {
      UIViewControllerBasedStatusBarAppearance: false,
      UIStatusBarStyle: 'UIStatusBarStyleDefault',
      UIUserInterfaceStyle: 'Automatic',
      UIFileSharingEnabled: true,
      LSSupportsOpeningDocumentsInPlace: true,
    },
    icon: {
      light: './assets/icon.png',
      dark: './assets/icon-dark.png',
      tinted: './assets/icon-tinted.png',
    },
  },
  android: {
    version: ANDROID_VERSION,
    versionCode: 4,
    runtimeVersion: ANDROID_VERSION,
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#FAFAF7',
      monochromeImage: './assets/adaptive-icon-monochrome.png',
    },
    package: 'com.tally.app',
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? './src/lib/google-services.json',
  },
  web: {
    bundler: 'metro',
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-updates',
    [
      // The top-level `splash` key alone does not carry the dark variant through
      // prebuild, so a dark-mode launch flashed the light #FAFAF7 background
      // before the app painted. This plugin is what applies `dark`.
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 160,
        resizeMode: 'contain',
        backgroundColor: '#FAFAF7',
        dark: {
          image: './assets/splash-icon-dark.png',
          backgroundColor: '#0A0A0B',
        },
      },
    ],
    [
      // Embedded into the native binary so the faces are registered before JS
      // runs — no runtime loadAsync, and no font assets fetched at launch.
      // PostScript names match these filenames, so the `Geist-*` / `GeistMono-*`
      // fontFamily values resolve on both platforms.
      'expo-font',
      {
        fonts: [
          './assets/fonts/Geist-Regular.ttf',
          './assets/fonts/Geist-Medium.ttf',
          './assets/fonts/Geist-SemiBold.ttf',
          './assets/fonts/Geist-Bold.ttf',
          './assets/fonts/GeistMono-Regular.ttf',
          './assets/fonts/GeistMono-SemiBold.ttf',
          './assets/fonts/GeistMono-Bold.ttf',
        ],
      },
    ],
    '@react-native-firebase/app',
    '@react-native-firebase/auth',
    [
      // Receipt photos on a transaction. Microphone is disabled outright — the
      // picker only ever takes stills, and requesting it would put an
      // unexplained mic permission on the store listing.
      'expo-image-picker',
      {
        photosPermission:
          'Tally uses your photos so you can attach a receipt or the item you bought to a transaction.',
        cameraPermission:
          'Tally uses the camera so you can photograph a receipt and attach it to a transaction.',
        microphonePermission: false,
      },
    ],
    [
      'expo-build-properties',
      {
        ios: {
          useFrameworks: 'static',
          deploymentTarget: '16.0',
          // Opt-in escape hatch for slow networks: RN 0.83 downloads ~40MB of
          // prebuilt artifacts from Maven during pod install, which stalls on a
          // poor connection. Set RN_FROM_SOURCE=1 to compile RN from node_modules
          // instead — trades network for local CPU.
          //   RN_FROM_SOURCE=1 npx expo prebuild -p ios
          // Left off by default so EAS/CI keep using the fast prebuilt artifacts.
          buildReactNativeFromSource: process.env.RN_FROM_SOURCE === '1',
        },
        android: {
          enableProguardInReleaseBuilds: true,
          enableShrinkResourcesInReleaseBuilds: true,
        },
      },
    ],
    './plugins/withFirebaseFrameworkFix',
    './plugins/withProguardRules',
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    router: {},
    eas: {
      projectId: '2aaa7447-dcd0-4685-9242-934dcfd3b064',
    },
  },
  owner: 'fashmuyhee',
});
