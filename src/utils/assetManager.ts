/**
 * Asset Management Utility
 * Centralized asset path management with optimization hints
 */

export interface Asset {
  name: string;
  path: string;
  type: 'image' | 'font' | 'icon' | 'video';
  optimize: boolean;
  preload?: boolean;
  priority?: 'high' | 'medium' | 'low';
  formats?: string[];
}

/**
 * Central asset registry
 */
const ASSETS: Record<string, Asset> = {
  // Logos
  vivai_logo: {
    name: 'VIVAI Logo',
    path: '/assets/logos/vivai-logo.svg',
    type: 'image',
    optimize: false,
    preload: true,
    priority: 'high',
  },
  vivai_logo_dark: {
    name: 'VIVAI Logo Dark',
    path: '/assets/logos/vivai-logo-dark.svg',
    type: 'image',
    optimize: false,
    preload: false,
    priority: 'medium',
  },

  // Hero Images
  hero_interview: {
    name: 'Hero Interview',
    path: '/assets/images/hero-interview.jpg',
    type: 'image',
    optimize: true,
    preload: true,
    priority: 'high',
    formats: ['webp', 'jpeg'],
  },
  hero_dashboard: {
    name: 'Hero Dashboard',
    path: '/assets/images/hero-dashboard.jpg',
    type: 'image',
    optimize: true,
    preload: false,
    priority: 'medium',
    formats: ['webp', 'jpeg'],
  },

  // Avatar Placeholders
  avatar_default: {
    name: 'Default Avatar',
    path: '/assets/images/avatar-default.png',
    type: 'image',
    optimize: true,
    preload: false,
    priority: 'low',
    formats: ['webp', 'png'],
  },

  // Feature Icons
  feature_resume: {
    name: 'Resume Feature',
    path: '/assets/icons/resume.svg',
    type: 'icon',
    optimize: false,
    preload: false,
    priority: 'low',
  },
  feature_interview: {
    name: 'Interview Feature',
    path: '/assets/icons/interview.svg',
    type: 'icon',
    optimize: false,
    preload: false,
    priority: 'low',
  },

  // Fonts
  sora_font: {
    name: 'Sora Font',
    path: '/assets/fonts/sora.woff2',
    type: 'font',
    optimize: false,
    preload: true,
    priority: 'high',
  },
  inter_font: {
    name: 'Inter Font',
    path: '/assets/fonts/inter.woff2',
    type: 'font',
    optimize: false,
    preload: true,
    priority: 'high',
  },
};

/**
 * Get asset by key
 */
export function getAsset(key: string): Asset | undefined {
  return ASSETS[key];
}

/**
 * Get all assets of a specific type
 */
export function getAssetsByType(type: Asset['type']): Asset[] {
  return Object.values(ASSETS).filter((asset) => asset.type === type);
}

/**
 * Get high-priority assets for preloading
 */
export function getHighPriorityAssets(): Asset[] {
  return Object.values(ASSETS).filter(
    (asset) => asset.preload && asset.priority === 'high'
  );
}

/**
 * Generate preload link for asset
 */
export function generatePreloadLink(asset: Asset): string {
  if (asset.type === 'font') {
    return `<link rel="preload" href="${asset.path}" as="font" type="font/woff2" crossorigin>`;
  }

  if (asset.type === 'image') {
    const format = asset.formats?.[0] || 'jpeg';
    return `<link rel="preload" href="${asset.path}" as="image" type="image/${format}">`;
  }

  return `<link rel="preload" href="${asset.path}">`;
}

/**
 * Generate all preload links for head
 */
export function generateAllPreloadLinks(): string {
  return getHighPriorityAssets().map(generatePreloadLink).join('\n');
}

/**
 * Get optimized image path with CDN parameters
 */
export function getOptimizedAssetPath(
  assetKey: string,
  options?: {
    quality?: number;
    width?: number;
    format?: 'webp' | 'jpeg' | 'png';
  }
): string {
  const asset = getAsset(assetKey);
  if (!asset || !asset.optimize) {
    return asset?.path || '';
  }

  const params = new URLSearchParams({
    q: (options?.quality || 80).toString(),
    ...(options?.width && { w: options.width.toString() }),
    ...(options?.format && { f: options.format }),
  });

  return `${asset.path}?${params.toString()}`;
}

/**
 * Asset preload manager
 */
export class AssetPreloader {
  private preloadedAssets: Set<string> = new Set();

  /**
   * Preload asset by key
   */
  preload(assetKey: string): void {
    if (this.preloadedAssets.has(assetKey)) return;

    const asset = getAsset(assetKey);
    if (!asset) {
      console.warn(`Asset not found: ${assetKey}`);
      return;
    }

    if (typeof document === 'undefined') return;

    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = asset.path;

    if (asset.type === 'font') {
      link.as = 'font';
      link.type = 'font/woff2';
      link.crossOrigin = 'anonymous';
    } else if (asset.type === 'image') {
      link.as = 'image';
      const format = asset.formats?.[0] || 'jpeg';
      link.type = `image/${format}`;
    }

    document.head.appendChild(link);
    this.preloadedAssets.add(assetKey);
  }

  /**
   * Preload multiple assets
   */
  preloadMultiple(assetKeys: string[]): void {
    assetKeys.forEach((key) => this.preload(key));
  }

  /**
   * Prefetch asset by key
   */
  prefetch(assetKey: string): void {
    const asset = getAsset(assetKey);
    if (!asset || typeof document === 'undefined') return;

    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = asset.path;
    document.head.appendChild(link);
  }

  /**
   * Get preloaded assets
   */
  getPreloadedAssets(): string[] {
    return Array.from(this.preloadedAssets);
  }

  /**
   * Clear preloaded assets
   */
  clear(): void {
    this.preloadedAssets.clear();
  }
}

/**
 * Singleton instance
 */
export const assetPreloader = new AssetPreloader();

export default {
  getAsset,
  getAssetsByType,
  getHighPriorityAssets,
  generatePreloadLink,
  generateAllPreloadLinks,
  getOptimizedAssetPath,
  assetPreloader,
};
