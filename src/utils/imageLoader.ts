import type { PhotoPage } from '../types/album';

function readImageDimensions(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth || 1200, height: img.naturalHeight || 900 });
    };
    img.onerror = () => {
      resolve({ width: 1200, height: 900 });
    };
    img.src = src;
  });
}

function extractTitleFromFileName(fileName: string): string {
  const lastDotIndex = fileName.lastIndexOf('.');
  if (lastDotIndex > 0) {
    const baseName = fileName.slice(0, lastDotIndex).trim();
    if (baseName) return baseName;
  }
  return fileName.trim();
}

export async function createPhotoPagesFromFiles(files: FileList | File[]): Promise<PhotoPage[]> {
  const imageFiles = Array.from(files).filter((file) => {
    if (file.type.startsWith('image/')) return true;
    return /\.(jpe?g|png|webp|gif|bmp|avif|svg)$/i.test(file.name);
  });

  const pages = await Promise.all(
    imageFiles.map(async (file, index) => {
      const objectUrl = URL.createObjectURL(file);
      const { width, height } = await readImageDimensions(objectUrl);
      const uniqueId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `photo-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`;

      return {
        id: uniqueId,
        src: objectUrl,
        fileName: file.name,
        title: extractTitleFromFileName(file.name),
        description: '',
        width,
        height,
        isObjectUrl: true,
      } satisfies PhotoPage;
    })
  );

  return pages;
}

export function revokePhotoUrl(page: PhotoPage): void {
  if (page.isObjectUrl && page.src.startsWith('blob:')) {
    URL.revokeObjectURL(page.src);
  }
}
