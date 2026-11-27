import { BookOpenText, Check, Download, FileImage, FileText, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  AlbumFontId,
  AlbumThemeId,
  ClosingPageData,
  CoverPageData,
  FrameAspectRatio,
  ImageFitMode,
  PdfExportOptions,
  PdfOrientation,
  PhotoPage,
} from '../types/album';
import { exportAlbumToPdf, exportCurrentPageToPng } from '../utils/pdfExporter';

interface PdfExportModalProps {
  isOpen: boolean;
  albumTitle: string;
  coverInfo: CoverPageData;
  pages: PhotoPage[];
  currentIndex: number;
  closingPage: ClosingPageData;
  aspectRatio: FrameAspectRatio;
  fitMode: ImageFitMode;
  theme: AlbumThemeId;
  font: AlbumFontId;
  onClose: () => void;
  onUpdateAlbumTitle: (title: string) => void;
}

export function PdfExportModal({
  isOpen,
  albumTitle,
  coverInfo,
  pages,
  currentIndex,
  closingPage,
  aspectRatio,
  fitMode,
  theme,
  font,
  onClose,
  onUpdateAlbumTitle,
}: PdfExportModalProps) {
  const [orientation, setOrientation] = useState<PdfOrientation>('landscape');
  const [includeCover, setIncludeCover] = useState(true);
  const [includeClosing, setIncludeClosing] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [doneMessage, setDoneMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setDoneMessage(null);
    setErrorMessage(null);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isExporting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isExporting, onClose]);

  const hasClosingContent =
    closingPage.title.trim().length > 0 ||
    closingPage.message.trim().length > 0 ||
    closingPage.signature.trim().length > 0;

  useEffect(() => {
    if (isOpen) {
      setIncludeClosing(hasClosingContent);
    }
  }, [isOpen, hasClosingContent]);

  if (!isOpen) return null;

  const totalPdfPages =
    pages.length + (includeCover ? 1 : 0) + (includeClosing ? 1 : 0);

  const handleExport = async () => {
    if (isExporting || pages.length === 0) return;
    setIsExporting(true);
    setDoneMessage(null);
    setErrorMessage(null);
    setProgress({ current: 0, total: totalPdfPages });

    const options: PdfExportOptions = {
      albumTitle,
      orientation,
      includeCover,
      includeClosing,
      closingPage,
      aspectRatio,
      fitMode,
      theme,
      font,
    };

    try {
      await exportAlbumToPdf(pages, options, (current, total) => {
        setProgress({ current, total });
      });
      setDoneMessage('PDF 파일이 저장되었습니다.');
    } catch (err) {
      console.error('PDF export failed:', err);
      setErrorMessage('PDF 생성 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPng = async () => {
    if (isExporting || pages.length === 0) return;
    setIsExporting(true);
    setDoneMessage(null);
    setErrorMessage(null);
    setProgress({ current: 1, total: 1 });

    try {
      await exportCurrentPageToPng({
        pages,
        currentIndex,
        albumTitle,
        coverInfo,
        closingPage,
        orientation,
        aspectRatio,
        fitMode,
        theme,
        font,
      });
      setDoneMessage('현재 페이지가 PNG 이미지로 저장되었습니다.');
    } catch (err) {
      console.error('PNG export failed:', err);
      setErrorMessage('PNG 생성 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/45 backdrop-blur-[2px]"
      onClick={() => {
        if (!isExporting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdf-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white border border-zinc-200 rounded-xl shadow-xl p-6 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2
              id="pdf-modal-title"
              className="font-editorial text-xl font-bold text-zinc-900"
            >
              PDF 앨범으로 저장
            </h2>
            <p className="text-sm text-zinc-500 mt-1 tabular-nums">
              한 쪽에 사진 한 장씩 · 총 {totalPdfPages}쪽 (사진 {pages.length}장
              {includeCover ? ' + 표지 1장' : ''}
              {includeClosing ? ' + 마무리 1장' : ''})
            </p>
          </div>
          <button
            type="button"
            disabled={isExporting}
            onClick={onClose}
            aria-label="닫기"
            className="p-2 text-zinc-400 hover:text-zinc-900 rounded-lg hover:bg-zinc-100 transition-colors cursor-pointer disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5">
          {/* Album Title */}
          <div>
            <label
              htmlFor="pdf-album-title"
              className="block text-xs font-semibold text-zinc-700 mb-1.5"
            >
              앨범 제목 (파일명 및 표지에 사용)
            </label>
            <input
              id="pdf-album-title"
              type="text"
              value={albumTitle}
              disabled={isExporting}
              onChange={(e) => onUpdateAlbumTitle(e.target.value)}
              placeholder="나의 사진 앨범"
              className="w-full px-3.5 py-2.5 text-sm text-zinc-900 bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 transition-colors"
            />
          </div>

          {/* Orientation */}
          <div>
            <span className="block text-xs font-semibold text-zinc-700 mb-2">
              페이지 용지 방향 (A4)
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setOrientation('landscape')}
                className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                  orientation === 'landscape'
                    ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900'
                    : 'border-zinc-200 bg-white hover:border-zinc-300'
                }`}
              >
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-6 h-4 border border-zinc-500 rounded-[2px] bg-white shrink-0" />
                  <span className="text-sm font-semibold text-zinc-900">가로형</span>
                </div>
                <p className="text-xs text-zinc-500">넓은 풍경 사진과 여백에 추천</p>
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={() => setOrientation('portrait')}
                className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                  orientation === 'portrait'
                    ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900'
                    : 'border-zinc-200 bg-white hover:border-zinc-300'
                }`}
              >
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-4 h-5 border border-zinc-500 rounded-[2px] bg-white shrink-0" />
                  <span className="text-sm font-semibold text-zinc-900">세로형</span>
                </div>
                <p className="text-xs text-zinc-500">세로 인물 사진과 책자 느낌</p>
              </button>
            </div>
          </div>

          {/* Cover & Closing toggles */}
          <div className="space-y-2.5">
            <label className="flex items-center justify-between p-3.5 rounded-lg border border-zinc-200 bg-zinc-50/50 cursor-pointer">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-zinc-600 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-zinc-900">앨범 표지 페이지 포함</p>
                  <p className="text-xs text-zinc-500">첫 쪽에 앨범 제목과 날짜를 넣습니다</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={includeCover}
                disabled={isExporting}
                onChange={(e) => setIncludeCover(e.target.checked)}
                className="w-4 h-4 accent-zinc-900 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-lg border border-zinc-200 bg-zinc-50/50 cursor-pointer">
              <div className="flex items-center gap-3">
                <BookOpenText className="w-4 h-4 text-zinc-600 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-zinc-900">마지막 마무리 문구 페이지 포함</p>
                  <p className="text-xs text-zinc-500">
                    {hasClosingContent
                      ? '작성한 마무리 문구를 마지막 쪽에 넣습니다'
                      : '마무리 문구가 비어 있어 기본 제목으로 생성됩니다'}
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={includeClosing}
                disabled={isExporting}
                onChange={(e) => setIncludeClosing(e.target.checked)}
                className="w-4 h-4 accent-zinc-900 cursor-pointer"
              />
            </label>
          </div>

          {/* Progress or feedback */}
          {isExporting && (
            <div className="p-3.5 rounded-lg bg-zinc-50 border border-zinc-200">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-700 mb-2 tabular-nums">
                <span>PDF 페이지를 생성하는 중입니다...</span>
                <span>
                  {progress.current} / {progress.total}
                </span>
              </div>
              <div className="w-full h-1.5 bg-zinc-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-zinc-900 transition-all duration-200"
                  style={{
                    width: `${
                      progress.total > 0
                        ? Math.round((progress.current / progress.total) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          )}

          {doneMessage && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
              <Check className="w-4 h-4 shrink-0" />
              <span>{doneMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {errorMessage}
            </div>
          )}
        </div>

        <div className="mt-6 pt-5 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={isExporting || pages.length === 0}
            onClick={handleExportPng}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-zinc-800 bg-zinc-100 hover:bg-zinc-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <FileImage className="w-4 h-4" />
            <span>현재 쪽 PNG 저장</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={isExporting}
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
            >
              닫기
            </button>
            <button
              type="button"
              disabled={isExporting || pages.length === 0}
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? '생성 중...' : 'PDF 파일 다운로드'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
