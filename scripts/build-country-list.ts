import fs from 'node:fs';
import path from 'node:path';
import countries from 'world-countries';
import type { Continent, Flag } from '../src/core/types';

const SUBREGION_TR: Record<string, string> = {
  'Northern Europe': 'Kuzey Avrupa',
  'Western Europe': 'Batı Avrupa',
  'Southern Europe': 'Güney Avrupa',
  'Southeast Europe': 'Güneydoğu Avrupa',
  'Eastern Europe': 'Doğu Avrupa',
  'Central Europe': 'Orta Avrupa',
  'Western Asia': 'Batı Asya ve Orta Doğu',
  'Central Asia': 'Orta Asya',
  'Southern Asia': 'Güney Asya',
  'Eastern Asia': 'Doğu Asya',
  'South-Eastern Asia': 'Güneydoğu Asya',
  'Northern Africa': 'Kuzey Afrika',
  'Western Africa': 'Batı Afrika',
  'Middle Africa': 'Orta Afrika',
  'Eastern Africa': 'Doğu Afrika',
  'Southern Africa': 'Güney Afrika',
  'North America': 'Kuzey Amerika',
  'Central America': 'Orta Amerika',
  Caribbean: 'Karayipler',
  'South America': 'Güney Amerika',
  'Australia and New Zealand': 'Avustralya ve Yeni Zelanda',
  Melanesia: 'Melanezya',
  Micronesia: 'Mikronezya',
  Polynesia: 'Polinezya',
};

const TR_NAME_OVERRIDES: Record<string, { tr: string; aliases?: string[] }> = {
  us: { tr: 'Amerika Birleşik Devletleri', aliases: ['ABD', 'Amerika', 'USA'] },
  gb: { tr: 'Birleşik Krallık', aliases: ['İngiltere', 'Britanya', 'UK'] },
  ae: { tr: 'Birleşik Arap Emirlikleri', aliases: ['BAE', 'Dubai'] },
  cz: { tr: 'Çekya', aliases: ['Çek Cumhuriyeti'] },
  ci: { tr: 'Fildişi Sahili', aliases: ["Cote d'Ivoire"] },
  cv: { tr: 'Yeşil Burun Adaları', aliases: ['Cabo Verde', 'Cape Verde'] },
  cd: { tr: 'Kongo Demokratik Cumhuriyeti', aliases: ['Kongo DC', 'Demokratik Kongo'] },
  cg: { tr: 'Kongo Cumhuriyeti', aliases: ['Kongo'] },
  cf: { tr: 'Orta Afrika Cumhuriyeti', aliases: ['OAC'] },
  kr: { tr: 'Güney Kore', aliases: ['Kore Cumhuriyeti'] },
  kp: { tr: 'Kuzey Kore', aliases: ['Kore Demokratik Halk Cumhuriyeti'] },
  mk: { tr: 'Kuzey Makedonya', aliases: ['Makedonya'] },
  tl: { tr: 'Doğu Timor', aliases: ['Timor-Leste'] },
  sz: { tr: 'Esvatini', aliases: ['Svaziland'] },
  va: { tr: 'Vatikan', aliases: ['Vatikan Şehri'] },
  ps: { tr: 'Filistin', aliases: ['Filistin Devleti'] },
  nl: { tr: 'Hollanda', aliases: ['Felemenk'] },
  ba: { tr: 'Bosna-Hersek', aliases: ['Bosna'] },
  mm: { tr: 'Myanmar', aliases: ['Burma', 'Birmanya'] },
  by: { tr: 'Belarus', aliases: ['Beyaz Rusya'] },
  md: { tr: 'Moldova', aliases: ['Moldova Cumhuriyeti'] },
  sy: { tr: 'Suriye', aliases: ['Suriye Arap Cumhuriyeti'] },
  ir: { tr: 'İran', aliases: ['İran İslam Cumhuriyeti'] },
  ru: { tr: 'Rusya', aliases: ['Rusya Federasyonu'] },
  tz: { tr: 'Tanzanya', aliases: ['Tanzanya Birleşik Cumhuriyeti'] },
  ve: { tr: 'Venezuela', aliases: [] },
  bo: { tr: 'Bolivya', aliases: [] },
  la: { tr: 'Laos', aliases: [] },
  bn: { tr: 'Brunei', aliases: [] },
  fm: { tr: 'Mikronezya', aliases: ['Mikronezya Federal Devletleri'] },
  kn: { tr: 'Saint Kitts ve Nevis', aliases: ['St. Kitts ve Nevis'] },
  lc: { tr: 'Saint Lucia', aliases: ['St. Lucia'] },
  vc: { tr: 'Saint Vincent ve Grenadinler', aliases: ['St. Vincent'] },
  st: { tr: 'São Tomé ve Príncipe', aliases: ['Sao Tome ve Principe'] },
  ag: { tr: 'Antigua ve Barbuda', aliases: [] },
  tt: { tr: 'Trinidad ve Tobago', aliases: [] },
  pg: { tr: 'Papua Yeni Gine', aliases: [] },
  GQ: { tr: 'Ekvator Ginesi', aliases: [] },
  za: { tr: 'Güney Afrika', aliases: ['Güney Afrika Cumhuriyeti'] },
  ss: { tr: 'Güney Sudan', aliases: [] },
  do: { tr: 'Dominik Cumhuriyeti', aliases: [] },
  dm: { tr: 'Dominika', aliases: [] },
  ws: { tr: 'Samoa', aliases: ['Batı Samoa'] },
  tr: { tr: 'Türkiye', aliases: ['Turkiye', 'Turkey'] },
};

const SUBREGION_OVERRIDES: Record<string, string> = {
  ir: 'Batı Asya ve Orta Doğu',
};

function capitalizeTr(str: string): string {
  if (!str) return str;
  return str.charAt(0).toLocaleUpperCase('tr-TR') + str.slice(1);
}

function mapContinent(region: string, subregion: string): Continent {
  if (region === 'Europe') return 'europe';
  if (region === 'Asia') return 'asia';
  if (region === 'Africa') return 'africa';
  if (region === 'Oceania') return 'oceania';
  if (region === 'Americas') {
    return subregion === 'South America' ? 'south_america' : 'north_america';
  }
  throw new Error(`Unexpected region: ${region} / ${subregion}`);
}

const selected = countries.filter(
  (c) => c.unMember === true || c.cca2 === 'VA' || c.cca2 === 'PS',
);

const flags: Flag[] = selected
  .map((c) => {
    const code = c.cca2.toLowerCase();
    const override = TR_NAME_OVERRIDES[code] ?? TR_NAME_OVERRIDES[c.cca2];
    const rawTr = capitalizeTr(c.translations?.tur?.common ?? c.name.common);
    const trName = capitalizeTr(override?.tr ?? rawTr);

    const aliasSet = new Set<string>();
    if (rawTr && rawTr !== trName) aliasSet.add(rawTr);
    if (c.translations?.tur?.official && c.translations.tur.official !== trName) {
      aliasSet.add(c.translations.tur.official);
    }
    if (c.name.official && c.name.official !== c.name.common) {
      aliasSet.add(c.name.official);
    }
    for (const extra of override?.aliases ?? []) {
      aliasSet.add(extra);
    }

    const subregionTr = SUBREGION_OVERRIDES[code] ?? SUBREGION_TR[c.subregion] ?? c.subregion;

    return {
      code,
      names: {
        tr: trName,
        en: c.name.common,
      },
      aliases: Array.from(aliasSet),
      continent: mapContinent(c.region, c.subregion),
      subregion: subregionTr,
      colors: [],
      layouts: ['plain'],
      symbols: [],
      symbolCount: 0,
      image: `/flags/${code}.svg`,
      reviewed: false,
    } satisfies Flag;
  })
  .sort((a, b) => a.code.localeCompare(b.code));

const outDir = path.resolve(process.cwd(), 'data');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'flags.json'), JSON.stringify(flags, null, 2) + '\n', 'utf-8');

console.log(`Built skeleton data/flags.json with ${flags.length} countries.`);
