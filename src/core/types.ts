export type FlagColor =
  | 'red'
  | 'maroon'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'lightblue'
  | 'white'
  | 'black';

export type Layout =
  | 'plain'
  | 'horizontal_bands'
  | 'vertical_bands'
  | 'diagonal'
  | 'cross'
  | 'saltire'
  | 'hoist_triangle'
  | 'canton'
  | 'quartered'
  | 'bordered'
  | 'other';

export type FlagSymbol =
  | 'star'
  | 'crescent'
  | 'sun'
  | 'disc'
  | 'coat_of_arms'
  | 'animal'
  | 'weapon'
  | 'plant'
  | 'text'
  | 'cross_emblem'
  | 'union_jack'
  | 'crown'
  | 'geometric_emblem';

export type Continent =
  | 'europe'
  | 'asia'
  | 'africa'
  | 'north_america'
  | 'south_america'
  | 'oceania';

export interface Flag {
  code: string; // ISO 3166-1 alpha-2 lowercase, e.g. "bb"
  names: {
    tr: string;
    en: string;
  };
  aliases: string[];
  continent: Continent;
  subregion: string; // Turkish display key or canonical English subregion mapped to TR
  colors: FlagColor[]; // Field & standalone symbol colors (excluding inside coat_of_arms)
  layouts: Layout[]; // One or more geometric layouts (e.g. ['canton', 'horizontal_bands'])
  symbols: FlagSymbol[]; // Empty array = no symbol
  symbolCount: number; // 0 if none; coat_of_arms = 1; visual count of standalone symbols
  image: string; // "/flags/bb.svg"
  reviewed: boolean;
}

export type Verdict = 'match' | 'partial' | 'miss' | 'neutral';

export type DirectionHint = 'up' | 'down' | null;

export interface CellComparison {
  categoryId: string;
  verdict: Verdict;
  primaryText: string; // Main label shown inside the cell (e.g. "Dikey Şerit (3)", "3", "Hilal, Tek Yıldız")
  secondaryText?: string; // Sub-label such as "2 ortak", "Karayipler", "Yıldız ailesi"
  direction?: DirectionHint; // For numeric columns: 'up' means target > guess, 'down' means target < guess
  colorDots?: FlagColor[]; // Optional visual dots for the guessed flag's colors
  overlapCount?: number; // Number of matching elements in set comparison
}

export interface GuessRecord {
  flag: Flag;
  cells: CellComparison[];
  isCorrectCountry: boolean;
  allAttributesMatch: boolean; // True when every column is green (handles twin flags like Romania/Chad)
}
