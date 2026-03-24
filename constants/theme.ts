export const Colors = {
  vermilion:      '#C0392B',
  vermilionLight: '#E74C3C',
  vermilionDark:  '#922B21',
  jade:           '#1A7A4A',
  jadeLight:      '#27AE60',
  jadeDark:       '#145A35',
  amber:          '#D4A017',
  amberLight:     '#F0C040',
  ink:            '#1C1C1E',
  inkLight:       '#3A3A3C',
  inkFade:        '#6C6C70',
  parchment:      '#FDF6E3',
  parchmentDark:  '#F5EDD3',
  mist:           '#F0EBE3',
  white:          '#FFFFFF',
  black:          '#000000',
  transparent:    'transparent',
  dark: {
    bg:        '#121212',
    surface:   '#1E1E1E',
    card:      '#2A2A2A',
    border:    '#3A3A3A',
    text:      '#F5F0E8',
    textMuted: '#9A9A9A',
  },
} as const;

export const Spacing = {
  xs: 4, sm: 8, md: 12, base: 16, lg: 20,
  xl: 24, '2xl': 32, '3xl': 40, '4xl': 48,
} as const;

export const Radius = {
  sm: 4, md: 8, lg: 12, xl: 16, '2xl': 20, full: 9999,
} as const;

export const Shadow = {
  sm: { shadowColor: '#1C1C1E', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 2 },
  md: { shadowColor: '#1C1C1E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.10, shadowRadius: 8, elevation: 5 },
  lg: { shadowColor: '#1C1C1E', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.14, shadowRadius: 16, elevation: 10 },
  vermilion: { shadowColor: '#C0392B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.30, shadowRadius: 12, elevation: 8 },
} as const;

export const Theme = { Colors, Spacing, Radius, Shadow } as const;
