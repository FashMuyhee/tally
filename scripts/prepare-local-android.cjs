const fs = require('node:fs');
const path = require('node:path');

const cache = process.env.TALLY_ANDROID_SKIA_CACHE;
if (process.env.EAS_BUILD_PLATFORM === 'android' && cache) {
  const target = path.dirname(require.resolve('@shopify/react-native-skia/package.json'));
  const cachedVersion = JSON.parse(
    fs.readFileSync(path.join(cache, 'package.json'), 'utf8'),
  ).version;
  const installedVersion = JSON.parse(
    fs.readFileSync(path.join(target, 'package.json'), 'utf8'),
  ).version;
  if (cachedVersion !== installedVersion) {
    throw new Error('The local Skia cache must match the installed package version.');
  }
  const libraryPath = path.join('libs', 'android', 'arm64-v8a');
  fs.cpSync(path.join(cache, libraryPath), path.join(target, libraryPath), {
    recursive: true,
    mode: fs.constants.COPYFILE_FICLONE,
  });
  console.log(`Reused local Skia ${installedVersion} libraries for arm64-v8a.`);
}
