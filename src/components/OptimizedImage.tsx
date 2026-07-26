import React, { useState, useEffect } from 'react';
import { getOptimizedImageUrl, preloadCriticalImage } from '../utils/imageOptimizer.js';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  quality?: number;
  format?: 'webp' | 'jpeg' | 'png';
  lazy?: boolean;
  responsive?: boolean;
  sizes?: string;
  className?: string;
  onLoad?: () => void;
  onError?: (error: Error) => void;
  priority?: boolean; // High priority = preload instead of lazy
}

/**
 * OptimizedImage Component
 * Automatically handles WebP conversion, lazy loading, and responsive images
 * Features:
 * - Automatic WebP/JPEG fallback
 * - Native lazy loading
 * - Responsive srcset generation
 * - Image preloading for critical images
 * - Error handling with fallback
 */
export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  width,
  height,
  quality = 80,
  format = 'webp',
  lazy = true,
  responsive = true,
  sizes,
  className = '',
  onLoad,
  onError,
  priority = false,
}) => {
  const [imageSrc, setImageSrc] = useState<string>(src);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Preload critical images
  useEffect(() => {
    if (priority && typeof window !== 'undefined') {
      const webpSrc = getOptimizedImageUrl(src, { quality, format: 'webp' });
      preloadCriticalImage(webpSrc, 'webp');
    }
  }, [priority, src, quality]);

  // Generate optimized source
  const webpSrc = getOptimizedImageUrl(src, { quality, format: 'webp' });
  const jpegSrc = getOptimizedImageUrl(src, { quality, format: 'jpeg' });

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = (err: any) => {
    const error = new Error(`Failed to load image: ${src}`);
    setError(error);
    onError?.(error);
    console.error('Image load error:', error, src);
  };

  const dimensionAttrs = {
    ...(width && { width }),
    ...(height && { height }),
  };

  return (
    <picture>
      {/* WebP source for modern browsers */}
      <source
        srcSet={webpSrc}
        type="image/webp"
        {...(sizes && { sizes })}
      />

      {/* JPEG fallback */}
      <source
        srcSet={jpegSrc}
        type="image/jpeg"
        {...(sizes && { sizes })}
      />

      {/* Image element with lazy loading */}
      <img
        src={jpegSrc}
        alt={alt}
        loading={lazy && !priority ? 'lazy' : 'eager'}
        decoding="async"
        className={`
          ${className}
          ${isLoaded ? 'opacity-100' : 'opacity-0'}
          transition-opacity duration-300
        `}
        onLoad={handleLoad}
        onError={handleError}
        {...dimensionAttrs}
      />

      {/* Error fallback placeholder */}
      {error && (
        <div
          className={`
            inline-flex items-center justify-center
            bg-gray-200 text-gray-500 text-sm
            ${className}
          `}
          {...dimensionAttrs}
          role="img"
          aria-label={alt}
        >
          <span>Image failed to load</span>
        </div>
      )}
    </picture>
  );
};

export default OptimizedImage;
