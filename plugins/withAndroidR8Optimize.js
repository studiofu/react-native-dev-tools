const { withAppBuildGradle, withGradleProperties } = require("expo/config-plugins");

const HEAP = "-Xmx4096m -XX:MaxMetaspaceSize=1024m";

/**
 * Expo SDK 57 still ships the non-optimizing ProGuard default, which leaves
 * Play Console optimization near 0%. Switch release builds to the optimizing
 * defaults and give R8 enough heap for a full minify pass.
 */
function withAndroidR8Optimize(config) {
  config = withAppBuildGradle(config, (mod) => {
    mod.modResults.contents = mod.modResults.contents.replace(
      'getDefaultProguardFile("proguard-android.txt")',
      'getDefaultProguardFile("proguard-android-optimize.txt")'
    );
    return mod;
  });

  config = withGradleProperties(config, (mod) => {
    const existing = mod.modResults.find(
      (item) => item.type === "property" && item.key === "org.gradle.jvmargs"
    );
    if (existing) {
      existing.value = HEAP;
    } else {
      mod.modResults.push({
        type: "property",
        key: "org.gradle.jvmargs",
        value: HEAP,
      });
    }
    return mod;
  });

  return config;
}

module.exports = withAndroidR8Optimize;
