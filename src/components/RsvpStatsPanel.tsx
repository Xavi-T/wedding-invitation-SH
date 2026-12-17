"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  HelpCircle,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  Users,
  XCircle,
} from "lucide-react";
import type { RsvpRecord } from "@/lib/supabase";

interface RsvpSummary {
  totalResponses: number;
  attendingResponses: number;
  attendingGuests: number;
  maybeResponses: number;
  maybeGuests: number;
  declinedResponses: number;
  bySide: {
    groomGuests: number;
    brideGuests: number;
    bothGuests: number;
  };
  byDay: {
    sat16Guests: number;
    sun17Guests: number;
    bothDaysGuests: number;
  };
}

interface AdminRsvpResponse {
  source: string;
  needsServiceKey: boolean;
  summary: RsvpSummary;
  rsvps: RsvpRecord[];
  error?: string;
}

const SIDE_LABELS: Record<RsvpRecord["side"], string> = {
  groom: "Nhà Trai",
  bride: "Nhà Gái",
  both: "Bạn chung",
};

const ATTENDANCE_BADGE: Record<
  RsvpRecord["attendance"],
  { label: string; className: string }
> = {
  attending: {
    label: "Chắc chắn đến",
    className: "border border-sage-main/30 bg-sage-soft text-[#9CE0CD]",
  },
  maybe: {
    label: "Chưa chắc chắn",
    className: "border border-[#F4D3A4]/30 bg-[#2C2540] text-[#F4D3A4]",
  },
  declined: {
    label: "Không thể tham dự",
    className: "border border-rose-deep/30 bg-blush-deep text-rose-deep",
  },
};

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Ho_Chi_Minh",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function escapeCsvCell(value: string | number): string {
  const s = String(value ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export function RsvpStatsPanel({ adminPin }: { adminPin: string }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AdminRsvpResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [sideFilter, setSideFilter] = useState<"all" | RsvpRecord["side"]>("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | RsvpRecord["attendance"]
  >("all");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchRsvps = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/rsvps", {
        headers: adminPin ? { "x-admin-pin": adminPin } : undefined,
        cache: "no-store",
      });
      const json = (await res.json()) as AdminRsvpResponse;
      if (!res.ok) {
        setError(json.error || "Không thể tải thống kê RSVP.");
        return;
      }
      setData(json);
    } catch {
      setError("Lỗi kết nối khi tải danh sách RSVP.");
    } finally {
      setLoading(false);
    }
  }, [adminPin]);

  useEffect(() => {
    void fetchRsvps();
  }, [fetchRsvps]);

  const filteredRsvps = useMemo(() => {
    const rows = data?.rsvps ?? [];
    const q = searchTerm.trim().toLowerCase();
    return rows.filter((item) => {
      if (sideFilter !== "all" && item.side !== sideFilter) return false;
      if (statusFilter !== "all" && item.attendance !== statusFilter) return false;
      if (
        q &&
        !item.guest_name.toLowerCase().includes(q) &&
        !(item.note || "").toLowerCase().includes(q) &&
        !(item.event_slot || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data, sideFilter, statusFilter, searchTerm]);

  const handleExportCsv = () => {
    const rows = filteredRsvps;
    const headers = [
      "Khách mời",
      "Phía",
      "Buổi tham dự",
      "Trạng thái",
      "Số người",
      "Ghi chú",
      "Thời gian gửi",
    ];
    const lines = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((r) =>
        [
          r.guest_name,
          SIDE_LABELS[r.side],
          r.event_slot,
          ATTENDANCE_BADGE[r.attendance].label,
          r.guest_count,
          r.note || "",
          formatDateTime(r.created_at),
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];

    // UTF-8 BOM để mở trực tiếp trong Microsoft Excel hiển thị đủ dấu tiếng Việt
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `danh-sach-rsvp-van-son-lan-huong.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading && !data) {
    return (
      <div className="glass-card flex items-center justify-center gap-2 rounded-3xl p-10 text-sm text-ink-soft">
        <Loader2 className="h-4 w-4 animate-spin text-rose-deep" />
        <span>Đang tải thống kê RSVP...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card rounded-3xl p-8 text-center">
        <p className="text-sm font-medium text-[#A44D5A]">{error}</p>
        <button
          type="button"
          onClick={() => void fetchRsvps()}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-rose-deep px-5 py-2 text-xs font-medium text-cream"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Thử lại</span>
        </button>
      </div>
    );
  }

  const summary = data?.summary;
  const estTables6 = summary ? Math.ceil(summary.attendingGuests / 6) : 0;
  const estTables10 = summary ? Math.ceil(summary.attendingGuests / 10) : 0;

  return (
    <div className="space-y-6">
      {data?.needsServiceKey && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#F4D3A4]/35 bg-[#231F3D] p-4 text-xs leading-relaxed text-[#F5DEC0]">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F4D3A4]" />
          <div>
            <p className="font-semibold">
              Bảng <code>rsvps</code> trên Supabase đang được khóa bảo mật RLS
            </p>
            <p className="mt-1">
              Để đọc toàn bộ danh sách RSVP trực tiếp ngay tại đây, bạn vào{" "}
              <strong>Supabase → Project Settings → API Keys</strong>, copy khóa{" "}
              <strong>Secret / service_role</strong> và thêm vào biến môi trường{" "}
              <code>SUPABASE_SERVICE_ROLE_KEY</code> trên <code>.env.local</code>{" "}
              và Vercel. *(Mọi phản hồi RSVP vẫn đang gửi đầy đủ về Gmail của bạn bình thường.)*
            </p>
          </div>
        </div>
      )}

      {/* Top KPI Cards */}
      {summary && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#9CE0CD]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Chắc chắn đến</span>
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-ink">
              {summary.attendingGuests}
              <span className="ml-1 font-sans text-xs font-normal text-ink-soft">
                người
              </span>
            </p>
            <p className="mt-1 text-[11px] text-ink-muted">
              {summary.attendingResponses} lượt · ~{estTables6} mâm 6 /{" "}
              {estTables10} mâm 10
            </p>
          </div>

          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#F4D3A4]">
              <HelpCircle className="h-4 w-4" />
              <span>Chưa chắc chắn</span>
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-ink">
              {summary.maybeGuests}
              <span className="ml-1 font-sans text-xs font-normal text-ink-soft">
                người
              </span>
            </p>
            <p className="mt-1 text-[11px] text-ink-muted">
              {summary.maybeResponses} lượt phản hồi
            </p>
          </div>

          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-rose-deep">
              <XCircle className="h-4 w-4" />
              <span>Không thể dự</span>
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-ink">
              {summary.declinedResponses}
              <span className="ml-1 font-sans text-xs font-normal text-ink-soft">
                lượt
              </span>
            </p>
            <p className="mt-1 text-[11px] text-ink-muted">
              Tổng phản hồi: {summary.totalResponses}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-ink-soft">
              <Users className="h-4 w-4 text-rose-deep" />
              <span>Theo buổi tiệc</span>
            </div>
            <div className="mt-2 space-y-1 text-xs text-ink">
              <p>
                Chiều 16/01: <strong>{summary.byDay.sat16Guests}</strong> người
              </p>
              <p>
                Sáng 17/01: <strong>{summary.byDay.sun17Guests}</strong> người
              </p>
              <p className="text-[11px] text-ink-muted">
                (Trong đó cả 2 ngày: {summary.byDay.bothDaysGuests} người)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Breakdown by Family Side */}
      {summary && (
        <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3.5 text-xs text-ink-soft">
          <div className="flex flex-wrap gap-4">
            <span>
              Khách <strong>Nhà Trai</strong> xác nhận:{" "}
              <strong className="text-ink">{summary.bySide.groomGuests}</strong>{" "}
              người
            </span>
            <span>
              Khách <strong>Nhà Gái</strong> xác nhận:{" "}
              <strong className="text-ink">{summary.bySide.brideGuests}</strong>{" "}
              người
            </span>
            <span>
              <strong>Bạn chung</strong> xác nhận:{" "}
              <strong className="text-ink">{summary.bySide.bothGuests}</strong>{" "}
              người
            </span>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void fetchRsvps()}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-main/35 bg-cream px-3.5 py-1.5 font-medium text-ink-soft transition hover:bg-blush hover:text-rose-deep"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Làm mới</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredRsvps.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-deep px-3.5 py-1.5 font-semibold text-cream transition hover:bg-[#f7d0ba] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Xuất Excel (CSV)</span>
            </button>
          </div>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="glass-card rounded-3xl p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm tên khách, buổi tiệc hoặc ghi chú..."
              className="w-full rounded-2xl border border-rose-light bg-cream py-2.5 pr-4 pl-10 text-base text-ink outline-none focus:border-rose-main sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex">
            <select
              value={sideFilter}
              onChange={(e) =>
                setSideFilter(e.target.value as "all" | RsvpRecord["side"])
              }
              className="rounded-2xl border border-rose-light bg-cream px-3 py-2.5 text-base text-ink outline-none focus:border-rose-main sm:text-sm"
            >
              <option value="all">Tất cả 2 nhà</option>
              <option value="groom">Nhà Trai</option>
              <option value="bride">Nhà Gái</option>
              <option value="both">Bạn chung</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as "all" | RsvpRecord["attendance"]
                )
              }
              className="rounded-2xl border border-rose-light bg-cream px-3 py-2.5 text-base text-ink outline-none focus:border-rose-main sm:text-sm"
            >
              <option value="all">Mọi trạng thái</option>
              <option value="attending">Chắc chắn đến</option>
              <option value="maybe">Chưa chắc chắn</option>
              <option value="declined">Không thể dự</option>
            </select>
          </div>
        </div>

        {/* List */}
        <div className="mt-4 space-y-2.5">
          {filteredRsvps.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-muted">
              Chưa có dữ liệu RSVP nào khớp bộ lọc.
            </p>
          ) : (
            filteredRsvps.map((item) => {
              const badge = ATTENDANCE_BADGE[item.attendance];
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-rose-light/70 bg-cream/90 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink">
                        {item.guest_name}
                      </span>
                      <span className="rounded-full bg-blush px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
                        {SIDE_LABELS[item.side]}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    <span className="text-xs font-semibold text-rose-deep">
                      {item.attendance === "declined"
                        ? "0 người"
                        : `${item.guest_count} người`}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs text-ink-soft">
                    {item.event_slot}
                  </p>

                  {item.note && (
                    <p className="mt-1.5 rounded-xl bg-blush/50 px-3 py-1.5 text-xs text-ink">
                      Ghi chú: {item.note}
                    </p>
                  )}

                  <p className="mt-1.5 text-[11px] text-ink-muted">
                    Gửi lúc {formatDateTime(item.created_at)}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
