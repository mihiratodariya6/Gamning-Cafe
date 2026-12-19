const fs = require("fs");
const path = require("path");

const gradlePath = path.join("android", "app", "build.gradle");
if (!fs.existsSync(gradlePath)) {
  console.error("ERROR: android/app/build.gradle not found!");
  process.exit(1);
}

let content = fs.readFileSync(gradlePath, "utf8");

const versionCode = Math.max(1, parseInt(process.env.VERSION_CODE || "1", 10));
const versionName = process.env.VERSION_NAME || `1.0.${versionCode}`;

content = content.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
content = content.replace(/versionName\s+"[^"]+"/, `versionName "${versionName}"`);

const signingBlock = `
    signingConfigs {
        release {
            storeFile file(System.getenv("RELEASE_STORE_FILE"))
            storePassword System.getenv("RELEASE_STORE_PASSWORD")
            keyAlias System.getenv("RELEASE_KEY_ALIAS")
            keyPassword System.getenv("RELEASE_KEY_PASSWORD")
        }
    }
`;

if (!content.includes("signingConfigs")) {
  content = content.replace(/buildTypes\s*\{/, `${signingBlock}\n    buildTypes {`);
}

if (!content.includes("signingConfig signingConfigs.release")) {
  content = content.replace(
    /buildTypes\s*\{([\s\S]*?)release\s*\{/,
    (match) => `${match}\n            signingConfig signingConfigs.release`
  );
}

fs.writeFileSync(gradlePath, content, "utf8");
console.log(`Configured Play Store release build: versionCode=${versionCode}, versionName=${versionName}`);
