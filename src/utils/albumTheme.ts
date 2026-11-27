import type { AlbumThemeId } from '../types/album';

export interface AlbumThemePalette {
  id: AlbumThemeId;
  label: string;
  swatchBg: string;
  swatchBorder: string;
  pageBg: string;
  matBg: string;
  pageBorder: string;
  divider: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  placeholder: string;
  inputHoverBorder: string;
  inputFocusBorder: string;
  textareaBg: string;
  frameOutline: string;
}

export const ALBUM_THEMES: Record<AlbumThemeId, AlbumThemePalette> = {
  white: {
    id: 'white',
    label: '흰색(깔끔)',
    swatchBg: '#FFFFFF',
    swatchBorder: '#D4D4D8',
    pageBg: '#FFFFFF',
    matBg: '#FAFAFA',
    pageBorder: 'rgba(228, 228, 231, 0.9)',
    divider: '#F4F4F5',
    textPrimary: '#18181B',
    textSecondary: '#52525B',
    textMuted: '#71717A',
    placeholder: '#D4D4D8',
    inputHoverBorder: '#E4E4E7',
    inputFocusBorder: '#18181B',
    textareaBg: 'rgba(250, 250, 250, 0.7)',
    frameOutline: 'rgba(24, 24, 27, 0.08)',
  },
  beige: {
    id: 'beige',
    label: '베이지(따뜻한 종이)',
    swatchBg: '#F6F0E4',
    swatchBorder: '#D5C7B0',
    pageBg: '#F6F0E4',
    matBg: '#EFE7D6',
    pageBorder: '#E2D7C3',
    divider: '#E6DAC4',
    textPrimary: '#2C241B',
    textSecondary: '#5C4F3E',
    textMuted: '#857561',
    placeholder: '#B5A692',
    inputHoverBorder: '#D8CCB6',
    inputFocusBorder: '#3D3124',
    textareaBg: 'rgba(239, 231, 214, 0.65)',
    frameOutline: 'rgba(44, 36, 27, 0.1)',
  },
  navy: {
    id: 'navy',
    label: '네이비(차분함)',
    swatchBg: '#152238',
    swatchBorder: '#2C4266',
    pageBg: '#152238',
    matBg: '#1B2B45',
    pageBorder: '#283D5E',
    divider: '#233654',
    textPrimary: '#F3F6FA',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    placeholder: '#556987',
    inputHoverBorder: '#334C73',
    inputFocusBorder: '#E2E8F0',
    textareaBg: 'rgba(27, 43, 69, 0.7)',
    frameOutline: 'rgba(243, 246, 250, 0.14)',
  },
};

export const ALBUM_THEME_LIST: AlbumThemePalette[] = [
  ALBUM_THEMES.white,
  ALBUM_THEMES.beige,
  ALBUM_THEMES.navy,
];
