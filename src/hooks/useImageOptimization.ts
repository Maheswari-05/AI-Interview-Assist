import { useState, useCallback, useEffect } from 'react';
import {
  compressImage,
  convertImageToWebP,
  calculateImageFileSize,
  getCompressionRecommendations,
} from '../utils/imageOptimizer.js';

export interface UseImageOptimizationState {
  originalFile: File | null;
  originalSize: number;
  compressedFile: Blob | null;
  compressedSize: number;
  webpFile: Blob | null;
  isCompressing: boolean;
  isConverting: boolean;
  error: Error | null;
  compressionPercent: number;
}

export interface UseImageOptimizationOptions {
  maxWidth?: number;
  quality?: number;
  autoCompress?: boolean;
}

/**
 * useImageOptimization Hook
 * Simplifies image compression and format conversion
 */
export function useImageOptimization(
  options: UseImageOptimizationOptions = {}
) {
  const { maxWidth = 1920, quality = 80, autoCompress = true } = options;

  const [state, setState] = useState<UseImageOptimizationState>({
    originalFile: null,
    originalSize: 0,
    compressedFile: null,
    compressedSize: 0,
    webpFile: null,
    isCompressing: false,
    isConverting: false,
    error: null,
    compressionPercent: 0,
  });

  /**
   * Handle file selection and auto-compress
   */
  const handleImageSelect = useCallback(
    async (file: File) => {
      try {
        setState((prev) => ({
          ...prev,
          originalFile: file,
          originalSize: file.size,
          error: null,
        }));

        if (autoCompress) {
          await compressImageFile(file);
        }
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        setState((prev) => ({ ...prev, error: err }));
      }
    },
    [autoCompress]
  );

  /**
   * Compress image
   */
  const compressImageFile = useCallback(
    async (file: File) => {
      try {
        setState((prev) => ({ ...prev, isCompressing: true, error: null }));

        const compressed = await compressImage(file, maxWidth, quality);
        const compressionPercent =
          ((file.size - compressed.size) / file.size) * 100;

        setState((prev) => ({
          ...prev,
          compressedFile: compressed,
          compressedSize: compressed.size,
          compressionPercent,
          isCompressing: false,
        }));

        return compressed;
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        setState((prev) => ({
          ...prev,
          error: err,
          isCompressing: false,
        }));
        throw err;
      }
    },
    [maxWidth, quality]
  );

  /**
   * Convert to WebP
   */
  const convertToWebP = useCallback(async (file: File) => {
    try {
      setState((prev) => ({ ...prev, isConverting: true, error: null }));

      const webp = await convertImageToWebP(file, quality);

      setState((prev) => ({
        ...prev,
        webpFile: webp,
        isConverting: false,
      }));

      return webp;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      setState((prev) => ({
        ...prev,
        error: err,
        isConverting: false,
      }));
      throw err;
    }
  }, [quality]);

  /**
   * Download compressed image
   */
  const downloadCompressed = useCallback(() => {
    if (!state.compressedFile || !state.originalFile) return;

    const url = URL.createObjectURL(state.compressedFile);
    const link = document.createElement('a');
    link.href = url;
    link.download = `compressed-${state.originalFile.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [state.compressedFile, state.originalFile]);

  /**
   * Download WebP version
   */
  const downloadWebP = useCallback(() => {
    if (!state.webpFile || !state.originalFile) return;

    const url = URL.createObjectURL(state.webpFile);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${state.originalFile.name.split('.')[0]}.webp`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [state.webpFile, state.originalFile]);

  /**
   * Get file size info
   */
  const getFileSizeInfo = useCallback(
    (file?: File | Blob) => {
      const targetFile = file || state.compressedFile;
      if (!targetFile) return null;

      if (targetFile instanceof File) {
        return calculateImageFileSize(targetFile);
      }

      // For Blob, calculate size
      const size = targetFile.size;
      return {
        size,
        sizeKB: size / 1024,
        sizeMB: size / (1024 * 1024),
      };
    },
    [state.compressedFile]
  );

  /**
   * Get compression recommendations
   */
  const getRecommendations = useCallback(() => {
    if (!state.originalFile || !state.compressedFile) return null;

    return getCompressionRecommendations(
      state.originalFile,
      state.compressedFile
    );
  }, [state.originalFile, state.compressedFile]);

  /**
   * Reset state
   */
  const reset = useCallback(() => {
    setState({
      originalFile: null,
      originalSize: 0,
      compressedFile: null,
      compressedSize: 0,
      webpFile: null,
      isCompressing: false,
      isConverting: false,
      error: null,
      compressionPercent: 0,
    });
  }, []);

  return {
    ...state,
    handleImageSelect,
    compressImageFile,
    convertToWebP,
    downloadCompressed,
    downloadWebP,
    getFileSizeInfo,
    getRecommendations,
    reset,
  };
}

export default useImageOptimization;
