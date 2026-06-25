/**
 * CourtQuest AI - Dark Mode Basketball-Themed Design System
 */

export const Colors = {
  // Backgrounds
  background: '#0D0D0D',
  surface: '#1A1A1A',
  surfaceLight: '#242424',
  surfaceHighlight: '#2A2A2A',

  // Accent - Basketball Orange
  primary: '#FF6B00',
  secondary: '#FF8C38',
  accent: '#FFB347',

  // Text
  text: '#FFFFFF',
  textSecondary: '#A0A0A0',
  textTertiary: '#6B6B6B',
  textOnPrimary: '#FFFFFF',

  // Status
  success: '#4CAF50',
  error: '#FF3B30',
  warning: '#FF9500',
  info: '#007AFF',

  // Progression
  xp: '#FFD700',
  coin: '#FFD700',
  premium: '#9C27B0',

  // Levels
  levelRookie: '#A0A0A0',
  levelStarter: '#4CAF50',
  levelVarsity: '#2196F3',
  levelAllStar: '#9C27B0',
  levelMVP: '#FFD700',

  // Basketball court
  courtOrange: '#D45113',
  courtLine: '#FFFFFF',
  courtWood: '#C4956A',

  // Borders
  border: '#2A2A2A',
  borderLight: '#3A3A3A',

  // Streak
  streakActive: '#FF6B00',
  streakInactive: '#3A3A3A',
  streakFire: '#FF4500',

  // Transparent overlays
  overlay: 'rgba(0, 0, 0, 0.6)',
  glassBackground: 'rgba(26, 26, 26, 0.8)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 32,
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 28,
  },
  h4: {
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    lineHeight: 18,
  },
  button: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 20,
  },
  xpValue: {
    fontSize: 14,
    fontWeight: '700' as const,
    lineHeight: 18,
  },
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: {
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
};
