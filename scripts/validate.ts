import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { ALL_COLORS, ALL_LAYOUTS, ALL_SYMBOLS } from '../src/core/labels';

const FlagColorEnum = z.enum(ALL_COLORS as [string, ...string[]]);
const LayoutEnum = z.enum(ALL_LAYOUTS as [string, ...string[]]);
const SymbolEnum = z.enum(ALL_SYMBOLS as [string, ...string[]]);

const FlagSchema = z
  .object({
    code: z.string().length(2),
    names: z.object({
      tr: z.string().min(1),
      en: z.string().min(1),
    }),
    aliases: z.array(z.string()),
    continent: z.enum([
      'europe',
      'asia',
      'africa',
      'north_america',
      'south_america',
      'oceania',
    ]),
    subregion: z.string().min(1),
    colors: z.array(FlagColorEnum).min(1),
    layouts: z.array(LayoutEnum).min(1),
    symbols: z.array(SymbolEnum),
    symbolCount: z.number().int().min(0).max(100),
    image: z.string().startsWith('/flags/'),
    reviewed: z.boolean(),
  })
  .superRefine((flag, ctx) => {
    if (flag.symbols.length === 0 && flag.symbolCount !== 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${flag.code}: symbols is empty so symbolCount must be 0 (got ${flag.symbolCount})`,
      });
    }
    if (flag.symbols.length > 0 && flag.symbolCount === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${flag.code}: symbols is non-empty (${flag.symbols.join(',')}) so symbolCount must be > 0`,
      });
    }
    if (
      flag.symbols.length === 1 &&
      flag.symbols[0] === 'coat_of_arms' &&
      flag.symbolCount !== 1
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${flag.code}: coat_of_arms alone must have symbolCount === 1 (got ${flag.symbolCount})`,
      });
    }
    if (new Set(flag.colors).size !== flag.colors.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${flag.code}: duplicate entries in colors`,
      });
    }
    if (new Set(flag.layouts).size !== flag.layouts.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${flag.code}: duplicate entries in layouts`,
      });
    }
    if (new Set(flag.symbols).size !== flag.symbols.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${flag.code}: duplicate entries in symbols`,
      });
    }
  });

const flagsPath = path.resolve(process.cwd(), 'data/flags.json');
const rawColorsPath = path.resolve(process.cwd(), 'data/raw/colors.json');

const data = JSON.parse(fs.readFileSync(flagsPath, 'utf-8'));
const rawColors = fs.existsSync(rawColorsPath)
  ? JSON.parse(fs.readFileSync(rawColorsPath, 'utf-8'))
  : {};

const parsed = z.array(FlagSchema).safeParse(data);

if (!parsed.success) {
  console.error('Schema validation FAILED:');
  for (const issue of parsed.error.issues) {
    console.error(` - [${issue.path.join('.')}] ${issue.message}`);
  }
  process.exit(1);
}

const flags = parsed.data;
const warnings: string[] = [];

// Check SVG existence & compare curated colors vs raw pixel colors
for (const flag of flags) {
  const svgPath = path.resolve(process.cwd(), 'public', flag.image.replace(/^\//, ''));
  if (!fs.existsSync(svgPath)) {
    console.error(`Missing SVG file for ${flag.code}: ${svgPath}`);
    process.exit(1);
  }

  const pixelInfo = rawColors[flag.code];
  if (pixelInfo) {
    const curatedSet = new Set(flag.colors);
    const pixelMajor: string[] = pixelInfo.major ?? [];
    const hasCoatOfArms = flag.symbols.includes('coat_of_arms');

    const removedFromPixels = pixelMajor.filter((c) => !curatedSet.has(c));
    const addedBeyondPixels = flag.colors.filter(
      (c) => !pixelMajor.includes(c) && !(pixelInfo.minor ?? []).includes(c),
    );

    if (removedFromPixels.length > 0 && !hasCoatOfArms) {
      warnings.push(
        `${flag.code.toUpperCase()} (${flag.names.tr}): Pixel major colors [${removedFromPixels.join(', ')}] excluded without coat_of_arms (check shade/emblem).`,
      );
    }
    if (addedBeyondPixels.length > 0) {
      warnings.push(
        `${flag.code.toUpperCase()} (${flag.names.tr}): Curated color [${addedBeyondPixels.join(', ')}] had <0.2% pixels in SVG.`,
      );
    }
  }
}

// Check twin flags (identical across all 6 game categories)
const signatures = new Map<string, string[]>();
for (const f of flags) {
  const sig = [
    f.continent,
    f.subregion,
    [...f.colors].sort().join(','),
    [...f.layouts].sort().join(','),
    [...f.symbols].sort().join(','),
    String(f.symbolCount),
  ].join('|');
  const arr = signatures.get(sig) ?? [];
  arr.push(`${f.code.toUpperCase()} (${f.names.tr})`);
  signatures.set(sig, arr);
}

const twins = Array.from(signatures.values()).filter((group) => group.length > 1);

const reportLines = [
  '# Bayrak Veri Doğrulama Raporu',
  '',
  `- Toplam ülke: **${flags.length}**`,
  `- Şema doğrulaması: **BAŞARILI**`,
  `- Birebir aynı 6 kategori imzasına sahip ikiz gruplar: **${twins.length}**`,
  '',
  '## İkiz Bayrak Grupları (Tüm 6 Sütunu Yeşil Yapanlar)',
  ...(twins.length === 0
    ? ['- Yok! 6 kategori ile tüm bayraklar birbirinden ayrışıyor.']
    : twins.map((g) => `- ${g.join(' ↔ ')}`)),
  '',
  `## Renk / Piksel Fark Uyarıları (${warnings.length})`,
  ...(warnings.length === 0 ? ['- Uyarı yok.'] : warnings.map((w) => `- ${w}`)),
  '',
];

fs.mkdirSync(path.resolve(process.cwd(), 'data/raw'), { recursive: true });
fs.writeFileSync(
  path.resolve(process.cwd(), 'data/raw/validation-report.md'),
  reportLines.join('\n'),
  'utf-8',
);

console.log(
  `Validated ${flags.length} flags successfully! Twin groups: ${twins.length}, Pixel notes: ${warnings.length}.`,
);
