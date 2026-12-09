import nodemailer from "nodemailer";

export interface RsvpEmailPayload {
  guestName: string;
  sideLabel: string;
  slotLabel: string;
  attendanceLabel: string;
  attendanceStatus: "attending" | "declined" | "maybe";
  guestCount: number;
  note: string;
  submittedAt: string;
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim() &&
      process.env.RSVP_NOTIFY_EMAIL?.trim()
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderRsvpEmailHtml(data: RsvpEmailPayload): string {
  const badgeColor =
    data.attendanceStatus === "attending"
      ? "#4F7A5E"
      : data.attendanceStatus === "maybe"
      ? "#B27A43"
      : "#A45B66";

  const badgeBg =
    data.attendanceStatus === "attending"
      ? "#E8F3EC"
      : data.attendanceStatus === "maybe"
      ? "#FDF2E3"
      : "#FAEBEF";

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:24px;background-color:#FFFDF9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#46393A;">
  <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #F2D7DC;border-radius:20px;overflow:hidden;box-shadow:0 12px 30px rgba(212,140,152,0.12);">
    <div style="background:linear-gradient(135deg,#FDF2F4 0%,#FFF8F3 100%);padding:28px 24px;text-align:center;border-bottom:1px solid #F6E2E6;">
      <div style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#B87884;margin-bottom:6px;">
        Thông Báo Xác Nhận Tham Dự
      </div>
      <h1 style="margin:0;font-size:26px;font-weight:600;color:#46393A;">
        Văn Sơn &amp; Lan Hương
      </h1>
      <div style="margin-top:8px;font-size:13px;color:#847173;">
        17 . 01 . 2027
      </div>
    </div>

    <div style="padding:26px 24px;">
      <div style="text-align:center;margin-bottom:22px;">
        <span style="display:inline-block;padding:8px 18px;border-radius:999px;background:${badgeBg};color:${badgeColor};font-weight:600;font-size:14px;">
          ${escapeHtml(data.attendanceLabel)}
        </span>
      </div>

      <table style="width:100%;border-collapse:collapse;font-size:15px;">
        <tr>
          <td style="padding:10px 0;color:#847173;width:38%;border-bottom:1px solid #F8ECEE;">Khách mời</td>
          <td style="padding:10px 0;font-weight:600;color:#46393A;border-bottom:1px solid #F8ECEE;">${escapeHtml(data.guestName)}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;color:#847173;border-bottom:1px solid #F8ECEE;">Khách phía</td>
          <td style="padding:10px 0;font-weight:500;color:#46393A;border-bottom:1px solid #F8ECEE;">${escapeHtml(data.sideLabel)}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;color:#847173;border-bottom:1px solid #F8ECEE;">Khung giờ dự kiến</td>
          <td style="padding:10px 0;font-weight:500;color:#46393A;border-bottom:1px solid #F8ECEE;">${escapeHtml(data.slotLabel)}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;color:#847173;border-bottom:1px solid #F8ECEE;">Số lượng người</td>
          <td style="padding:10px 0;font-weight:600;color:#46393A;border-bottom:1px solid #F8ECEE;">${data.attendanceStatus === "declined" ? "0 người" : `${data.guestCount} người`}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;color:#847173;vertical-align:top;">Ghi chú / Lời nhắn</td>
          <td style="padding:10px 0;color:#46393A;line-height:1.5;">${data.note ? escapeHtml(data.note) : "<em style='color:#B09FA1;'>Không có ghi chú thêm</em>"}</td>
        </tr>
      </table>

      <div style="margin-top:24px;padding-top:16px;border-top:1px dashed #EED5DA;font-size:12px;color:#9B898B;text-align:center;">
        Gửi từ Website Thiệp Cưới Online lúc ${escapeHtml(data.submittedAt)}
      </div>
    </div>
  </div>
</body>
</html>`;
}

export async function sendRsvpNotificationEmail(
  payload: RsvpEmailPayload
): Promise<{ sent: boolean; previewMode?: boolean; error?: string }> {
  if (!isSmtpConfigured()) {
    console.info("[RSVP Preview Mode — SMTP chưa cấu hình trong .env.local]", payload);
    return { sent: false, previewMode: true };
  }

  try {
    const port = Number(process.env.SMTP_PORT || 465);
    const secure =
      process.env.SMTP_SECURE !== undefined
        ? process.env.SMTP_SECURE === "true"
        : port === 465;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER?.trim(),
        pass: process.env.SMTP_PASS?.replace(/\s+/g, ""),
      },
    });

    const subject = `[RSVP Thiệp Cưới] ${payload.guestName} — ${payload.attendanceLabel} (${payload.slotLabel})`;

    await transporter.sendMail({
      from: `"Thiệp Cưới Văn Sơn & Lan Hương" <${process.env.SMTP_USER}>`,
      to: process.env.RSVP_NOTIFY_EMAIL,
      subject,
      html: renderRsvpEmailHtml(payload),
    });

    return { sent: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown SMTP error";
    console.error("[RSVP Email Error]", message);
    return { sent: false, error: message };
  }
}
