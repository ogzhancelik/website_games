import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import type { Flag, FlagColor } from '../src/core/types';

/**
 * Canonical RGB references tuned for vexillological flag shades (sRGB).
 */
const PALETTE_REFS: Array<{ color: FlagColor; rgb: [number, number, number] }> = [
  { color: 'white', rgb: [255, 255, 255] },
  { color: 'black', rgb: [20, 20, 22] },
  { color: 'red', rgb: [212, 33, 42] },
  { color: 'red', rgb: [239, 51, 64] },
  { color: 'red', rgb: [185, 25, 35] },
  { color: 'maroon', rgb: [138, 21, 56] }, // Qatar
  { color: 'maroon', rgb: [158, 48, 57] }, // Latvia
  { color: 'maroon', rgb: [141, 21, 58] }, // Sri Lanka
  { color: 'orange', rgb: [255, 136, 62] }, // Ireland / Cote d'Ivoire
  { color: 'orange', rgb: [255, 153, 51] }, // India
  { color: 'orange', rgb: [242, 168, 0] }, // Armenia apricot-orange
  { color: 'yellow', rgb: [252, 209, 22] }, // Standard flag gold/yellow
  { color: 'yellow', rgb: [255, 206, 0] }, // Germany gold
  { color: 'yellow', rgb: [255, 235, 0] }, // Bright yellow
  { color: 'yellow', rgb: [212, 175, 55] }, // Metallic gold
  { color: 'green', rgb: [0, 154, 68] },
  { color: 'green', rgb: [0, 106, 78] }, // Dark green (Bangladesh, Saudi)
  { color: 'green', rgb: [20, 181, 58] }, // Bright green
  { color: 'green', rgb: [0, 122, 61] },
  { color: 'blue', rgb: [0, 56, 168] }, // Royal blue
  { color: 'blue', rgb: [0, 38, 118] }, // Navy blue (Barbados, USA, UK)
  { color: 'blue', rgb: [0, 114, 198] }, // Medium blue (Ukraine, Sweden, UN-adjacent)
  { color: 'lightblue', rgb: [116, 172, 223] }, // Argentina
  { color: 'lightblue', rgb: [0, 171, 194] }, // Bahamas aquamarine
  { color: 'lightblue', rgb: [0, 175, 202] }, // Kazakhstan
  { color: 'lightblue', rgb: [108, 172, 228] }, // Botswana / Somalia / Palau / Micronesia
  { color: 'lightblue', rgb: [117, 170, 219] },
];

function srgbToLab([r, g, b]: [number, number, number]): [number, number, number] {
  const lin = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });

  const x = (lin[0] * 0.4124 + lin[1] * 0.3576 + lin[2] * 0.1805) / 0.95047;
  const y = (lin[0] * 0.2126 + lin[1] * 0.7152 + lin[2] * 0.0722) / 1.0;
  const z = (lin[0] * 0.0193 + lin[1] * 0.1192 + lin[2] * 0.9505) / 1.08883;

  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

const PALETTE_LAB = PALETTE_REFS.map((p) => ({
  color: p.color,
  lab: srgbToLab(p.rgb),
}));

function classifyPixel(r: number, g: number, b: number): FlagColor {
  // Fast HSV/HSL guardrails for extreme lightness/darkness & tricky hues
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const sat = max === 0 ? 0 : delta / max;

  if (max >= 242 && sat < 0.08) return 'white';
  if (max <= 38) return 'black';

  const lab = srgbToLab([r, g, b]);
  let bestColor: FlagColor = 'white';
  let bestDist = Infinity;

  for (const ref of PALETTE_LAB) {
    const dl = lab[0] - ref.lab[0];
    const da = lab[1] - ref.lab[1];
    const db = lab[2] - ref.lab[2];
    const dist = dl * dl + da * da + db * db;
    if (dist < bestDist) {
      bestDist = dist;
      bestColor = ref.color;
    }
  }
  return bestColor;
}

async function run() {
  const flagsPath = path.resolve(process.cwd(), 'data/flags.json');
  const flags: Flag[] = JSON.parse(fs.readFileSync(flagsPath, 'utf-8'));

  const rawDir = path.resolve(process.cwd(), 'data/raw');
  fs.mkdirSync(rawDir, { recursive: true });

  const report: Record<
    string,
    {
      major: FlagColor[];
      minor: FlagColor[];
      percentages: Record<string, number>;
    }
  > = {};

  for (const flag of flags) {
    const svgPath = path.resolve(process.cwd(), 'public', flag.image.replace(/^\//, ''));
    const { data, info } = await sharp(svgPath, { density: 144 })
      .resize(320, 240, { fit: 'fill' })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const counts: Record<string, number> = {};
    let total = 0;

    for (let i = 0; i < data.length; i += info.channels) {
      const a = data[i + 3];
      if (a < 128) continue;
      const c = classifyPixel(data[i], data[i + 1], data[i + 2]);
      counts[c] = (counts[c] ?? 0) + 1;
      total++;
    }

    const percentages: Record<string, number> = {};
    const entries = Object.entries(counts)
      .map(([color, cnt]) => {
        const pct = Number(((cnt / total) * 100).toFixed(2));
        percentages[color] = pct;
        return { color: color as FlagColor, pct };
      })
      .sort((a, b) => b.pct - a.pct);

    // Threshold 1.5% captures standalone stars/crescents (e.g. Turkey white ~3.4%, China yellow ~2.1%, Somalia white ~2.5%)
    const major = entries.filter((e) => e.pct >= 1.5).map((e) => e.color);
    const minor = entries.filter((e) => e.pct >= 0.2 && e.pct < 1.5).map((e) => e.color);

    report[flag.code] = { major, minor, percentages };
    flag.colors = major;
  }

  fs.writeFileSync(path.join(rawDir, 'colors.json'), JSON.stringify(report, null, 2) + '\n', 'utf-8');
  fs.writeFileSync(flagsPath, JSON.stringify(flags, null, 2) + '\n', 'utf-8');
  console.log(`Extracted color distributions for ${flags.length} flags -> data/raw/colors.json`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
