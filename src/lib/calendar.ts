import type { EventSlot } from "@/config/wedding";

function formatIcsUtc(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "20270117T023000Z";
  }
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function downloadEventIcs(slot: EventSlot, guestName?: string | null): void {
  const nowStamp = formatIcsUtc(new Date().toISOString());
  const dtStart = formatIcsUtc(slot.startIso);
  const dtEnd = formatIcsUtc(slot.endIso);

  const summary = `${slot.title} — Văn Sơn & Lan Hương`;
  const descriptionLines = [
    guestName ? `Thiệp mời trân trọng gửi tới ${guestName}.` : "Thiệp mời cưới Văn Sơn & Lan Hương.",
    slot.subtitle,
    `Thời gian: ${slot.timeText} - ${slot.weekday}, ${slot.dateText}`,
    `Chỉ đường Google Maps: ${slot.mapUrl}`,
  ];

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//VanSon-LanHuong//Wedding Invitation//VI",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${slot.id}-vanson-lanhuong@wedding`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(descriptionLines.join("\n"))}`,
    `LOCATION:${escapeIcsText(`${slot.locationName} (${slot.mapUrl})`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `thiep-cuoi-van-son-lan-huong-${slot.id}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
