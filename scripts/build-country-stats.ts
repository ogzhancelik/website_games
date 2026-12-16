import fs from 'node:fs';
import path from 'node:path';
import worldCountries from 'world-countries';
import type { Flag } from '../src/core/types';

interface WorldBankRecord {
  countryiso3code: string;
  date: string;
  value: number | null;
}

interface CountryStatsRecord {
  code: string;
  names: { tr: string; en: string };
  aliases: string[];
  continent: Flag['continent'];
  subregion: string;
  population: number;
  area: number;
  gdpPerCapita: number; // USD (nominal)
}

// Curated fallbacks (recent UN / IMF / CIA World Factbook estimates) for countries
// that occasionally lack recent World Bank nominal series (e.g. microstates or non-reporting states).
const POPULATION_FALLBACKS: Record<string, number> = {
  va: 800,
  kp: 26160000,
  ps: 5165000,
  er: 3750000,
};

const GDP_PER_CAPITA_FALLBACKS: Record<string, number> = {
  va: 21000, // Estimated Vatican City GDP per capita
  kp: 650, // UN / Bank of Korea estimate
  er: 650, // IMF / UN estimate
  cu: 9500, // UN / World Bank historical
  sy: 850, // World Bank / UN estimate
  ye: 530, // IMF estimate
  af: 415, // World Bank estimate
  ss: 450, // IMF estimate
  ve: 3600, // IMF estimate
  lb: 3500, // World Bank estimate
  li: 185000, // World Bank / UN estimate
  mc: 240000, // World Bank / UN estimate
  sm: 59000, // IMF estimate
  ad: 46500, // IMF estimate
  ps: 3300, // World Bank estimate
  bt: 3700, // World Bank estimate
  tm: 9200, // IMF estimate
  so: 600, // World Bank estimate
  sd: 600, // IMF estimate
  ly: 6500, // World Bank estimate
  ir: 4500, // IMF estimate
  mm: 1200, // World Bank estimate
  nr: 12500, // World Bank estimate
  tv: 5800, // World Bank estimate
  pw: 15800, // World Bank estimate
  mh: 6700, // World Bank estimate
  fm: 4100, // World Bank estimate
  ki: 2100, // World Bank estimate
  to: 5200, // World Bank estimate
  ws: 4600, // World Bank estimate
  vu: 3300, // World Bank estimate
  sb: 2200, // World Bank estimate
  dj: 3600, // World Bank estimate
};

const AREA_OVERRIDES: Record<string, number> = {
  va: 0.49,
  mc: 2.02,
  nr: 21,
  tv: 26,
  sm: 61,
  li: 160,
  mh: 181,
  kn: 261,
  mv: 300,
  mt: 316,
  gd: 344,
  vc: 389,
  bb: 430,
  ag: 442,
  sc: 452,
  pw: 459,
  ad: 468,
  lc: 616,
  fm: 702,
  sg: 734,
  to: 747,
  dm: 751,
  bh: 786,
  ki: 811,
  st: 964,
  ps: 6220,
};

async function fetchWorldBankLatest(indicator: string): Promise<Map<string, number>> {
  const url = `https://api.worldbank.org/v2/country/all/indicator/${indicator}?format=json&per_page=20000&mrnev=1`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`World Bank API failed for ${indicator}: HTTP ${res.status}`);
  }
  const payload = (await res.json()) as [unknown, WorldBankRecord[]];
  const rows = payload[1] ?? [];
  const map = new Map<string, number>();
  for (const row of rows) {
    if (row.countryiso3code && typeof row.value === 'number' && Number.isFinite(row.value) && row.value > 0) {
      map.set(row.countryiso3code.toUpperCase(), row.value);
    }
  }
  return map;
}

async function main() {
  const flagsPath = path.resolve(process.cwd(), 'data/flags.json');
  const flags = JSON.parse(fs.readFileSync(flagsPath, 'utf8')) as Flag[];

  const wcByIso2 = new Map(worldCountries.map((c) => [c.cca2.toLowerCase(), c]));

  console.log('Fetching World Bank population & GDP per capita...');
  const [popByIso3, gdpPcByIso3] = await Promise.all([
    fetchWorldBankLatest('SP.POP.TOTL'),
    fetchWorldBankLatest('NY.GDP.PCAP.CD'),
  ]);

  const missingPop: string[] = [];
  const missingGdp: string[] = [];
  const missingArea: string[] = [];

  const records: CountryStatsRecord[] = flags.map((flag) => {
    const wc = wcByIso2.get(flag.code);
    const iso3 = wc?.cca3?.toUpperCase() ?? '';

    const rawPop = popByIso3.get(iso3) ?? POPULATION_FALLBACKS[flag.code];
    if (!rawPop || rawPop <= 0) missingPop.push(`${flag.code} (${flag.names.en})`);

    const rawGdpPc = gdpPcByIso3.get(iso3) ?? GDP_PER_CAPITA_FALLBACKS[flag.code];
    if (!rawGdpPc || rawGdpPc <= 0) missingGdp.push(`${flag.code} (${flag.names.en})`);

    const rawArea = AREA_OVERRIDES[flag.code] ?? wc?.area;
    if (!rawArea || rawArea <= 0) missingArea.push(`${flag.code} (${flag.names.en})`);

    return {
      code: flag.code,
      names: flag.names,
      aliases: flag.aliases,
      continent: flag.continent,
      subregion: flag.subregion,
      population: Math.round(rawPop ?? 0),
      area: rawArea && rawArea < 10 ? Number(rawArea.toFixed(2)) : Math.round(rawArea ?? 0),
      gdpPerCapita: Math.round(rawGdpPc ?? 0),
    };
  });

  if (missingPop.length || missingGdp.length || missingArea.length) {
    console.error('Missing data detected:');
    if (missingPop.length) console.error('  Population:', missingPop.join(', '));
    if (missingGdp.length) console.error('  GDP per capita:', missingGdp.join(', '));
    if (missingArea.length) console.error('  Area:', missingArea.join(', '));
    process.exit(1);
  }

  const outPath = path.resolve(process.cwd(), 'data/countries.json');
  fs.writeFileSync(outPath, JSON.stringify(records, null, 2) + '\n', 'utf8');
  console.log(`Wrote ${records.length} country records to ${outPath}`);

  // Print a few sanity samples
  for (const sampleCode of ['tr', 'us', 'de', 'jp', 'va', 'in', 'ch']) {
    const item = records.find((r) => r.code === sampleCode);
    if (item) {
      console.log(
        `  ${item.code.toUpperCase()} (${item.names.tr}): pop=${item.population.toLocaleString()}, area=${item.area.toLocaleString()} km², gdpPc=$${item.gdpPerCapita.toLocaleString()}`,
      );
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
