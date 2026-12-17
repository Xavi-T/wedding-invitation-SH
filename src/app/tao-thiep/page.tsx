"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Check,
  Copy,
  ExternalLink,
  Heart,
  Link2,
  Lock,
  MessageSquareText,
  Sparkles,
  Users,
} from "lucide-react";
import { RsvpStatsPanel } from "@/components/RsvpStatsPanel";
import {
  getFamilySlots,
  weddingConfig,
  type FamilySide,
} from "@/config/wedding";

interface GeneratedInvite {
  guestName: string;
  url: string;
  message: string;
}

export default function InviteGeneratorPage() {
  const [pinChecked, setPinChecked] = useState(false);
  const [pinRequired, setPinRequired] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [verifiedPin, setVerifiedPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<"generator" | "stats">("generator");

  const [origin, setOrigin] = useState("https://vanson-lanhuong.vercel.app");
  const [mode, setMode] = useState<"single" | "batch">("single");
  const [singleName, setSingleName] = useState("");
  const [batchNames, setBatchNames] = useState("");
  const [side, setSide] = useState<FamilySide>("groom");
  const [slotId, setSlotId] = useState(
    weddingConfig.families.groom.slots[0]?.id ?? ""
  );
  const [customTime, setCustomTime] = useState("");
  const [customDate, setCustomDate] = useState("");

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);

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
    () => (isBothDays ? null : sideSlots.find((s) => s.id === slotId) ?? sideSlots[0]),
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
    const effectiveDate = customDate.trim() || selectedSlot?.dateText || "17/01/2027";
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

      const url = `${origin}/?${params.toString()}`;
      const greetingName =
        guestName === "Quý Khách" ? "bạn cùng gia đình" : guestName;

      const timeLine = isBothDays
        ? "Thời gian: Cả 2 ngày — Chiều Thứ Bảy 16/01/2027 (16:30) & Sáng Chủ Nhật 17/01/2027 (08:00)"
        : `Thời gian: ${effectiveTime} — ${weekday ? `${weekday}, ` : ""}${effectiveDate}`;

      const message = [
        isBothDays
          ? `Trân trọng mời riêng ${greetingName} đến chung vui trọn vẹn cả 2 ngày cùng gia đình ${familyLabel} trong lễ cưới của Văn Sơn & Lan Hương nhé!`
          : `Trân trọng kính mời ${greetingName} đến dự bữa tiệc chung vui cùng gia đình ${familyLabel} trong ngày cưới của Văn Sơn & Lan Hương!`,
        timeLine,
        `Xem chi tiết thiệp mời, bản đồ & xác nhận tham dự tại đây nhé:`,
        url,
      ].join("\n");

      return { guestName, url, message };
    });
  }, [
    mode,
    singleName,
    batchNames,
    side,
    isBothDays,
    selectedSlot,
    customTime,
    customDate,
    origin,
  ]);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Fallback ignored
    }
  };

  if (!pinChecked) {
    return (
      <div className="pastel-paper flex min-h-screen items-center justify-center p-4">
        <p className="text-sm text-ink-soft">Đang tải công cụ tạo thiệp...</p>
      </div>
    );
  }

  if (pinRequired && !unlocked) {
    return (
      <div className="pastel-paper flex min-h-screen items-center justify-center p-4">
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
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Nhập mã PIN..."
              className="w-full rounded-2xl border border-rose-light bg-cream px-4 py-3 text-center text-sm text-ink outline-none focus:border-rose-main"
            />
            {pinError && (
              <p className="text-xs font-medium text-[#F7B6C4]">{pinError}</p>
            )}
            <button
              type="submit"
              className="w-full rounded-full bg-rose-deep py-3 text-sm font-semibold text-cream transition hover:bg-[#f7d0ba]"
            >
              Mở khóa
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="pastel-paper min-h-screen px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-script text-3xl text-rose-deep">
              Invitation Studio
            </p>
            <h1 className="font-serif text-3xl font-semibold text-ink">
              Tạo Link Thiệp Cá Nhân Hóa
            </h1>
            <p className="mt-1 text-sm text-ink-soft">
              Dành cho Văn Sơn &amp; Lan Hương — chọn nhà, chọn khung giờ mời và
              sao chép gửi thẳng qua Zalo / Messenger.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-rose-main/40 bg-cream px-5 py-2.5 text-xs font-medium text-rose-deep transition hover:bg-blush"
          >
            <Heart className="h-3.5 w-3.5 fill-rose-main text-rose-deep" />
            <span>Xem trang thiệp gốc</span>
          </Link>
        </div>

        {/* Top Studio Tabs: Link Generator vs RSVP Stats */}
        <div className="mb-6 flex max-w-md rounded-full border border-rose-light bg-blush/75 p-1">
          <button
            type="button"
            onClick={() => setActiveTool("generator")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold transition sm:text-sm ${
              activeTool === "generator"
                ? "bg-rose-deep text-cream shadow-xs"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            <Link2 className="h-4 w-4" />
            <span>Tạo Link Mời</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTool("stats")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold transition sm:text-sm ${
              activeTool === "stats"
                ? "bg-rose-deep text-cream shadow-xs"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>Thống Kê RSVP</span>
          </button>
        </div>

        {activeTool === "stats" ? (
          <RsvpStatsPanel adminPin={verifiedPin} />
        ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Builder Panel */}
          <div className="glass-card rounded-3xl p-6 lg:col-span-5">
            {/* Mode Switch */}
            <div className="mb-5 flex rounded-full border border-rose-light bg-blush/70 p-1">
              <button
                type="button"
                onClick={() => setMode("single")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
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
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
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
              {/* Guest Name(s) */}
              {mode === "single" ? (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold tracking-wider text-ink-soft uppercase">
                    Tên khách mời (hiển thị trên thiệp)
                  </label>
                  <input
                    type="text"
                    value={singleName}
                    onChange={(e) => setSingleName(e.target.value)}
                    placeholder="VD: Anh Minh & Gia Đình"
                    className="w-full rounded-2xl border border-rose-light bg-cream px-4 py-2.5 text-base text-ink outline-none focus:border-rose-main sm:text-sm"
                  />
                </div>
              ) : (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold tracking-wider text-ink-soft uppercase">
                    Danh sách khách mời (mỗi dòng 1 tên)
                  </label>
                  <textarea
                    rows={5}
                    value={batchNames}
                    onChange={(e) => setBatchNames(e.target.value)}
                    placeholder={"Anh Minh & Gia Đình\nChị Linh\nBạn Hoàng Tuấn"}
                    className="w-full resize-none rounded-2xl border border-rose-light bg-cream px-4 py-2.5 text-base text-ink outline-none focus:border-rose-main sm:text-sm"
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
                      className={`rounded-2xl border py-2.5 text-xs font-semibold transition ${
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

              {/* Dynamic Slots for Selected Side */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wider text-ink-soft uppercase">
                  Khung giờ mời ({weddingConfig.families[side].label})
                </label>
                <select
                  value={slotId}
                  onChange={(e) => setSlotId(e.target.value)}
                  className="w-full rounded-2xl border border-rose-light bg-cream px-4 py-2.5 text-base text-ink outline-none focus:border-rose-main sm:text-sm"
                >
                  <option value="both">
                    Cả 2 ngày (Bạn thân) — Chiều 16/01 (16:30) &amp; Sáng 17/01
                    (08:00)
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
                <div className="rounded-2xl border border-dashed border-rose-light bg-blush/45 p-3.5">
                  <p className="text-[11px] font-semibold tracking-wider text-rose-deep uppercase">
                    Tùy chỉnh giờ riêng cho tệp khách này (không bắt buộc)
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={customTime}
                      onChange={(e) => setCustomTime(e.target.value)}
                      placeholder={`Giờ (VD: ${selectedSlot?.timeText || "16:30"})`}
                      className="rounded-xl border border-rose-light bg-cream px-3 py-2 text-xs text-ink outline-none focus:border-rose-main"
                    />
                    <input
                      type="text"
                      value={customDate}
                      onChange={(e) => setCustomDate(e.target.value)}
                      placeholder={`Ngày (VD: ${selectedSlot?.dateText || "16/01/2027"})`}
                      className="rounded-xl border border-rose-light bg-cream px-3 py-2 text-xs text-ink outline-none focus:border-rose-main"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Generated Output */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Kết quả ({generatedList.length} thiệp)
              </h2>
              {generatedList.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      "copy-all",
                      generatedList
                        .map((item) => `${item.guestName}: ${item.url}`)
                        .join("\n")
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-deep px-4 py-2 text-xs font-medium text-cream"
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
                Nhập tên khách mời ở cột bên trái để tạo link cá nhân hóa nhé.
              </div>
            ) : (
              <div className="space-y-3.5">
                {generatedList.map((item, idx) => (
                  <div
                    key={`${item.guestName}-${idx}`}
                    className="glass-card rounded-3xl p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-serif text-xl font-semibold text-ink">
                        {item.guestName}
                      </h3>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-deep hover:underline"
                      >
                        <span>Xem thử thiệp</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    <div className="mt-2.5 break-all rounded-xl bg-blush/65 px-3.5 py-2.5 font-mono text-xs text-ink-soft">
                      {item.url}
                    </div>

                    <div className="mt-3 rounded-xl border border-rose-light/70 bg-cream/90 p-3 text-xs leading-relaxed whitespace-pre-line text-ink-soft">
                      {item.message}
                    </div>

                    <div className="mt-3.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => copyText(`link-${idx}`, item.url)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-main/40 bg-cream px-4 py-2 text-xs font-medium text-rose-deep transition hover:bg-blush"
                      >
                        {copiedKey === `link-${idx}` ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Đã copy Link</span>
                          </>
                        ) : (
                          <>
                            <Link2 className="h-3.5 w-3.5" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => copyText(`msg-${idx}`, item.message)}
                        className="btn-shimmer inline-flex items-center gap-1.5 rounded-full bg-rose-deep px-4 py-2 text-xs font-semibold text-cream transition hover:bg-[#f7d0ba]"
                      >
                        {copiedKey === `msg-${idx}` ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Đã copy Lời Mời + Link</span>
                          </>
                        ) : (
                          <>
                            <MessageSquareText className="h-3.5 w-3.5" />
                            <span>Copy Lời Mời Kèm Link</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
