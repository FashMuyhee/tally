/**
 * Expo config plugin: withFirebaseFrameworkFix
 *
 * @react-native-firebase v19+ with `use_frameworks! :linkage => :static` requires
 * two Podfile patches:
 *
 * 1. `$RNFirebaseAsStaticFramework = true` — must appear before the `target` block.
 *    This makes each Firebase podspec enable modular_headers so that RCT_EXPORT_MODULE
 *    and RCT_EXPORT_METHOD macros resolve correctly (otherwise the compiler sees them
 *    as undefined identifiers and emits "type specifier missing").
 *
 * 2. `CLANG_ALLOW_NON_MODULAR_INCLUDES_IN_FRAMEWORK_MODULES = YES` in post_install —
 *    suppresses [-Wnon-modular-include-in-framework-module] for all pod targets.
 */
const { withDangerousMod } = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

const STATIC_MARKER = "# [withFirebaseFrameworkFix:static]";
const POST_INSTALL_MARKER = "# [withFirebaseFrameworkFix:post_install]";

const withFirebaseFrameworkFix = (config) => {
  return withDangerousMod(config, [
    "ios",
    async (config) => {
      const podfilePath = path.join(config.modRequest.platformProjectRoot, "Podfile");
      let contents = fs.readFileSync(podfilePath, "utf8");

      // 1. Inject $RNFirebaseAsStaticFramework before the first `target` block
      if (!contents.includes(STATIC_MARKER)) {
        contents = contents.replace(
          /^(target .+do\s*$)/m,
          `${STATIC_MARKER}\n$RNFirebaseAsStaticFramework = true\n\n$1`
        );
      }

      // 2. Inject CLANG_ALLOW_NON_MODULAR_INCLUDES_IN_FRAMEWORK_MODULES in post_install
      if (!contents.includes(POST_INSTALL_MARKER)) {
        const patch = `
  ${POST_INSTALL_MARKER}
  installer.pods_project.targets.each do |target|
    target.build_configurations.each do |config|
      config.build_settings['CLANG_ALLOW_NON_MODULAR_INCLUDES_IN_FRAMEWORK_MODULES'] = 'YES'
    end
  end
  # [/withFirebaseFrameworkFix:post_install]
`;
        contents = contents.replace(
          /(post_install do \|installer\|[\s\S]*?\n)(  end\n)/,
          (match, body, closing) => `${body}${patch}${closing}`
        );
      }

      fs.writeFileSync(podfilePath, contents);
      return config;
    },
  ]);
};

module.exports = withFirebaseFrameworkFix;
