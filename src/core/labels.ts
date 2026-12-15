import type { Continent, FlagColor, FlagSymbol, Layout } from './types';

export const COLOR_META: Record<
  FlagColor,
  { tr: string; hex: string; borderHex?: string; textDark?: boolean }
> = {
  red: { tr: 'Kırmızı', hex: '#D62828' },
  maroon: { tr: 'Bordo', hex: '#7A1C32' },
  orange: { tr: 'Turuncu', hex: '#F77F00', textDark: true },
  yellow: { tr: 'Sarı', hex: '#F4C430', borderHex: '#C99E18', textDark: true },
  green: { tr: 'Yeşil', hex: '#1E824C' },
  blue: { tr: 'Mavi', hex: '#1D4ED8' },
  lightblue: { tr: 'Açık Mavi', hex: '#56B4E9', textDark: true },
  white: { tr: 'Beyaz', hex: '#FFFFFF', borderHex: '#C8BFA8', textDark: true },
  black: { tr: 'Siyah', hex: '#1D1E20' },
};

export const ALL_COLORS: FlagColor[] = [
  'red',
  'white',
  'blue',
  'yellow',
  'green',
  'black',
  'lightblue',
  'orange',
  'maroon',
];

export const LAYOUT_LABELS: Record<Layout, string> = {
  plain: 'Düz Zemin',
  horizontal_bands: 'Yatay Şerit',
  vertical_bands: 'Dikey Şerit',
  diagonal: 'Çapraz Şerit',
  cross: 'Haç',
  saltire: 'Çapraz Haç (X)',
  hoist_triangle: 'Gönder Üçgeni',
  canton: 'Köşe Kutulu (Kanton)',
  quartered: 'Dört Parçalı',
  bordered: 'Çerçeveli',
  other: 'Özel Düzen',
};

export const ALL_LAYOUTS: Layout[] = [
  'horizontal_bands',
  'vertical_bands',
  'plain',
  'hoist_triangle',
  'canton',
  'diagonal',
  'cross',
  'saltire',
  'quartered',
  'bordered',
  'other',
];

export const SYMBOL_LABELS: Record<FlagSymbol, string> = {
  star: 'Yıldız',
  crescent: 'Hilal',
  sun: 'Güneş',
  disc: 'Daire / Disk',
  coat_of_arms: 'Arma',
  animal: 'Hayvan / Kuş',
  weapon: 'Silah / Kılıç',
  plant: 'Bitki / Ağaç',
  text: 'Yazı',
  cross_emblem: 'Haç Sembolü',
  union_jack: 'Union Jack',
  crown: 'Taç',
  geometric_emblem: 'Özel Sembol',
};

export const ALL_SYMBOLS: FlagSymbol[] = [
  'star',
  'coat_of_arms',
  'crescent',
  'sun',
  'disc',
  'animal',
  'plant',
  'weapon',
  'cross_emblem',
  'geometric_emblem',
  'union_jack',
  'crown',
  'text',
];

export const CONTINENT_LABELS: Record<Continent, string> = {
  europe: 'Avrupa',
  asia: 'Asya',
  africa: 'Afrika',
  north_america: 'Kuzey Amerika',
  south_america: 'Güney Amerika',
  oceania: 'Okyanusya',
};

export const SUBREGION_TR: Record<string, string> = {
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

export function formatLayoutsDisplay(layouts: Layout[]): string {
  return layouts.map((l) => LAYOUT_LABELS[l]).join(', ');
}
