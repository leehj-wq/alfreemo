import type { AlbumFontId } from '../types/album';

export interface AlbumFontConfig {
  id: AlbumFontId;
  label: string;
  cssFamily: string;
  titleCanvasFont: string;
  descCanvasFont: string;
  coverTitleCanvasFont: string;
  closingTitleCanvasFont: string;
  closingMessageCanvasFont: string;
  titleLineHeight: number;
  descLineHeight: number;
  closingTitleLineHeight: number;
  closingMessageLineHeight: number;
  isHandwriting: boolean;
}

export const ALBUM_FONTS: Record<AlbumFontId, AlbumFontConfig> = {
  gothic: {
    id: 'gothic',
    label: '고딕',
    cssFamily: '"Plus Jakarta Sans", "Noto Sans KR", sans-serif',
    titleCanvasFont: '700 44px "Plus Jakarta Sans", "Noto Sans KR", sans-serif',
    descCanvasFont: '400 29px "Plus Jakarta Sans", "Noto Sans KR", sans-serif',
    coverTitleCanvasFont: '700 78px "Plus Jakarta Sans", "Noto Sans KR", sans-serif',
    closingTitleCanvasFont: '700 58px "Plus Jakarta Sans", "Noto Sans KR", sans-serif',
    closingMessageCanvasFont: '400 34px "Plus Jakarta Sans", "Noto Sans KR", sans-serif',
    titleLineHeight: 58,
    descLineHeight: 44,
    closingTitleLineHeight: 82,
    closingMessageLineHeight: 56,
    isHandwriting: false,
  },
  myeongjo: {
    id: 'myeongjo',
    label: '명조',
    cssFamily: '"Noto Serif KR", Georgia, serif',
    titleCanvasFont: '600 44px "Noto Serif KR", Georgia, serif',
    descCanvasFont: '400 29px "Noto Serif KR", Georgia, serif',
    coverTitleCanvasFont: '700 78px "Noto Serif KR", Georgia, serif',
    closingTitleCanvasFont: '700 58px "Noto Serif KR", Georgia, serif',
    closingMessageCanvasFont: '400 34px "Noto Serif KR", Georgia, serif',
    titleLineHeight: 58,
    descLineHeight: 44,
    closingTitleLineHeight: 82,
    closingMessageLineHeight: 56,
    isHandwriting: false,
  },
  handwriting: {
    id: 'handwriting',
    label: '손글씨',
    cssFamily: '"Nanum Pen Script", "Noto Sans KR", cursive',
    titleCanvasFont: '400 58px "Nanum Pen Script", "Noto Sans KR", cursive',
    descCanvasFont: '400 40px "Nanum Pen Script", "Noto Sans KR", cursive',
    coverTitleCanvasFont: '400 96px "Nanum Pen Script", "Noto Sans KR", cursive',
    closingTitleCanvasFont: '400 74px "Nanum Pen Script", "Noto Sans KR", cursive',
    closingMessageCanvasFont: '400 46px "Nanum Pen Script", "Noto Sans KR", cursive',
    titleLineHeight: 68,
    descLineHeight: 50,
    closingTitleLineHeight: 92,
    closingMessageLineHeight: 62,
    isHandwriting: true,
  },
};

export const ALBUM_FONT_LIST: AlbumFontConfig[] = [
  ALBUM_FONTS.gothic,
  ALBUM_FONTS.myeongjo,
  ALBUM_FONTS.handwriting,
];
