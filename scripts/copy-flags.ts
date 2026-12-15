import fs from 'node:fs';
import path from 'node:path';
import type { Flag } from '../src/core/types';

const flagsPath = path.resolve(process.cwd(), 'data/flags.json');
const flags: Flag[] = JSON.parse(fs.readFileSync(flagsPath, 'utf-8'));

const srcDir = path.resolve(process.cwd(), 'node_modules/flag-icons/flags/4x3');
const destDir = path.resolve(process.cwd(), 'public/flags');
fs.mkdirSync(destDir, { recursive: true });

let copied = 0;
const missing: string[] = [];

for (const flag of flags) {
  const srcFile = path.join(srcDir, `${flag.code}.svg`);
  const destFile = path.join(destDir, `${flag.code}.svg`);
  if (!fs.existsSync(srcFile)) {
    missing.push(flag.code);
    continue;
  }
  fs.copyFileSync(srcFile, destFile);
  copied++;
}

console.log(`Copied ${copied}/${flags.length} SVG flags to public/flags/.`);
if (missing.length > 0) {
  console.error('Missing SVGs:', missing);
  process.exit(1);
}
