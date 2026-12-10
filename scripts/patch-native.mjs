#!/usr/bin/env node
/* Adds the calendar permissions to the generated native projects. Safe to run any number of times.
   Android: READ_CALENDAR + WRITE_CALENDAR in AndroidManifest.xml
   iOS (only if an ios/ project exists): the NSCalendars* usage strings in Info.plist
   Usage:  node scripts/patch-native.mjs [projectRoot]                                              */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] || '.';
const log = m => console.log('[patch-native] ' + m);

/* ---- Android ---- */
const manifest = join(root, 'android/app/src/main/AndroidManifest.xml');
if (existsSync(manifest)) {
  let x = readFileSync(manifest, 'utf8'), changed = false;
  for (const perm of ['READ_CALENDAR', 'WRITE_CALENDAR']) {
    if (!x.includes('android.permission.' + perm)) {
      x = x.replace(/(\s*)<application\b/, `$1<uses-permission android:name="android.permission.${perm}" />$1<application`);
      changed = true; log('Android: added ' + perm);
    }
  }
  if (changed) writeFileSync(manifest, x); else log('Android: permissions already present');
} else log('Android: no manifest at ' + manifest + ' (run "npx cap add android" first), skipped');

/* ---- iOS ---- */
const plist = join(root, 'ios/App/App/Info.plist');
if (existsSync(plist)) {
  let x = readFileSync(plist, 'utf8'), changed = false;
  const msg = 'Reviewer Quiz adds your scheduled study tasks to your calendar and keeps them up to date.';
  for (const key of ['NSCalendarsFullAccessUsageDescription', 'NSCalendarsWriteOnlyAccessUsageDescription', 'NSCalendarsUsageDescription']) {
    if (!x.includes('<key>' + key + '</key>')) {
      x = x.replace(/<\/dict>\s*<\/plist>\s*$/, `\t<key>${key}</key>\n\t<string>${msg}</string>\n</dict>\n</plist>\n`);
      changed = true; log('iOS: added ' + key);
    }
  }
  if (changed) writeFileSync(plist, x); else log('iOS: usage strings already present');
} else log('iOS: no ios/ project, skipped');
