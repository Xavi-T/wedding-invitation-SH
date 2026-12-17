"use client";

/**
 * Giữ cuộn gốc trực tiếp của trình duyệt & hệ điều hành (zero wheel-hijack latency)
 * để lăn chuột trên máy tính và vuốt tay trên điện thoại đạt trọn vẹn 60–120Hz không bị trễ.
 */
export function SmoothScrollProvider({
  children,
}: {
  enabled: boolean;
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
