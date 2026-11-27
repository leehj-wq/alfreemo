import { jsPDF } from 'jspdf';
import type {
  AlbumFontId,
  AlbumThemeId,
  ClosingPageData,
  CoverPageData,
  FrameAspectRatio,
  ImageFitMode,
  PdfExportOptions,
  PhotoPage,
} from '../types/album';
import { ALBUM_FONTS } from './albumFont';
import { ALBUM_THEMES } from './albumTheme';

async function ensureAlbumFontsLoaded(
  fontId: AlbumFontId,
  sampleText = '가나다라마바사아자차카타파하 0123456789 ABCDEFG'
): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await document.fonts.ready;
    const text = sampleText.trim() || '가나다라마바사';
    if (fontId === 'handwriting') {
      await Promise.allSettled([
        document.fonts.load('40px "Nanum Pen Script"', text),
        document.fonts.load('58px "Nanum Pen Script"', text),
      ]);
    } else if (fontId === 'myeongjo') {
      await Promise.allSettled([
        document.fonts.load('400 29px "Noto Serif KR"', text),
        document.fonts.load('600 44px "Noto Serif KR"', text),
        document.fonts.load('700 58px "Noto Serif KR"', text),
      ]);
    } else {
      await Promise.allSettled([
        document.fonts.load('400 29px "Noto Sans KR"', text),
        document.fonts.load('700 44px "Noto Sans KR"', text),
      ]);
    }
  } catch {
    // Proceed cleanly if FontFaceSet.load is unavailable
  }
}

function getNumericAspectRatio(ratio: FrameAspectRatio): number | null {
  switch (ratio) {
    case '4:3':
      return 4 / 3;
    case '16:9':
      return 16 / 9;
    case '1:1':
      return 1;
    case '3:4':
      return 3 / 4;
    default:
      return null;
  }
}

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapKoreanAndLatinText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trimEnd();
    if (!trimmed) {
      lines.push('');
      continue;
    }

    let currentLine = '';
    for (const char of trimmed) {
      const testLine = currentLine + char;
      if (ctx.measureText(testLine).width > maxWidth && currentLine.length > 0) {
        // Avoid leaving trailing space at start of next line
        lines.push(currentLine.trimEnd());
        currentLine = char === ' ' ? '' : char;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine.length > 0) {
      lines.push(currentLine.trimEnd());
    }
  }

  return lines;
}

function formatKoreanDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}. ${m}. ${d}.`;
}

function renderCoverPageToDataUrl(
  albumTitle: string,
  photoCount: number,
  orientation: 'landscape' | 'portrait',
  themeId: AlbumThemeId,
  fontId: AlbumFontId
): string {
  const palette = ALBUM_THEMES[themeId];
  const fontCfg = ALBUM_FONTS[fontId];
  const width = orientation === 'landscape' ? 2338 : 1654;
  const height = orientation === 'landscape' ? 1654 : 2338;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Album theme background
  ctx.fillStyle = palette.pageBg;
  ctx.fillRect(0, 0, width, height);

  // Subtle archival frame border
  const margin = Math.round(Math.min(width, height) * 0.08);
  ctx.strokeStyle = palette.pageBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Main album title
  const displayTitle = albumTitle.trim() || '나의 사진 앨범';
  ctx.fillStyle = palette.textPrimary;
  ctx.font = fontCfg.coverTitleCanvasFont;
  const titleLines = wrapKoreanAndLatinText(ctx, displayTitle, width - margin * 3.2);
  const lineHeight = fontCfg.isHandwriting ? 116 : 104;
  const startY = height * 0.47 - ((titleLines.length - 1) * lineHeight) / 2;

  titleLines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  // Metadata line at bottom
  ctx.fillStyle = palette.textMuted;
  ctx.font = '400 30px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
  ctx.fillText(
    `사진 ${photoCount}쪽  ·  ${formatKoreanDate()}`,
    width / 2,
    height - margin * 1.9
  );

  return canvas.toDataURL('image/jpeg', 0.92);
}

function renderClosingPageToDataUrl(
  albumTitle: string,
  closingPage: ClosingPageData,
  orientation: 'landscape' | 'portrait',
  themeId: AlbumThemeId,
  fontId: AlbumFontId,
  format: 'jpeg' | 'png' = 'jpeg'
): string {
  const palette = ALBUM_THEMES[themeId];
  const fontCfg = ALBUM_FONTS[fontId];
  const width = orientation === 'landscape' ? 2338 : 1654;
  const height = orientation === 'landscape' ? 1654 : 2338;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Album theme background
  ctx.fillStyle = palette.pageBg;
  ctx.fillRect(0, 0, width, height);

  const marginX = orientation === 'landscape' ? 180 : 140;
  const topHeaderY = 86;

  // Top header: Album title (left) and closing label (right)
  ctx.fillStyle = palette.textMuted;
  ctx.font = '500 26px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(albumTitle.trim() || '나의 사진 앨범', marginX, topHeaderY);

  ctx.textAlign = 'right';
  ctx.fillText('마무리', width - marginX, topHeaderY);

  ctx.strokeStyle = palette.divider;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(marginX, topHeaderY + 34);
  ctx.lineTo(width - marginX, topHeaderY + 34);
  ctx.stroke();

  const contentWidth = Math.min(width - marginX * 2, 1380);
  const titleText = closingPage.title.trim() || '앨범을 마치며';
  const messageText = closingPage.message.trim();
  const signatureText = closingPage.signature.trim();

  ctx.font = fontCfg.closingTitleCanvasFont;
  const titleLines = wrapKoreanAndLatinText(ctx, titleText, contentWidth).slice(0, 3);

  ctx.font = fontCfg.closingMessageCanvasFont;
  const messageLines = messageText
    ? wrapKoreanAndLatinText(ctx, messageText, contentWidth).slice(0, 12)
    : [];

  const titleLineHeight = fontCfg.closingTitleLineHeight;
  const messageLineHeight = fontCfg.closingMessageLineHeight;
  const blockGap = messageLines.length > 0 ? 54 : 0;
  const sigGap = signatureText ? 64 : 0;

  const totalBlockHeight =
    titleLines.length * titleLineHeight +
    blockGap +
    messageLines.length * messageLineHeight +
    sigGap +
    (signatureText ? 40 : 0);

  let cursorY = Math.max(260, (height - totalBlockHeight) / 2);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  // Decorative short top hairline
  ctx.strokeStyle = palette.divider;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 36, cursorY - 46);
  ctx.lineTo(width / 2 + 36, cursorY - 46);
  ctx.stroke();

  ctx.fillStyle = palette.textPrimary;
  ctx.font = fontCfg.closingTitleCanvasFont;
  titleLines.forEach((line) => {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += titleLineHeight;
  });

  if (messageLines.length > 0) {
    cursorY += blockGap;
    ctx.fillStyle = palette.textSecondary;
    ctx.font = fontCfg.closingMessageCanvasFont;
    messageLines.forEach((line) => {
      if (line) {
        ctx.fillText(line, width / 2, cursorY);
      }
      cursorY += messageLineHeight;
    });
  }

  if (signatureText) {
    cursorY += sigGap;
    ctx.fillStyle = palette.textMuted;
    ctx.font = fontCfg.isHandwriting
      ? `400 36px ${fontCfg.cssFamily}`
      : '500 28px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
    ctx.fillText(signatureText, width / 2, cursorY);
  }

  return format === 'png'
    ? canvas.toDataURL('image/png')
    : canvas.toDataURL('image/jpeg', 0.92);
}

async function renderPhotoPageToDataUrl(
  page: PhotoPage,
  pageIndex: number,
  totalPages: number,
  albumTitle: string,
  orientation: 'landscape' | 'portrait',
  aspectRatio: FrameAspectRatio,
  fitMode: ImageFitMode,
  themeId: AlbumThemeId,
  fontId: AlbumFontId,
  format: 'jpeg' | 'png' = 'jpeg'
): Promise<string> {
  const palette = ALBUM_THEMES[themeId];
  const fontCfg = ALBUM_FONTS[fontId];
  const width = orientation === 'landscape' ? 2338 : 1654;
  const height = orientation === 'landscape' ? 1654 : 2338;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Album theme background
  ctx.fillStyle = palette.pageBg;
  ctx.fillRect(0, 0, width, height);

  const marginX = orientation === 'landscape' ? 140 : 120;
  const topHeaderY = 86;

  // Top header: Album title (left) and page number (right)
  ctx.fillStyle = palette.textMuted;
  ctx.font = '500 26px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(albumTitle.trim() || '나의 사진 앨범', marginX, topHeaderY);

  ctx.textAlign = 'right';
  const pageCounter = `${String(pageIndex + 1).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`;
  ctx.fillText(pageCounter, width - marginX, topHeaderY);

  // Subtle top hairline
  ctx.strokeStyle = palette.divider;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(marginX, topHeaderY + 34);
  ctx.lineTo(width - marginX, topHeaderY + 34);
  ctx.stroke();

  // Compute caption height reserve
  const hasTitle = page.title.trim().length > 0;
  const hasDesc = page.description.trim().length > 0;

  const captionBoxWidth = width - marginX * 2;
  const titleFont = fontCfg.titleCanvasFont;
  const descFont = fontCfg.descCanvasFont;

  ctx.font = titleFont;
  const titleLines = hasTitle
    ? wrapKoreanAndLatinText(ctx, page.title.trim(), captionBoxWidth).slice(0, 2)
    : [];

  ctx.font = descFont;
  const descLines = hasDesc
    ? wrapKoreanAndLatinText(ctx, page.description.trim(), captionBoxWidth).slice(0, 5)
    : [];

  const titleLineHeight = fontCfg.titleLineHeight;
  const descLineHeight = fontCfg.descLineHeight;
  const captionGap = hasTitle && hasDesc ? 18 : 0;
  const captionTotalHeight =
    titleLines.length * titleLineHeight +
    captionGap +
    descLines.length * descLineHeight;

  const bottomMargin = 96;
  const photoTop = topHeaderY + 64;
  const gapBetweenPhotoAndCaption = captionTotalHeight > 0 ? 54 : 0;
  const photoAreaBottom = height - bottomMargin - captionTotalHeight - gapBetweenPhotoAndCaption;
  const photoAreaWidth = width - marginX * 2;
  const photoAreaHeight = Math.max(400, photoAreaBottom - photoTop);

  // Draw the photo inside [marginX, photoTop, photoAreaWidth, photoAreaHeight]
  const img = await loadImageElement(page.src);
  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const fixedRatio = getNumericAspectRatio(aspectRatio);

    if (fixedRatio === null) {
      const scale = Math.min(
        photoAreaWidth / img.naturalWidth,
        photoAreaHeight / img.naturalHeight
      );
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const drawX = marginX + (photoAreaWidth - drawW) / 2;
      const drawY = photoTop + (photoAreaHeight - drawH) / 2;

      ctx.fillStyle = palette.matBg;
      ctx.fillRect(drawX, drawY, drawW, drawH);
      ctx.drawImage(img, drawX, drawY, drawW, drawH);

      ctx.strokeStyle = palette.frameOutline;
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, drawW, drawH);
    } else {
      // Compute target frame box matching the requested aspectRatio
      let frameW = photoAreaWidth;
      let frameH = frameW / fixedRatio;
      if (frameH > photoAreaHeight) {
        frameH = photoAreaHeight;
        frameW = frameH * fixedRatio;
      }
      const frameX = marginX + (photoAreaWidth - frameW) / 2;
      const frameY = photoTop + (photoAreaHeight - frameH) / 2;

      ctx.fillStyle = palette.matBg;
      ctx.fillRect(frameX, frameY, frameW, frameH);

      ctx.save();
      ctx.beginPath();
      ctx.rect(frameX, frameY, frameW, frameH);
      ctx.clip();

      const scale =
        fitMode === 'cover'
          ? Math.max(frameW / img.naturalWidth, frameH / img.naturalHeight)
          : Math.min(frameW / img.naturalWidth, frameH / img.naturalHeight);

      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const drawX = frameX + (frameW - drawW) / 2;
      const drawY = frameY + (frameH - drawH) / 2;

      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      ctx.restore();

      ctx.strokeStyle = palette.frameOutline;
      ctx.lineWidth = 2;
      ctx.strokeRect(frameX, frameY, frameW, frameH);
    }
  } else {
    ctx.fillStyle = palette.matBg;
    ctx.fillRect(marginX, photoTop, photoAreaWidth, photoAreaHeight);
    ctx.fillStyle = palette.textMuted;
    ctx.font = '500 28px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('이미지를 불러올 수 없습니다', width / 2, photoTop + photoAreaHeight / 2);
  }

  // Draw Title & Description below photo
  let cursorY = photoAreaBottom + gapBetweenPhotoAndCaption;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  if (titleLines.length > 0) {
    ctx.fillStyle = palette.textPrimary;
    ctx.font = titleFont;
    titleLines.forEach((line) => {
      ctx.fillText(line, marginX, cursorY);
      cursorY += titleLineHeight;
    });
    cursorY += captionGap;
  }

  if (descLines.length > 0) {
    ctx.fillStyle = palette.textSecondary;
    ctx.font = descFont;
    descLines.forEach((line) => {
      if (line) {
        ctx.fillText(line, marginX, cursorY);
      }
      cursorY += descLineHeight;
    });
  }

  return format === 'png'
    ? canvas.toDataURL('image/png')
    : canvas.toDataURL('image/jpeg', 0.92);
}

export async function exportAlbumToPdf(
  pages: PhotoPage[],
  options: PdfExportOptions,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  if (pages.length === 0) return;

  await ensureAlbumFontsLoaded(options.font);

  const pdf = new jsPDF({
    orientation: options.orientation,
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidthMm = pdf.internal.pageSize.getWidth();
  const pageHeightMm = pdf.internal.pageSize.getHeight();
  const totalSteps =
    pages.length + (options.includeCover ? 1 : 0) + (options.includeClosing ? 1 : 0);
  let completed = 0;

  let isFirstPdfPage = true;

  if (options.includeCover) {
    const coverDataUrl = renderCoverPageToDataUrl(
      options.albumTitle,
      pages.length,
      options.orientation,
      options.theme,
      options.font
    );
    if (coverDataUrl) {
      pdf.addImage(coverDataUrl, 'JPEG', 0, 0, pageWidthMm, pageHeightMm);
      isFirstPdfPage = false;
    }
    completed += 1;
    onProgress?.(completed, totalSteps);
  }

  for (let i = 0; i < pages.length; i += 1) {
    const dataUrl = await renderPhotoPageToDataUrl(
      pages[i],
      i,
      pages.length,
      options.albumTitle,
      options.orientation,
      options.aspectRatio,
      options.fitMode,
      options.theme,
      options.font,
      'jpeg'
    );

    if (!isFirstPdfPage) {
      pdf.addPage('a4', options.orientation);
    }
    isFirstPdfPage = false;

    if (dataUrl) {
      pdf.addImage(dataUrl, 'JPEG', 0, 0, pageWidthMm, pageHeightMm);
    }

    completed += 1;
    onProgress?.(completed, totalSteps);
    // Yield to browser UI thread for smooth progress updates
    await new Promise((r) => setTimeout(r, 15));
  }

  if (options.includeClosing) {
    const closingDataUrl = renderClosingPageToDataUrl(
      options.albumTitle,
      options.closingPage,
      options.orientation,
      options.theme,
      options.font,
      'jpeg'
    );
    if (!isFirstPdfPage) {
      pdf.addPage('a4', options.orientation);
    }
    isFirstPdfPage = false;
    if (closingDataUrl) {
      pdf.addImage(closingDataUrl, 'JPEG', 0, 0, pageWidthMm, pageHeightMm);
    }
    completed += 1;
    onProgress?.(completed, totalSteps);
  }

  const safeFileName = (options.albumTitle.trim() || '내_사진_앨범')
    .replace(/[\\/:*?"<>|]/g, '_')
    .slice(0, 60);

  pdf.save(`${safeFileName}.pdf`);
}

function triggerPngDownload(dataUrl: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function renderCoverPreviewToPngDataUrl(params: {
  albumTitle: string;
  coverInfo: CoverPageData;
  totalPages: number;
  orientation: 'landscape' | 'portrait';
  themeId: AlbumThemeId;
  fontId: AlbumFontId;
}): string {
  const { albumTitle, coverInfo, totalPages, orientation, themeId, fontId } = params;
  const palette = ALBUM_THEMES[themeId];
  const fontCfg = ALBUM_FONTS[fontId];
  const width = orientation === 'landscape' ? 2338 : 1654;
  const height = orientation === 'landscape' ? 1654 : 2338;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = palette.pageBg;
  ctx.fillRect(0, 0, width, height);

  const marginX = orientation === 'landscape' ? 160 : 130;
  const topHeaderY = 86;

  // Top header matching preview
  ctx.fillStyle = palette.textMuted;
  ctx.font = '500 26px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('표지', marginX, topHeaderY);

  ctx.textAlign = 'right';
  const counterText = `01 / ${String(totalPages).padStart(2, '0')}`;
  ctx.fillText(counterText, width - marginX, topHeaderY);

  ctx.strokeStyle = palette.divider;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(marginX, topHeaderY + 34);
  ctx.lineTo(width - marginX, topHeaderY + 34);
  ctx.stroke();

  const contentWidth = Math.min(width - marginX * 2, 1600);
  const titleText = albumTitle.trim() || '나의 사진 앨범';
  const subtitleText = coverInfo.subtitle.trim();
  const authorText = coverInfo.author.trim();
  const dateText = coverInfo.date.trim();
  const metaParts = [authorText, dateText].filter(Boolean);
  const metaLine = metaParts.join('  ·  ');

  const coverTitleFont = fontCfg.isHandwriting
    ? `400 120px ${fontCfg.cssFamily}`
    : `700 92px ${fontCfg.cssFamily}`;
  const coverSubFont = fontCfg.isHandwriting
    ? `400 54px ${fontCfg.cssFamily}`
    : `400 38px ${fontCfg.cssFamily}`;
  const coverMetaFont = fontCfg.isHandwriting
    ? `400 44px ${fontCfg.cssFamily}`
    : `500 32px ${fontCfg.cssFamily}`;

  ctx.font = coverTitleFont;
  const titleLines = wrapKoreanAndLatinText(ctx, titleText, contentWidth).slice(0, 3);
  const titleLineHeight = fontCfg.isHandwriting ? 142 : 118;

  ctx.font = coverSubFont;
  const subLines = subtitleText
    ? wrapKoreanAndLatinText(ctx, subtitleText, contentWidth).slice(0, 2)
    : [];
  const subLineHeight = fontCfg.isHandwriting ? 70 : 54;

  const gapTitleSub = subLines.length > 0 ? 34 : 0;
  const gapRule = metaLine ? 58 : 0;
  const metaHeight = metaLine ? 46 : 0;

  const totalHeight =
    titleLines.length * titleLineHeight +
    gapTitleSub +
    subLines.length * subLineHeight +
    gapRule +
    metaHeight;

  let cursorY = Math.max(240, (height - totalHeight) / 2);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  ctx.fillStyle = palette.textPrimary;
  ctx.font = coverTitleFont;
  titleLines.forEach((line) => {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += titleLineHeight;
  });

  if (subLines.length > 0) {
    cursorY += gapTitleSub;
    ctx.fillStyle = palette.textSecondary;
    ctx.font = coverSubFont;
    subLines.forEach((line) => {
      ctx.fillText(line, width / 2, cursorY);
      cursorY += subLineHeight;
    });
  }

  if (metaLine) {
    cursorY += gapRule / 2;
    ctx.strokeStyle = palette.divider;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 44, cursorY);
    ctx.lineTo(width / 2 + 44, cursorY);
    ctx.stroke();

    cursorY += gapRule / 2 + 10;
    ctx.fillStyle = palette.textMuted;
    ctx.font = coverMetaFont;
    ctx.fillText(metaLine, width / 2, cursorY);
  }

  return canvas.toDataURL('image/png');
}

export async function exportCurrentPageToPng(params: {
  pages: PhotoPage[];
  currentIndex: number;
  albumTitle: string;
  coverInfo: CoverPageData;
  closingPage: ClosingPageData;
  orientation?: 'landscape' | 'portrait';
  aspectRatio: FrameAspectRatio;
  fitMode: ImageFitMode;
  theme: AlbumThemeId;
  font: AlbumFontId;
}): Promise<void> {
  const {
    pages,
    currentIndex,
    albumTitle,
    coverInfo,
    closingPage,
    orientation = 'landscape',
    aspectRatio,
    fitMode,
    theme,
    font,
  } = params;

  const totalNavigablePages = pages.length + 2;

  const sampleText = [
    albumTitle,
    coverInfo.subtitle,
    coverInfo.author,
    coverInfo.date,
    closingPage.title,
    closingPage.message,
    closingPage.signature,
    ...pages.map((p) => `${p.title} ${p.description}`),
  ].join(' ');

  await ensureAlbumFontsLoaded(font, sampleText);

  const safeAlbumName = (albumTitle.trim() || '내_사진_앨범')
    .replace(/[\\/:*?"<>|]/g, '_')
    .slice(0, 50);

  if (currentIndex === 0) {
    const dataUrl = renderCoverPreviewToPngDataUrl({
      albumTitle,
      coverInfo,
      totalPages: totalNavigablePages,
      orientation,
      themeId: theme,
      fontId: font,
    });
    if (dataUrl) {
      triggerPngDownload(dataUrl, `${safeAlbumName}_표지.png`);
    }
    return;
  }

  if (currentIndex >= pages.length + 1) {
    const dataUrl = renderClosingPageToDataUrl(
      albumTitle,
      closingPage,
      orientation,
      theme,
      font,
      'png'
    );
    if (dataUrl) {
      triggerPngDownload(dataUrl, `${safeAlbumName}_마무리.png`);
    }
    return;
  }

  const photoIndex = currentIndex - 1;
  const targetPage = pages[photoIndex];
  if (!targetPage) return;

  const dataUrl = await renderPhotoPageToDataUrl(
    targetPage,
    currentIndex,
    totalNavigablePages,
    albumTitle,
    orientation,
    aspectRatio,
    fitMode,
    theme,
    font,
    'png'
  );

  if (dataUrl) {
    const pageTag = String(photoIndex + 1).padStart(2, '0');
    triggerPngDownload(dataUrl, `${safeAlbumName}_${pageTag}쪽.png`);
  }
}
