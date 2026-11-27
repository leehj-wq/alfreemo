import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookOpenText,
  ImageOff,
  ImagePlus,
  Trash2,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import type {
  AlbumFontId,
  AlbumThemeId,
  ClosingPageData,
  CoverPageData,
  PhotoPage,
} from '../types/album';
import { ALBUM_FONTS } from '../utils/albumFont';
import { ALBUM_THEMES } from '../utils/albumTheme';

interface OverviewGridProps {
  albumTitle: string;
  coverInfo: CoverPageData;
  pages: PhotoPage[];
  closingPage: ClosingPageData;
  currentIndex: number;
  theme: AlbumThemeId;
  font: AlbumFontId;
  onSelectPage: (index: number) => void;
  onMovePage: (index: number, direction: -1 | 1) => void;
  onDeletePage: (id: string) => void;
  onAddMoreFiles: (files: FileList | File[]) => void;
}

export function OverviewGrid({
  albumTitle,
  coverInfo,
  pages,
  closingPage,
  currentIndex,
  theme,
  font,
  onSelectPage,
  onMovePage,
  onDeletePage,
  onAddMoreFiles,
}: OverviewGridProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const palette = ALBUM_THEMES[theme];
  const fontConfig = ALBUM_FONTS[font];

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddMoreFiles(e.target.files);
      e.target.value = '';
    }
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-zinc-200">
        <div>
          <p className="text-xs font-medium text-zinc-500 mb-1.5 tabular-nums">
            전체 페이지 구성 · 총 {pages.length + 2}쪽 (표지 · 사진 {pages.length}장 · 마무리)
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-zinc-900">
            {albumTitle.trim() || '나의 사진 앨범'}
          </h1>
        </div>

        <div className="shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-zinc-900 bg-white border border-zinc-200 hover:border-zinc-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ImagePlus className="w-4 h-4" />
            <span>사진 더 올리기</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* First Page: Cover Card */}
        <article
          style={{
            backgroundColor: palette.pageBg,
            borderColor: currentIndex === 0 ? undefined : palette.pageBorder,
          }}
          className={`border rounded-lg overflow-hidden transition-all flex flex-col ${
            currentIndex === 0
              ? 'border-blue-600 ring-1 ring-blue-600 shadow-sm'
              : 'hover:border-zinc-400'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelectPage(0)}
            className="text-left flex-1 flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
          >
            <div
              style={{
                backgroundColor: palette.matBg,
                borderColor: palette.divider,
              }}
              className="aspect-[4/3] w-full border-b flex flex-col items-center justify-center p-5 text-center gap-1.5"
            >
              <BookOpen
                className="w-6 h-6 mb-1"
                style={{ color: palette.textMuted }}
              />
              <p
                className={`line-clamp-2 max-w-[220px] ${
                  fontConfig.isHandwriting
                    ? 'text-2xl font-normal'
                    : 'text-lg font-bold'
                }`}
                style={{
                  color: palette.textPrimary,
                  fontFamily: fontConfig.cssFamily,
                }}
              >
                {albumTitle.trim() || '나의 사진 앨범'}
              </p>
              {coverInfo.subtitle.trim() && (
                <p
                  className="text-xs line-clamp-1 max-w-[220px]"
                  style={{
                    color: palette.textSecondary,
                    fontFamily: fontConfig.cssFamily,
                  }}
                >
                  {coverInfo.subtitle}
                </p>
              )}
            </div>
            <div className="px-4 pt-3.5 pb-4">
              <div
                className="flex items-center justify-between gap-2 text-xs mb-1 tabular-nums"
                style={{ color: palette.textMuted }}
              >
                <span>01쪽 (표지)</span>
              </div>
              <h2
                className={`truncate ${
                  fontConfig.isHandwriting
                    ? 'text-xl font-normal'
                    : 'text-base font-bold'
                }`}
                style={{
                  color: palette.textPrimary,
                  fontFamily: fontConfig.cssFamily,
                }}
              >
                {albumTitle.trim() || '나의 사진 앨범'}
              </h2>
              <p
                className={`mt-1 line-clamp-2 min-h-[32px] leading-relaxed ${
                  fontConfig.isHandwriting ? 'text-sm' : 'text-xs'
                }`}
                style={{
                  color: palette.textSecondary,
                  fontFamily: fontConfig.cssFamily,
                }}
              >
                {[coverInfo.author.trim(), coverInfo.date.trim()]
                  .filter(Boolean)
                  .join(' · ') || '제목, 부제, 이름, 날짜를 편집할 수 있습니다.'}
              </p>
            </div>
          </button>
        </article>

        {pages.map((page, index) => {
          const viewerIndex = index + 1;
          const isCurrent = viewerIndex === currentIndex;
          return (
            <article
              key={page.id}
              style={{
                backgroundColor: palette.pageBg,
                borderColor: isCurrent ? undefined : palette.pageBorder,
              }}
              className={`border rounded-lg overflow-hidden transition-all flex flex-col ${
                isCurrent
                  ? 'border-blue-600 ring-1 ring-blue-600 shadow-sm'
                  : 'hover:border-zinc-400'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectPage(viewerIndex)}
                className="text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
              >
                <div
                  style={{ backgroundColor: palette.matBg }}
                  className="aspect-[4/3] w-full overflow-hidden flex items-center justify-center p-3"
                >
                  {failedImages[page.id] ? (
                    <div
                      className="flex flex-col items-center gap-1"
                      style={{ color: palette.textMuted }}
                    >
                      <ImageOff className="w-6 h-6" />
                      <span className="text-xs">이미지 오류</span>
                    </div>
                  ) : (
                    <img
                      src={page.src}
                      alt={page.title || `${index + 1}쪽`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [page.id]: true }))
                      }
                      className="max-w-full max-h-full object-contain group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  )}
                </div>

                <div className="px-4 pt-3.5 pb-2">
                  <div
                    className="flex items-center justify-between gap-2 text-xs mb-1 tabular-nums"
                    style={{ color: palette.textMuted }}
                  >
                    <span>{String(index + 2).padStart(2, '0')}쪽</span>
                    <span className="truncate max-w-[160px]">{page.fileName}</span>
                  </div>
                  <h2
                    className={`truncate ${
                      fontConfig.isHandwriting
                        ? 'text-xl font-normal'
                        : 'text-base font-bold'
                    }`}
                    style={{
                      color: palette.textPrimary,
                      fontFamily: fontConfig.cssFamily,
                    }}
                  >
                    {page.title.trim() || '제목 없음'}
                  </h2>
                  <p
                    className={`mt-1 line-clamp-2 min-h-[32px] leading-relaxed ${
                      fontConfig.isHandwriting ? 'text-sm' : 'text-xs'
                    }`}
                    style={{
                      color: palette.textSecondary,
                      fontFamily: fontConfig.cssFamily,
                    }}
                  >
                    {page.description.trim() || '설명이 아직 작성되지 않았습니다.'}
                  </p>
                </div>
              </button>

              <div
                className="mt-auto px-4 py-2.5 border-t flex items-center justify-between gap-2"
                style={{ borderColor: palette.divider }}
              >
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMovePage(index, -1)}
                    aria-label={`${index + 1}쪽 앞으로 이동`}
                    style={{ color: palette.textMuted }}
                    className="p-1.5 hover:opacity-80 rounded disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === pages.length - 1}
                    onClick={() => onMovePage(index, 1)}
                    aria-label={`${index + 1}쪽 뒤로 이동`}
                    style={{ color: palette.textMuted }}
                    className="p-1.5 hover:opacity-80 rounded disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectPage(viewerIndex)}
                    style={{ color: palette.textPrimary }}
                    className="text-xs font-medium px-2 py-1 rounded hover:opacity-75 transition-opacity whitespace-nowrap cursor-pointer"
                  >
                    편집하기
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePage(page.id)}
                    aria-label={`${index + 1}쪽 삭제`}
                    style={{ color: palette.textMuted }}
                    className="p-1.5 hover:text-red-500 rounded transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}

        {/* Closing Epilogue Page Card */}
        <article
          style={{
            backgroundColor: palette.pageBg,
            borderColor:
              currentIndex === pages.length + 1 ? undefined : palette.pageBorder,
          }}
          className={`border rounded-lg overflow-hidden transition-all flex flex-col ${
            currentIndex === pages.length + 1
              ? 'border-blue-600 ring-1 ring-blue-600 shadow-sm'
              : 'hover:border-zinc-400'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelectPage(pages.length + 1)}
            className="text-left flex-1 flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
          >
            <div
              style={{
                backgroundColor: palette.matBg,
                borderColor: palette.divider,
              }}
              className="aspect-[4/3] w-full border-b flex flex-col items-center justify-center p-6 text-center gap-2"
            >
              <BookOpenText
                className="w-7 h-7"
                style={{ color: palette.textMuted }}
              />
              <p
                className="text-xs font-medium"
                style={{ color: palette.textSecondary }}
              >
                마지막 쪽 · 마무리 문구
              </p>
            </div>
            <div className="px-4 pt-3.5 pb-4">
              <div
                className="flex items-center justify-between gap-2 text-xs mb-1 tabular-nums"
                style={{ color: palette.textMuted }}
              >
                <span>{String(pages.length + 2).padStart(2, '0')}쪽 (마지막)</span>
              </div>
              <h2
                className={`truncate ${
                  fontConfig.isHandwriting
                    ? 'text-xl font-normal'
                    : 'text-base font-bold'
                }`}
                style={{
                  color: palette.textPrimary,
                  fontFamily: fontConfig.cssFamily,
                }}
              >
                {closingPage.title.trim() || '앨범을 마치며'}
              </h2>
              <p
                className={`mt-1 line-clamp-2 min-h-[32px] leading-relaxed ${
                  fontConfig.isHandwriting ? 'text-sm' : 'text-xs'
                }`}
                style={{
                  color: palette.textSecondary,
                  fontFamily: fontConfig.cssFamily,
                }}
              >
                {closingPage.message.trim() || '마지막 쪽 마무리 문구를 작성할 수 있습니다.'}
              </p>
            </div>
          </button>
        </article>

        {/* Add More Card */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="min-h-[280px] rounded-lg border-2 border-dashed border-zinc-300 hover:border-zinc-500 bg-zinc-50/50 hover:bg-white flex flex-col items-center justify-center gap-2 text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <ImagePlus className="w-6 h-6" />
          <span className="text-sm font-semibold">새 사진 추가하기</span>
          <span className="text-xs text-zinc-400">여러 장을 한 번에 올릴 수 있습니다</span>
        </button>
      </div>
    </section>
  );
}
