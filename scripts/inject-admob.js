const fs = require("fs");
const path = require("path");

const manifestPath = path.join("android", "app", "src", "main", "AndroidManifest.xml");

// Google Official Test App ID (Play Store launch pehla tamaro real AdMob App ID ahi mukjo)
const ADMOB_APP_ID = "ca-app-pub-3940256099942544~3347511713";

let xml = fs.readFileSync(manifestPath, "utf8");
const metaTag = `        <meta-data\n            android:name="com.google.android.gms.ads.APPLICATION_ID"\n            android:value="${ADMOB_APP_ID}" />`;

if (!xml.includes("com.google.android.gms.ads.APPLICATION_ID")) {
  xml = xml.replace("</application>", `${metaTag}\n    </application>`);
  fs.writeFileSync(manifestPath, xml, "utf8");
  console.log("AdMob APPLICATION_ID injected into AndroidManifest.xml");
}