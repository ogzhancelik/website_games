import {
  formatLayoutsForLocale,
  getColorLabel,
  getContinentLabel,
  getLayoutLabel,
  getSubregionLabel,
  getSymbolLabel,
  type Locale,
} from '../i18n';
import type { FlagColor, FlagSymbol, Layout } from './types';

export const COLOR_META: Record<
  FlagColor,
  { hex: string; borderHex?: string; textDark?: boolean }
> = {
  red: { hex: '#D62828' },
  maroon: { hex: '#7A1C32' },
  orange: { hex: '#F77F00', textDark: true },
  yellow: { hex: '#F4C430', borderHex: '#C99E18', textDark: true },
  green: { hex: '#1E824C' },
  blue: { hex: '#1D4ED8' },
  lightblue: { hex: '#56B4E9', textDark: true },
  white: { hex: '#FFFFFF', borderHex: '#C8BFA8', textDark: true },
  black: { hex: '#1D1E20' },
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

export {
  formatLayoutsForLocale as formatLayoutsDisplay,
  getColorLabel,
  getContinentLabel,
  getLayoutLabel,
  getSubregionLabel,
  getSymbolLabel,
  type Locale,
};
