export const elitePalette = {
  background: '#07110D',
  surface: '#0D1A14',
  card: '#102219',
  cardElevated: '#142B20',
  text: '#F5F7F4',
  textSecondary: '#AAB8AE',
  textMuted: '#718278',
  primary: '#19C66A',
  primaryDeep: '#087A42',
  primaryLight: '#123C29',
  accent: '#D8B45A',
  accentSoft: '#342B18',
  border: '#24382D',
  success: '#22C978',
  error: '#F16F69',
  warning: '#D8B45A',
} as const;

export const eliteLightPalette = {
  background: '#F4F7F4',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  text: '#102219',
  textSecondary: '#52645A',
  primary: '#087A42',
  primaryLight: '#DCEFE4',
  border: '#DCE5DE',
  success: '#087A42',
  error: '#C8443D',
  warning: '#A77C1E',
} as const;

export const eliteDesign = {
  radius: { sm: 10, md: 16, lg: 22, xl: 28 },
  spacing: { xs: 6, sm: 10, md: 16, lg: 22, xl: 30 },
  typography: { display: 32, title: 24, heading: 18, body: 16, caption: 13 },
  shadows: {
    card: { shadowColor: '#000000', shadowOpacity: 0.22, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 5 },
    glow: { shadowColor: '#19C66A', shadowOpacity: 0.18, shadowRadius: 14, shadowOffset: { width: 0, height: 0 }, elevation: 3 },
  },
} as const;
