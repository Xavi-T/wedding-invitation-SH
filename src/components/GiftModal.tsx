"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Download, Gift, QrCode, X } from "lucide-react";
import { weddingConfig, type FamilySide } from "@/config/wedding";
import { copyToClipboard } from "@/lib/clipboard";
import { getLocalizedFamily, UI_TEXT, useLocale } from "@/lib/i18n";

interface GiftModalProps {
  isOpen: boolean;
  initialSide: FamilySide;
  groomQr: string | null;
  brideQr: string | null;
  onClose: () => void;
}

export function GiftModal({
  isOpen,
  initialSide,
  groomQr,
  brideQr,
  onClose,
}: GiftModalProps) {
  const [activeSide, setActiveSide] = useState<FamilySide>(initialSide);
  const [copied, setCopied] = useState(false);
  const { locale } = useLocale();
  const t = UI_TEXT[locale].gift;
  const locFamily = getLocalizedFamily(activeSide, locale);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const gift = weddingConfig.gifts[activeSide];
  const qrSrc = activeSide === "groom" ? groomQr : brideQr;

  const handleCopyAccount = async () => {
    if (!gift.accountNumber) return;
    const ok = await copyToClipboard(gift.accountNumber);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex h-[100dvh] w-screen items-center justify-center bg-[#040714]/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-rose-light bg-cream p-5 shadow-2xl sm:p-6"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp mừng cưới"
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-blush text-ink-soft transition hover:bg-blush-deep hover:text-rose-deep"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-blush-deep text-rose-deep">
                <Gift className="h-5 w-5" />
              </div>
              <p className="mt-2 font-script text-2xl text-rose-deep">
                Wedding Gift Box
              </p>
              <h3 className="font-serif text-2xl font-semibold text-ink">
                {t.modalTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                {t.modalDesc}
              </p>
            </div>

            {/* Switch Tabs: Groom / Bride */}
            <div className="mt-5 flex rounded-full border border-rose-light bg-blush/70 p-1">
              {(["groom", "bride"] as FamilySide[]).map((side) => {
                const selected = activeSide === side;
                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => {
                      setActiveSide(side);
                      setCopied(false);
                    }}
                    className={`relative flex-1 rounded-full py-2 text-xs font-semibold transition sm:text-sm ${
                      selected ? "text-cream" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="activeGiftTab"
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-full bg-rose-deep"
                      />
                    )}
                    <span className="relative z-10">
                      {side === "groom" ? t.tabGroom : t.tabBride}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* QR Card Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSide}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
                className="mt-5 rounded-2xl border border-rose-light/80 bg-blush/45 p-5 text-center"
              >
                <p className="font-serif text-lg font-semibold text-ink">
                  {locFamily.giftTitle}
                </p>
                <p className="text-xs text-ink-soft">{locFamily.giftSubtitle}</p>

                <div className="mx-auto mt-4 flex h-64 w-52 items-center justify-center overflow-hidden rounded-2xl border border-rose-light bg-white p-1.5 shadow-xs">
                  {qrSrc ? (
                    <img
                      src={qrSrc}
                      alt={`Mã QR ${gift.title}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-4 text-center">
                      <QrCode className="h-12 w-12 text-rose-main/70" />
                      <p className="mt-2 text-xs font-medium text-ink-soft">
                        Mã QR đang được cập nhật
                      </p>
                      <p className="mt-1 text-[11px] text-ink-muted">
                        Thả ảnh{" "}
                        <code>
                          {activeSide === "groom" ? "groom-qr.png" : "bride-qr.png"}
                        </code>{" "}
                        vào <code>public/images/qr/</code>
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-4 space-y-1 text-xs text-ink-soft">
                  <p>
                    {t.bankLabel}{" "}
                    <strong className="text-ink">{locFamily.bankName}</strong>
                  </p>
                  <p>
                    {t.holderLabel}{" "}
                    <strong className="text-ink">{gift.accountName}</strong>
                  </p>
                  {gift.accountNumber && (
                    <p>
                      {t.accountLabel}{" "}
                      <strong className="tracking-wider text-rose-deep">
                        {gift.accountNumber}
                      </strong>
                    </p>
                  )}
                </div>

                <div className="mt-4 flex justify-center gap-2.5">
                  {gift.accountNumber && (
                    <button
                      type="button"
                      onClick={handleCopyAccount}
                      className="inline-flex items-center gap-1.5 rounded-full bg-rose-deep px-4 py-2 text-xs font-semibold text-cream transition hover:bg-[#f7d0ba]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>{t.copiedAcc}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{t.copyAcc}</span>
                        </>
                      )}
                    </button>
                  )}

                  {qrSrc && (
                    <a
                      href={qrSrc}
                      download
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-main/40 bg-cream px-4 py-2 text-xs font-medium text-rose-deep transition hover:bg-blush"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{t.downloadQr}</span>
                    </a>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
