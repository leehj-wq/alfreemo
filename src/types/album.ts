export interface PhotoPage {
  id: string;
  src: string;
  fileName: string;
  title: string;
  description: string;
  width?: number;
  height?: number;
  isObjectUrl?: boolean;
}

export type ViewMode = 'reader' | 'grid' | 'upload';

export type PdfOrientation = 'landscape' | 'portrait';

export type FrameAspectRatio = 'auto' | '4:3' | '16:9' | '1:1' | '3:4';

export type ImageFitMode = 'contain' | 'cover';

export type AlbumThemeId = 'white' | 'beige' | 'navy';

export type AlbumFontId = 'gothic' | 'myeongjo' | 'handwriting';

export interface CoverPageData {
  subtitle: string;
  author: string;
  date: string;
}

export interface ClosingPageData {
  title: string;
  message: string;
  signature: string;
}

export interface PdfExportOptions {
  albumTitle: string;
  orientation: PdfOrientation;
  includeCover: boolean;
  includeClosing: boolean;
  closingPage: ClosingPageData;
  aspectRatio: FrameAspectRatio;
  fitMode: ImageFitMode;
  theme: AlbumThemeId;
  font: AlbumFontId;
}
