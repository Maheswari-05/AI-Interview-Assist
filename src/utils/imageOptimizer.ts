/**
 * Image Optimization Utility
 * Handles lazy loading, responsive images, format conversion (WebP), and compression
 */

export interface OptimizedImageConfig {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  quality?: number; // 0-100, default 80
  format?: 'webp' | 'jpeg' | 'png'; // default 'webp'
  lazy?: boolean; // default true
  responsive?: boolean; // default true
  sizes?: string; // CSS sizes attribute
  className?: string;
}

export interface ImageOptimizationOptions {
  quality?: number;
  maxWidth?: number;
  format?: 'webp' | 'jpeg' | 'png';
}

/**
 * Generate responsive image srcset for different screen sizes
 */
export function generateSrcSet(
  imagePath: string,
  widths: number[] = [320, 640, 1024, 1920],
  format: string = 'webp'
): string {
  return widths
    .map((width) => {
      const extension = format === 'webp' ? 'webp' : 'jpg';
      return `${imagePath}?w=${width}&f=${format} ${width}w`;
    })
    .join(', ');
}

/**
 * Get optimized image URL with compression parameters
 */
export function getOptimizedImageUrl(
  imagePath: string,
  options: ImageOptimizationOptions = {}
): string {
  const { quality = 80, maxWidth = 1920, format = 'webp' } = options;

  const params = new URLSearchParams({
    q: quality.toString(),
    w: maxWidth.toString(),
    f: format,
    auto: 'compress', // auto-compress
  });

  return `${imagePath}?${params.toString()}`;
}

/**
 * Calculate optimal image dimensions for responsive design
 */
export function calculateResponsiveImageDimensions(
  originalWidth: number,
  originalHeight: number,
  maxWidth: number = 1920
): { width: number; height: number } {
  if (originalWidth <= maxWidth) {
    return { width: originalWidth, height: originalHeight };
  }

  const aspectRatio = originalHeight / originalWidth;
  return {
    width: maxWidth,
    height: Math.round(maxWidth * aspectRatio),
  };
}

/**
 * Generate picture element with WebP fallback
 * Usage: Use in React component or vanilla HTML
 */
export function generatePictureHTML(
  imagePath: string,
  alt: string,
  width?: number,
  height?: number,
  quality: number = 80
): string {
  const webpSrc = getOptimizedImageUrl(imagePath, {
    quality,
    format: 'webp',
  });
  const jpegSrc = getOptimizedImageUrl(imagePath, {
    quality,
    format: 'jpeg',
  });

  const dimensionAttrs = `${width ? `width="${width}"` : ''} ${height ? `height="${height}"` : ''}`.trim();

  return `
    <picture>
      <source srcset="${webpSrc}" type="image/webp">
      <source srcset="${jpegSrc}" type="image/jpeg">
      <img src="${jpegSrc}" alt="${alt}" ${dimensionAttrs} loading="lazy">
    </picture>
  `;
}

/**
 * Preload critical images to improve LCP (Largest Contentful Paint)
 */
export function preloadCriticalImage(src: string, format: string = 'webp'): void {
  if (typeof document === 'undefined') return;

  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = src;
  link.type = `image/${format}`;
  document.head.appendChild(link);
}

/**
 * Prefetch non-critical images
 */
export function prefetchImage(src: string): void {
  if (typeof document === 'undefined') return;

  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = src;
  document.head.appendChild(link);
}

/**
 * Convert image to WebP format (client-side simulation)
 * Note: Actual conversion happens on server or CDN
 */
export async function convertImageToWebP(
  imageFile: File,
  quality: number = 80
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Failed to convert image to WebP'));
            }
          },
          'image/webp',
          quality / 100
        );
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = event.target?.result as string;
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(imageFile);
  });
}

/**
 * Compress image by reducing file size
 */
export async function compressImage(
  imageFile: File,
  maxWidth: number = 1920,
  quality: number = 80
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement('canvas');
        
        // Calculate new dimensions
        let { width, height } = calculateResponsiveImageDimensions(
          img.width,
          img.height,
          maxWidth
        );

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Failed to compress image'));
            }
          },
          'image/jpeg',
          quality / 100
        );
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = event.target?.result as string;
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(imageFile);
  });
}

/**
 * Calculate image file size
 */
export function calculateImageFileSize(file: File): {
  size: number;
  sizeKB: number;
  sizeMB: number;
} {
  const size = file.size; // bytes
  const sizeKB = size / 1024;
  const sizeMB = sizeKB / 1024;

  return { size, sizeKB, sizeMB };
}

/**
 * Get image compression recommendations
 */
export function getCompressionRecommendations(
  originalFile: File,
  compressedFile: Blob
): {
  originalSize: number;
  compressedSize: number;
  savings: number;
  savingsPercent: number;
  recommended: boolean;
} {
  const originalSize = originalFile.size;
  const compressedSize = compressedFile.size;
  const savings = originalSize - compressedSize;
  const savingsPercent = (savings / originalSize) * 100;

  return {
    originalSize,
    compressedSize,
    savings,
    savingsPercent,
    recommended: savingsPercent > 15, // Only recommend if >15% savings
  };
}

/**
 * Batch process multiple images
 */
export async function batchCompressImages(
  files: File[],
  maxWidth: number = 1920,
  quality: number = 80
): Promise<{ file: File; compressed: Blob }[]> {
  return Promise.all(
    files.map(async (file) => ({
      file,
      compressed: await compressImage(file, maxWidth, quality),
    }))
  );
}

export default {
  generateSrcSet,
  getOptimizedImageUrl,
  calculateResponsiveImageDimensions,
  generatePictureHTML,
  preloadCriticalImage,
  prefetchImage,
  convertImageToWebP,
  compressImage,
  calculateImageFileSize,
  getCompressionRecommendations,
  batchCompressImages,
};
