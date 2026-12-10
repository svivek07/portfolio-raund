import {PortfolioData} from '../types/portfolio';

const DB_NAME = 'raund_portfolio_studio_db';
const STORE_NAME = 'portfolio_state';
// Permanent stable keys anchored to the user's locked master snapshot (v5).
const RECORD_KEY = 'active_portfolio_raund_v8';
const LOCAL_FALLBACK_KEY = 'raund_portfolio_fallback_v8';
const LEGACY_KEYS: string[] = [];

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, 2);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readIdbKey(
  db: IDBDatabase,
  key: string
): Promise<PortfolioData | null> {
  return await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(key);
    req.onsuccess = () => resolve((req.result as PortfolioData) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function loadPortfolioState(): Promise<PortfolioData | null> {
  try {
    const db = await openDatabase();
    const current = await readIdbKey(db, RECORD_KEY);
    if (current) return current;
    // Migrate gracefully if user had edits in a previous key
    for (const legacyKey of LEGACY_KEYS) {
      const legacy = await readIdbKey(db, legacyKey);
      if (legacy) return legacy;
    }
  } catch {
    // Fall through to localStorage
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_FALLBACK_KEY);
    if (raw) return JSON.parse(raw) as PortfolioData;
  } catch {
    // Ignore localStorage failure
  }
  return null;
}

export function mergePortfolioWithDefaults(
  saved: PortfolioData,
  defaults: PortfolioData
): PortfolioData {
  // Preserve every user edit to studio copy, metrics, services, pricing, order, sizes, and images.
  const savedTestimonials = saved.studio.testimonials || [];
  const savedTestimonialIds = new Set(savedTestimonials.map((t) => t.id));
  const missingTestimonials = (defaults.studio.testimonials || []).filter(
    (t) => !savedTestimonialIds.has(t.id)
  );

  const mergedStudio = {
    ...defaults.studio,
    ...saved.studio,
    ...(saved.studio.instagramHandle === '@logo_desin.r'
      ? {
          instagramHandle: defaults.studio.instagramHandle,
          instagramUrl: defaults.studio.instagramUrl,
        }
      : {}),
    ...(saved.studio.founderPhotoUrl ===
    '/src/assets/raund/locked/studio_founderPhotoUrl.jpg'
      ? {
          founderPhotoUrl: defaults.studio.founderPhotoUrl,
        }
      : {}),
    metrics: (saved.studio.metrics || defaults.studio.metrics).map((m) =>
      m.id === 'm-1' && (m.value === '22+' || m.value === '15')
        ? {...m, value: '15+'}
        : m
    ),
    testimonials: [...savedTestimonials, ...missingTestimonials],
  };

  const defaultMap = new Map(defaults.projects.map((p) => [p.id, p]));

  // Preserve exact user ordering, alignment, sizes, and edits; only sync a project's case study content when its contentRevision explicitly increments.
  const mergedExisting = saved.projects.map((savedProj) => {
    const defProj = defaultMap.get(savedProj.id);
    if (
      defProj &&
      (defProj.contentRevision ?? 1) > (savedProj.contentRevision ?? 1)
    ) {
      const hasCustomUploadedCover =
        typeof savedProj.coverImage === 'string' &&
        savedProj.coverImage.startsWith('data:');
      return {
        ...savedProj,
        summary: defProj.summary,
        overview: defProj.overview,
        deliverables: defProj.deliverables,
        credits: defProj.credits,
        purchaseLinks: defProj.purchaseLinks,
        paletteSwatches: defProj.paletteSwatches,
        blocks: defProj.blocks,
        coverImage: hasCustomUploadedCover
          ? savedProj.coverImage
          : defProj.coverImage,
        contentRevision: defProj.contentRevision,
      };
    }
    return savedProj;
  });

  const savedIds = new Set(saved.projects.map((p) => p.id));
  const missingDefaults = defaults.projects.filter((p) => !savedIds.has(p.id));

  return {
    studio: mergedStudio,
    projects: [...mergedExisting, ...missingDefaults],
  };
}

export async function savePortfolioState(data: PortfolioData): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(data, RECORD_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Fall through to localStorage
  }
  try {
    window.localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(data));
  } catch {
    // Large base64 uploads live in IndexedDB; ignore localStorage quota overflow.
  }
}

export async function clearPortfolioState(): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const k of [RECORD_KEY, ...LEGACY_KEYS]) {
        store.delete(k);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore IDB failure
  }
  try {
    window.localStorage.removeItem(LOCAL_FALLBACK_KEY);
  } catch {
    // Ignore localStorage failure
  }
}

export function readImageFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.onload = () => {
      const rawUrl = reader.result as string;
      if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
        resolve(rawUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 1800;
        let {width, height} = img;
        if (width <= maxDim && height <= maxDim && file.size < 1_400_000) {
          resolve(rawUrl);
          return;
        }
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outputMime =
          file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputMime, 0.88));
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function exportPortfolioJson(data: PortfolioData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${(data.studio.brandName || 'raund').toLowerCase()}-portfolio.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
