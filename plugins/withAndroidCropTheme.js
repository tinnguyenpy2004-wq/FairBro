const { withAndroidManifest } = require("@expo/config-plugins");

module.exports = function withAndroidCropTheme(config) {
  return withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults.manifest;

    if (!androidManifest.application) {
      return config;
    }

    const application = androidManifest.application[0];
    if (!application.activity) {
      application.activity = [];
    }

    const theme = "@style/Base.Theme.AppCompat.Light";

    let found = false;
    for (const activity of application.activity) {
      if (activity.$["android:name"] === "expo.modules.imagepicker.ExpoCropImageActivity") {
        activity.$["android:theme"] = theme;
        if (activity.$["tools:replace"]) {
            if (!activity.$["tools:replace"].includes("android:theme")) {
                activity.$["tools:replace"] += ",android:theme";
            }
        } else {
            activity.$["tools:replace"] = "android:theme";
        }
        found = true;
        break;
      }
    }

    if (!found) {
       application.activity.push({
         $: {
           "android:name": "expo.modules.imagepicker.ExpoCropImageActivity",
           "android:theme": theme,
           "android:exported": "false",
           "tools:replace": "android:theme,android:exported"
         }
       });
    }

    return config;
  });
};
