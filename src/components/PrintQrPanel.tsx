"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Printer,
  QrCode,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { getFamilySlots, type FamilySide } from "@/config/wedding";
import { copyToClipboard } from "@/lib/clipboard";

const DEFAULT_PRODUCTION_URL = "https://vanson-lanhuong.vercel.app";

type QrMode = "nhatrai" | "nhagai" | "dynamic";

interface ColorPreset {
  id: string;
  label: string;
  dark: string;
  light: string;
  transparent?: boolean;
  swatchBg: string;
}

const COLOR_PRESETS: ColorPreset[] = [
  {
    id: "classic-black",
    label: "Đen / Trắng",
    dark: "#000000",
    light: "#FFFFFF",
    swatchBg: "#000000",
  },
  {
    id: "midnight-navy",
    label: "Navy / Trắng",
    dark: "#0E1738",
    light: "#FFFFFF",
    swatchBg: "#0E1738",
  },
  {
    id: "espresso-cream",
    label: "Nâu / Kem",
    dark: "#3F2D2E",
    light: "#FFFDF9",
    swatchBg: "#3F2D2E",
  },
  {
    id: "crimson-cream",
    label: "Đỏ Đô / Kem",
    dark: "#7A1E2C",
    light: "#FFFDF9",
    swatchBg: "#7A1E2C",
  },
  {
    id: "transparent-black",
    label: "Đen (Trong suốt)",
    dark: "#000000",
    light: "#00000000",
    transparent: true,
    swatchBg: "#111111",
  },
  {
    id: "transparent-navy",
    label: "Navy (Trong suốt)",
    dark: "#0E1738",
    light: "#00000000",
    transparent: true,
    swatchBg: "#0E1738",
  },
];

interface PrintQrPanelProps {
  initialUrl?: string | null;
}

export function PrintQrPanel({ initialUrl }: PrintQrPanelProps) {
  const [qrMode, setQrMode] = useState<QrMode>(initialUrl ? "dynamic" : "nhatrai");
  const [baseUrl, setBaseUrl] = useState<string>(DEFAULT_PRODUCTION_URL);

  // Dynamic builder fields
  const [dynSide, setDynSide] = useState<FamilySide>("groom");
  const [dynSlot, setDynSlot] = useState<string>("default");
  const [dynGuestName, setDynGuestName] = useState<string>("");
  const [dynCustomTime, setDynCustomTime] = useState<string>("");
  const [dynCustomDate, setDynCustomDate] = useState<string>("");
  const [manualUrl, setManualUrl] = useState<string>(initialUrl || "");
  const [isManualOverride, setIsManualOverride] = useState<boolean>(
    Boolean(initialUrl)
  );

  // Caption & style
  const [qrLabel, setQrLabel] = useState<string>(
    "Văn Sơn & Lan Hương · 17.01.2027"
  );
  const [colorId, setColorId] = useState<string>("classic-black");
  const [pngDataUrl, setPngDataUrl] = useState<string>("");
  const [svgMarkup, setSvgMarkup] = useState<string>("");
  const [qrError, setQrError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Sync if user clicks "Tạo QR" from Tab 1 with a specific guest link
  useEffect(() => {
    if (!initialUrl) return;
    setQrMode("dynamic");
    setManualUrl(initialUrl);
    setIsManualOverride(true);
  }, [initialUrl]);

  const selectedColor = useMemo(
    () => COLOR_PRESETS.find((c) => c.id === colorId) ?? COLOR_PRESETS[0],
    [colorId]
  );

  const normalizedBaseUrl = useMemo(() => {
    const trimmed = baseUrl.trim().replace(/\/+$/, "");
    if (!trimmed) return DEFAULT_PRODUCTION_URL;
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  }, [baseUrl]);

  const dynSlots = useMemo(() => getFamilySlots(dynSide), [dynSide]);

  const autoBuiltDynamicUrl = useMemo(() => {
    const hasGuest = Boolean(dynGuestName.trim());
    const hasSlot = dynSlot !== "default";
    const hasCustomTime = Boolean(dynCustomTime.trim());
    const hasCustomDate = Boolean(dynCustomDate.trim());

    // Nếu không điền thêm thông tin phụ -> dùng ngay link ngắn /nhatrai hoặc /nhagai
    if (!hasGuest && !hasSlot && !hasCustomTime && !hasCustomDate) {
      return `${normalizedBaseUrl}/${dynSide === "groom" ? "nhatrai" : "nhagai"}`;
    }

    const params = new URLSearchParams();
    if (hasGuest) params.set("to", dynGuestName.trim());
    params.set("side", dynSide);
    if (hasSlot) params.set("slot", dynSlot);
    if (hasCustomTime) params.set("time", dynCustomTime.trim());
    if (hasCustomDate) params.set("date", dynCustomDate.trim());

    return `${normalizedBaseUrl}/?${params.toString()}`;
  }, [
    normalizedBaseUrl,
    dynSide,
    dynSlot,
    dynGuestName,
    dynCustomTime,
    dynCustomDate,
  ]);

  const targetUrl = useMemo(() => {
    if (qrMode === "nhatrai") return `${normalizedBaseUrl}/nhatrai`;
    if (qrMode === "nhagai") return `${normalizedBaseUrl}/nhagai`;
    if (isManualOverride && manualUrl.trim()) return manualUrl.trim();
    return autoBuiltDynamicUrl;
  }, [qrMode, normalizedBaseUrl, isManualOverride, manualUrl, autoBuiltDynamicUrl]);

  const activeTitle = useMemo(() => {
    if (qrMode === "nhatrai") return "Nhà Trai · Chiều 16/01 (16:30)";
    if (qrMode === "nhagai") return "Nhà Gái · Chiều 16/01 (17:00)";
    return "Mã QR Tùy Chỉnh (Dynamic)";
  }, [qrMode]);

  const fileSlug = useMemo(() => {
    if (qrMode === "nhatrai") return "qr-thiep-cuoi-nha-trai";
    if (qrMode === "nhagai") return "qr-thiep-cuoi-nha-gai";
    const cleanGuest = dynGuestName
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return cleanGuest ? `qr-thiep-${cleanGuest}` : "qr-thiep-cuoi-dynamic";
  }, [qrMode, dynGuestName]);

  const isLocalhostWarning = useMemo(
    () => /(localhost|127\.0\.0\.1|192\.168\.)/i.test(targetUrl),
    [targetUrl]
  );

  // Tự động sinh QR (SVG + PNG 1024px) theo thời gian thực mỗi khi người dùng thay đổi
  useEffect(() => {
    let cancelled = false;
    const trimmed = targetUrl.trim();
    if (!trimmed) {
      setPngDataUrl("");
      setSvgMarkup("");
      setQrError("Nhập đường dẫn hoặc thông tin để hệ thống tự động tạo mã QR.");
      return;
    }

    const options = {
      errorCorrectionLevel: "H" as const,
      margin: 4,
      color: {
        dark: selectedColor.dark,
        light: selectedColor.light,
      },
    };

    Promise.all([
      QRCode.toDataURL(trimmed, { ...options, width: 1024 }),
      QRCode.toString(trimmed, { ...options, type: "svg" }),
    ])
      .then(([png, svg]) => {
        if (cancelled) return;
        setPngDataUrl(png);
        setSvgMarkup(svg);
        setQrError(null);
      })
      .catch(() => {
        if (cancelled) return;
        setQrError("Không thể tạo mã QR cho đường dẫn này. Vui lòng kiểm tra lại.");
      });

    return () => {
      cancelled = true;
    };
  }, [targetUrl, selectedColor]);

  const handleDynSideChange = (nextSide: FamilySide) => {
    setDynSide(nextSide);
    setDynSlot("default");
    setIsManualOverride(false);
  };

  const handleCopyUrl = async () => {
    const ok = await copyToClipboard(targetUrl);
    if (ok) {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${fileSlug}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPng = () => {
    if (!pngDataUrl) return;
    const link = document.createElement("a");
    link.href = pngDataUrl;
    link.download = `${fileSlug}-1024px.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const testHref = useMemo(() => {
    if (qrMode === "nhatrai") return "/nhatrai";
    if (qrMode === "nhagai") return "/nhagai";
    return targetUrl;
  }, [qrMode, targetUrl]);

  return (
    <div className="space-y-5">
      {/* Permanent guarantee banner */}
      <div className="glass-card flex items-start gap-3 rounded-3xl border border-sage-main/30 p-4 sm:p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sage-soft text-[#9CE0CD]">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-serif text-lg font-semibold text-ink sm:text-xl">
            Tự Động Tạo Mã QR Vĩnh Viễn (Chuẩn In Thiệp)
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft sm:text-sm">
            Chọn nhanh{" "}
            <code className="text-rose-deep">/nhatrai</code>,{" "}
            <code className="text-rose-deep">/nhagai</code> hoặc{" "}
            <strong className="text-ink">tự điền thông tin / link bất kỳ</strong> — hệ thống tự động sinh mã QR tĩnh vĩnh viễn theo thời gian thực, không qua bên thứ 3, không bao giờ hết hạn.
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
        {/* Left Controls */}
        <div className="glass-card space-y-5 rounded-3xl p-4 sm:p-6 lg:col-span-7">
          {/* 1. Mode Selector: /nhatrai, /nhagai, or Dynamic */}
          <div>
            <span className="mb-2 block text-xs font-semibold tracking-wider text-ink-soft uppercase">
              1. Chọn loại mã QR
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setQrMode("nhatrai")}
                className={`flex min-h-[54px] flex-col items-start justify-center rounded-2xl border px-3.5 py-2.5 text-left transition active:scale-[0.99] ${
                  qrMode === "nhatrai"
                    ? "border-rose-deep bg-rose-deep/15 ring-1 ring-rose-deep/40"
                    : "border-rose-light/80 bg-cream/90 hover:bg-blush/80"
                }`}
              >
                <span
                  className={`text-xs font-semibold sm:text-sm ${
                    qrMode === "nhatrai" ? "text-rose-deep" : "text-ink"
                  }`}
                >
                  Nhà Trai (/nhatrai)
                </span>
                <span className="mt-0.5 text-[11px] text-ink-soft">
                  Tiệc chiều T7 · 16/01 (16:30)
                </span>
              </button>

              <button
                type="button"
                onClick={() => setQrMode("nhagai")}
                className={`flex min-h-[54px] flex-col items-start justify-center rounded-2xl border px-3.5 py-2.5 text-left transition active:scale-[0.99] ${
                  qrMode === "nhagai"
                    ? "border-rose-deep bg-rose-deep/15 ring-1 ring-rose-deep/40"
                    : "border-rose-light/80 bg-cream/90 hover:bg-blush/80"
                }`}
              >
                <span
                  className={`text-xs font-semibold sm:text-sm ${
                    qrMode === "nhagai" ? "text-rose-deep" : "text-ink"
                  }`}
                >
                  Nhà Gái (/nhagai)
                </span>
                <span className="mt-0.5 text-[11px] text-ink-soft">
                  Tiệc chiều T7 · 16/01 (17:00)
                </span>
              </button>

              <button
                type="button"
                onClick={() => setQrMode("dynamic")}
                className={`flex min-h-[54px] flex-col items-start justify-center rounded-2xl border px-3.5 py-2.5 text-left transition active:scale-[0.99] ${
                  qrMode === "dynamic"
                    ? "border-rose-deep bg-rose-deep/15 ring-1 ring-rose-deep/40"
                    : "border-rose-light/80 bg-cream/90 hover:bg-blush/80"
                }`}
              >
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold sm:text-sm ${
                    qrMode === "dynamic" ? "text-rose-deep" : "text-ink"
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Tự điền (Dynamic)</span>
                </span>
                <span className="mt-0.5 text-[11px] text-ink-soft">
                  Gõ tới đâu gen QR tới đó
                </span>
              </button>
            </div>
          </div>

          {/* 2. Dynamic Builder OR Base Domain */}
          {qrMode === "dynamic" ? (
            <div className="space-y-3.5 rounded-2xl border border-rose-light/80 bg-blush/45 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wider text-rose-deep uppercase">
                  2. Tự điền thông tin để tạo QR động
                </span>
                {isManualOverride && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsManualOverride(false);
                      setManualUrl("");
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-deep hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Dùng lại form tự ghép</span>
                  </button>
                )}
              </div>

              {/* Quick form fields */}
              <div className="grid grid-cols-2 gap-2">
                {(["groom", "bride"] as FamilySide[]).map((sideItem) => (
                  <button
                    key={sideItem}
                    type="button"
                    onClick={() => handleDynSideChange(sideItem)}
                    className={`min-h-[42px] rounded-xl border text-xs font-semibold transition ${
                      !isManualOverride && dynSide === sideItem
                        ? "border-rose-deep bg-rose-deep text-cream"
                        : "border-rose-light bg-cream text-ink-soft hover:bg-blush"
                    }`}
                  >
                    {sideItem === "groom" ? "Nhà Trai" : "Nhà Gái"}
                  </button>
                ))}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-ink-soft">
                    Khung giờ mời (tuỳ chọn)
                  </label>
                  <select
                    value={dynSlot}
                    onChange={(e) => {
                      setDynSlot(e.target.value);
                      setIsManualOverride(false);
                    }}
                    className="min-h-[42px] w-full rounded-xl border border-rose-light bg-cream px-3 py-2 text-base text-ink outline-none focus:border-rose-main sm:text-xs"
                  >
                    <option value="default">Mặc định (link ngắn nhất)</option>
                    <option value="both">Cả 2 ngày (16/01 &amp; 17/01)</option>
                    {dynSlots.map((slot) => (
                      <option key={slot.id} value={slot.id}>
                        {slot.shortLabel} ({slot.timeText})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-ink-soft">
                    Tên khách / Nhóm khách (tuỳ chọn)
                  </label>
                  <input
                    type="text"
                    value={dynGuestName}
                    onChange={(e) => {
                      setDynGuestName(e.target.value);
                      setIsManualOverride(false);
                    }}
                    placeholder="VD: Nhóm Đại Học, Anh Minh..."
                    className="min-h-[42px] w-full rounded-xl border border-rose-light bg-cream px-3 py-2 text-base text-ink outline-none focus:border-rose-main sm:text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={dynCustomTime}
                  onChange={(e) => {
                    setDynCustomTime(e.target.value);
                    setIsManualOverride(false);
                  }}
                  placeholder="Giờ riêng (VD: 16:30)"
                  className="min-h-[40px] rounded-xl border border-rose-light bg-cream px-3 py-2 text-base text-ink outline-none focus:border-rose-main sm:text-xs"
                />
                <input
                  type="text"
                  value={dynCustomDate}
                  onChange={(e) => {
                    setDynCustomDate(e.target.value);
                    setIsManualOverride(false);
                  }}
                  placeholder="Ngày riêng (VD: 16/01/2027)"
                  className="min-h-[40px] rounded-xl border border-rose-light bg-cream px-3 py-2 text-base text-ink outline-none focus:border-rose-main sm:text-xs"
                />
              </div>

              {/* Direct editable URL input */}
              <div className="pt-1">
                <label className="mb-1 block text-[11px] font-semibold tracking-wider text-ink-soft uppercase">
                  Hoặc tự gõ / dán trực tiếp bất kỳ đường dẫn nào:
                </label>
                <input
                  type="url"
                  value={isManualOverride ? manualUrl : autoBuiltDynamicUrl}
                  onChange={(e) => {
                    setManualUrl(e.target.value);
                    setIsManualOverride(true);
                  }}
                  placeholder={`${DEFAULT_PRODUCTION_URL}/nhatrai`}
                  className="w-full rounded-xl border border-rose-light bg-cream px-3.5 py-2.5 font-mono text-base text-ink outline-none focus:border-rose-main sm:text-xs"
                />
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="text-xs font-semibold tracking-wider text-ink-soft uppercase">
                  2. Tên miền website (tự động ghép với /{qrMode})
                </label>
                {baseUrl !== DEFAULT_PRODUCTION_URL && (
                  <button
                    type="button"
                    onClick={() => setBaseUrl(DEFAULT_PRODUCTION_URL)}
                    className="text-xs font-medium text-rose-deep hover:underline"
                  >
                    Đặt lại mặc định
                  </button>
                )}
              </div>
              <input
                type="url"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder={DEFAULT_PRODUCTION_URL}
                className="w-full rounded-2xl border border-rose-light bg-cream px-4 py-3 font-mono text-base text-ink outline-none focus:border-rose-main sm:py-2.5 sm:text-xs"
              />
              <p className="mt-1.5 text-[11px] text-ink-soft">
                Mặc định giữ sẵn địa chỉ thật{" "}
                <code className="text-rose-deep">{DEFAULT_PRODUCTION_URL}</code>{" "}
                để tránh in nhầm link localhost lên thiệp giấy.
              </p>
            </div>
          )}

          {isLocalhostWarning && (
            <div className="flex items-start gap-2 rounded-2xl border border-amber-400/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>
                Đường dẫn đang chứa địa chỉ nội bộ (<code>localhost</code>). Hãy đổi về tên miền thật (<code>{DEFAULT_PRODUCTION_URL}</code>) trước khi gửi nhà in!
              </span>
            </div>
          )}

          {/* 3. Color presets */}
          <div>
            <span className="mb-2 block text-xs font-semibold tracking-wider text-ink-soft uppercase">
              3. Màu sắc mã QR theo phôi thiệp giấy
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {COLOR_PRESETS.map((preset) => {
                const active = preset.id === selectedColor.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setColorId(preset.id)}
                    className={`flex min-h-[44px] items-center gap-2 rounded-2xl border px-3 py-2 text-left text-xs font-medium transition ${
                      active
                        ? "border-rose-deep bg-rose-deep text-cream"
                        : "border-rose-light bg-cream text-ink-soft hover:bg-blush"
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-full border border-white/50 shadow-xs"
                      style={{
                        background: preset.transparent
                          ? `linear-gradient(135deg, ${preset.swatchBg} 50%, #ffffff 50%)`
                          : preset.swatchBg,
                      }}
                    />
                    <span className="truncate">{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Print tips */}
          <div className="rounded-2xl border border-dashed border-rose-light/80 bg-blush/55 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-rose-deep uppercase">
              <Printer className="h-3.5 w-3.5" />
              <span>Lưu ý nhỏ gửi nhà in</span>
            </div>
            <ul className="mt-2 space-y-1 text-xs leading-relaxed text-ink-soft">
              <li>
                • Kích thước in đẹp nhất:{" "}
                <strong className="text-ink">2.2 cm × 2.2 cm</strong> đến{" "}
                <strong className="text-ink">2.8 cm × 2.8 cm</strong>.
              </li>
              <li>
                • Gửi file <strong className="text-ink">.SVG</strong> để nhà in kéo phóng không bao giờ vỡ nét; giữ nguyên viền sáng xung quanh và tránh ép kim bóng lên các ô vuông QR.
              </li>
              <li>
                • Quét thử trực tiếp bản in nháp bằng{" "}
                <strong className="text-ink">Camera thường</strong> và{" "}
                <strong className="text-ink">Zalo</strong> trước khi in hàng loạt.
              </li>
            </ul>
          </div>
        </div>

        {/* Right Live Preview & Downloads */}
        <div className="glass-card flex flex-col items-center rounded-3xl p-5 text-center sm:p-6 lg:col-span-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-light bg-blush/80 px-3 py-1 text-[11px] font-semibold tracking-wider text-rose-deep uppercase">
            <QrCode className="h-3.5 w-3.5" />
            <span>{activeTitle}</span>
          </div>

          {/* High-contrast light preview surface so phones scan immediately */}
          <div
            className="mt-4 flex w-full max-w-[270px] flex-col items-center rounded-3xl border border-rose-light/40 p-4 shadow-[0_18px_45px_rgba(2,5,20,0.45)]"
            style={{
              backgroundColor: selectedColor.transparent
                ? "#F4F1EC"
                : selectedColor.light,
              backgroundImage: selectedColor.transparent
                ? "radial-gradient(#d8cfc4 1px, transparent 1px)"
                : undefined,
              backgroundSize: selectedColor.transparent ? "12px 12px" : undefined,
            }}
          >
            {qrError ? (
              <div className="flex aspect-square w-full items-center justify-center p-4 text-xs text-red-700">
                {qrError}
              </div>
            ) : pngDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={pngDataUrl}
                alt={`Mã QR ${activeTitle}`}
                className="aspect-square w-full rounded-xl object-contain"
              />
            ) : (
              <div className="flex aspect-square w-full items-center justify-center text-xs text-neutral-500">
                Đang tạo mã QR...
              </div>
            )}

            <input
              type="text"
              value={qrLabel}
              onChange={(e) => setQrLabel(e.target.value)}
              aria-label="Chú thích xem trước bên dưới mã QR"
              className="mt-2 w-full bg-transparent text-center font-serif text-xs font-semibold tracking-wide text-[#2A1F24] outline-none"
            />
            <p className="mt-0.5 text-[10px] text-[#6E5B61]">
              Quét mã xem lịch trình, bản đồ &amp; xác nhận tham dự
            </p>
          </div>

          {/* Encoded URL preview */}
          <div className="mt-4 w-full rounded-2xl bg-blush/75 px-3 py-2.5 text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold tracking-wider text-ink-soft uppercase">
                Nội dung mã hóa trong QR
              </span>
              <span className="text-[10px] font-medium text-[#9CE0CD]">
                ECC Level H · 30%
              </span>
            </div>
            <p className="mt-1 break-all font-mono text-xs text-ink">
              {targetUrl}
            </p>
          </div>

          {/* Primary Download Buttons */}
          <div className="mt-4 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            <button
              type="button"
              onClick={handleDownloadSvg}
              disabled={!svgMarkup}
              className="btn-shimmer inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-rose-deep px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-[#f7d0ba] active:scale-95 disabled:opacity-50"
            >
              <FileCode2 className="h-4 w-4" />
              <span>Tải Vector .SVG (Gửi nhà in)</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={!pngDataUrl}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-rose-main/50 bg-cream px-5 py-2.5 text-xs font-semibold text-rose-deep transition hover:bg-blush active:scale-95 disabled:opacity-50 sm:text-sm"
            >
              <Download className="h-4 w-4" />
              <span>Tải ảnh .PNG nét cao (1024px)</span>
            </button>
          </div>

          {/* Secondary Copy & Test buttons */}
          <div className="mt-2.5 grid w-full grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void handleCopyUrl()}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-rose-light bg-blush/60 px-3 py-2 text-xs font-medium text-ink-soft transition hover:text-ink active:scale-95"
            >
              {copiedUrl ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#9CE0CD]" />
                  <span className="text-[#9CE0CD]">Đã copy link</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy link</span>
                </>
              )}
            </button>

            <a
              href={testHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-rose-light bg-blush/60 px-3 py-2 text-xs font-medium text-ink-soft transition hover:text-ink active:scale-95"
            >
              <span>Mở thử</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
