/**
 * Hub Music - Constants
 * Tema e identidade visual: cores, espaçamentos, raios, durações
 * Theme and visual identity: colors, spacing, radius, durations
 */

export const APP_NAME = 'Hub Music';
export const APP_VERSION = '1.0.0';

// Cores da marca (identidade própria — não é Spotify, mas inspirada)
export const COLORS = {
  // Primária: rosa vibrante (diferencia do verde do Spotify)
  PRIMARY: '#FF4081',
  PRIMARY_HOVER: '#F03070',
  PRIMARY_LIGHT: '#FF80AB',
  PRIMARY_DARK: '#E0306E',

  // Texto
  TEXT_PRIMARY: '#FFFFFF',
  TEXT_SECONDARY: '#B0B0B0',
  TEXT_MUTED: '#727272',

  // Fundos
  BACKGROUND: '#000000',
  BACKGROUND_SECONDARY: '#121212',
  BACKGROUND_TERTIARY: '#1E1E1E',
  BACKGROUND_CARD: '#1A1A1A',
  BACKGROUND_HOVER: '#282828',

  // Bordas
  BORDER: '#333333',
  BORDER_LIGHT: '#404040',

  // Estados
  SUCCESS: '#1ED760', // Verde Spotify-like para sucesso/like
  ERROR: '#FF1744',
  WARNING: '#FF9800',

  // Play button
  PLAY_BUTTON: '#000000',
  PLAY_BUTTON_HOVER: '#1A1A1A',
} as const;

// Espaçamentos
export const SPACING = {
  XS: '0.5rem',   // 8px
  SM: '1rem',     // 16px
  MD: '1.5rem',   // 24px
  LG: '2rem',     // 32px
  XL: '3rem',     // 48px
} as const;

// Raios de borda
export const RADIUS = {
  SM: '0.375rem',   // 6px
  MD: '0.5rem',     // 8px
  LG: '0.75rem',    // 12px
  XL: '1rem',       // 16px
  FULL: '9999px',
} as const;

// Tamanhos de card
export const CARD = {
  COVER_SIZE: 'w-14 h-14',      // 56px no NowPlayingBar
  COVER_GRID: 'aspect-square',   // quadrado no grid
  COVER_LIST: 'w-12 h-12',       // 48px na lista
  PLAY_BTN_GRID: 'w-12 h-12',    // 48px no grid
  PLAY_BTN_LIST: 'w-8 h-8',      // 32px na lista
} as const;

// Durações de animação
export const ANIMATION = {
  FAST: '150ms',
  NORMAL: '200ms',
  SLOW: '300ms',
} as const;
