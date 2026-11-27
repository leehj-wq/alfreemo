import type { ViewMode } from '../types/album';

interface HeaderProps {
  viewMode: ViewMode;
  pageCount: number;
  onChangeView: (mode: ViewMode) => void;
  onOpenPdfModal: () => void;
}

export function Header({
  viewMode,
  pageCount,
  onChangeView,
  onOpenPdfModal,
}: HeaderProps) {
  const hasPages = pageCount > 0;

  return (
    <header className="sticky top-0 z-30 bg-[#F4F4F5]/90 backdrop-blur-md border-b border-zinc-200/80">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onChangeView(hasPages ? 'reader' : 'upload')}
          className="font-editorial text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
        >
          포토 모노그래프
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="앨범 메뉴"
          className="flex items-center gap-6 sm:gap-8 text-sm font-medium"
        >
          <button
            type="button"
            disabled={!hasPages}
            onClick={() => onChangeView('reader')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              viewMode === 'reader' && hasPages
                ? 'border-zinc-900 text-zinc-900'
                : 'border-transparent text-zinc-500 hover:text-zinc-900'
            }`}
          >
            한 쪽씩 보기
          </button>

          <button
            type="button"
            disabled={!hasPages}
            onClick={() => onChangeView('grid')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              viewMode === 'grid' && hasPages
                ? 'border-zinc-900 text-zinc-900'
                : 'border-transparent text-zinc-500 hover:text-zinc-900'
            }`}
          >
            전체 페이지
          </button>

          <button
            type="button"
            onClick={() => onChangeView('upload')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              viewMode === 'upload' || !hasPages
                ? 'border-zinc-900 text-zinc-900'
                : 'border-transparent text-zinc-500 hover:text-zinc-900'
            }`}
          >
            사진 올리기
          </button>
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="shrink-0">
          <button
            type="button"
            disabled={!hasPages}
            onClick={onOpenPdfModal}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            PDF로 저장
          </button>
        </div>
      </div>
    </header>
  );
}
