const { withGradleProperties } = require("@expo/config-plugins");

const withCustomGradleProperties = (config) => {
  return withGradleProperties(config, (config) => {
    if (process.platform === "win32") {
      config.modResults.push({
        type: "property",
        key: "org.gradle.java.home",
        value: "C:/Program Files/Microsoft/jdk-17.0.12.7-hotspot",
      });
      y;
    }
    return config;
  });
};

module.exports = withCustomGradleProperties;
