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

// Pods that MUST stay as frameworks (Swift needs modular headers, or they are core RN infra).
// Everything else is forced to static_library so Clang module compilation (-fmodules) is not
// applied, which prevents the '<atomic> file not found' error that occurs when any pod
// transitively includes React Fabric C++ headers under use_frameworks! :static.
const FRAMEWORK_PREFIXES = [
  "React", "RCT", "Firebase", "Google", "GTM", "nanopb",
  "abseil", "gRPC", "leveldb", "openssl", "BoringSSL", "Crashlytics", "FIR",
  "Recaptcha",
];
const FRAMEWORK_EXACT = [
  "hermes-engine", "DoubleConversion", "RCT-Folly", "fmt", "glog", "boost", "fast_float",
  "FlipperKit", "Flipper",
];

const PRE_INSTALL_BLOCK = `
${PRE_INSTALL_MARKER}
pre_install do |installer|
  framework_prefixes = ${JSON.stringify(FRAMEWORK_PREFIXES)}
  framework_exact = ${JSON.stringify(FRAMEWORK_EXACT)}
  installer.pod_targets.each do |pod|
    is_framework = framework_exact.include?(pod.name) ||
                   framework_prefixes.any? { |p| pod.name.start_with?(p) }
    unless is_framework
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
  framework_prefixes = ${JSON.stringify(FRAMEWORK_PREFIXES)}
  framework_exact = ${JSON.stringify(FRAMEWORK_EXACT)}

  # Fix 1: Module map — add 'requires cplusplus' for pods whose umbrella header imports
  # React Fabric C++ code. This prevents 'atomic' file not found during module precompilation.
  # Only applied when the umbrella actually imports Fabric headers; avoids breaking pure-ObjC pods.
  require 'pathname'
  support_files_dir = installer.config.installation_root + 'Pods/Target Support Files'
  public_headers_root = installer.config.installation_root + 'Pods/Headers/Public'

  support_files_dir.children.each do |pod_dir|
    next unless pod_dir.directory?
    pod_name = pod_dir.basename.to_s
    is_framework = framework_exact.include?(pod_name) ||
                   framework_prefixes.any? { |p| pod_name.start_with?(p) }
    next if is_framework

    modulemap_path = pod_dir + "#{pod_name}.modulemap"
    next unless modulemap_path.exist?
    content = modulemap_path.read
    next if content.include?('requires cplusplus')
    next unless content.include?('umbrella header')

    # Check if the umbrella imports any header that includes React Fabric / C++ code.
    umbrella_path = pod_dir + "#{pod_name}-umbrella.h"
    next unless umbrella_path.exist?
    umbrella_content = umbrella_path.read
    public_pod_dir = public_headers_root + pod_name

    needs_cplusplus = false
    umbrella_content.scan(/#import "([^"]+)"/) do |match|
      header_path = public_pod_dir + match[0]
      if header_path.exist?
        hc = header_path.read
        if hc.include?('RCTViewComponentView') || hc.include?('RCTFabricView') ||
           hc.include?('react/renderer') || hc.include?('<atomic>') ||
           hc.include?('<functional>') || hc.include?('ComponentView.h')
          needs_cplusplus = true
        end
      end
    end
    next unless needs_cplusplus

    content = content.sub(/(^(?:framework )?module \\S+ \\{)/, "\\\\1\\n  requires cplusplus")
    modulemap_path.write(content)
  end

  installer.pods_project.targets.each do |target|
    # Fix 2: Xcode 15+ ambiguous script dependency warnings
    target.build_phases.each do |phase|
      if phase.is_a?(Xcodeproj::Project::Object::PBXShellScriptBuildPhase)
        phase.always_out_of_date = '1'
      end
    end

    is_framework = framework_exact.include?(target.name) ||
                   framework_prefixes.any? { |p| target.name.start_with?(p) }

    target.build_configurations.each do |config|
      if is_framework
        config.build_settings['CLANG_ALLOW_NON_MODULAR_INCLUDES_IN_FRAMEWORK_MODULES'] = 'YES'
      end
      config.build_settings['CLANG_ENABLE_MODULES'] = is_framework ? 'YES' : 'NO'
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
