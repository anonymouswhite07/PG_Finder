const fs = require("fs");
const path = require("path");
const {
  withAndroidManifest,
  withDangerousMod,
  withMainApplication,
} = require("@expo/config-plugins");

const WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:padding="16dp"
    android:background="#1E1B4B">

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="PG FINDER DAILY QUOTE"
        android:textColor="#A5B4FC"
        android:textSize="10sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_quote_text"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="6dp"
        android:text="&quot;Every great journey begins with a single step.&quot;"
        android:textColor="#FFFFFF"
        android:textSize="14sp"
        android:textStyle="bold"
        android:maxLines="3" />

    <TextView
        android:id="@+id/widget_quote_author"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:text="— PG Finder Daily"
        android:textColor="#C7D2FE"
        android:textSize="11sp" />

    <TextView
        android:id="@+id/widget_latest_pg"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:text="Tap to explore nearby PGs"
        android:textColor="#34D399"
        android:textSize="11sp"
        android:textStyle="bold" />
</LinearLayout>
`;

const WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="250dp"
    android:minHeight="110dp"
    android:updatePeriodMillis="86400000"
    android:initialLayout="@layout/widget_quote"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen" />
`;

function withAndroidWidget(config) {
  config = withAndroidManifest(config, (cfg) => {
    const app = cfg.modResults.manifest.application[0];
    app.$["android:usesCleartextTraffic"] = "true";
    app.receiver = app.receiver || [];
    const receiverName = ".widget.QuoteWidgetProvider";
    const exists = app.receiver.some(
      (r) => r.$ && r.$["android:name"] === receiverName
    );
    if (!exists) {
      app.receiver.push({
        $: {
          "android:name": receiverName,
          "android:exported": "true",
        },
        "intent-filter": [
          {
            action: [
              {
                $: { "android:name": "android.appwidget.action.APPWIDGET_UPDATE" },
              },
            ],
          },
        ],
        "meta-data": [
          {
            $: {
              "android:name": "android.appwidget.provider",
              "android:resource": "@xml/quote_widget_info",
            },
          },
        ],
      });
    }
    return cfg;
  });

  config = withMainApplication(config, (cfg) => {
    let contents = cfg.modResults.contents;
    if (!contents.includes("WidgetStoragePackage")) {
      contents = contents.replace(
        "import com.facebook.react.ReactApplication",
        "import com.facebook.react.ReactApplication\nimport com.pgfinder.app.widget.WidgetStoragePackage"
      );
      contents = contents.replace(
        "PackageList(this).packages.apply {",
        "PackageList(this).packages.apply {\n              add(WidgetStoragePackage())"
      );
      cfg.modResults.contents = contents;
    }
    return cfg;
  });

  config = withDangerousMod(config, [
    "android",
    async (cfg) => {
      const projectRoot = cfg.modRequest.projectRoot;
      const androidRoot = path.join(projectRoot, "android", "app", "src", "main");
      const widgetSrcDir = path.join(projectRoot, "android-widget");
      const javaDestDir = path.join(androidRoot, "java", "com", "pgfinder", "app", "widget");
      const layoutDir = path.join(androidRoot, "res", "layout");
      const xmlDir = path.join(androidRoot, "res", "xml");

      fs.mkdirSync(javaDestDir, { recursive: true });
      fs.mkdirSync(layoutDir, { recursive: true });
      fs.mkdirSync(xmlDir, { recursive: true });

      for (const file of [
        "QuoteWidgetProvider.kt",
        "WidgetStorageModule.kt",
        "WidgetStoragePackage.kt",
      ]) {
        fs.copyFileSync(path.join(widgetSrcDir, file), path.join(javaDestDir, file));
      }

      fs.writeFileSync(path.join(layoutDir, "widget_quote.xml"), WIDGET_LAYOUT_XML);
      fs.writeFileSync(path.join(xmlDir, "quote_widget_info.xml"), WIDGET_INFO_XML);

      return cfg;
    },
  ]);

  return config;
}

module.exports = withAndroidWidget;
