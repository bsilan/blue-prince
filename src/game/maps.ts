export interface MapTheme {
  /** Canvas background, top-to-bottom gradient */
  bgTop: number;
  bgBottom: number;
  /** Alternating floor tile colors (checkerboard) */
  floorA: number;
  floorB: number;
  /** Primary accent used for glows, UI buttons, borders */
  accent: number;
  /** CSS hex string version of accent, for DOM styling */
  accentCss: string;
  /** Decorative floor motif */
  motif: 'leaf' | 'snow' | 'crack';
}

export interface MapDef {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  rows: number;
  cols: number;
  startSteps: number;
  theme: MapTheme;
}

export const MAPS: MapDef[] = [
  {
    id: 'forest',
    name: 'Kayıp Orman',
    subtitle: 'Yemyeşil, dostane bir başlangıç',
    icon: '🌲',
    rows: 5,
    cols: 5,
    startSteps: 12,
    theme: {
      bgTop: 0x1c3324,
      bgBottom: 0x0f2118,
      floorA: 0x2c4a34,
      floorB: 0x27422e,
      accent: 0x8bc34a,
      accentCss: '#8bc34a',
      motif: 'leaf',
    },
  },
  {
    id: 'ice',
    name: 'Buz Mağarası',
    subtitle: 'Kaygan ama büyüleyici',
    icon: '❄️',
    rows: 6,
    cols: 5,
    startSteps: 11,
    theme: {
      bgTop: 0x1c3244,
      bgBottom: 0x0f1e2b,
      floorA: 0x2e4d63,
      floorB: 0x28455a,
      accent: 0x4fc3f7,
      accentCss: '#4fc3f7',
      motif: 'snow',
    },
  },
  {
    id: 'castle',
    name: 'Gölge Şatosu',
    subtitle: 'Malikanenin en karanlık köşesi',
    icon: '🏰',
    rows: 6,
    cols: 5,
    startSteps: 10,
    theme: {
      bgTop: 0x2a1c33,
      bgBottom: 0x180f1e,
      floorA: 0x3c2a47,
      floorB: 0x34243e,
      accent: 0xab47bc,
      accentCss: '#ab47bc',
      motif: 'crack',
    },
  },
];

export function getMap(id: string): MapDef {
  const map = MAPS.find((m) => m.id === id);
  if (!map) throw new Error(`Bilinmeyen harita: ${id}`);
  return map;
}
