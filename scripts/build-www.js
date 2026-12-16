const fs = require("fs");
const path = require("path");

const outDir = path.join(process.cwd(), "www");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

["index.html", "css", "js", "assets"].forEach((item) => {
  const src = path.join(process.cwd(), item);
  const dest = path.join(outDir, item);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, { recursive: true });
  }
});

console.log("www/ folder ready for Android build.");