"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Heart,
  Link2,
  Lock,
  MessageSquareText,
  QrCode,
  Share2,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { PrintQrPanel } from "@/components/PrintQrPanel";
import { RsvpStatsPanel } from "@/components/RsvpStatsPanel";
import {
  getBothDaysSummary,
  getFamilySlots,
  weddingConfig,
  type FamilySide,
} from "@/config/wedding";
import { copyToClipboard } from "@/lib/clipboard";

interface GeneratedInvite {
  guestName: string;
  url: string;
  message: string;
}

const SALUTATION_PREFIXES = ["Anh ", "Chị ", "Em ", "Bạn ", "Gia đình "];

export default function InviteGeneratorPage() {
  const [pinChecked, setPinChecked] = useState(false);
  const [pinRequired, setPinRequired] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [verifiedPin, setVerifiedPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<"generator" | "qr" | "stats">(
    "generator"
  );
  const [qrInitialUrl, setQrInitialUrl] = useState<string | null>(null);

  const [origin, setOrigin] = useState("https://vanson-lanhuong.vercel.app");
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [mode, setMode] = useState<"single" | "batch">("single");
  const [singleName, setSingleName] = useState("");
  const [batchNames, setBatchNames] = useState("");
  const [side, setSide] = useState<FamilySide>("groom");
  const [inviteLang, setInviteLang] = useState<"vi" | "en">("vi");
  const [slotId, setSlotId] = useState(
    weddingConfig.families.groom.slots[0]?.id ?? ""
  );
  const [customTime, setCustomTime] = useState("");
  const [customDate, setCustomDate] = useState("");

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [sentGuests, setSentGuests] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setOrigin(window.location.origin);
    setCanNativeShare(typeof navigator !== "undefined" && Boolean(navigator.share));

    fetch("/api/admin/verify-pin")
      .then((res) => res.json())
      .then((data: { pinRequired?: boolean }) => {
        const req = Boolean(data.pinRequired);
        setPinRequired(req);
        if (!req) setUnlocked(true);
      })
      .catch(() => {
        setUnlocked(true);
      })
      .finally(() => setPinChecked(true));
  }, []);

  const sideSlots = useMemo(() => getFamilySlots(side), [side]);

  const handleSideChange = (nextSide: FamilySide) => {
    setSide(nextSide);
    if (slotId === "both") return;
    const slots = getFamilySlots(nextSide);
    setSlotId(slots[0]?.id ?? "");
  };

  const isBothDays = slotId === "both";

  const selectedSlot = useMemo(
    () =>
      isBothDays ? null : sideSlots.find((s) => s.id === slotId) ?? sideSlots[0],
    [isBothDays, sideSlots, slotId]
  );

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    const res = await fetch("/api/admin/verify-pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: pinInput }),
    });
    if (res.ok) {
      setVerifiedPin(pinInput.trim());
      setUnlocked(true);
    } else {
      setPinError("Mã PIN chưa chính xác, vui lòng thử lại.");
    }
  };

  const generatedList = useMemo<GeneratedInvite[]>(() => {
    const names =
      mode === "single"
        ? singleName.trim()
          ? [singleName.trim()]
          : ["Quý Khách"]
        : batchNames
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);

    const familyLabel = weddingConfig.families[side].label;
    const effectiveTime = customTime.trim() || selectedSlot?.timeText || "";
    const effectiveDate =
      customDate.trim() || selectedSlot?.dateText || "17/01/2027";
    const weekday = selectedSlot?.weekday || "";

    return names.map((guestName) => {
      const params = new URLSearchParams();
      if (guestName && guestName !== "Quý Khách") {
        params.set("to", guestName);
      }
      params.set("side", side);
      if (isBothDays) {
        params.set("slot", "both");
      } else if (selectedSlot) {
        params.set("slot", selectedSlot.id);
        if (customTime.trim()) {
          params.set("time", customTime.trim());
        }
        if (customDate.trim()) {
          params.set("date", customDate.trim());
        }
      }
      if (inviteLang === "en") {
        params.set("lang", "en");
      }

      const url = `${origin}/?${params.toString()}`;
      const isDefaultGuest = guestName === "Quý Khách";

      let message: string;
      if (inviteLang === "en") {
        const enGreeting = isDefaultGuest ? "dear friend" : guestName;
        const enFamily = side === "groom" ? "Groom's family" : "Bride's family";
        const enTimeLine = isBothDays
          ? `Dates: ${
              side === "groom"
                ? "Sat Jan 16 (16:30) & Sun Jan 17, 2027 (11:00)"
                : "Sat Jan 16 (17:00) & Sun Jan 17, 2027 (09:00)"
            }`
          : `Time: ${effectiveTime} — ${effectiveDate}`;

        message = [
          `Hi ${enGreeting}, we'd love to warmly invite you to celebrate Van Son & Lan Huong's wedding with the ${enFamily}!`,
          enTimeLine,
          `View the full invitation, directions & confirm your attendance here:`,
          url,
        ].join("\n");
      } else {
        const greetingName = isDefaultGuest ? "bạn cùng gia đình" : guestName;
        const timeLine = isBothDays
          ? `Thời gian: Cả 2 ngày — ${getBothDaysSummary(side)}`
          : `Thời gian: ${effectiveTime} — ${weekday ? `${weekday}, ` : ""}${effectiveDate}`;

        message = [
          isBothDays
            ? `Trân trọng mời riêng ${greetingName} đến chung vui trọn vẹn cả 2 ngày cùng gia đình ${familyLabel} trong lễ cưới của Văn Sơn & Lan Hương nhé!`
            : `Trân trọng kính mời ${greetingName} đến dự bữa tiệc chung vui cùng gia đình ${familyLabel} trong ngày cưới của Văn Sơn & Lan Hương!`,
          timeLine,
          `Xem chi tiết thiệp mời, bản đồ & xác nhận tham dự tại đây nhé:`,
          url,
        ].join("\n");
      }

      return { guestName, url, message };
    });
  }, [
    mode,
    singleName,
    batchNames,
    side,
    inviteLang,
    isBothDays,
    selectedSlot,
    customTime,
    customDate,
    origin,
  ]);

  const handleCopy = async (key: string, text: string, guestKey?: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      if (guestKey) {
        setSentGuests((prev) => ({ ...prev, [guestKey]: true }));
      }
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const handleNativeShare = async (item: GeneratedInvite, guestKey?: string) => {
    if (!navigator.share) {
      await handleCopy(`share-fallback-${guestKey}`, item.message, guestKey);
      return;
    }
    try {
      await navigator.share({
        title: `Thiệp Cưới Văn Sơn & Lan Hương — Kính mời ${item.guestName}`,
        text: item.message,
      });
      if (guestKey) {
        setSentGuests((prev) => ({ ...prev, [guestKey]: true }));
      }
    } catch {
      // User dismissed share sheet cleanly
    }
  };

  const applySalutation = (prefix: string) => {
    const cleaned = singleName.replace(
      /^(Anh|Chị|Em|Bạn|Gia đình)\s+/i,
      ""
    );
    setSingleName(`${prefix}${cleaned}`);
  };

  const handleOpenQrForUrl = (rawUrl: string) => {
    const prodUrl = rawUrl.replace(
      /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?/i,
      "https://vanson-lanhuong.vercel.app"
    );
    setQrInitialUrl(prodUrl);
    setActiveTool("qr");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!pinChecked) {
    return (
      <div className="pastel-paper flex min-h-[100dvh] items-center justify-center p-4">
        <p className="text-sm text-ink-soft">Đang tải công cụ tạo thiệp...</p>
      </div>
    );
  }

  if (pinRequired && !unlocked) {
    return (
      <div className="pastel-paper flex min-h-[100dvh] items-center justify-center p-4">
        <div className="glass-card w-full max-w-sm rounded-3xl p-7 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blush-deep text-rose-deep">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-3 font-serif text-2xl font-semibold text-ink">
            Trang Tạo Link Thiệp Mời
          </h1>
          <p className="mt-1 text-xs text-ink-soft">
            Nhập mã PIN cấu hình trong <code>INVITE_ADMIN_PIN</code> để tiếp tục.
          </p>
          <form onSubmit={handleVerifyPin} className="mt-5 space-y-3">
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Nhập mã PIN..."
              className="w-full rounded-2xl border border-rose-light bg-cream px-4 py-3 text-center text-base text-ink outline-none focus:border-rose-main sm:text-sm"
            />
            {pinError && (
              <p className="text-xs font-medium text-[#F7B6C4]">{pinError}</p>
            )}
            <button
              type="submit"
              className="min-h-[46px] w-full rounded-full bg-rose-deep py-3 text-sm font-semibold text-cream transition hover:bg-[#f7d0ba]"
            >
              Mở khóa
            </button>
          </form>
        </div>
      </div>
    );
  }

  const primarySingleItem = mode === "single" ? generatedList[0] : null;

  return (
    <div className="pastel-paper min-h-[100dvh] px-3.5 pt-6 pb-28 sm:px-4 sm:py-12">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
          <div>
            <p className="font-script text-2xl text-rose-deep sm:text-3xl">
              Invitation Studio
            </p>
            <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
              Tạo Link Thiệp &amp; Quản Lý
            </h1>
            <p className="mt-1 text-xs text-ink-soft sm:text-sm">
              Chọn nhà, chọn khung giờ mời rồi bấm gửi thẳng qua Zalo / Messenger.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-rose-main/40 bg-cream px-4 py-2 text-xs font-medium text-rose-deep transition hover:bg-blush"
          >
            <Heart className="h-3.5 w-3.5 fill-rose-main text-rose-deep" />
            <span>Trang thiệp gốc</span>
          </Link>
        </div>

        {/* Top Studio Tabs: Link Generator vs Print QR vs RSVP Stats */}
        <div className="mb-5 grid max-w-xl grid-cols-3 gap-1 rounded-full border border-rose-light bg-blush/85 p-1 sm:mb-6">
          <button
            type="button"
            onClick={() => setActiveTool("generator")}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11px] font-semibold transition sm:px-3 sm:text-sm ${
              activeTool === "generator"
                ? "bg-rose-deep text-cream shadow-xs"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            <Link2 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="truncate">Tạo Link</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTool("qr")}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11px] font-semibold transition sm:px-3 sm:text-sm ${
              activeTool === "qr"
                ? "bg-rose-deep text-cream shadow-xs"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            <QrCode className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="truncate">QR In Thiệp</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTool("stats")}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11px] font-semibold transition sm:px-3 sm:text-sm ${
              activeTool === "stats"
                ? "bg-rose-deep text-cream shadow-xs"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="truncate">Thống Kê</span>
          </button>
        </div>

        {activeTool === "stats" ? (
          <RsvpStatsPanel adminPin={verifiedPin} />
        ) : activeTool === "qr" ? (
          <PrintQrPanel initialUrl={qrInitialUrl} />
        ) : (
          <div className="grid gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
            {/* Left Builder Panel */}
            <div className="glass-card rounded-3xl p-4 sm:p-6 lg:col-span-5">
              {/* Mode Switch */}
              <div className="mb-4 flex rounded-full border border-rose-light bg-blush/75 p-1 sm:mb-5">
                <button
                  type="button"
                  onClick={() => setMode("single")}
                  className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
                    mode === "single"
                      ? "bg-rose-deep text-cream"
                      : "text-ink-soft hover:text-ink"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Tạo 1 khách</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode("batch")}
                  className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
                    mode === "batch"
                      ? "bg-rose-deep text-cream"
                      : "text-ink-soft hover:text-ink"
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Tạo hàng loạt</span>
                </button>
              </div>

              <div className="space-y-4">
                {/* Guest Name(s) with 1-tap Clear & Quick Salutation Chips */}
                {mode === "single" ? (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold tracking-wider text-ink-soft uppercase">
                      Tên khách mời (hiển thị trên thiệp)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={singleName}
                        onChange={(e) => setSingleName(e.target.value)}
                        placeholder="VD: Anh Minh & Gia Đình"
                        className="w-full rounded-2xl border border-rose-light bg-cream py-3 pr-11 pl-4 text-base text-ink outline-none focus:border-rose-main sm:py-2.5 sm:text-sm"
                      />
                      {singleName && (
                        <button
                          type="button"
                          onClick={() => setSingleName("")}
                          aria-label="Xóa tên để nhập khách tiếp theo"
                          className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-blush text-ink-soft transition hover:bg-blush-deep hover:text-rose-deep"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {SALUTATION_PREFIXES.map((prefix) => (
                        <button
                          key={prefix}
                          type="button"
                          onClick={() => applySalutation(prefix)}
                          className="rounded-full border border-rose-light/80 bg-blush/70 px-3 py-1 text-xs font-medium text-ink-soft transition hover:border-rose-deep hover:text-rose-deep active:scale-95"
                        >
                          + {prefix.trim()}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-semibold tracking-wider text-ink-soft uppercase">
                        Danh sách khách (mỗi dòng 1 tên)
                      </label>
                      {batchNames && (
                        <button
                          type="button"
                          onClick={() => {
                            setBatchNames("");
                            setSentGuests({});
                          }}
                          className="text-xs font-medium text-rose-deep hover:underline"
                        >
                          Xóa danh sách
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={5}
                      value={batchNames}
                      onChange={(e) => setBatchNames(e.target.value)}
                      placeholder={"Anh Minh & Gia Đình\nChị Linh\nBạn Hoàng Tuấn"}
                      className="w-full resize-none rounded-2xl border border-rose-light bg-cream px-4 py-3 text-base text-ink outline-none focus:border-rose-main sm:text-sm"
                    />
                  </div>
                )}

                {/* Family Side */}
                <div>
                  <span className="mb-1.5 block text-xs font-semibold tracking-wider text-ink-soft uppercase">
                    Phía gia đình mời
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(["groom", "bride"] as FamilySide[]).map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleSideChange(item)}
                        className={`min-h-[44px] rounded-2xl border py-2.5 text-xs font-semibold transition ${
                          side === item
                            ? "border-rose-deep bg-rose-deep text-cream"
                            : "border-rose-light bg-cream text-ink-soft hover:bg-blush"
                        }`}
                      >
                        {item === "groom"
                          ? "Nhà Trai (Văn Sơn)"
                          : "Nhà Gái (Lan Hương)"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Invite Language */}
                <div>
                  <span className="mb-1.5 block text-xs font-semibold tracking-wider text-ink-soft uppercase">
                    Ngôn ngữ thiệp mở mặc định
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "vi", label: "Tiếng Việt (VI)" },
                        { id: "en", label: "English (EN · Bạn quốc tế)" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setInviteLang(opt.id)}
                        className={`min-h-[42px] rounded-2xl border px-3 py-2 text-xs font-semibold transition ${
                          inviteLang === opt.id
                            ? "border-rose-deep bg-rose-deep text-cream"
                            : "border-rose-light bg-cream text-ink-soft hover:bg-blush"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dynamic Slots for Selected Side */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold tracking-wider text-ink-soft uppercase">
                    Khung giờ mời ({weddingConfig.families[side].label})
                  </label>
                  <select
                    value={slotId}
                    onChange={(e) => setSlotId(e.target.value)}
                    className="min-h-[46px] w-full rounded-2xl border border-rose-light bg-cream px-4 py-2.5 text-base text-ink outline-none focus:border-rose-main sm:text-sm"
                  >
                    <option value="both">
                      Cả 2 ngày (Bạn bè / Gần nhà) — {getBothDaysSummary(side)}
                    </option>
                    {sideSlots.map((slot) => (
                      <option key={slot.id} value={slot.id}>
                        {slot.shortLabel} ({slot.timeText}) — {slot.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Optional Dynamic Custom Time / Date Override */}
                {!isBothDays && (
                  <div className="rounded-2xl border border-dashed border-rose-light bg-blush/55 p-3.5">
                    <p className="text-[11px] font-semibold tracking-wider text-rose-deep uppercase">
                      Tùy chỉnh giờ riêng (không bắt buộc)
                    </p>
                    <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={customTime}
                        onChange={(e) => setCustomTime(e.target.value)}
                        placeholder={`Giờ (${selectedSlot?.timeText || "16:30"})`}
                        className="rounded-xl border border-rose-light bg-cream px-3 py-2 text-base text-ink outline-none focus:border-rose-main sm:text-xs"
                      />
                      <input
                        type="text"
                        value={customDate}
                        onChange={(e) => setCustomDate(e.target.value)}
                        placeholder={`Ngày (${selectedSlot?.dateText || "16/01/2027"})`}
                        className="rounded-xl border border-rose-light bg-cream px-3 py-2 text-base text-ink outline-none focus:border-rose-main sm:text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Generated Output */}
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-semibold text-ink">
                  Kết quả ({generatedList.length} thiệp)
                </h2>
                {generatedList.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(
                        "copy-all",
                        generatedList
                          .map((item) => `${item.guestName}: ${item.url}`)
                          .join("\n")
                      )
                    }
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-rose-deep px-4 py-2 text-xs font-semibold text-cream"
                  >
                    {copiedKey === "copy-all" ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Đã copy toàn bộ link</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy tất cả link</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {generatedList.length === 0 ? (
                <div className="glass-card rounded-3xl p-8 text-center text-sm text-ink-soft">
                  Nhập tên khách mời ở khung trên để tạo link cá nhân hóa nhé.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {generatedList.map((item, idx) => {
                    const guestKey = `${item.guestName}-${idx}`;
                    const isSent = Boolean(sentGuests[guestKey]);

                    return (
                      <div
                        key={guestKey}
                        className={`glass-card rounded-3xl p-4 transition sm:p-5 ${
                          isSent ? "border-sage-main/45 opacity-85" : ""
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <h3 className="font-serif text-xl font-semibold text-ink">
                              {item.guestName}
                            </h3>
                            {isSent && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-sage-main/30 bg-sage-soft px-2.5 py-0.5 text-[11px] font-medium text-[#9CE0CD]">
                                <CheckCircle2 className="h-3 w-3" />
                                <span>Đã copy</span>
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenQrForUrl(item.url)}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-rose-light/80 bg-blush/60 px-2.5 text-xs font-medium text-ink-soft transition hover:border-rose-deep hover:text-rose-deep"
                            >
                              <QrCode className="h-3.5 w-3.5" />
                              <span>Tạo QR</span>
                            </button>
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-xs font-medium text-rose-deep hover:underline"
                            >
                              <span>Xem thử</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>

                        <div className="mt-2 break-all rounded-xl bg-blush/75 px-3 py-2 font-mono text-[11px] text-ink-soft sm:text-xs">
                          {item.url}
                        </div>

                        <div className="mt-2.5 rounded-xl border border-rose-light/70 bg-cream/90 p-3 text-xs leading-relaxed whitespace-pre-line text-ink-soft">
                          {item.message}
                        </div>

                        <div className="mt-3.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(`link-${idx}`, item.url, guestKey)
                            }
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-rose-main/40 bg-cream px-3.5 py-2 text-xs font-medium text-rose-deep transition hover:bg-blush active:scale-95"
                          >
                            {copiedKey === `link-${idx}` ? (
                              <>
                                <Check className="h-4 w-4 text-[#9CE0CD]" />
                                <span className="text-[#9CE0CD]">Đã copy</span>
                              </>
                            ) : (
                              <>
                                <Link2 className="h-4 w-4" />
                                <span>Copy Link</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(
                                `msg-${idx}`,
                                item.message,
                                guestKey
                              )
                            }
                            className="btn-shimmer inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-rose-deep px-3.5 py-2 text-xs font-semibold text-cream transition hover:bg-[#f7d0ba] active:scale-95"
                          >
                            {copiedKey === `msg-${idx}` ? (
                              <>
                                <Check className="h-4 w-4" />
                                <span>Đã copy lời mời</span>
                              </>
                            ) : (
                              <>
                                <MessageSquareText className="h-4 w-4" />
                                <span>Copy Lời Mời</span>
                              </>
                            )}
                          </button>

                          {canNativeShare && (
                            <button
                              type="button"
                              onClick={() =>
                                void handleNativeShare(item, guestKey)
                              }
                              className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-sage-main/35 bg-sage-soft px-4 py-2 text-xs font-semibold text-[#9CE0CD] transition hover:brightness-110 active:scale-95 sm:col-span-1"
                            >
                              <Share2 className="h-4 w-4" />
                              <span>Gửi ngay (Zalo / App)</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Quick Thumb Bar (chỉ hiện ở tab Tạo 1 khách trên màn hình nhỏ) */}
      {activeTool === "generator" && primarySingleItem && (
        <div
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-rose-light/70 bg-[#0B1026]/95 px-3.5 pt-2.5 shadow-[0_-12px_30px_rgba(2,5,20,0.75)] backdrop-blur-md lg:hidden"
        >
          <div className="mx-auto flex max-w-md items-center gap-2">
            <button
              type="button"
              onClick={() =>
                void handleCopy("sticky-link", primarySingleItem.url)
              }
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-rose-main/40 bg-blush px-3.5 text-xs font-medium text-rose-deep active:scale-95"
            >
              {copiedKey === "sticky-link" ? (
                <Check className="h-4 w-4 text-[#9CE0CD]" />
              ) : (
                <Link2 className="h-4 w-4" />
              )}
              <span>Link</span>
            </button>

            <button
              type="button"
              onClick={() =>
                void handleCopy("sticky-msg", primarySingleItem.message)
              }
              className="btn-shimmer flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-rose-deep px-4 text-xs font-semibold text-cream active:scale-95"
            >
              {copiedKey === "sticky-msg" ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Đã copy lời mời!</span>
                </>
              ) : (
                <>
                  <MessageSquareText className="h-4 w-4" />
                  <span>Copy Lời Mời + Link</span>
                </>
              )}
            </button>

            {canNativeShare && (
              <button
                type="button"
                onClick={() => void handleNativeShare(primarySingleItem)}
                aria-label="Chia sẻ qua Zalo hoặc ứng dụng"
                className="flex min-h-[44px] items-center justify-center gap-1 rounded-full border border-sage-main/40 bg-sage-soft px-3.5 text-xs font-semibold text-[#9CE0CD] active:scale-95"
              >
                <Share2 className="h-4 w-4" />
                <span>Gửi</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
