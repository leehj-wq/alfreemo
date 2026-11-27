/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AlbumPageViewer } from './components/AlbumPageViewer';
import { Header } from './components/Header';
import { OverviewGrid } from './components/OverviewGrid';
import { PdfExportModal } from './components/PdfExportModal';
import { UploadDropzone } from './components/UploadDropzone';
import {
  SAMPLE_ALBUM_TITLE,
  SAMPLE_CLOSING_PAGE,
  SAMPLE_COVER_INFO,
  SAMPLE_PHOTOS,
} from './data/sampleAlbum';
import type {
  AlbumFontId,
  AlbumThemeId,
  ClosingPageData,
  CoverPageData,
  FrameAspectRatio,
  ImageFitMode,
  PhotoPage,
  ViewMode,
} from './types/album';
import { createPhotoPagesFromFiles, revokePhotoUrl } from './utils/imageLoader';
import { exportCurrentPageToPng } from './utils/pdfExporter';

function formatTodayKorean(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}. ${m}. ${d}.`;
}

const EMPTY_CLOSING_PAGE: ClosingPageData = {
  title: '',
  message: '',
  signature: '',
};

export default function App() {
  const [albumTitle, setAlbumTitle] = useState('나의 사진 앨범');
  const [coverInfo, setCoverInfo] = useState<CoverPageData>(() => ({
    subtitle: '',
    author: '',
    date: formatTodayKorean(),
  }));
  const [pages, setPages] = useState<PhotoPage[]>([]);
  const [closingPage, setClosingPage] = useState<ClosingPageData>(EMPTY_CLOSING_PAGE);
  const [aspectRatio, setAspectRatio] = useState<FrameAspectRatio>('auto');
  const [fitMode, setFitMode] = useState<ImageFitMode>('contain');
  const [albumTheme, setAlbumTheme] = useState<AlbumThemeId>('white');
  const [albumFont, setAlbumFont] = useState<AlbumFontId>('myeongjo');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('upload');
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  const pagesRef = useRef<PhotoPage[]>(pages);
  pagesRef.current = pages;

  useEffect(() => {
    return () => {
      pagesRef.current.forEach(revokePhotoUrl);
    };
  }, []);

  const handleFilesSelected = useCallback(async (files: FileList | File[]) => {
    setIsLoadingFiles(true);
    try {
      const newPages = await createPhotoPagesFromFiles(files);
      if (newPages.length === 0) return;

      setPages((prev) => {
        const nextIndex = prev.length === 0 ? 0 : prev.length + 1;
        setCurrentIndex(nextIndex);
        return [...prev, ...newPages];
      });
      setViewMode('reader');
    } finally {
      setIsLoadingFiles(false);
    }
  }, []);

  const handleLoadSample = useCallback(() => {
    setAlbumTitle(SAMPLE_ALBUM_TITLE);
    setCoverInfo({ ...SAMPLE_COVER_INFO });
    setPages(SAMPLE_PHOTOS.map((item) => ({ ...item })));
    setClosingPage({ ...SAMPLE_CLOSING_PAGE });
    setCurrentIndex(0);
    setViewMode('reader');
  }, []);

  const handleUpdateCoverInfo = useCallback(
    (patch: Partial<CoverPageData>) => {
      setCoverInfo((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleUpdatePage = useCallback(
    (id: string, patch: Partial<Pick<PhotoPage, 'title' | 'description'>>) => {
      setPages((prev) =>
        prev.map((page) => (page.id === id ? { ...page, ...patch } : page))
      );
    },
    []
  );

  const handleUpdateClosingPage = useCallback(
    (patch: Partial<ClosingPageData>) => {
      setClosingPage((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleDeletePage = useCallback((id: string) => {
    setPages((prev) => {
      const targetIndex = prev.findIndex((p) => p.id === id);
      if (targetIndex === -1) return prev;
      revokePhotoUrl(prev[targetIndex]);

      const next = prev.filter((p) => p.id !== id);
      if (next.length === 0) {
        setCurrentIndex(0);
        setViewMode('upload');
      } else {
        const deletedViewerIdx = targetIndex + 1;
        setCurrentIndex((curr) => {
          if (curr > deletedViewerIdx) return curr - 1;
          if (curr > next.length) return next.length;
          return curr;
        });
      }
      return next;
    });
  }, []);

  const handleMovePage = useCallback((index: number, direction: -1 | 1) => {
    setPages((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
    const photoViewerIdx = index + 1;
    const targetViewerIdx = index + direction + 1;
    setCurrentIndex((curr) => {
      if (curr === photoViewerIdx) return targetViewerIdx;
      if (curr === targetViewerIdx) return photoViewerIdx;
      return curr;
    });
  }, []);

  const handleChangeView = useCallback(
    (mode: ViewMode) => {
      if (pages.length === 0 && mode !== 'upload') {
        setViewMode('upload');
        return;
      }
      setViewMode(mode);
    },
    [pages.length]
  );

  const handleExportCurrentPng = useCallback(async () => {
    if (isExportingPng || pages.length === 0) return;
    setIsExportingPng(true);
    try {
      await exportCurrentPageToPng({
        pages,
        currentIndex,
        albumTitle,
        coverInfo,
        closingPage,
        orientation: 'landscape',
        aspectRatio,
        fitMode,
        theme: albumTheme,
        font: albumFont,
      });
    } finally {
      setIsExportingPng(false);
    }
  }, [
    isExportingPng,
    pages,
    currentIndex,
    albumTitle,
    coverInfo,
    closingPage,
    aspectRatio,
    fitMode,
    albumTheme,
    albumFont,
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F4F5] text-zinc-900">
      <Header
        viewMode={viewMode}
        pageCount={pages.length}
        onChangeView={handleChangeView}
        onOpenPdfModal={() => setIsPdfModalOpen(true)}
      />

      <main className="flex-1">
        {pages.length === 0 || viewMode === 'upload' ? (
          <UploadDropzone
            existingCount={pages.length}
            isLoading={isLoadingFiles}
            onFilesSelected={handleFilesSelected}
            onLoadSample={handleLoadSample}
            onBackToAlbum={
              pages.length > 0 ? () => setViewMode('reader') : undefined
            }
          />
        ) : viewMode === 'grid' ? (
          <OverviewGrid
            albumTitle={albumTitle}
            coverInfo={coverInfo}
            pages={pages}
            closingPage={closingPage}
            currentIndex={currentIndex}
            theme={albumTheme}
            font={albumFont}
            onSelectPage={(idx) => {
              setCurrentIndex(idx);
              setViewMode('reader');
            }}
            onMovePage={handleMovePage}
            onDeletePage={handleDeletePage}
            onAddMoreFiles={handleFilesSelected}
          />
        ) : (
          <AlbumPageViewer
            albumTitle={albumTitle}
            coverInfo={coverInfo}
            pages={pages}
            currentIndex={currentIndex}
            closingPage={closingPage}
            aspectRatio={aspectRatio}
            fitMode={fitMode}
            theme={albumTheme}
            font={albumFont}
            isExportingPng={isExportingPng}
            onUpdateAlbumTitle={setAlbumTitle}
            onUpdateCoverInfo={handleUpdateCoverInfo}
            onSelectIndex={setCurrentIndex}
            onUpdatePage={handleUpdatePage}
            onUpdateClosingPage={handleUpdateClosingPage}
            onChangeAspectRatio={setAspectRatio}
            onChangeFitMode={setFitMode}
            onChangeTheme={setAlbumTheme}
            onChangeFont={setAlbumFont}
            onExportCurrentPng={handleExportCurrentPng}
            onDeletePage={handleDeletePage}
            onMovePage={handleMovePage}
            onAddMoreFiles={handleFilesSelected}
          />
        )}
      </main>

      <PdfExportModal
        isOpen={isPdfModalOpen}
        albumTitle={albumTitle}
        coverInfo={coverInfo}
        pages={pages}
        currentIndex={currentIndex}
        closingPage={closingPage}
        aspectRatio={aspectRatio}
        fitMode={fitMode}
        theme={albumTheme}
        font={albumFont}
        onClose={() => setIsPdfModalOpen(false)}
        onUpdateAlbumTitle={setAlbumTitle}
      />
    </div>
  );
}
