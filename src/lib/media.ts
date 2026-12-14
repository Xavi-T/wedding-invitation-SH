import fs from "node:fs";
import path from "node:path";
import generatedManifest from "@/generated/media-manifest.json";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const AUDIO_EXTENSIONS = new Set([".mp3", ".m4a", ".ogg", ".wav"]);

/**
 * Mã ảnh được chỉ định trong thư mục public/images/gallery/
 * (sẽ tự dùng nếu chưa có ảnh riêng trong public/images/hero/)
 */
const FEATURED_GALLERY_CODES = {
  hero: "05757",
  og: "05777",
  groom: "06574",
  bride: "06391",
} as const;

export interface GalleryPhoto {
  src: string;
  thumbSrc?: string;
  width?: number;
  height?: number;
  filename: string;
  alt: string;
}

export interface StoryMediaAsset {
  src: string;
  thumbSrc: string;
  width: number;
  height: number;
}

export interface MediaManifest {
  gallery: GalleryPhoto[];
  heroCover: string | null;
  groomPhoto: string | null;
  bridePhoto: string | null;
  ogCover: string | null;
  storyPhotos: string[];
  storyImageMap?: Record<string, StoryMediaAsset>;
  groomQr: string | null;
  brideQr: string | null;
  audioTrack: string | null;
}

function readSortedFiles(dirPath: string, allowedExtensions: Set<string>): string[] {
  try {
    if (!fs.existsSync(dirPath)) return [];
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    return entries
      .filter((entry) => {
        if (!entry.isFile()) return false;
        const ext = path.extname(entry.name).toLowerCase();
        return allowedExtensions.has(ext);
      })
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
  } catch {
    return [];
  }
}

function findByPrefix(files: string[], prefix: string): string | null {
  const lower = prefix.toLowerCase();
  const found = files.find((name) => name.toLowerCase().startsWith(lower));
  return found ?? null;
}

function findGalleryByCode(gallery: GalleryPhoto[], code: string): GalleryPhoto | null {
  const lower = code.toLowerCase();
  return gallery.find((item) => item.filename.toLowerCase().includes(lower)) ?? null;
}

function normalizeMediaKey(value: string): string {
  return value.normalize("NFC").toLowerCase();
}

function resolveStoryMapInDir(publicDir: string): Record<string, StoryMediaAsset> {
  const result: Record<string, StoryMediaAsset> = {};
  const searchDirs = [
    { abs: path.join(publicDir, "images", "story"), urlPrefix: "/images/story" },
    { abs: path.join(publicDir, "images", "gallery"), urlPrefix: "/images/gallery" },
    { abs: path.join(publicDir, "images"), urlPrefix: "/images" },
  ];

  for (const dir of searchDirs) {
    const files = readSortedFiles(dir.abs, IMAGE_EXTENSIONS);
    for (const file of files) {
      const url = `${dir.urlPrefix}/${encodeURIComponent(file)}`;
      const asset: StoryMediaAsset = {
        src: url,
        thumbSrc: url,
        width: 800,
        height: 1000,
      };
      result[normalizeMediaKey(`${dir.urlPrefix}/${file}`)] = asset;
    }
  }
  return result;
}

export function getMediaManifest(): MediaManifest {
  // Dùng manifest đã nén tối ưu (WebP + OG JPEG 1200x630 + MP3 128kbps)
  // được sinh tự động lúc `predev` và `prebuild` (cả local lẫn Vercel).
  if (process.env.NODE_ENV === "production") {
    return generatedManifest as MediaManifest;
  }

  try {
    const manifestPath = path.join(
      process.cwd(),
      "src",
      "generated",
      "media-manifest.json"
    );
    if (fs.existsSync(manifestPath)) {
      const parsed = JSON.parse(
        fs.readFileSync(manifestPath, "utf8")
      ) as MediaManifest;
      if (parsed && Array.isArray(parsed.gallery)) {
        return parsed;
      }
    }
  } catch {
    // Fallback sang quét trực tiếp public/ nếu manifest chưa tồn tại
  }

  const publicDir = path.join(process.cwd(), "public");

  const galleryDir = path.join(publicDir, "images", "gallery");
  const heroDir = path.join(publicDir, "images", "hero");
  const storyDir = path.join(publicDir, "images", "story");
  const qrDir = path.join(publicDir, "images", "qr");
  const audioDir = path.join(publicDir, "audio");

  const galleryFiles = readSortedFiles(galleryDir, IMAGE_EXTENSIONS);
  const heroFiles = readSortedFiles(heroDir, IMAGE_EXTENSIONS);
  const storyFiles = readSortedFiles(storyDir, IMAGE_EXTENSIONS);
  const qrFiles = readSortedFiles(qrDir, IMAGE_EXTENSIONS);
  const audioFiles = readSortedFiles(audioDir, AUDIO_EXTENSIONS);

  const coverFile =
    findByPrefix(heroFiles, "cover") ??
    heroFiles.find(
      (f) =>
        !f.toLowerCase().startsWith("groom") &&
        !f.toLowerCase().startsWith("bride") &&
        !f.toLowerCase().startsWith("og-")
    ) ??
    null;

  const groomHeroFile = findByPrefix(heroFiles, "groom");
  const brideHeroFile = findByPrefix(heroFiles, "bride");
  const ogFile = findByPrefix(heroFiles, "og-");

  const groomQrFile = findByPrefix(qrFiles, "groom");
  const brideQrFile = findByPrefix(qrFiles, "bride");

  const gallery: GalleryPhoto[] = galleryFiles.map((filename, index) => ({
    src: `/images/gallery/${encodeURIComponent(filename)}`,
    filename,
    alt: `Ảnh cưới Văn Sơn & Lan Hương #${index + 1}`,
  }));

  const dedicatedStoryPhotos = storyFiles.map(
    (filename) => `/images/story/${encodeURIComponent(filename)}`
  );

  const heroFromGallery = findGalleryByCode(
    gallery,
    FEATURED_GALLERY_CODES.hero
  );
  const ogFromGallery = findGalleryByCode(
    gallery,
    FEATURED_GALLERY_CODES.og
  );
  const groomFromGallery = findGalleryByCode(
    gallery,
    FEATURED_GALLERY_CODES.groom
  );
  const brideFromGallery = findGalleryByCode(
    gallery,
    FEATURED_GALLERY_CODES.bride
  );

  // Lọc ra danh sách ảnh chung (loại bỏ ảnh riêng chú rể, ảnh riêng cô dâu và ảnh bìa hero để tránh trùng lặp trong Story)
  const excludedCodes = [
    FEATURED_GALLERY_CODES.hero,
    FEATURED_GALLERY_CODES.groom,
    FEATURED_GALLERY_CODES.bride,
  ].map((c) => c.toLowerCase());
  const couplePhotos = gallery.filter(
    (item) =>
      !excludedCodes.some((code) => item.filename.toLowerCase().includes(code))
  );

  // Tự động chọn 4 ảnh chung trải đều cho 4 mốc Câu chuyện tình yêu nếu public/images/story/ chưa có ảnh riêng
  const pickStoryFromCouple = (): string[] => {
    const pool = couplePhotos.length >= 4 ? couplePhotos : gallery;
    if (pool.length === 0) return [];
    const indices = [0, 5, 10, 15].map((i) => Math.min(i, pool.length - 1));
    const unique = Array.from(new Set(indices));
    return unique.map((idx) => pool[idx].src);
  };

  const resolvedStoryPhotos =
    dedicatedStoryPhotos.length > 0
      ? dedicatedStoryPhotos
      : pickStoryFromCouple();

  const resolvedHeroCover = coverFile
    ? `/images/hero/${encodeURIComponent(coverFile)}`
    : heroFromGallery?.src ?? couplePhotos[0]?.src ?? gallery[0]?.src ?? null;

  const resolvedGroomPhoto = groomHeroFile
    ? `/images/hero/${encodeURIComponent(groomHeroFile)}`
    : groomFromGallery?.src ?? gallery[0]?.src ?? null;

  const resolvedBridePhoto = brideHeroFile
    ? `/images/hero/${encodeURIComponent(brideHeroFile)}`
    : brideFromGallery?.src ?? gallery[0]?.src ?? null;

  const resolvedOgCover = ogFile
    ? `/images/hero/${encodeURIComponent(ogFile)}`
    : ogFromGallery?.src ?? resolvedHeroCover;

  return {
    gallery,
    heroCover: resolvedHeroCover,
    groomPhoto: resolvedGroomPhoto,
    bridePhoto: resolvedBridePhoto,
    ogCover: resolvedOgCover,
    storyPhotos: resolvedStoryPhotos,
    storyImageMap: resolveStoryMapInDir(publicDir),
    groomQr: groomQrFile
      ? `/images/qr/${encodeURIComponent(groomQrFile)}`
      : null,
    brideQr: brideQrFile
      ? `/images/qr/${encodeURIComponent(brideQrFile)}`
      : null,
    audioTrack: audioFiles[0]
      ? `/audio/${encodeURIComponent(audioFiles[0])}`
      : null,
  };
}
