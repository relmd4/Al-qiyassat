'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ANDROID_RES = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');
const MANIFEST_PATH = path.join(ROOT, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
const ICONS_SRC = path.join(ROOT, 'android-icons');
const APP_NAME = 'القياسات';

function log(msg) {
  console.log(`[setup-android] ${msg}`);
}

function readSafe(filePath) {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : null;
}

function writeSafe(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

// 1. Update strings.xml with Arabic app name
const stringsPath = path.join(ANDROID_RES, 'values', 'strings.xml');
let stringsXml = readSafe(stringsPath);
if (stringsXml) {
  stringsXml = stringsXml.replace(
    /<string name="app_name">[^<]*<\/string>/,
    `<string name="app_name">${APP_NAME}</string>`
  );
  stringsXml = stringsXml.replace(
    /<string name="title_activity_main">[^<]*<\/string>/,
    `<string name="title_activity_main">${APP_NAME}</string>`
  );
  writeSafe(stringsPath, stringsXml);
  log(`Updated strings.xml app_name -> ${APP_NAME}`);
} else {
  log('strings.xml not found, skipping.');
}

// 2. Update ic_launcher_background.xml for adaptive icons
const bgPath = path.join(ANDROID_RES, 'values', 'ic_launcher_background.xml');
writeSafe(
  bgPath,
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0E1116</color>\n</resources>\n`
);
log('Updated ic_launcher_background.xml -> #0E1116');

// 3. Configure OLED black status bar / navigation bar / splash background
const colorsPath = path.join(ANDROID_RES, 'values', 'colors.xml');
writeSafe(
  colorsPath,
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#000000</color>
    <color name="colorPrimaryDark">#000000</color>
    <color name="colorAccent">#F5B041</color>
    <color name="oled_black">#000000</color>
</resources>
`
);

const stylesPath = path.join(ANDROID_RES, 'values', 'styles.xml');
let stylesXml = readSafe(stylesPath);
if (stylesXml) {
  // Replace background/bar attributes cleanly without breaking parent themes
  const extraItems = [
    '        <item name="android:windowBackground">@color/oled_black</item>',
    '        <item name="android:statusBarColor">@color/oled_black</item>',
    '        <item name="android:navigationBarColor">@color/oled_black</item>',
    '        <item name="android:windowLightStatusBar">false</item>'
  ].join('\n');

  if (!stylesXml.includes('android:statusBarColor')) {
    stylesXml = stylesXml.replace(
      /(<style\s+name="AppTheme\.NoActionBar"[^>]*>)/,
      `$1\n${extraItems}`
    );
  }
  if (stylesXml.includes('AppTheme.NoActionBarLaunch') && !stylesXml.includes('windowSplashScreenBackground')) {
    stylesXml = stylesXml.replace(
      /(<style\s+name="AppTheme\.NoActionBarLaunch"[^>]*>)/,
      `$1\n        <item name="android:windowBackground">@color/oled_black</item>\n        <item name="android:statusBarColor">@color/oled_black</item>\n        <item name="android:navigationBarColor">@color/oled_black</item>`
    );
  }
  writeSafe(stylesPath, stylesXml);
  log('Updated styles.xml for OLED black bars and launch background');
}

// 4. Update AndroidManifest.xml (supportsRtl + adjustResize so keyboard doesn't cover inputs)
let manifest = readSafe(MANIFEST_PATH);
if (manifest) {
  if (manifest.includes('android:supportsRtl="false"')) {
    manifest = manifest.replace('android:supportsRtl="false"', 'android:supportsRtl="true"');
  } else if (!manifest.includes('android:supportsRtl=')) {
    manifest = manifest.replace('<application', '<application\n        android:supportsRtl="true"');
  }

  if (!manifest.includes('android:windowSoftInputMode=')) {
    manifest = manifest.replace(
      /(<activity\b[^>]*android:name="\.MainActivity")/,
      '$1\n            android:windowSoftInputMode="adjustResize"'
    );
  } else {
    manifest = manifest.replace(
      /android:windowSoftInputMode="[^"]*"/,
      'android:windowSoftInputMode="adjustResize"'
    );
  }

  writeSafe(MANIFEST_PATH, manifest);
  log('Updated AndroidManifest.xml (supportsRtl=true, windowSoftInputMode=adjustResize)');
} else {
  log('AndroidManifest.xml not found, skipping.');
}

// 5. Copy pre-generated crisp mipmap icons
const densities = ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi'];
const files = ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png'];
let copied = 0;

for (const density of densities) {
  const srcDir = path.join(ICONS_SRC, density);
  const dstDir = path.join(ANDROID_RES, density);
  if (!fs.existsSync(srcDir)) continue;
  fs.mkdirSync(dstDir, { recursive: true });
  for (const fname of files) {
    const srcFile = path.join(srcDir, fname);
    const dstFile = path.join(dstDir, fname);
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, dstFile);
      copied++;
    }
  }
}
log(`Copied ${copied} launcher icon files into android res.`);
