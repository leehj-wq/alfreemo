import { ArrowLeft, ImagePlus, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';

interface UploadDropzoneProps {
  existingCount: number;
  isLoading: boolean;
  onFilesSelected: (files: FileList | File[]) => void;
  onLoadSample: () => void;
  onBackToAlbum?: () => void;
}

export function UploadDropzone({
  existingCount,
  isLoading,
  onFilesSelected,
  onLoadSample,
  onBackToAlbum,
}: UploadDropzoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(e.target.files);
      e.target.value = '';
    }
  };

  return (
    <section className="max-w-[1000px] mx-auto px-4 sm:px-8 py-10 sm:py-16">
      {existingCount > 0 && onBackToAlbum && (
        <div className="mb-6">
          <button
            type="button"
            onClick={onBackToAlbum}
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>앨범으로 돌아가기 ({existingCount}쪽)</span>
          </button>
        </div>
      )}

      <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
        <div className="max-w-xl mx-auto text-center mb-8">
          <p className="text-xs font-medium text-zinc-500 mb-3 tabular-nums">
            {existingCount > 0
              ? `현재 ${existingCount}쪽의 앨범에 새 사진 추가`
              : '한 쪽에 한 장씩 · 제목과 설명 · PDF 저장'}
          </p>
          <h1
            className="font-editorial text-2xl sm:text-4xl font-bold text-zinc-900 tracking-tight mb-3"
            style={{ textWrap: 'balance' }}
          >
            {existingCount > 0
              ? '앨범에 사진을 더 올려보세요'
              : '소중한 사진들을 한 권의 앨범으로'}
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
            사진 여러 장을 한꺼번에 올리면 한 쪽에 한 장씩 담긴 앨범이 만들어집니다.
            페이지마다 제목과 설명을 적고 깔끔한 PDF 파일로 소장해보세요.
          </p>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative rounded-lg border-2 border-dashed px-6 py-14 sm:py-16 text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            isDragging
              ? 'border-blue-600 bg-blue-50/50'
              : 'border-zinc-300 bg-zinc-50/70 hover:border-zinc-400 hover:bg-zinc-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="mx-auto w-12 h-12 rounded-full bg-white border border-zinc-200 flex items-center justify-center mb-4 text-zinc-700">
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-zinc-300 border-t-zinc-900 rounded-full animate-spin" />
            ) : (
              <Upload className="w-5 h-5" />
            )}
          </div>

          <p className="text-base font-semibold text-zinc-900 mb-1.5">
            {isLoading
              ? '사진을 불러오는 중입니다...'
              : '여기에 사진 여러 장을 끌어다 놓거나 클릭하세요'}
          </p>
          <p className="text-xs sm:text-sm text-zinc-500 mb-6">
            JPG, PNG, WEBP 등 여러 장 동시 선택 가능
          </p>

          <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0">
            <ImagePlus className="w-4 h-4" />
            <span>컴퓨터에서 사진 선택</span>
          </span>
        </div>

        {existingCount === 0 && (
          <div className="mt-8 pt-6 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
            <span className="text-zinc-500">
              먼저 어떻게 보이는지 살펴보고 싶다면 샘플 사진으로 체험해보세요.
            </span>
            <button
              type="button"
              onClick={onLoadSample}
              className="px-4 py-2 text-sm font-medium text-zinc-800 bg-zinc-100 hover:bg-zinc-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              샘플 사진 4장으로 시작하기
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
