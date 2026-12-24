export type FamilySide = "groom" | "bride";
export type GuestSide = "groom" | "bride" | "both";

export interface EventSlot {
  id: string;
  side: FamilySide;
  shortLabel: string;
  title: string;
  subtitle: string;
  weekday: string;
  dateText: string;
  lunarDate?: string;
  timeText: string;
  startIso: string;
  endIso: string;
  locationName: string;
  address: string;
  copyAddress?: string;
  mapUrl: string;
  calendarDay: number;
}

export interface FamilyInfo {
  side: FamilySide;
  label: string;
  roleLabel: string;
  personName: string;
  fullName: string;
  shortBio: string;
  fatherName: string;
  motherName: string;
  mapUrl: string;
  defaultLocationName: string;
  defaultAddress: string;
  /** Điền SĐT hỗ trợ tìm đường (VD: "0912345678") để tự động hiện nút gọi nhanh bên cạnh Google Maps */
  contactName?: string;
  contactPhone?: string;
  slots: EventSlot[];
}

export interface StoryMilestone {
  id: string;
  date: string;
  title: string;
  description: string;
  tag: string;
  images: string[];
  imageCaptions?: string[];
}

export interface GiftAccount {
  side: FamilySide;
  title: string;
  subtitle: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  note: string;
}

export const weddingConfig = {
  couple: {
    groomName: "Văn Sơn",
    brideName: "Lan Hương",
    displayTitle: "Văn Sơn & Lan Hương",
    monogram: "VS & LH",
    tagline: "Save The Date",
    invitationOpening:
      "Cảm ơn gia đình hai bên và bạn bè đã đồng hành cùng tụi mình suốt thời gian qua. Rất mong được đón mọi người đến chung vui trong ngày cưới của Sơn & Hương.",
    officialDateText: "17 . 01 . 2027",
    officialDateFull: "Chủ Nhật, ngày 17 tháng 01 năm 2027",
    officialLunarDate: "ngày 10 tháng 12 năm 2026 Âm lịch (năm Bính Ngọ)",
    officialDateIso: "2027-01-17T11:00:00+07:00",
    calendarYear: 2027,
    calendarMonth: 1, // Tháng 1 (1-indexed)
    officialCalendarDay: 17,
  },

  /**
   * Cấu hình động (Dynamic) lịch trình riêng cho Nhà Trai & Nhà Gái.
   * Bạn có thể chỉnh giờ, sửa địa chỉ chữ hoặc thêm/bớt khung giờ trực tiếp trong mảng `slots` của từng nhà.
   * Cả trang thiệp chính, nút thêm lịch (.ics), Form RSVP và trang tạo link /tao-thiep sẽ tự cập nhật theo.
   */
  families: {
    groom: {
      side: "groom",
      label: "Nhà Trai",
      roleLabel: "Chú Rể",
      personName: "Văn Sơn",
      fullName: "Trần Văn Sơn",
      shortBio:
        "Hết 4 năm ngược xuôi tàu xe Hà Nội – Hải Phòng – Hải Dương, cuối cùng cũng đến ngày đón được Hương về chung một nhà.",
      fatherName: "Ông Trần Văn Hà",
      motherName: "Bà Trương Thị Tuyên",
      mapUrl: "https://maps.app.goo.gl/in3srdputuh2xZRd7",
      defaultLocationName: "Nhà văn hóa KDC Đông Nam",
      defaultAddress: "Phường Nguyễn Đại Năng, TP. Hải Phòng",
      contactName: "Chú rể Trần Văn Sơn",
      contactPhone: "0968 390 201",
      slots: [
        {
          id: "groom-sat-pm",
          side: "groom",
          shortLabel: "Chiều 16/01",
          title: "Tiệc Thân Mật Nhà Trai",
          subtitle:
            "Trân trọng mời quý khách đến dự bữa cơm thân mật cùng gia đình Nhà Trai",
          weekday: "Thứ Bảy",
          dateText: "16/01/2027",
          lunarDate: "09/12/2026 Âm lịch",
          timeText: "16:30",
          startIso: "2027-01-16T16:30:00+07:00",
          endIso: "2027-01-16T20:30:00+07:00",
          locationName: "Nhà văn hóa KDC Đông Nam",
          address: "Phường Nguyễn Đại Năng, TP. Hải Phòng",
          copyAddress:
            "Nhà văn hóa KDC Đông Nam, Phường Nguyễn Đại Năng, TP. Hải Phòng",
          mapUrl: "https://maps.app.goo.gl/in3srdputuh2xZRd7",
          calendarDay: 16,
        },
        {
          id: "groom-sun-am",
          side: "groom",
          shortLabel: "Trưa 17/01",
          title: "Lễ Thành Hôn Nhà Trai",
          subtitle: "Lễ Thành Hôn và tiệc cưới chính thức tại gia đình Nhà Trai",
          weekday: "Chủ Nhật",
          dateText: "17/01/2027",
          lunarDate: "10/12/2026 Âm lịch",
          timeText: "11:00",
          startIso: "2027-01-17T11:00:00+07:00",
          endIso: "2027-01-17T14:00:00+07:00",
          locationName: "Nhà văn hóa KDC Đông Nam",
          address: "Phường Nguyễn Đại Năng, TP. Hải Phòng",
          copyAddress:
            "Nhà văn hóa KDC Đông Nam, Phường Nguyễn Đại Năng, TP. Hải Phòng",
          mapUrl: "https://maps.app.goo.gl/in3srdputuh2xZRd7",
          calendarDay: 17,
        },
      ],
    },
    bride: {
      side: "bride",
      label: "Nhà Gái",
      roleLabel: "Cô Dâu",
      personName: "Lan Hương",
      fullName: "Trần Thị Lan Hương",
      shortBio:
        'Cô bác sĩ trẻ từng tuyên bố "không sản xuất chương trình kết bạn bốn phương", nhưng cuối cùng vẫn gật đầu đồng ý trong chuyến đi Nha Trang.',
      fatherName: "Ông Trần Văn Kỳ",
      motherName: "Bà Vũ Thị Hường",
      mapUrl: "https://maps.app.goo.gl/RnKyQwqAvXNCBTEv8",
      defaultLocationName: "Tư gia Nhà Gái",
      defaultAddress: "Đội 8, Thôn Phú Mễ, Xã Thanh Miện, TP. Hải Phòng",
      contactName: "Cô dâu Trần Thị Lan Hương",
      contactPhone: "0983 982 601",
      slots: [
        {
          id: "bride-sat-pm",
          side: "bride",
          shortLabel: "Chiều 16/01",
          title: "Tiệc Thân Mật Nhà Gái",
          subtitle:
            "Trân trọng mời quý khách đến dự bữa cơm thân mật cùng gia đình Nhà Gái",
          weekday: "Thứ Bảy",
          dateText: "16/01/2027",
          lunarDate: "09/12/2026 Âm lịch",
          timeText: "17:00",
          startIso: "2027-01-16T17:00:00+07:00",
          endIso: "2027-01-16T21:00:00+07:00",
          locationName: "Tư gia Nhà Gái",
          address: "Đội 8, Thôn Phú Mễ, Xã Thanh Miện, TP. Hải Phòng",
          copyAddress: "Đội 8, Thôn Phú Mễ, Xã Thanh Miện, TP. Hải Phòng",
          mapUrl: "https://maps.app.goo.gl/RnKyQwqAvXNCBTEv8",
          calendarDay: 16,
        },
        {
          id: "bride-sun-am",
          side: "bride",
          shortLabel: "Sáng 17/01",
          title: "Lễ Vu Quy Nhà Gái",
          subtitle: "Lễ Vu Quy và tiệc cưới chính thức tại gia đình Nhà Gái",
          weekday: "Chủ Nhật",
          dateText: "17/01/2027",
          lunarDate: "10/12/2026 Âm lịch",
          timeText: "09:00",
          startIso: "2027-01-17T09:00:00+07:00",
          endIso: "2027-01-17T12:30:00+07:00",
          locationName: "Tư gia Nhà Gái",
          address: "Đội 8, Thôn Phú Mễ, Xã Thanh Miện, TP. Hải Phòng",
          copyAddress: "Đội 8, Thôn Phú Mễ, Xã Thanh Miện, TP. Hải Phòng",
          mapUrl: "https://maps.app.goo.gl/RnKyQwqAvXNCBTEv8",
          calendarDay: 17,
        },
      ],
    },
  } satisfies Record<FamilySide, FamilyInfo>,

  /**
   * Câu chuyện tình yêu của Sơn & Hương (5 mốc thời gian).
   * Đã ghép toàn bộ 28 ảnh kỷ niệm trong `public/images/story/` (+ 2 ảnh cưới chương cuối)
   * theo đúng dòng thời gian sự kiện; tự động nén WebP siêu nhẹ lúc `prebuild`.
   */
  loveStory: [
    {
      id: "banh-mi-29-tet",
      date: "20/01/2023",
      tag: "Chương 01",
      title: 'Khởi đầu từ tiệm bánh mì và pha "suýt tạch"',
      description:
        'Mọi chuyện bắt đầu vào chiều 29 Tết ở tiệm bánh mì nhà Xuân. Lúc đó mình chỉ buột miệng nhờ Xuân giới thiệu người yêu cho vui, ai ngờ nhận ngay một câu phủ đầu khá gắt từ Hương: "Nhưng t không sản xuất chương trình kết bạn bốn phương nhé". Nghĩ bụng chắc hỏng rồi, may mà sau đó Hương lại bật đèn xanh nhẹ — thế là mình đánh liều nhắn tin làm quen luôn.',
      images: [
        "/images/story/tin nhắn đầu tiên.jpg",
        "/images/story/tin nhắn suýt thì bị từ chối lần đầu.jpg",
      ],
      imageCaptions: [
        "Tin nhắn đầu tiên mình gửi cho Hương",
        'Câu phủ đầu làm mình tưởng "toang" luôn từ đầu',
      ],
    },
    {
      id: "chuyen-tau-do-danh",
      date: "Tháng 02/2023",
      tag: "Chương 02",
      title: "Chuyến tàu đi dỗ và chiếc vòng đôi",
      description:
        "Lần hẹn đầu tiên lại bể kèo ngay phút chót vì Hương đang là sinh viên năm cuối Y Hải Phòng, vừa trực xong nên quá mệt. Chưa kịp gặp mặt ngoài đời mà hai đứa đã kịp dỗi nhau qua tin nhắn. Sáng hôm sau trời mùa đông còn tối om, mình dậy sớm đạp xe ra ga Hà Nội, mua vé tàu về Hải Phòng để dỗ. Nhờ có Xuân làm cầu nối, buổi đi xem phim ở AEON Lê Chân cũng diễn ra suôn sẻ — và mình cuối cùng cũng tặng được chiếc vòng đôi đã chuẩn bị từ trước cho Hương.",
      images: [
        "/images/story/tặng vòng cho bạn gái.jpg",
        "/images/story/vé xem phim lần đầu với bạn gái.jpg",
        "/images/story/ga hà nội.jpg",
        "/images/story/đạp xe trời sáng sớm mùa đông trời còn tối.jpg",
        "/images/story/quần áo giầy mới gọn gàng để chuẩn bị gặp bạn gái.jpg",
        "/images/story/vé tàu lần 1.jpg",
        "/images/story/cách nhau 5 phút nhưng không thể gặp.jpg",
      ],
      imageCaptions: [
        "Cuối cùng cũng tặng được chiếc vòng đôi cho Hương",
        "Vé xem phim lần đầu tiên của hai đứa ở AEON Lê Chân",
        "Ga Hà Nội — chuẩn bị lên chuyến tàu về Hải Phòng",
        "Đạp xe ra ga sáng sớm mùa đông trời còn tối om",
        "Ăn mặc chỉnh tề, giày mới sẵn sàng đi gặp bạn gái",
        "Tấm vé tàu đầu tiên xuôi về Hải Phòng",
        "Lần hẹn đầu cách nhau có 5 phút mà không gặp được",
      ],
    },
    {
      id: "nhung-chuyen-xe-kien-tri",
      date: "2023 – 2025",
      tag: "Chương 03",
      title: "Những chuyến tàu xe suốt hai năm yêu xa",
      description:
        "Hai năm yêu xa của bọn mình gần như gắn liền với vé tàu, vé xe. Hết tàu Hà Nội – Hải Phòng, lại đến xe khách sang Quảng Ninh đợt Hương đi thực tập, rồi nguyên năm 2025 là đủ 52 cuối tuần đi tuyến buýt 202 về Hải Dương. Nắng hay mưa, mệt hay rảnh, cứ cuối tuần là mình lại xách ba lô đi gặp Hương, thành thói quen lúc nào không hay.",
      images: [
        "/images/story/đi tàu cùng bạn gái.jpg",
        "/images/story/lần gặp tiếp theo.jpg",
        "/images/story/chức mừng sinh nhật.jpg",
        "/images/story/đạp xe.jpg",
        "/images/story/vé tàu lần 2.jpg",
        "/images/story/vé các lần gặp tiếp theo.jpg",
      ],
      imageCaptions: [
        "Đi tàu cùng Hương",
        "Một lần gặp tiếp theo của hai đứa",
        "Chúc mừng sinh nhật bên nhau",
        "Cuối tuần cùng nhau đạp xe",
        "Vé tàu chuyến thứ hai",
        "Xấp vé tàu xe của những cuối tuần đi gặp nhau",
      ],
    },
    {
      id: "loi-dong-y-duoi-day-bien",
      date: "Tháng 09/2026",
      tag: "Chương 04",
      title: "Màn cầu hôn dưới đáy biển",
      description:
        "Sau mấy chuyến đi cùng nhau từ Hạ Long, Đà Nẵng đến Hội An, chuyến đi Nha Trang là lần mình chuẩn bị kỹ nhất. Nhân lúc đi lặn biển, mình tranh thủ cầu hôn Hương ngay dưới nước — vừa bất ngờ, vừa khó mà nói không, và cuối cùng Hương cũng gật đầu.",
      images: [
        "/images/story/cầu hôn dưới biển.jpg",
        "/images/story/đi chơi nha trang.jpg",
        "/images/story/đi chơi hội an.jpg",
        "/images/story/đi chơi bà nà hills.jpg",
        "/images/story/đi chơi nha trang 2.jpg",
        "/images/story/đi chơi hạ long.jpg",
        "/images/story/đi chơi hạ long 2.jpg",
        "/images/story/đợi đồ ăn ở hạ long.jpg",
        "/images/story/đi chơi biển.jpg",
        "/images/story/đi chơi ở biển.jpg",
        "/images/story/tiếp tục đi chơi biển.jpg",
        "/images/story/đi chơi ở biển tiếp .jpg",
      ],
      imageCaptions: [
        "Cầu hôn Hương ngay dưới đáy biển Nha Trang",
        "Chuyến đi Nha Trang",
        "Đi chơi phố cổ Hội An",
        "Đi chơi Bà Nà Hills – Đà Nẵng",
        "Nha Trang",
        "Chuyến đi Hạ Long",
        "Check-in Hạ Long",
        "Ngồi đợi đồ ăn ở Hạ Long",
        "Đi chơi biển",
        "Ở biển cùng nhau",
        "Lại tiếp tục đi biển",
        "Thêm một chuyến ra biển nữa",
      ],
    },
    {
      id: "ve-chung-mot-nha",
      date: "16 – 17/01/2027",
      tag: "Chương 05",
      title: "Về chung một nhà",
      description:
        "Từ những chuyến xe ngược xuôi cuối tuần, cuối cùng bọn mình cũng đi đến ngày cưới. Cảm ơn gia đình hai bên và bạn bè đã luôn chứng kiến, ủng hộ hai đứa suốt thời gian qua. Từ giờ không còn phải canh giờ xe buýt hay mua vé tàu nữa — hai đứa chính thức về chung một nhà rồi.",
      images: [
        "/images/gallery/Bản sao của ANH06294.JPG",
        "/images/story/hai gia đình gặp nhau lần đầu.jpg",
        "/images/gallery/Bản sao của ANH05777.JPG",
      ],
      imageCaptions: [
        "Chính thức về chung một nhà",
        "Ngày hai gia đình gặp mặt lần đầu",
        "Hẹn gặp mọi người ngày 16 – 17/01/2027",
      ],
    },
  ] satisfies StoryMilestone[],

  /**
   * Hộp mừng cưới — cập nhật tên ngân hàng & số tài khoản tại đây,
   * và thả ảnh QR vào public/images/qr/groom-qr.png & public/images/qr/bride-qr.png
   */
  gifts: {
    groom: {
      side: "groom",
      title: "Mừng Cưới Nhà Trai",
      subtitle: "Chú rể Văn Sơn",
      bankName: "VIB (Ngân hàng Quốc Tế)",
      accountName: "TRẦN VĂN SƠN",
      accountNumber: "968390201",
      note: "Chúc mừng hạnh phúc Văn Sơn & Lan Hương",
    },
    bride: {
      side: "bride",
      title: "Mừng Cưới Nhà Gái",
      subtitle: "Cô dâu Lan Hương",
      bankName: "VPBank",
      accountName: "TRAN THI LAN HUONG",
      accountNumber: "555519031999",
      note: "Chúc mừng hạnh phúc Văn Sơn & Lan Hương",
    },
  } satisfies Record<FamilySide, GiftAccount>,

  /**
   * Gợi ý lời chúc nhanh 1 chạm cho khách mời
   */
  wishPresets: [
    "Chúc Sơn & Hương trăm năm hạnh phúc, sống với nhau thật vui và bình an nhé!",
    "Chúc mừng hai bạn chính thức về chung một nhà. Sớm có tin vui nhé!",
    "Hết cảnh yêu xa rồi, chúc hai vợ chồng lúc nào cũng hòa thuận và nhiều tiếng cười!",
    "Chúc hai bạn có một ngày cưới thật trọn vẹn và chặng đường sắp tới nhiều sức khỏe, may mắn!",
    "Happy Wedding Sơn & Hương! Chúc hai bạn luôn yêu thương và đồng hành cùng nhau thật bền lâu nhé.",
  ],
} as const;

export function getFamilySlots(side: FamilySide): EventSlot[] {
  return weddingConfig.families[side].slots;
}

export function getAllSlots(): EventSlot[] {
  return [
    ...weddingConfig.families.groom.slots,
    ...weddingConfig.families.bride.slots,
  ];
}

export function findSlotById(slotId?: string | null): EventSlot | null {
  if (!slotId) return null;
  return getAllSlots().find((slot) => slot.id === slotId) ?? null;
}

export function getBothDaysSlotId(side: GuestSide): string {
  if (side === "groom") return "groom-both";
  if (side === "bride") return "bride-both";
  return "both-days";
}

export function isBothDaysSlotId(slotId?: string | null): boolean {
  return slotId === "both" || slotId === "groom-both" || slotId === "bride-both" || slotId === "both-days";
}

export function getBothDaysSummary(side: GuestSide): string {
  if (side === "groom" || side === "bride") {
    const slots = weddingConfig.families[side].slots;
    return slots.map((s) => `${s.shortLabel} (${s.timeText})`).join(" & ");
  }
  return "Chiều 16/01 & Ngày 17/01/2027";
}

export function formatEventSlotLabel(slotId: string): string {
  if (slotId === "groom-both") {
    return `Tham dự cả 2 ngày — Nhà Trai (${getBothDaysSummary("groom")})`;
  }
  if (slotId === "bride-both") {
    return `Tham dự cả 2 ngày — Nhà Gái (${getBothDaysSummary("bride")})`;
  }
  if (slotId === "both" || slotId === "both-days") {
    return `Tham dự cả 2 ngày (${getBothDaysSummary("both")})`;
  }
  const matched = findSlotById(slotId);
  if (matched) {
    return `${matched.title} (${matched.timeText} — ${matched.weekday}, ${matched.dateText})`;
  }
  return slotId;
}

export interface InvitationQueryInput {
  to?: string;
  side?: string;
  slot?: string;
  time?: string;
  date?: string;
}

export interface ResolvedInvitation {
  guestName: string | null;
  preferredSide: FamilySide;
  hasExplicitSide: boolean;
  invitedAllDays: boolean;
  highlightedSlotIds: string[];
  spotlightSlot: EventSlot | null;
  countdownIso: string;
  countdownLabel: string;
}

function buildCustomSlotIso(baseIso: string, dateText?: string, timeText?: string): string {
  try {
    let year = 2027;
    let month = 1;
    let day = 17;
    let hour = 9;
    let minute = 30;

    const baseDate = new Date(baseIso);
    if (!Number.isNaN(baseDate.getTime())) {
      const m = baseIso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
      if (m) {
        year = Number(m[1]);
        month = Number(m[2]);
        day = Number(m[3]);
        hour = Number(m[4]);
        minute = Number(m[5]);
      }
    }

    if (dateText) {
      const dm = dateText.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);
      if (dm) {
        day = Number(dm[1]);
        month = Number(dm[2]);
        year = Number(dm[3]);
      }
    }

    if (timeText) {
      const tm = timeText.match(/^(\d{1,2})[:hH](\d{2})$/);
      if (tm) {
        hour = Math.min(23, Math.max(0, Number(tm[1])));
        minute = Math.min(59, Math.max(0, Number(tm[2])));
      }
    }

    const pad = (n: number) => String(n).padStart(2, "0");
    return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00+07:00`;
  } catch {
    return baseIso;
  }
}

export function resolveInvitationContext(
  input: InvitationQueryInput
): ResolvedInvitation {
  const guestName = input.to?.trim() ? input.to.trim().slice(0, 80) : null;
  const bothDaysRequested = isBothDaysSlotId(input.slot);
  const matchedSlot = bothDaysRequested ? null : findSlotById(input.slot);

  let preferredSide: FamilySide = "groom";
  let hasExplicitSide = false;

  if (input.side === "bride" || input.side === "groom") {
    preferredSide = input.side;
    hasExplicitSide = true;
  } else if (input.slot === "bride-both") {
    preferredSide = "bride";
    hasExplicitSide = true;
  } else if (input.slot === "groom-both") {
    preferredSide = "groom";
    hasExplicitSide = true;
  } else if (matchedSlot) {
    preferredSide = matchedSlot.side;
    hasExplicitSide = true;
  }

  if (bothDaysRequested) {
    const familySlots = weddingConfig.families[preferredSide].slots;
    const firstSlot = familySlots[0];
    return {
      guestName,
      preferredSide,
      hasExplicitSide,
      invitedAllDays: true,
      highlightedSlotIds: familySlots.map((s) => s.id),
      spotlightSlot: null,
      countdownIso: firstSlot?.startIso || weddingConfig.couple.officialDateIso,
      countdownLabel: firstSlot
        ? `Đếm ngược tới tiệc đầu tiên • ${firstSlot.timeText} (${firstSlot.dateText})`
        : "Đếm ngược tới ngày chung đôi 17/01/2027",
    };
  }

  let spotlightSlot: EventSlot | null = matchedSlot ? { ...matchedSlot } : null;

  const customTime = input.time?.trim();
  const customDate = input.date?.trim();

  if (spotlightSlot && (customTime || customDate)) {
    const updatedDate = customDate || spotlightSlot.dateText;
    const updatedTime = customTime || spotlightSlot.timeText;
    const dayMatch = updatedDate.match(/^(\d{1,2})[\/.-]/);
    spotlightSlot = {
      ...spotlightSlot,
      dateText: updatedDate,
      timeText: updatedTime,
      startIso: buildCustomSlotIso(spotlightSlot.startIso, updatedDate, updatedTime),
      calendarDay: dayMatch ? Number(dayMatch[1]) : spotlightSlot.calendarDay,
    };
  }

  const mainCeremonySlot =
    weddingConfig.families[preferredSide].slots[1] ??
    weddingConfig.families[preferredSide].slots[0];

  return {
    guestName,
    preferredSide,
    hasExplicitSide,
    invitedAllDays: false,
    highlightedSlotIds: spotlightSlot ? [spotlightSlot.id] : [],
    spotlightSlot,
    countdownIso: spotlightSlot
      ? spotlightSlot.startIso
      : hasExplicitSide && mainCeremonySlot
      ? mainCeremonySlot.startIso
      : weddingConfig.couple.officialDateIso,
    countdownLabel: spotlightSlot
      ? `Đếm ngược tới ${spotlightSlot.title} • ${spotlightSlot.timeText} (${spotlightSlot.dateText})`
      : hasExplicitSide && mainCeremonySlot
      ? `Đếm ngược tới ${mainCeremonySlot.title} • ${mainCeremonySlot.timeText} (17/01/2027)`
      : "Đếm ngược tới ngày chung đôi 17/01/2027",
  };
}
