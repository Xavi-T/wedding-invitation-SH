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
  mapUrl: string;
  calendarDay: number;
}

export interface FamilyInfo {
  side: FamilySide;
  label: string;
  roleLabel: string;
  personName: string;
  shortBio: string;
  fatherName: string;
  motherName: string;
  mapUrl: string;
  defaultLocationName: string;
  defaultAddress: string;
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
      "Hôn nhân không phải là đích đến, mà là khởi đầu của hành trình hai trái tim cùng chung một nhịp đập. Sự hiện diện và lời chúc phúc của quý vị là món quà trân quý nhất trong ngày trọng đại của chúng mình.",
    officialDateText: "17 . 01 . 2027",
    officialDateFull: "Chủ Nhật, ngày 17 tháng 01 năm 2027",
    officialDateIso: "2027-01-17T08:00:00+07:00",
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
      shortBio:
        "Chàng trai trầm ấm, luôn mang theo sự dịu dàng và bình yên để đồng hành cùng Lan Hương trên chặng đường phía trước.",
      fatherName: "Ông Trần Văn Hà",
      motherName: "Bà Trương Thị Tuyên",
      mapUrl: "https://maps.app.goo.gl/in3srdputuh2xZRd7",
      defaultLocationName: "Tư gia Nhà Trai",
      defaultAddress: "Địa điểm tổ chức Nhà Trai (Nhấn nút chỉ đường Google Maps bên dưới)",
      slots: [
        {
          id: "groom-sat-pm",
          side: "groom",
          shortLabel: "Chiều 16/01",
          title: "Tiệc Thân Mật Nhà Trai",
          subtitle: "Trân trọng đón tiếp quý khách dùng bữa cơm thân mật",
          weekday: "Thứ Bảy",
          dateText: "16/01/2027",
          lunarDate: "",
          timeText: "16:30",
          startIso: "2027-01-16T16:30:00+07:00",
          endIso: "2027-01-16T20:30:00+07:00",
          locationName: "Tư gia Nhà Trai",
          address: "Địa điểm tổ chức Nhà Trai (Xem chỉ đường chi tiết trên Google Maps)",
          mapUrl: "https://maps.app.goo.gl/in3srdputuh2xZRd7",
          calendarDay: 16,
        },
        {
          id: "groom-sun-am",
          side: "groom",
          shortLabel: "Sáng 17/01",
          title: "Lễ Thành Hôn & Tiệc Cưới Nhà Trai",
          subtitle: "Nghi lễ Thành Hôn chính thức & tiệc chung vui cùng gia đình",
          weekday: "Chủ Nhật",
          dateText: "17/01/2027",
          lunarDate: "",
          timeText: "08:00",
          startIso: "2027-01-17T08:00:00+07:00",
          endIso: "2027-01-17T12:30:00+07:00",
          locationName: "Tư gia Nhà Trai",
          address: "Địa điểm tổ chức Nhà Trai (Xem chỉ đường chi tiết trên Google Maps)",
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
      shortBio:
        "Cô gái ngọt ngào với nụ cười rạng rỡ, biến mọi khoảnh khắc bình dị trở thành những kỷ niệm đáng nhớ nhất.",
      fatherName: "Ông Trần Văn Kỳ",
      motherName: "Bà Nguyễn Thị Hường",
      mapUrl: "https://maps.app.goo.gl/RnKyQwqAvXNCBTEv8",
      defaultLocationName: "Tư gia Nhà Gái",
      defaultAddress: "Địa điểm tổ chức Nhà Gái (Nhấn nút chỉ đường Google Maps bên dưới)",
      slots: [
        {
          id: "bride-sat-pm",
          side: "bride",
          shortLabel: "Chiều 16/01",
          title: "Tiệc Thân Mật Nhà Gái",
          subtitle: "Trân trọng đón tiếp quý khách đến chung vui chiều Thứ Bảy",
          weekday: "Thứ Bảy",
          dateText: "16/01/2027",
          lunarDate: "",
          timeText: "16:30",
          startIso: "2027-01-16T16:30:00+07:00",
          endIso: "2027-01-16T20:30:00+07:00",
          locationName: "Tư gia Nhà Gái",
          address: "Địa điểm tổ chức Nhà Gái (Xem chỉ đường chi tiết trên Google Maps)",
          mapUrl: "https://maps.app.goo.gl/RnKyQwqAvXNCBTEv8",
          calendarDay: 16,
        },
        {
          id: "bride-sun-am",
          side: "bride",
          shortLabel: "Sáng 17/01",
          title: "Lễ Vu Quy & Tiệc Cưới Nhà Gái",
          subtitle: "Nghi lễ Vu Quy chính thức & tiệc mừng ngày trọng đại",
          weekday: "Chủ Nhật",
          dateText: "17/01/2027",
          lunarDate: "",
          timeText: "08:00",
          startIso: "2027-01-17T08:00:00+07:00",
          endIso: "2027-01-17T12:30:00+07:00",
          locationName: "Tư gia Nhà Gái",
          address: "Địa điểm tổ chức Nhà Gái (Xem chỉ đường chi tiết trên Google Maps)",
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
      title: 'Khởi đầu ở tiệm bánh mì và pha "suýt tạch"',
      description:
        'Câu chuyện của chúng mình bắt đầu vào chiều 29 Tết tại tiệm bánh mì nhà Xuân. Từ một lời nhờ vả "se duyên" vu vơ, Sơn liền nhận ngay pha phủ đầu cực gắt từ Hương: "Nhưng t không sản xuất chương trình kết bạn bốn phương nhé". Cứ tưởng toang ngay từ vòng gửi xe, may sao tín hiệu "bật đèn xanh" ngay sau đó lại cứu nguy kịp thời — thế là câu chuyện của chúng mình chính thức mở màn từ đó.',
      images: [
        "/images/story/tin nhắn đầu tiên.jpg",
        "/images/story/tin nhắn suýt thì bị từ chối lần đầu.jpg",
      ],
      imageCaptions: [
        "Tin nhắn đầu tiên mở màn câu chuyện của chúng mình",
        'Pha phủ đầu "suýt thì bị từ chối" ngay vòng gửi xe',
      ],
    },
    {
      id: "chuyen-tau-do-danh",
      date: "Tháng 02/2023",
      tag: "Chương 02",
      title: "Chuyến tàu đi dỗ và chiếc vòng đôi đầu tiên",
      description:
        'Lần hẹn đầu tiên của chúng mình lại đành lỡ hẹn phút chót vì Hương — lúc ấy là cô sinh viên năm cuối Y Hải Phòng — vừa trực xong mệt nhoài. Chưa kịp gặp mặt mà đã kịp giận dỗi qua vài dòng tin nhắn, sáng sớm hôm sau khi trời mùa đông còn tối mịt, Sơn đã đạp xe ra ga Hà Nội, bắt chuyến tàu sớm xuôi về Hải Phòng để dỗ người thương. Có "bà mối" Xuân nhiệt tình gỡ rối, buổi xem phim đầu tiên ở AEON Lê Chân cuối cùng cũng khép lại bằng nụ cười — và chiếc vòng đôi ấp ủ bấy lâu đã được Sơn trao tận tay Hương.',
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
        "Chiếc vòng đôi cuối cùng cũng được trao tận tay",
        "Vé xem phim đầu tiên của chúng mình tại AEON Lê Chân",
        "Ga Hà Nội — sáng sớm lên chuyến tàu đi dỗ",
        "Đạp xe ra ga giữa sáng mùa đông trời còn tối mịt",
        "Chỉnh tề quần áo, giày mới trước giờ đi gặp người thương",
        "Tấm vé tàu đầu tiên xuôi về Hải Phòng",
        "Lần hẹn đầu cách nhau có 5 phút mà vẫn lỡ duyên",
      ],
    },
    {
      id: "nhung-chuyen-xe-kien-tri",
      date: "2023 – 2025",
      tag: "Chương 03",
      title: "Những chuyến tàu xe tìm về bên nhau",
      description:
        "Suốt hai năm yêu xa, kỷ niệm của chúng mình gắn liền với những tấm vé tàu xe: khi thì chuyến tàu Hà Nội – Hải Phòng, lúc lại bắt xe sang Quảng Ninh mùa thực tập, rồi trọn vẹn 52 cuối tuần năm 2025 miệt mài trên tuyến buýt 202 về Hải Dương. Nắng gắt hay mưa rào cũng chẳng cản được, cứ cuối tuần là chúng mình lại tìm về bên nhau — đều đặn như một thói quen không thể thiếu.",
      images: [
        "/images/story/đi tàu cùng bạn gái.jpg",
        "/images/story/lần gặp tiếp theo.jpg",
        "/images/story/chức mừng sinh nhật.jpg",
        "/images/story/đạp xe.jpg",
        "/images/story/vé tàu lần 2.jpg",
        "/images/story/vé các lần gặp tiếp theo.jpg",
      ],
      imageCaptions: [
        "Những chuyến tàu có nhau bên cạnh",
        "Niềm vui giản dị ở những lần gặp tiếp theo",
        "Chúc mừng sinh nhật thật ấm áp bên nhau",
        "Cùng nhau đạp xe tận hưởng ngày cuối tuần",
        "Tấm vé tàu chuyến thứ hai",
        "Cả một bộ sưu tập vé cho những cuối tuần tìm về bên nhau",
      ],
    },
    {
      id: "loi-dong-y-duoi-day-bien",
      date: "Tháng 09/2026",
      tag: "Chương 04",
      title: "Lời đồng ý dưới lòng đại dương",
      description:
        "Cùng nhau đi qua thật nhiều mảnh ghép thanh xuân từ Hạ Long, Đà Nẵng đến Hội An, nhưng chuyến đi Nha Trang mới thực sự là dấu mốc khiến chúng mình nhớ mãi. Giữa làn nước xanh biếc dưới lòng đại dương, màn cầu hôn bất ngờ của Sơn đã nhận được cái gật đầu không thể ngọt ngào hơn từ Hương.",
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
        "Khoảnh khắc cầu hôn bất ngờ dưới đáy biển Nha Trang",
        "Kỷ niệm rực rỡ của chúng mình tại Nha Trang",
        "Dạo bước bình yên giữa phố cổ Hội An",
        "Chuyến đi Bà Nà Hills – Đà Nẵng đầy ắp tiếng cười",
        "Biển xanh nắng vàng ở Nha Trang",
        "Một góc thanh xuân tại Hạ Long",
        "Check-in cùng nhau ở Hạ Long",
        "Khoảnh khắc ngồi đợi đồ ăn ở Hạ Long",
        "Những ngày nắng gió rạng rỡ ngoài biển",
        "Nắm tay nhau đi dọc bờ biển",
        "Tiếp tục những chuyến đi biển cùng nhau",
        "Thêm một mùa hè thật ngọt ngào bên biển",
      ],
    },
    {
      id: "ve-chung-mot-nha",
      date: "16 – 17/01/2027",
      tag: "Chương 05",
      title: "Chính thức về chung một nhà",
      description:
        "Sau bao ngày tháng yêu xa và những chuyến xe ngược xuôi, hành trình chờ đợi của chúng mình cuối cùng cũng khép lại bằng một đám cưới thật ấm áp. Từ hôm nay và mãi về sau, chúng mình không còn phải đếm ngày cuối tuần nữa — vì đã có thể về chung một mái nhà, cùng nhau viết tiếp những tháng ngày bình yên.",
      images: [
        "/images/gallery/Bản sao của ANH06294.JPG",
        "/images/story/hai gia đình gặp nhau lần đầu.jpg",
        "/images/gallery/Bản sao của ANH05777.JPG",
      ],
      imageCaptions: [
        "Chúng mình chính thức về chung một mái nhà",
        "Ngày ấm áp khi hai gia đình gặp mặt lần đầu",
        "Hẹn gặp tất cả mọi người trong ngày vui 16 – 17/01/2027",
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
    "Chúc Văn Sơn & Lan Hương trăm năm hạnh phúc, mãi giữ trọn nụ cười như ngày hôm nay!",
    "Chúc hai bạn sớm có tin vui, gia đình luôn ngập tràn tiếng cười và yêu thương!",
    "Happy Wedding! Chúc cặp đôi đẹp nhất mùa xuân 2027 mãi bền chặt và viên mãn nhé!",
    "Thật hạnh phúc khi được chứng kiến ngày trọng đại của hai bạn. Chúc đôi uyên ương vạn sự như ý!",
    "Chúc Văn Sơn & Lan Hương tay nắm tay đi qua mọi mùa yêu thương thật bình an!",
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

export function formatEventSlotLabel(slotId: string): string {
  if (slotId === "groom-both") {
    return "Tham dự cả 2 ngày — Nhà Trai (Chiều 16/01 lúc 16:30 & Sáng 17/01 lúc 08:00)";
  }
  if (slotId === "bride-both") {
    return "Tham dự cả 2 ngày — Nhà Gái (Chiều 16/01 lúc 16:30 & Sáng 17/01 lúc 08:00)";
  }
  if (slotId === "both" || slotId === "both-days") {
    return "Tham dự cả 2 ngày (Chiều 16/01 lúc 16:30 & Sáng 17/01 lúc 08:00)";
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

  return {
    guestName,
    preferredSide,
    hasExplicitSide,
    invitedAllDays: false,
    highlightedSlotIds: spotlightSlot ? [spotlightSlot.id] : [],
    spotlightSlot,
    countdownIso: spotlightSlot
      ? spotlightSlot.startIso
      : weddingConfig.couple.officialDateIso,
    countdownLabel: spotlightSlot
      ? `Đếm ngược tới ${spotlightSlot.shortLabel} (${spotlightSlot.timeText})`
      : "Đếm ngược tới ngày chung đôi 17/01/2027",
  };
}
