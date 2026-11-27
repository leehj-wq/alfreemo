import {
  BookOpen,
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Download,
  ImageOff,
  ImagePlus,
  MoveLeft,
  MoveRight,
  Trash2,
} from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from 'react';
import type {
  AlbumFontId,
  AlbumThemeId,
  ClosingPageData,
  CoverPageData,
  FrameAspectRatio,
  ImageFitMode,
  PhotoPage,
} from '../types/album';
import { ALBUM_FONT_LIST, ALBUM_FONTS } from '../utils/albumFont';
import { ALBUM_THEME_LIST, ALBUM_THEMES } from '../utils/albumTheme';

const ASPECT_RATIO_OPTIONS: { value: FrameAspectRatio; label: string }[] = [
  { value: 'auto', label: '원본' },
  { value: '4:3', label: '4:3' },
  { value: '16:9', label: '16:9' },
  { value: '1:1', label: '1:1' },
  { value: '3:4', label: '3:4' },
];

function getFrameContainerClass(aspectRatio: FrameAspectRatio): string {
  switch (aspectRatio) {
    case '16:9':
      return 'w-full max-w-[780px] aspect-[16/9] mx-auto';
    case '4:3':
      return 'w-full max-w-[640px] aspect-[4/3] mx-auto';
    case '1:1':
      return 'w-full max-w-[460px] aspect-square mx-auto';
    case '3:4':
      return 'w-full max-w-[360px] aspect-[3/4] mx-auto';
    default:
      return 'w-full h-[340px] sm:h-[440px] lg:h-[480px]';
  }
}

interface AlbumPageViewerProps {
  albumTitle: string;
  coverInfo: CoverPageData;
  pages: PhotoPage[];
  currentIndex: number;
  closingPage: ClosingPageData;
  aspectRatio: FrameAspectRatio;
  fitMode: ImageFitMode;
  theme: AlbumThemeId;
  font: AlbumFontId;
  isExportingPng: boolean;
  onUpdateAlbumTitle: (title: string) => void;
  onUpdateCoverInfo: (patch: Partial<CoverPageData>) => void;
  onSelectIndex: (index: number) => void;
  onUpdatePage: (id: string, patch: Partial<Pick<PhotoPage, 'title' | 'description'>>) => void;
  onUpdateClosingPage: (patch: Partial<ClosingPageData>) => void;
  onChangeAspectRatio: (ratio: FrameAspectRatio) => void;
  onChangeFitMode: (mode: ImageFitMode) => void;
  onChangeTheme: (theme: AlbumThemeId) => void;
  onChangeFont: (font: AlbumFontId) => void;
  onExportCurrentPng: () => void;
  onDeletePage: (id: string) => void;
  onMovePage: (index: number, direction: -1 | 1) => void;
  onAddMoreFiles: (files: FileList | File[]) => void;
}

export function AlbumPageViewer({
  albumTitle,
  coverInfo,
  pages,
  currentIndex,
  closingPage,
  aspectRatio,
  fitMode,
  theme,
  font,
  isExportingPng,
  onUpdateAlbumTitle,
  onUpdateCoverInfo,
  onSelectIndex,
  onUpdatePage,
  onUpdateClosingPage,
  onChangeAspectRatio,
  onChangeFitMode,
  onChangeTheme,
  onChangeFont,
  onExportCurrentPng,
  onDeletePage,
  onMovePage,
  onAddMoreFiles,
}: AlbumPageViewerProps) {
  const quickFileRef = useRef<HTMLInputElement>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const themePalette = ALBUM_THEMES[theme];
  const fontConfig = ALBUM_FONTS[font];
  const totalNavigablePages = pages.length + 2;
  const isCoverPage = currentIndex === 0;
  const isClosingPage = currentIndex === pages.length + 1;
  const photoIndex = currentIndex - 1;
  const currentPage =
    !isCoverPage && !isClosingPage ? pages[photoIndex] : undefined;

  const isFirst = currentIndex <= 0;
  const isLast = currentIndex >= totalNavigablePages - 1;
  const canMovePhotoForward = !isCoverPage && !isClosingPage && photoIndex > 0;
  const canMovePhotoBackward =
    !isCoverPage && !isClosingPage && photoIndex < pages.length - 1;

  const goPrev = () => {
    if (!isFirst) onSelectIndex(currentIndex - 1);
  };

  const goNext = () => {
    if (!isLast) onSelectIndex(currentIndex + 1);
  };

  // Keyboard navigation when not typing in inputs/textareas
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (currentIndex > 0) onSelectIndex(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentIndex < pages.length + 1) onSelectIndex(currentIndex + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, pages.length, onSelectIndex]);

  if (!isCoverPage && !isClosingPage && !currentPage) return null;

  const handleQuickAdd = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddMoreFiles(e.target.files);
      e.target.value = '';
    }
  };

  const totalStr = String(totalNavigablePages).padStart(2, '0');
  const pageNumberLabel = isCoverPage
    ? `표지 · 01 / ${totalStr}`
    : isClosingPage
      ? `마지막 쪽 · ${totalStr} / ${totalStr}`
      : `${String(currentIndex + 1).padStart(2, '0')} / ${totalStr}`;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
      {/* Workspace Toolbar: Album title & page tools */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-0">
          <input
            type="text"
            aria-label="앨범 제목"
            value={albumTitle}
            onChange={(e) => onUpdateAlbumTitle(e.target.value)}
            placeholder="앨범 제목을 입력하세요"
            style={{ fontFamily: fontConfig.cssFamily }}
            className="text-lg sm:text-xl font-bold text-zinc-900 bg-transparent border-b border-transparent hover:border-zinc-300 focus:border-zinc-900 focus:outline-none px-0.5 py-0.5 min-w-[180px] max-w-xs transition-colors"
          />
          <span className="text-xs text-zinc-500 tabular-nums whitespace-nowrap">
            표지 1쪽 · 사진 {pages.length}장 · 마무리 1쪽 · 한 쪽씩 보기
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <input
            ref={quickFileRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleQuickAdd}
            className="hidden"
          />
          <button
            type="button"
            disabled={isExportingPng}
            onClick={onExportCurrentPng}
            title="현재 보고 있는 쪽을 PNG 그림 파일로 저장"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 hover:border-zinc-300 hover:text-zinc-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExportingPng ? 'PNG 저장 중...' : '현재 쪽 PNG 저장'}</span>
          </button>

          <button
            type="button"
            onClick={() => quickFileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 hover:border-zinc-300 hover:text-zinc-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>사진 추가</span>
          </button>

          {!isCoverPage && !isClosingPage && currentPage && (
            <>
              <button
                type="button"
                disabled={!canMovePhotoForward}
                onClick={() => onMovePage(photoIndex, -1)}
                title="현재 페이지를 앞으로 이동"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-zinc-600 bg-white border border-zinc-200 hover:border-zinc-300 hover:text-zinc-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <MoveLeft className="w-3.5 h-3.5" />
                <span>앞으로</span>
              </button>

              <button
                type="button"
                disabled={!canMovePhotoBackward}
                onClick={() => onMovePage(photoIndex, 1)}
                title="현재 페이지를 뒤로 이동"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-zinc-600 bg-white border border-zinc-200 hover:border-zinc-300 hover:text-zinc-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <span>뒤로</span>
                <MoveRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onDeletePage(currentPage.id)}
                title="현재 페이지 삭제"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 bg-white border border-zinc-200 hover:border-red-200 hover:text-red-600 hover:bg-red-50/40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>삭제</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Album Mood, Font & Screen Aspect Ratio Control Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* 3 Album Color Mood Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-zinc-500 whitespace-nowrap">
              색 분위기
            </span>
            <div
              role="group"
              aria-label="앨범 색 분위기 선택"
              className="inline-flex items-center gap-1 p-1 bg-zinc-200/70 rounded-lg"
            >
              {ALBUM_THEME_LIST.map((item) => {
                const active = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeTheme(item.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      active
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-3 h-3 rounded-[3px] border shrink-0"
                      style={{
                        backgroundColor: item.swatchBg,
                        borderColor: item.swatchBorder,
                      }}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Album Font Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-zinc-500 whitespace-nowrap">
              글꼴
            </span>
            <div
              role="group"
              aria-label="앨범 글꼴 선택"
              className="inline-flex items-center gap-1 p-1 bg-zinc-200/70 rounded-lg"
            >
              {ALBUM_FONT_LIST.map((item) => {
                const active = font === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeFont(item.id)}
                    style={{ fontFamily: item.cssFamily }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      active
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Aspect Ratio & Fit Controls */}
        {!isCoverPage && !isClosingPage && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-medium text-zinc-500 whitespace-nowrap">
                화면 비율
              </span>
              <div
                role="group"
                aria-label="화면 비율 선택"
                className="inline-flex items-center gap-1 p-1 bg-zinc-200/70 rounded-lg"
              >
                {ASPECT_RATIO_OPTIONS.map((option) => {
                  const active = aspectRatio === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => onChangeAspectRatio(option.value)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'bg-white text-zinc-900 shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {aspectRatio !== 'auto' && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-zinc-500 whitespace-nowrap">
                  사진 맞춤
                </span>
                <div
                  role="group"
                  aria-label="사진 맞춤 방식"
                  className="inline-flex items-center gap-1 p-1 bg-zinc-200/70 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => onChangeFitMode('contain')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      fitMode === 'contain'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    전체 보기
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeFitMode('cover')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      fitMode === 'cover'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    꽉 채우기
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Focal Anchor: Single Album Page with Desktop Flanking Prev/Next */}
      <div className="relative flex items-center justify-center gap-4">
        {/* Desktop Flanking Previous Button */}
        <button
          type="button"
          disabled={isFirst}
          onClick={goPrev}
          aria-label="이전 사진"
          className="hidden lg:inline-flex items-center justify-center w-11 h-11 rounded-full bg-white border border-zinc-200 text-zinc-700 hover:text-zinc-900 hover:border-zinc-400 shadow-xs transition-all shrink-0 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Archival Album Page */}
        <article
          className="w-full max-w-[920px] border rounded-sm shadow-[0_14px_40px_-14px_rgba(0,0,0,0.08)] p-5 sm:p-9 lg:p-11 transition-colors duration-200"
          style={
            {
              backgroundColor: themePalette.pageBg,
              borderColor: themePalette.pageBorder,
              color: themePalette.textPrimary,
              '--album-placeholder': themePalette.placeholder,
              '--album-hover-border': themePalette.inputHoverBorder,
              '--album-focus-border': themePalette.inputFocusBorder,
            } as CSSProperties
          }
        >
          {/* Page Top Metadata Line */}
          <div
            className="flex items-center justify-between gap-4 pb-3.5 mb-5 sm:mb-6 border-b text-xs transition-colors"
            style={{
              borderColor: themePalette.divider,
              color: themePalette.textMuted,
            }}
          >
            <span className="truncate max-w-[240px] sm:max-w-md">
              {isCoverPage ? '표지' : albumTitle.trim() || '나의 사진 앨범'}
            </span>
            <span
              className="tabular-nums font-medium shrink-0"
              style={{ color: themePalette.textSecondary }}
            >
              {pageNumberLabel}
            </span>
          </div>

          {isCoverPage ? (
            /* First Page: Prominent Editable Album Cover */
            <div className="min-h-[440px] sm:min-h-[520px] flex flex-col items-center justify-center py-10 sm:py-16 px-3 sm:px-10 text-center">
              <label htmlFor="cover-album-title" className="sr-only">
                표지 제목
              </label>
              <input
                id="cover-album-title"
                type="text"
                value={albumTitle}
                onChange={(e) => onUpdateAlbumTitle(e.target.value)}
                placeholder="앨범 제목을 입력하세요"
                style={{
                  color: themePalette.textPrimary,
                  fontFamily: fontConfig.cssFamily,
                }}
                className={`album-themed-input w-full max-w-2xl text-center bg-transparent border-b border-transparent focus:outline-none py-2 leading-tight transition-colors ${
                  fontConfig.isHandwriting
                    ? 'text-4xl sm:text-6xl font-normal'
                    : 'text-3xl sm:text-5xl font-bold tracking-tight'
                }`}
              />

              <label htmlFor="cover-subtitle" className="sr-only">
                표지 부제
              </label>
              <input
                id="cover-subtitle"
                type="text"
                value={coverInfo.subtitle}
                onChange={(e) =>
                  onUpdateCoverInfo({ subtitle: e.target.value })
                }
                placeholder="부제를 입력하세요 (예: 계절의 빛과 풍경을 담은 사진집)"
                style={{
                  color: themePalette.textSecondary,
                  fontFamily: fontConfig.cssFamily,
                }}
                className={`album-themed-input mt-4 w-full max-w-xl text-center bg-transparent border-b border-transparent focus:outline-none py-1.5 transition-colors ${
                  fontConfig.isHandwriting
                    ? 'text-2xl sm:text-3xl font-normal'
                    : 'text-lg sm:text-2xl font-normal'
                }`}
              />

              <div
                className="w-12 h-px my-7 sm:my-9"
                style={{ backgroundColor: themePalette.divider }}
              />

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 w-full max-w-lg">
                <div className="w-full sm:w-auto sm:flex-1 min-w-[140px]">
                  <label htmlFor="cover-author" className="sr-only">
                    작성자 이름
                  </label>
                  <input
                    id="cover-author"
                    type="text"
                    value={coverInfo.author}
                    onChange={(e) =>
                      onUpdateCoverInfo({ author: e.target.value })
                    }
                    placeholder="이름 입력"
                    style={{
                      color: themePalette.textPrimary,
                      fontFamily: fontConfig.cssFamily,
                    }}
                    className={`album-themed-input w-full text-center sm:text-right bg-transparent border-b border-transparent focus:outline-none py-1 transition-colors ${
                      fontConfig.isHandwriting
                        ? 'text-xl sm:text-2xl'
                        : 'text-base sm:text-lg font-medium'
                    }`}
                  />
                </div>

                <span
                  aria-hidden="true"
                  className="hidden sm:inline text-lg select-none"
                  style={{ color: themePalette.textMuted }}
                >
                  ·
                </span>

                <div className="w-full sm:w-auto sm:flex-1 min-w-[140px]">
                  <label htmlFor="cover-date" className="sr-only">
                    날짜
                  </label>
                  <input
                    id="cover-date"
                    type="text"
                    value={coverInfo.date}
                    onChange={(e) =>
                      onUpdateCoverInfo({ date: e.target.value })
                    }
                    placeholder="날짜 입력 (예: 2026. 11. 26.)"
                    style={{
                      color: themePalette.textMuted,
                      fontFamily: fontConfig.cssFamily,
                    }}
                    className={`album-themed-input w-full text-center sm:text-left bg-transparent border-b border-transparent focus:outline-none py-1 tabular-nums transition-colors ${
                      fontConfig.isHandwriting
                        ? 'text-xl sm:text-2xl'
                        : 'text-base sm:text-lg'
                    }`}
                  />
                </div>
              </div>

              <p
                className="mt-8 text-xs"
                style={{ color: themePalette.textMuted }}
              >
                제목, 부제, 이름, 날짜를 클릭해 바로 편집하세요
              </p>
            </div>
          ) : isClosingPage ? (
            /* Final Closing Message Page */
            <div className="min-h-[420px] sm:min-h-[500px] flex flex-col items-center justify-center py-8 sm:py-12 px-2 sm:px-8 text-center">
              <div
                className="w-10 h-px mb-6"
                style={{ backgroundColor: themePalette.divider }}
              />
              <p
                className="text-xs font-medium mb-4"
                style={{ color: themePalette.textMuted }}
              >
                앨범의 마지막 쪽
              </p>

              <label htmlFor="closing-title" className="sr-only">
                마무리 제목
              </label>
              <input
                id="closing-title"
                type="text"
                value={closingPage.title}
                onChange={(e) => onUpdateClosingPage({ title: e.target.value })}
                placeholder="마무리 제목 (예: 앨범을 마치며)"
                style={{
                  color: themePalette.textPrimary,
                  fontFamily: fontConfig.cssFamily,
                }}
                className={`album-themed-input w-full max-w-lg text-center bg-transparent border-b border-transparent focus:outline-none py-1.5 mb-5 transition-colors ${
                  fontConfig.isHandwriting
                    ? 'text-3xl sm:text-4xl font-normal'
                    : 'text-2xl sm:text-3xl font-bold'
                }`}
              />

              <label htmlFor="closing-message" className="sr-only">
                마무리 문구
              </label>
              <textarea
                id="closing-message"
                rows={4}
                value={closingPage.message}
                onChange={(e) =>
                  onUpdateClosingPage({ message: e.target.value })
                }
                placeholder="마지막 쪽에 담고 싶은 마무리 문구나 감사의 말을 적어보세요..."
                style={{
                  color: themePalette.textSecondary,
                  backgroundColor: themePalette.textareaBg,
                  borderColor: themePalette.divider,
                  fontFamily: fontConfig.cssFamily,
                }}
                className={`album-themed-input w-full max-w-xl text-center leading-relaxed border rounded-lg focus:outline-none px-4 py-3.5 resize-y min-h-[120px] transition-colors ${
                  fontConfig.isHandwriting
                    ? 'text-xl sm:text-2xl'
                    : 'text-sm sm:text-base'
                }`}
              />

              <label htmlFor="closing-signature" className="sr-only">
                작성자 또는 날짜
              </label>
              <input
                id="closing-signature"
                type="text"
                value={closingPage.signature}
                onChange={(e) =>
                  onUpdateClosingPage({ signature: e.target.value })
                }
                placeholder="작성자 또는 날짜를 적을 수 있습니다 (선택)"
                style={{
                  color: themePalette.textMuted,
                  fontFamily: fontConfig.cssFamily,
                }}
                className={`album-themed-input mt-6 w-full max-w-sm text-center bg-transparent border-b border-transparent focus:outline-none py-1 transition-colors ${
                  fontConfig.isHandwriting
                    ? 'text-base sm:text-lg'
                    : 'text-xs sm:text-sm'
                }`}
              />
            </div>
          ) : (
            currentPage && (
              <>
                {/* Single Photo Mat Container with Configurable Aspect Ratio */}
                <div
                  className={`${getFrameContainerClass(
                    aspectRatio
                  )} border flex items-center justify-center ${
                    aspectRatio !== 'auto' && fitMode === 'cover'
                      ? 'p-0'
                      : 'p-2 sm:p-4'
                  } overflow-hidden transition-all duration-200`}
                  style={{
                    backgroundColor: themePalette.matBg,
                    borderColor: themePalette.divider,
                  }}
                >
                  {failedImages[currentPage.id] ? (
                    <div
                      className="flex flex-col items-center justify-center gap-2 p-6 text-center"
                      style={{ color: themePalette.textMuted }}
                    >
                      <ImageOff className="w-8 h-8" />
                      <p
                        className="text-sm font-medium"
                        style={{ color: themePalette.textSecondary }}
                      >
                        사진을 표시할 수 없습니다
                      </p>
                      <p className="text-xs">{currentPage.fileName}</p>
                    </div>
                  ) : (
                    <img
                      key={currentPage.id}
                      src={currentPage.src}
                      alt={currentPage.title || currentPage.fileName}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [currentPage.id]: true,
                        }))
                      }
                      className={
                        aspectRatio !== 'auto' && fitMode === 'cover'
                          ? 'w-full h-full object-cover select-none transition-opacity duration-150'
                          : 'max-w-full max-h-full w-auto h-auto object-contain select-none transition-opacity duration-150'
                      }
                    />
                  )}
                </div>

                {/* Editable Title & Description directly on the page */}
                <div className="mt-6 sm:mt-7 space-y-2.5">
                  <div>
                    <label
                      htmlFor={`page-title-${currentPage.id}`}
                      className="sr-only"
                    >
                      사진 제목
                    </label>
                    <input
                      id={`page-title-${currentPage.id}`}
                      type="text"
                      value={currentPage.title}
                      onChange={(e) =>
                        onUpdatePage(currentPage.id, { title: e.target.value })
                      }
                      placeholder="사진 제목을 입력하세요"
                      style={{
                        color: themePalette.textPrimary,
                        fontFamily: fontConfig.cssFamily,
                      }}
                      className={`album-themed-input w-full bg-transparent border-b border-transparent focus:outline-none py-1 transition-colors ${
                        fontConfig.isHandwriting
                          ? 'text-2xl sm:text-3xl font-normal'
                          : 'text-xl sm:text-2xl font-bold'
                      }`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`page-desc-${currentPage.id}`}
                      className="sr-only"
                    >
                      사진 설명
                    </label>
                    <textarea
                      id={`page-desc-${currentPage.id}`}
                      rows={2}
                      value={currentPage.description}
                      onChange={(e) =>
                        onUpdatePage(currentPage.id, {
                          description: e.target.value,
                        })
                      }
                      placeholder="이 사진에 담긴 이야기나 날짜, 장소 등 설명을 자유롭게 적어보세요..."
                      style={{
                        color: themePalette.textSecondary,
                        fontFamily: fontConfig.cssFamily,
                      }}
                      className={`album-themed-input w-full leading-relaxed bg-transparent border border-transparent rounded-md focus:outline-none px-1.5 py-1.5 -mx-1.5 resize-y min-h-[60px] transition-colors ${
                        fontConfig.isHandwriting
                          ? 'text-lg sm:text-xl'
                          : 'text-sm sm:text-[15px]'
                      }`}
                    />
                  </div>

                  <div
                    className="pt-1 flex items-center justify-between text-xs"
                    style={{ color: themePalette.textMuted }}
                  >
                    <span className="truncate max-w-[260px]">
                      {currentPage.fileName}
                      {currentPage.width && currentPage.height
                        ? ` · ${currentPage.width} × ${currentPage.height}`
                        : ''}
                    </span>
                    <span className="hidden sm:inline whitespace-nowrap">
                      제목과 설명을 클릭해 바로 수정하세요
                    </span>
                  </div>
                </div>
              </>
            )
          )}
        </article>

        {/* Desktop Flanking Next Button */}
        <button
          type="button"
          disabled={isLast}
          onClick={goNext}
          aria-label="다음 사진"
          className="hidden lg:inline-flex items-center justify-center w-11 h-11 rounded-full bg-white border border-zinc-200 text-zinc-700 hover:text-zinc-900 hover:border-zinc-400 shadow-xs transition-all shrink-0 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Centered Explicit 이전 · 다음 Bar */}
      <div className="mt-6 flex items-center justify-center gap-4 sm:gap-6">
        <button
          type="button"
          disabled={isFirst}
          onClick={goPrev}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 bg-white border border-zinc-200 hover:border-zinc-400 text-sm font-medium text-zinc-900 rounded-lg shadow-2xs transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>이전</span>
        </button>

        <span className="text-sm font-medium text-zinc-600 tabular-nums min-w-[68px] text-center">
          {currentIndex + 1} / {totalNavigablePages}
        </span>

        <button
          type="button"
          disabled={isLast}
          onClick={goNext}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 bg-white border border-zinc-200 hover:border-zinc-400 text-sm font-medium text-zinc-900 rounded-lg shadow-2xs transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <span>다음</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Page Strip for Fast Navigation */}
      <div className="mt-8 pt-6 border-t border-zinc-200/80">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-zinc-500">
            페이지 목록 (클릭하여 이동)
          </span>
          <span className="text-xs text-zinc-400 hidden sm:inline">
            키보드 좌우 방향키(← / →)로도 넘길 수 있습니다
          </span>
        </div>

        <div className="album-strip-scroll flex items-stretch gap-3 overflow-x-auto pb-2">
          {/* First Page Cover Thumbnail Tile */}
          <button
            type="button"
            onClick={() => onSelectIndex(0)}
            className={`group relative shrink-0 w-28 sm:w-32 text-left bg-white rounded-md p-1.5 border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isCoverPage
                ? 'border-blue-600 ring-1 ring-blue-600 shadow-xs'
                : 'border-zinc-200 hover:border-zinc-400'
            }`}
          >
            <div className="aspect-[4/3] w-full bg-zinc-50 border border-zinc-100 rounded-[2px] mb-1.5 flex flex-col items-center justify-center gap-1 px-2 text-center">
              <BookOpen className="w-4 h-4 text-zinc-500" />
              <span className="text-[10px] text-zinc-500 truncate max-w-full">
                표지
              </span>
            </div>
            <div className="flex items-center justify-between gap-1 text-[11px]">
              <span
                className={`truncate font-medium ${
                  isCoverPage ? 'text-blue-700' : 'text-zinc-700'
                }`}
              >
                {albumTitle.trim() || '표지'}
              </span>
              <span className="tabular-nums text-zinc-400 shrink-0">1</span>
            </div>
          </button>

          {pages.map((page, index) => {
            const viewerIndex = index + 1;
            const isActive = viewerIndex === currentIndex;
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => onSelectIndex(viewerIndex)}
                className={`group relative shrink-0 w-28 sm:w-32 text-left bg-white rounded-md p-1.5 border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'border-blue-600 ring-1 ring-blue-600 shadow-xs'
                    : 'border-zinc-200 hover:border-zinc-400'
                }`}
              >
                <div className="aspect-[4/3] w-full bg-zinc-100 rounded-[2px] overflow-hidden mb-1.5 flex items-center justify-center">
                  {failedImages[page.id] ? (
                    <ImageOff className="w-4 h-4 text-zinc-400" />
                  ) : (
                    <img
                      src={page.src}
                      alt={page.title || `${index + 1}번째 사진`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="flex items-center justify-between gap-1 text-[11px]">
                  <span
                    className={`truncate font-medium ${
                      isActive ? 'text-blue-700' : 'text-zinc-700'
                    }`}
                  >
                    {page.title.trim() || '제목 없음'}
                  </span>
                  <span className="tabular-nums text-zinc-400 shrink-0">
                    {viewerIndex + 1}
                  </span>
                </div>
              </button>
            );
          })}

          {/* Final Closing Page Thumbnail Tile */}
          <button
            type="button"
            onClick={() => onSelectIndex(pages.length + 1)}
            className={`group relative shrink-0 w-28 sm:w-32 text-left bg-white rounded-md p-1.5 border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isClosingPage
                ? 'border-blue-600 ring-1 ring-blue-600 shadow-xs'
                : 'border-zinc-200 hover:border-zinc-400'
            }`}
          >
            <div className="aspect-[4/3] w-full bg-zinc-50 border border-zinc-100 rounded-[2px] mb-1.5 flex flex-col items-center justify-center gap-1 px-2 text-center">
              <BookOpenText className="w-4 h-4 text-zinc-500" />
              <span className="text-[10px] text-zinc-500 truncate max-w-full">
                {closingPage.message.trim() ? '작성됨' : '마무리 문구'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-1 text-[11px]">
              <span
                className={`truncate font-medium ${
                  isClosingPage ? 'text-blue-700' : 'text-zinc-700'
                }`}
              >
                {closingPage.title.trim() || '마무리'}
              </span>
              <span className="tabular-nums text-zinc-400 shrink-0">
                {totalNavigablePages}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => quickFileRef.current?.click()}
            className="shrink-0 w-24 sm:w-28 min-h-[104px] rounded-md border border-dashed border-zinc-300 hover:border-zinc-500 bg-zinc-50/70 hover:bg-white flex flex-col items-center justify-center gap-1.5 text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ImagePlus className="w-4 h-4" />
            <span className="text-xs font-medium whitespace-nowrap">사진 추가</span>
          </button>
        </div>
      </div>
    </div>
  );
}
