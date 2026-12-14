import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import ffmpegPath from "ffmpeg-static";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const AUDIO_EXTENSIONS = new Set([".mp3", ".m4a", ".ogg", ".wav"]);

const FEATURED_GALLERY_CODES = {
  hero: "05757",
  og: "05777", // Ảnh ngang 3504x2336 tối ưu khung chia sẻ OG 1200x630 (Zalo/Messenger/FB)
  groom: "06574",
  bride: "06391",
};

const projectRoot = process.cwd();
const publicDir = path.join(projectRoot, "public");
const optimizedRoot = path.join(publicDir, "optimized");
const optimizedImagesDir = path.join(optimizedRoot, "images");
const optimizedAudioDir = path.join(optimizedRoot, "audio");

fs.mkdirSync(optimizedImagesDir, { recursive: true });
fs.mkdirSync(optimizedAudioDir, { recursive: true });

const keepOptimizedFiles = new Set();

function readSortedFiles(dirPath, allowedExtensions) {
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
      .sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
      );
  } catch {
    return [];
  }
}

function fileHash(fullPath, extraSalt = "") {
  const stat = fs.statSync(fullPath);
  const hash = crypto.createHash("md5");
  hash.update(`${stat.size}:${Math.floor(stat.mtimeMs)}:${extraSalt}`);
  return hash.digest("hex").slice(0, 10);
}

function safeSlug(filename) {
  const base = path.parse(filename).name;
  const ascii = base
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return ascii.slice(0, 36) || "media";
}

function formatMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function optimizeImage({
  sourcePath,
  prefix,
  maxWidth = 1440,
  maxHeight = 1440,
  quality = 80,
}) {
  const originalSize = fs.statSync(sourcePath).size;
  const hash = fileHash(sourcePath, `${maxWidth}x${maxHeight}:q${quality}:webp`);
  const outName = `${prefix}-${safeSlug(path.basename(sourcePath))}-${hash}.webp`;
  const outPath = path.join(optimizedImagesDir, outName);

  keepOptimizedFiles.add(outPath);

  if (!fs.existsSync(outPath)) {
    await sharp(sourcePath)
      .rotate()
      .resize({
        width: maxWidth,
        height: maxHeight,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality, effort: 4 })
      .toFile(outPath);
  }

  const outMeta = await sharp(outPath).metadata();
  const optimizedSize = fs.statSync(outPath).size;
  return {
    url: `/optimized/images/${outName}`,
    width: outMeta.width ?? 800,
    height: outMeta.height ?? 1000,
    originalSize,
    optimizedSize,
  };
}

async function generateOgJpeg(sourcePath) {
  const meta = await sharp(sourcePath).metadata();
  const isLandscape = (meta.width ?? 0) >= (meta.height ?? 0);
  // Với ảnh ngang 05777, căn lên nhẹ (attention/top-center) giúp giữ trọn khuôn mặt & bàn tay vẫy chào
  const position = isLandscape ? "attention" : "north";
  const hash = fileHash(sourcePath, `og-1200x630-q85-${position}`);
  const outName = `og-cover-${hash}.jpg`;
  const outPath = path.join(optimizedImagesDir, outName);

  keepOptimizedFiles.add(outPath);

  if (!fs.existsSync(outPath)) {
    await sharp(sourcePath)
      .rotate()
      .resize({
        width: 1200,
        height: 630,
        fit: "cover",
        position,
      })
      .jpeg({ quality: 85, mozjpeg: true })
      .toFile(outPath);
  }

  return `/optimized/images/${outName}`;
}

function optimizeAudio(sourcePath, filename) {
  const originalSize = fs.statSync(sourcePath).size;
  const fallbackUrl = `/audio/${encodeURIComponent(filename)}`;

  if (!ffmpegPath || !fs.existsSync(ffmpegPath)) {
    return { url: fallbackUrl, originalSize, optimizedSize: originalSize };
  }

  const hash = fileHash(sourcePath, "mp3-128k-44100");
  const outName = `bgm-${safeSlug(filename)}-${hash}.mp3`;
  const outPath = path.join(optimizedAudioDir, outName);

  keepOptimizedFiles.add(outPath);

  if (!fs.existsSync(outPath)) {
    try {
      execFileSync(
        ffmpegPath,
        [
          "-y",
          "-i",
          sourcePath,
          "-vn",
          "-ar",
          "44100",
          "-ac",
          "2",
          "-b:a",
          "128k",
          "-map_metadata",
          "-1",
          outPath,
        ],
        { stdio: "ignore" }
      );
    } catch {
      if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
      return { url: fallbackUrl, originalSize, optimizedSize: originalSize };
    }
  }

  const optimizedSize = fs.statSync(outPath).size;
  if (optimizedSize >= originalSize) {
    keepOptimizedFiles.delete(outPath);
    if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
    return { url: fallbackUrl, originalSize, optimizedSize: originalSize };
  }

  return {
    url: `/optimized/audio/${outName}`,
    originalSize,
    optimizedSize,
  };
}

function cleanupStaleFiles(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const full = path.join(dirPath, entry.name);
    if (!keepOptimizedFiles.has(full)) {
      fs.unlinkSync(full);
    }
  }
}

function findByPrefix(files, prefix) {
  const lower = prefix.toLowerCase();
  return files.find((name) => name.toLowerCase().startsWith(lower)) ?? null;
}

function findGalleryByCode(gallery, code) {
  const lower = code.toLowerCase();
  return gallery.find((item) => item.filename.toLowerCase().includes(lower)) ?? null;
}

async function main() {
  let totalImgOrig = 0;
  let totalImgOpt = 0;
  let totalThumbOpt = 0;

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

  // 1. Optimize Gallery Photos: Full Lightbox (1440px WebP) + Fast Mobile Thumbnail (640px WebP)
  const gallery = [];
  for (let i = 0; i < galleryFiles.length; i += 1) {
    const filename = galleryFiles[i];
    const sourcePath = path.join(galleryDir, filename);
    const fullRes = await optimizeImage({
      sourcePath,
      prefix: `g${String(i + 1).padStart(2, "0")}`,
      maxWidth: 1440,
      maxHeight: 1440,
      quality: 81,
    });
    const thumbRes = await optimizeImage({
      sourcePath,
      prefix: `t${String(i + 1).padStart(2, "0")}`,
      maxWidth: 640,
      maxHeight: 800,
      quality: 76,
    });
    totalImgOrig += fullRes.originalSize;
    totalImgOpt += fullRes.optimizedSize;
    totalThumbOpt += thumbRes.optimizedSize;
    gallery.push({
      src: fullRes.url,
      thumbSrc: thumbRes.url,
      width: thumbRes.width,
      height: thumbRes.height,
      filename,
      sourcePath,
      alt: `Ảnh cưới Văn Sơn & Lan Hương #${i + 1}`,
    });
  }

  // 2. Optimize Dedicated Hero / Story / QR Photos (if present)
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

  // Quét & tự nén toàn bộ ảnh kỷ niệm trong public/images/story/ (và tái dùng ảnh gallery nếu Story tham chiếu tới)
  const normalizeKey = (v) => v.normalize("NFC").toLowerCase();
  const storyImageMap = {};

  for (const item of gallery) {
    storyImageMap[normalizeKey(`/images/gallery/${item.filename}`)] = {
      src: item.src,
      thumbSrc: item.thumbSrc,
      width: item.width,
      height: item.height,
    };
  }

  const dedicatedStoryPhotos = [];
  for (let i = 0; i < storyFiles.length; i += 1) {
    const filename = storyFiles[i];
    const sourcePath = path.join(storyDir, filename);
    const fullRes = await optimizeImage({
      sourcePath,
      prefix: `s${String(i + 1).padStart(2, "0")}`,
      maxWidth: 1440,
      maxHeight: 1440,
      quality: 82,
    });
    const thumbRes = await optimizeImage({
      sourcePath,
      prefix: `st${String(i + 1).padStart(2, "0")}`,
      maxWidth: 640,
      maxHeight: 800,
      quality: 78,
    });
    totalImgOrig += fullRes.originalSize;
    totalImgOpt += fullRes.optimizedSize;
    totalThumbOpt += thumbRes.optimizedSize;
    dedicatedStoryPhotos.push(thumbRes.url);

    const asset = {
      src: fullRes.url,
      thumbSrc: thumbRes.url,
      width: thumbRes.width,
      height: thumbRes.height,
    };
    storyImageMap[normalizeKey(`/images/story/${filename}`)] = asset;
    storyImageMap[normalizeKey(path.parse(filename).name)] = asset;
  }

  const groomQrFile = findByPrefix(qrFiles, "groom");
  const brideQrFile = findByPrefix(qrFiles, "bride");

  let groomQrUrl = null;
  if (groomQrFile) {
    const res = await optimizeImage({
      sourcePath: path.join(qrDir, groomQrFile),
      prefix: "qr-groom",
      maxWidth: 800,
      maxHeight: 1100,
      quality: 92,
    });
    totalImgOrig += res.originalSize;
    totalImgOpt += res.optimizedSize;
    groomQrUrl = res.url;
  }

  let brideQrUrl = null;
  if (brideQrFile) {
    const res = await optimizeImage({
      sourcePath: path.join(qrDir, brideQrFile),
      prefix: "qr-bride",
      maxWidth: 800,
      maxHeight: 1100,
      quality: 92,
    });
    totalImgOrig += res.originalSize;
    totalImgOpt += res.optimizedSize;
    brideQrUrl = res.url;
  }

  const heroFromGallery = findGalleryByCode(gallery, FEATURED_GALLERY_CODES.hero);
  const ogFromGallery = findGalleryByCode(gallery, FEATURED_GALLERY_CODES.og);
  const groomFromGallery = findGalleryByCode(gallery, FEATURED_GALLERY_CODES.groom);
  const brideFromGallery = findGalleryByCode(gallery, FEATURED_GALLERY_CODES.bride);

  const excludedCodes = [
    FEATURED_GALLERY_CODES.hero,
    FEATURED_GALLERY_CODES.groom,
    FEATURED_GALLERY_CODES.bride,
  ].map((c) => c.toLowerCase());
  const couplePhotos = gallery.filter(
    (item) =>
      !excludedCodes.some((code) => item.filename.toLowerCase().includes(code))
  );

  // Dùng bản thumbSrc (640px) sắc nét & siêu nhẹ cho Story & Couple portraits
  const pickStoryFromCouple = () => {
    const pool = couplePhotos.length >= 4 ? couplePhotos : gallery;
    if (pool.length === 0) return [];
    const indices = [0, 5, 10, 15].map((i) => Math.min(i, pool.length - 1));
    return Array.from(new Set(indices)).map((idx) => pool[idx].thumbSrc);
  };

  let resolvedHeroCover =
    heroFromGallery?.thumbSrc ?? couplePhotos[0]?.thumbSrc ?? gallery[0]?.thumbSrc ?? null;
  let ogSourcePath =
    ogFromGallery?.sourcePath ??
    heroFromGallery?.sourcePath ??
    couplePhotos[0]?.sourcePath ??
    gallery[0]?.sourcePath ??
    null;

  // Tạo riêng bản 960px sắc nét cho Hero Cover nếu lấy từ gallery để load cực nhanh trên 4G mà vẫn nét trên Retina
  if (coverFile) {
    const coverPath = path.join(heroDir, coverFile);
    const res = await optimizeImage({
      sourcePath: coverPath,
      prefix: "hero-cover",
      maxWidth: 960,
      maxHeight: 1280,
      quality: 84,
    });
    totalImgOrig += res.originalSize;
    totalImgOpt += res.optimizedSize;
    resolvedHeroCover = res.url;
    if (!ogFromGallery) {
      ogSourcePath = coverPath;
    }
  } else if (heroFromGallery?.sourcePath) {
    const res = await optimizeImage({
      sourcePath: heroFromGallery.sourcePath,
      prefix: "hero-cover",
      maxWidth: 960,
      maxHeight: 1280,
      quality: 84,
    });
    resolvedHeroCover = res.url;
  }

  let resolvedGroomPhoto = groomFromGallery?.thumbSrc ?? gallery[0]?.thumbSrc ?? null;
  if (groomHeroFile) {
    const res = await optimizeImage({
      sourcePath: path.join(heroDir, groomHeroFile),
      prefix: "hero-groom",
      maxWidth: 640,
      maxHeight: 800,
      quality: 82,
    });
    totalImgOrig += res.originalSize;
    totalImgOpt += res.optimizedSize;
    resolvedGroomPhoto = res.url;
  }

  let resolvedBridePhoto = brideFromGallery?.thumbSrc ?? gallery[0]?.thumbSrc ?? null;
  if (brideHeroFile) {
    const res = await optimizeImage({
      sourcePath: path.join(heroDir, brideHeroFile),
      prefix: "hero-bride",
      maxWidth: 640,
      maxHeight: 800,
      quality: 82,
    });
    totalImgOrig += res.originalSize;
    totalImgOpt += res.optimizedSize;
    resolvedBridePhoto = res.url;
  }

  if (ogFile) {
    ogSourcePath = path.join(heroDir, ogFile);
  }

  const resolvedOgCover = ogSourcePath
    ? await generateOgJpeg(ogSourcePath)
    : resolvedHeroCover;

  // 3. Optimize Background Audio (128kbps MP3)
  let audioUrl = null;
  let audioSummary = "none";
  if (audioFiles[0]) {
    const audioRes = optimizeAudio(
      path.join(audioDir, audioFiles[0]),
      audioFiles[0]
    );
    audioUrl = audioRes.url;
    audioSummary = `${formatMB(audioRes.originalSize)} -> ${formatMB(
      audioRes.optimizedSize
    )}`;
  }

  cleanupStaleFiles(optimizedImagesDir);
  cleanupStaleFiles(optimizedAudioDir);

  const manifest = {
    gallery: gallery.map(({ src, thumbSrc, width, height, filename, alt }) => ({
      src,
      thumbSrc,
      width,
      height,
      filename,
      alt,
    })),
    heroCover: resolvedHeroCover,
    groomPhoto: resolvedGroomPhoto,
    bridePhoto: resolvedBridePhoto,
    ogCover: resolvedOgCover,
    storyPhotos:
      dedicatedStoryPhotos.length > 0
        ? dedicatedStoryPhotos
        : pickStoryFromCouple(),
    storyImageMap,
    groomQr: groomQrUrl,
    brideQr: brideQrUrl,
    audioTrack: audioUrl,
  };

  const outDir = path.join(projectRoot, "src", "generated");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, "media-manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
    "utf8"
  );

  console.log(
    `[media-optimize] Gallery full: ${formatMB(totalImgOrig)} -> ${formatMB(
      totalImgOpt
    )} | Mobile thumbs (20): ${formatMB(totalThumbOpt)} | Audio: ${audioSummary} | OG: ${
      resolvedOgCover || "none"
    }`
  );
}

main().catch((err) => {
  console.error("[media-optimize] Failed:", err);
  process.exit(1);
});
