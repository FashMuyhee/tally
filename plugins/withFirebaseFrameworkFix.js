/**
 * Expo config plugin: withFirebaseFrameworkFix
 *
 * Problem: when expo-build-properties sets `use_frameworks! :linkage => :static`,
 * CocoaPods turns every pod into a static framework. Firebase pods import React
 * headers as `<React/RCTBridgeModule.h>` etc., but the prebuilt RN core uses
 * module name `React_Core` — so there is no `React` module and the import silently
 * fails, leaving RCT_EXPORT_MODULE / RCT_EXPORT_METHOD undefined.
 *
 * Fix: a pre_install hook that overrides the build_type of all RNFB*, Firebase*,
 * and Google* pods to Pod::BuildType.static_library. Static libraries don't require
 * modular headers, so `<React/...>` includes resolve via the normal header search
 * paths while Firebase still links statically.
 */
const { withDangerousMod } = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

const PRE_INSTALL_MARKER = "# [withFirebaseFrameworkFix:pre_install]";
const POST_INSTALL_MARKER = "# [withFirebaseFrameworkFix:post_install]";

// Pods that must be static libraries (not static frameworks).
// - RNFB*: import <React/...> headers which have no module map under prebuilt RN core.
// - react-native-safe-area-context: ObjC files include React Fabric C++ headers
//   (<atomic> etc.) which are unavailable in framework module compilation mode.
// Native Firebase/Google Swift SDKs remain as static frameworks (Swift needs modular headers).
const RNFB_PODS = [
  "RNFBApp", "RNFBAuth", "RNFBStorage", "RNFBFirestore", "RNFBMessaging",
  "RNFBCrashlytics", "RNFBAnalytics", "RNFBDatabase", "RNFBFunctions",
  "react-native-safe-area-context",
];

const PRE_INSTALL_BLOCK = `
${PRE_INSTALL_MARKER}
pre_install do |installer|
  installer.pod_targets.each do |pod|
    rnfb_pods = ${JSON.stringify(RNFB_PODS)}
    if rnfb_pods.include?(pod.name)
      def pod.build_type
        Pod::BuildType.static_library
      end
    end
  end
end
# [/withFirebaseFrameworkFix:pre_install]

`;

const POST_INSTALL_BLOCK = `
  ${POST_INSTALL_MARKER}
  installer.pods_project.targets.each do |target|
    # 1. Fix ambiguous script dependency warnings in Xcode 15+
    target.build_phases.each do |phase|
      if phase.is_a?(Xcodeproj::Project::Object::PBXShellScriptBuildPhase)
        phase.always_out_of_date = '1'
      end
    end
    
    rnfb_pods = ${JSON.stringify(RNFB_PODS)}
    target.build_configurations.each do |config|
      # 2. Allow non-modular React header includes inside RNFB / Firebase framework modules.
      if rnfb_pods.include?(target.name) || target.name.start_with?('Firebase')
        config.build_settings['CLANG_ALLOW_NON_MODULAR_INCLUDES_IN_FRAMEWORK_MODULES'] = 'YES'
      end

      # 3. React Fabric headers (EventBeat.h etc.) include C++ stdlib headers like <atomic>.
      # With use_frameworks!, Clang's module system is active for all targets but can't resolve
      # the C++ stdlib module in ObjC/C compilation contexts. Adding the libc++ path as a
      # system include lets the compiler find the headers via filesystem lookup as a fallback,
      # fixing the "'atomic' file not found" error across all affected pod targets.
      config.build_settings['OTHER_CFLAGS'] = '$(inherited) -isystem $(SDKROOT)/usr/include/c++/v1'
    end
  end
  # [/withFirebaseFrameworkFix:post_install]
`;

const withFirebaseFrameworkFix = (config) => {
  return withDangerousMod(config, [
    "ios",
    async (config) => {
      const podfilePath = path.join(config.modRequest.platformProjectRoot, "Podfile");
      let contents = fs.readFileSync(podfilePath, "utf8");

      // 1. pre_install: force Firebase pods to static_library (not static framework)
      if (!contents.includes(PRE_INSTALL_MARKER)) {
        // Insert before the first `target` block
        contents = contents.replace(
          /^(target .+do\s*$)/m,
          `${PRE_INSTALL_BLOCK}$1`
        );
      }

      // 2. post_install: allow non-modular includes (belt-and-suspenders)
      if (!contents.includes(POST_INSTALL_MARKER)) {
        contents = contents.replace(
          /(post_install do \|installer\|[\s\S]*?\n)(  end\n)/,
          (match, body, closing) => `${body}${POST_INSTALL_BLOCK}${closing}`
        );
      }

      fs.writeFileSync(podfilePath, contents);
      return config;
    },
  ]);
};

module.exports = withFirebaseFrameworkFix;
