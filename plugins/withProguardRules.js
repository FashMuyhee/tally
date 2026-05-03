const { withDangerousMod } = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

const MARKER = "# [withProguardRules]";

const RULES = `
${MARKER}

##── React Native core ────────────────────────────────────────────────────────
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }
-dontwarn com.facebook.react.**
-dontwarn com.facebook.hermes.**

##── react-native-reanimated ──────────────────────────────────────────────────
-keep class com.swmansion.reanimated.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

##── react-native-worklets ────────────────────────────────────────────────────
-keep class com.worklets.** { *; }

##── react-native-gesture-handler ─────────────────────────────────────────────
-keep class com.swmansion.gesturehandler.** { *; }

##── react-native-screens ─────────────────────────────────────────────────────
-keep class com.swmansion.rnscreens.** { *; }

##── react-native-safe-area-context ──────────────────────────────────────────
-keep class com.th3rdwave.safeareacontext.** { *; }

##── react-native-svg ─────────────────────────────────────────────────────────
-keep class com.horcrux.svg.** { *; }

##── @shopify/flash-list ──────────────────────────────────────────────────────
-keep class com.shopify.reactnative.flash_list.** { *; }

##── @shopify/react-native-skia ───────────────────────────────────────────────
-keep class com.shopify.reactnative.skia.** { *; }
-keep class org.jetbrains.skia.** { *; }
-dontwarn org.jetbrains.skia.**

##── react-native-keyboard-controller ────────────────────────────────────────
-keep class com.zoontek.rnkeyboardcontroller.** { *; }

##── expo-sqlite ──────────────────────────────────────────────────────────────
-keep class expo.modules.sqlite.** { *; }

##── expo-secure-store ────────────────────────────────────────────────────────
-keep class expo.modules.securestore.** { *; }

##── expo-file-system ─────────────────────────────────────────────────────────
-keep class expo.modules.filesystem.** { *; }

##── expo-haptics ─────────────────────────────────────────────────────────────
-keep class expo.modules.haptics.** { *; }

##── expo-sharing ─────────────────────────────────────────────────────────────
-keep class expo.modules.sharing.** { *; }

##── expo-crypto ──────────────────────────────────────────────────────────────
-keep class expo.modules.crypto.** { *; }

##── expo-constants ───────────────────────────────────────────────────────────
-keep class expo.modules.constants.** { *; }

##── expo-font ────────────────────────────────────────────────────────────────
-keep class expo.modules.font.** { *; }

##── expo-splash-screen ───────────────────────────────────────────────────────
-keep class expo.modules.splashscreen.** { *; }

##── expo-system-ui ───────────────────────────────────────────────────────────
-keep class expo.modules.systemui.** { *; }

##── expo-linking ─────────────────────────────────────────────────────────────
-keep class expo.modules.linking.** { *; }

##── Expo Modules core ────────────────────────────────────────────────────────
-keep class expo.modules.** { *; }
-keep @expo.modules.core.interfaces.DoNotStrip class *
-keepclassmembers class * {
    @expo.modules.core.interfaces.DoNotStrip *;
}

##── @react-native-firebase ───────────────────────────────────────────────────
-keep class io.invertase.firebase.** { *; }
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }
-dontwarn io.invertase.firebase.**
-dontwarn com.google.firebase.**
-dontwarn com.google.android.gms.**

##── JSI / TurboModules / Fabric (New Architecture) ──────────────────────────
-keep class com.facebook.react.turbomodule.core.** { *; }
-keep class com.facebook.react.fabric.** { *; }
-keep class com.facebook.react.uimanager.** { *; }

##── Hermes ───────────────────────────────────────────────────────────────────
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.jni.** { *; }

# [/withProguardRules]
`;

const withProguardRules = (config) => {
  return withDangerousMod(config, [
    "android",
    async (config) => {
      const proguardPath = path.join(
        config.modRequest.platformProjectRoot,
        "app",
        "proguard-rules.pro"
      );

      let contents = fs.existsSync(proguardPath)
        ? fs.readFileSync(proguardPath, "utf8")
        : "";

      if (!contents.includes(MARKER)) {
        contents += RULES;
        fs.writeFileSync(proguardPath, contents);
      }

      return config;
    },
  ]);
};

module.exports = withProguardRules;
