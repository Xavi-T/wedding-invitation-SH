"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { EventSlot, FamilySide, GuestSide } from "@/config/wedding";

export type Locale = "vi" | "en";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "vi",
  setLocale: () => {},
  toggleLocale: () => {},
});

const STORAGE_KEY = "wedding-locale";

export function LocaleProvider({
  initialLocale,
  hasExplicitLang,
  children,
}: {
  initialLocale: Locale;
  hasExplicitLang: boolean;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    if (hasExplicitLang) return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "vi" || saved === "en") {
        setLocaleState(saved);
      }
    } catch {
      // Ignore storage access errors in private mode
    }
  }, [hasExplicitLang]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore
    }
  };

  const toggleLocale = () => {
    setLocale(locale === "vi" ? "en" : "vi");
  };

  return (
    <LocaleContext.Provider value={{ locale, setLocale, toggleLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}

export interface LocalizedEventSlot {
  shortLabel: string;
  title: string;
  subtitle: string;
  weekday: string;
  lunarDate?: string;
  locationName: string;
  address: string;
}

const EN_SLOTS: Record<string, LocalizedEventSlot> = {
  "groom-sat-pm": {
    shortLabel: "Sat, Jan 16",
    title: "Groom's Intimate Dinner",
    subtitle:
      "Warmly welcoming you to join the Groom's family for an intimate pre-wedding dinner",
    weekday: "Saturday",
    lunarDate: "Lunar Dec 9, 2026",
    locationName: "Dong Nam Community Cultural House",
    address: "Nguyen Dai Nang Ward, Hai Phong City, Vietnam",
  },
  "groom-sun-am": {
    shortLabel: "Sun, Jan 17",
    title: "Groom's Wedding Ceremony & Reception",
    subtitle:
      "Official Wedding Ceremony (Le Thanh Hon) & celebration with the Groom's family",
    weekday: "Sunday",
    lunarDate: "Lunar Dec 10, 2026",
    locationName: "Dong Nam Community Cultural House",
    address: "Nguyen Dai Nang Ward, Hai Phong City, Vietnam",
  },
  "bride-sat-pm": {
    shortLabel: "Sat, Jan 16",
    title: "Bride's Intimate Dinner",
    subtitle:
      "Warmly welcoming you to join the Bride's family for an intimate pre-wedding dinner",
    weekday: "Saturday",
    lunarDate: "Lunar Dec 9, 2026",
    locationName: "Bride's Family Residence",
    address: "Team 8, Phu Me Village, Thanh Mien Commune, Hai Phong City, Vietnam",
  },
  "bride-sun-am": {
    shortLabel: "Sun, Jan 17",
    title: "Bride's Wedding Ceremony & Reception",
    subtitle:
      "Traditional Vu Quy Ceremony & celebration at the Bride's family residence",
    weekday: "Sunday",
    lunarDate: "Lunar Dec 10, 2026",
    locationName: "Bride's Family Residence",
    address: "Team 8, Phu Me Village, Thanh Mien Commune, Hai Phong City, Vietnam",
  },
};

export function getLocalizedSlot(slot: EventSlot, locale: Locale): EventSlot {
  if (locale === "vi") return slot;
  const en = EN_SLOTS[slot.id];
  if (!en) return slot;
  return {
    ...slot,
    ...en,
  };
}

export function getLocalizedBothDaysSummary(
  side: GuestSide,
  locale: Locale
): string {
  if (locale === "vi") {
    if (side === "groom") return "Chiều 16/01 (16:30) & Trưa 17/01 (11:00)";
    if (side === "bride") return "Chiều 16/01 (17:00) & Sáng 17/01 (09:00)";
    return "Chiều 16/01 & Ngày 17/01/2027";
  }
  if (side === "groom") return "Sat Jan 16 (16:30) & Sun Jan 17 (11:00)";
  if (side === "bride") return "Sat Jan 16 (17:00) & Sun Jan 17 (09:00)";
  return "Sat Jan 16 & Sun Jan 17, 2027";
}

export function getLocalizedFamily(side: FamilySide, locale: Locale) {
  if (side === "groom") {
    return locale === "en"
      ? {
          label: "Groom's Side",
          roleLabel: "The Groom",
          personName: "Van Son",
          fullName: "Tran Van Son",
          fatherName: "Mr. Tran Van Ha",
          motherName: "Mrs. Truong Thi Tuyen",
          contactName: "Groom Van Son",
          giftTitle: "Groom's Wedding Gift",
          giftSubtitle: "Groom Tran Van Son",
          bankName: "VIB (Vietnam International Bank)",
        }
      : {
          label: "Nhà Trai",
          roleLabel: "Chú Rể",
          personName: "Văn Sơn",
          fullName: "Trần Văn Sơn",
          fatherName: "Ông Trần Văn Hà",
          motherName: "Bà Trương Thị Tuyên",
          contactName: "Chú rể Trần Văn Sơn",
          giftTitle: "Mừng Cưới Nhà Trai",
          giftSubtitle: "Chú rể Văn Sơn",
          bankName: "VIB (Ngân hàng Quốc Tế)",
        };
  }

  return locale === "en"
    ? {
        label: "Bride's Side",
        roleLabel: "The Bride",
        personName: "Lan Huong",
        fullName: "Tran Thi Lan Huong",
        fatherName: "Mr. Tran Van Ky",
        motherName: "Mrs. Vu Thi Huong",
        contactName: "Bride Lan Huong",
        giftTitle: "Bride's Wedding Gift",
        giftSubtitle: "Bride Tran Thi Lan Huong",
        bankName: "VPBank",
      }
    : {
        label: "Nhà Gái",
        roleLabel: "Cô Dâu",
        personName: "Lan Hương",
        fullName: "Trần Thị Lan Hương",
        fatherName: "Ông Trần Văn Kỳ",
        motherName: "Bà Vũ Thị Hường",
        contactName: "Cô dâu Trần Thị Lan Hương",
        giftTitle: "Mừng Cưới Nhà Gái",
        giftSubtitle: "Cô dâu Lan Hương",
        bankName: "VPBank",
      };
}

export interface LocalizedStory {
  date: string;
  tag: string;
  title: string;
  description: string;
  imageCaptions: string[];
}

export const EN_LOVE_STORY: Record<string, LocalizedStory> = {
  "banh-mi-29-tet": {
    date: "Jan 20, 2023",
    tag: "Chapter 01",
    title: 'A Banh Mi Shop & An Almost-"Game Over" Start',
    description:
      'It all started on Lunar New Year\'s Eve afternoon at a close friend\'s banh mi shop. I jokingly asked my friend to set me up with someone — a tiny remark that somehow became the first puzzle piece for both of us. On my very first text, Huong hit me with a blunt shutdown: "I\'m not running a matchmaking show here." I thought I should retreat while I still had some dignity left. Luckily she softened right after — so I took my shot immediately, hehe.',
    imageCaptions: [
      "The very first message I sent to Huong",
      "The blunt reply that almost ended things on day one",
    ],
  },
  "chuyen-tau-do-danh": {
    date: "Feb 2023",
    tag: "Chapter 02",
    title: "The Train to Hai Phong",
    description:
      "I had my first real date with Huong at AEON Le Chan in Hai Phong — dinner, a movie, and hours of talking. That first meeting led to many more, and before long we both got used to counting down to every weekend. Catching the train to Hai Phong quickly became second nature — whenever the weekend rolled around, I already had a ticket in hand to go see her.",
    imageCaptions: [
      "The couple bracelet I gave Huong on our first meeting",
      "Our first movie tickets together at AEON Le Chan",
      "Hanoi Station — boarding the morning train to Hai Phong",
      "Cycling to the station in the dark winter morning",
      "Dressed up neat and ready for our first date",
      "My very first train ticket down to Hai Phong",
      "5 minutes apart on our first attempt — yet somehow missed each other",
    ],
  },
  "nhung-chuyen-xe-kien-tri": {
    date: "2023 – 2026",
    tag: "Chapter 03",
    title: "Trains & Buses Across Three Years of Long Distance",
    description:
      "More than three years of long distance left us with stacks of train and bus tickets. From Hanoi – Hai Phong trains, to coaches to Quang Ninh during Huong's medical internship, and relentlessly from late 2023 all the way to mid-2026 — almost every single week I hopped on a train or Bus 202 to be with her. Rain or shine, busy or tired, our weekend routine never once skipped a beat.",
    imageCaptions: [
      "Riding the train together with Huong",
      "Another weekend reunion",
      "Celebrating birthdays side by side",
      "Weekend bike rides together",
      "The second train ticket",
      "Stacks of tickets from all our weekend trips",
    ],
  },
  "loi-dong-y-duoi-day-bien": {
    date: "Sep 2026",
    tag: "Chapter 04",
    title: "An Underwater Proposal",
    description:
      "After traveling together through Ha Long, Da Nang, and Hoi An — and more importantly, after a journey long enough to truly know each other — I decided to propose during our trip to Nha Trang. While scuba diving, I surprised her with the proposal underwater — at that depth, she obviously couldn't say no, hehe.",
    imageCaptions: [
      "Proposing to Huong under the sea in Nha Trang",
      "Our Nha Trang getaway",
      "Strolling through Hoi An Ancient Town",
      "Visiting Ba Na Hills in Da Nang",
      "Nha Trang memories",
      "Ha Long Bay trip",
      "Checking in at Ha Long",
      "Waiting for seafood in Ha Long",
      "Beach day together",
      "By the sea",
      "Another beach adventure",
      "One more trip to the coast",
    ],
  },
  "ve-chung-mot-nha": {
    date: "Jan 16 – 17, 2027",
    tag: "Chapter 05",
    title: "Coming Home Together",
    description:
      "Wrapping up more than three years of long distance and countless weekend train and bus rides, we're finally tying the knot. Thank you to both families and all our friends for witnessing this journey — we can't wait to celebrate our wedding day with you!",
    imageCaptions: [
      "Officially building a home together",
      "The day our two families first met",
      "See you on January 16 – 17, 2027",
    ],
  },
};

export const EN_WISH_PRESETS = [
  "Wishing Son & Huong a lifetime of happiness, laughter, and peace together!",
  "Congratulations on tying the knot! Wishing you both an amazing new chapter.",
  "No more long-distance weekends! Wishing the newlyweds endless love and joy.",
  "Wishing you a wonderful wedding day and a future filled with health and good fortune!",
  "Happy Wedding Son & Huong! May you always cherish and support each other.",
];

export const UI_TEXT = {
  vi: {
    envelope: {
      skip: "Vào thẳng thiệp →",
      invitedBy: "Trân Trọng Kính Mời",
      defaultGuest: "Quý Khách & Gia Đình",
      bothDaysPrefix: "Cả 2 ngày",
      officialDateFull: "Chủ Nhật, ngày 17 tháng 01 năm 2027",
      tapSeal: "Chạm dấu sáp để mở thiệp",
      openBtn: "Mở Thiệp Cưới",
    },
    hero: {
      invitedPrefix: "Trân trọng kính mời",
      satDate: "Thứ Bảy, 16.01.2027",
      sunDate: "Chủ Nhật, 17.01.2027",
      ribbonLine1: "Chủ Nhật,",
      ribbonLine2: "ngày 17 tháng 01 năm 2027",
      countdownPrefix: "Đếm ngược tới",
      countdownDefault: "Đếm ngược tới ngày chung đôi 17/01/2027",
      days: "Ngày",
      hours: "Giờ",
      minutes: "Phút",
      seconds: "Giây",
      ctaRsvp: "Xác Nhận Tham Dự",
      ctaWish: "Gửi Lời Chúc",
      scrollDown: "Cuộn xuống",
    },
    events: {
      title: "Thời Gian & Địa Điểm",
      subtitle:
        "Lịch đón tiếp và địa điểm tổ chức tại hai gia đình — bấm vào chỉ đường để mở Google Maps nhanh.",
      invitedBadge: "Trân trọng kính mời",
      invitedNamedBadge: (name: string) => `Trân trọng đón tiếp ${name}`,
      bothDaysTitle: "Hẹn Gặp Chung Vui Cả 2 Ngày",
      bothDaysLine: (guest: string, family: string, summary: string) =>
        `Hẹn gặp ${guest} đến chung vui cả 2 buổi cùng gia đình ${family}: ${summary}!`,
      defaultFriend: "bạn",
      saveCalendarShort: "Lưu lịch",
      saveCalendarFull: "Lưu vào Lịch",
      sharedVenueLabel: (family: string) =>
        `Địa điểm tổ chức · ${family} (chung cho cả 2 buổi)`,
      directionsBtn: "Chỉ đường Google Maps",
      copyAddr: "Copy địa chỉ",
      copiedAddr: "Đã copy địa chỉ",
      copiedShort: "Đã copy",
      callSupport: (name: string, phone: string) =>
        `Hỗ trợ tìm đường (${name}): ${phone}`,
      monthTitle: "Tháng 01 · 2027",
      weekdays: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],
    },
    couple: {
      title: "Cô Dâu & Chú Rể",
      opening:
        "Cảm ơn gia đình hai bên và bạn bè đã đồng hành cùng tụi mình suốt thời gian qua. Rất mong được đón mọi người đến chung vui trong ngày cưới của Sơn & Hương.",
      parentsLabel: "Con Ông & Bà",
      tapToFlip: "Chạm để lật thẻ",
      tapToFlipBack: "Chạm để lật lại",
      backThankYou: (familyLabel: string) =>
        `Cảm ơn sự hiện diện và lời chúc của quý khách trong ngày vui của gia đình ${familyLabel}.`,
    },
    rsvp: {
      title: "Xác Nhận Tham Dự",
      subtitle:
        "Cho tụi mình biết bạn có sắp xếp đến chung vui được không để hai gia đình chuẩn bị đón tiếp chu đáo nhé.",
      thankYou: (name: string) => `Cảm ơn ${name}!`,
      declinedMsg:
        "Cảm ơn bạn đã báo trước cho Sơn & Hương nhé. Tiếc quá dịp này chưa gặp được, hẹn hôm khác tụi mình tụ tập sau nha!",
      attendingMsg:
        "Sơn & Hương đã nhận được phản hồi của bạn rồi. Hẹn gặp bạn trong ngày vui của hai đứa nhé!",
      writeMoreWishes: "Viết thêm lời chúc",
      updateInfo: "Cập nhật lại thông tin",
      nameLabel: "Họ và tên của bạn *",
      namePlaceholder: "VD: Nguyễn Minh Anh",
      sideLabel: "Bạn là khách của",
      sideOptions: { groom: "Nhà Trai", bride: "Nhà Gái", both: "Bạn chung" },
      slotLabel: "Buổi tiệc bạn dự định tham dự",
      bothDaysOption: (summary: string) => `Tham dự cả 2 ngày — ${summary}`,
      attendanceLabel: "Xác nhận tham dự *",
      attendanceOptions: {
        attending: "Chắc chắn đến",
        maybe: "Chưa chắc chắn",
        declined: "Rất tiếc bận mất",
      },
      guestCountLabel: "Số lượng người tham dự",
      noteLabel: "Lời nhắn / Ghi chú thêm (không bắt buộc)",
      notePlaceholder:
        "VD: Mình đi cùng gia đình, hoặc cần hỗ trợ sắp xếp bàn...",
      submitBtn: "Gửi Xác Nhận Tham Dự",
      submittingBtn: "Đang gửi xác nhận...",
      errName: "Vui lòng nhập họ tên của bạn nhé.",
      errNetwork: "Kết nối bị gián đoạn. Vui lòng kiểm tra mạng và thử lại.",
      errGeneric: "Chưa thể gửi xác nhận, bạn vui lòng thử lại nhé.",
    },
    guestbook: {
      title: "Sổ Lưu Bút Lời Chúc",
      subtitle:
        "Để lại vài dòng chúc mừng hoặc nhắn nhủ cho Sơn & Hương — tụi mình sẽ đọc hết từng lời chúc của mọi người.",
      composerTitle: "Viết lời chúc của bạn",
      nameLabel: "Tên của bạn *",
      namePlaceholder: "Nhập tên hiển thị...",
      sideLabel: "Bạn là khách phía",
      sideOptions: { groom: "Nhà Trai", bride: "Nhà Gái", both: "Bạn chung" },
      messageLabel: "Lời chúc mừng *",
      messagePlaceholder: "Viết vài dòng chúc mừng Sơn & Hương...",
      presetHint: "Gợi ý lời chúc nhanh (chạm để điền):",
      presetChip: (n: number) => `Mẫu chúc #${n}`,
      sentSuccess:
        "Đã đăng lời chúc của bạn lên tường lưu bút! Cảm ơn bạn thật nhiều.",
      submitBtn: "Gửi Lời Chúc Ngay",
      submittingBtn: "Đang gửi...",
      wallCountSuffix: "lời chúc đã được gửi tới hai bạn",
      filterAll: "Tất cả",
      emptyWall: "Hãy là người đầu tiên gửi lời chúc tới Văn Sơn & Lan Hương nhé!",
      errName: "Vui lòng nhập tên của bạn nhé.",
      errMessage: "Hãy viết đôi lời chúc gửi tới Văn Sơn & Lan Hương nhé.",
      errNetwork: "Kết nối bị gián đoạn, bạn vui lòng thử lại nhé.",
    },
    gallery: {
      title: "Album Ảnh Cưới",
      subtitle: (n: number) =>
        `Một vài tấm ảnh cưới tụi mình chụp kỷ niệm (${n} ảnh) — vuốt ngang hoặc chạm vào từng ảnh để xem rõ hơn.`,
      emptySubtitle: "Ảnh cưới của Văn Sơn & Lan Hương sẽ sớm được cập nhật tại đây.",
      modeCoverflow: "3D Coverflow",
      modeGrid: "Lưới ảnh",
      tapToZoom: "Chạm xem lớn",
      showAll: (n: number) => `Xem thêm tất cả ${n} ảnh`,
      collapse: "Thu gọn bớt",
      close: "Đóng",
      prev: "Ảnh trước",
      next: "Ảnh sau",
    },
    story: {
      title: "Câu Chuyện Tình Yêu",
      subtitle:
        "Vài dòng kể thật về chặng đường từ tiệm bánh mì chiều 29 Tết đến ngày hai đứa chính thức về chung một nhà.",
      groomNote: "— Kể dưới góc nhìn của chú rể —",
      morePhotos: (n: number) => `+${n} ảnh`,
      viewAllPhotos: (n: number) => `Xem đủ ${n} ảnh kỷ niệm`,
      close: "Đóng",
    },
    gift: {
      bannerTitle: "Hộp Mừng Cưới",
      bannerDesc:
        "Nếu bạn ở xa hoặc bận công việc chưa sắp xếp về chung vui được, tụi mình để sẵn thông tin mừng cưới ở đây cho tiện nhé.",
      openBtn: "Mở Hộp Mừng Cưới (QR)",
      modalTitle: "Hộp Mừng Cưới",
      modalDesc:
        "Cảm ơn tình cảm và lời chúc của bạn dành cho Sơn & Hương nhé.",
      tabGroom: "Nhà Trai (Văn Sơn)",
      tabBride: "Nhà Gái (Lan Hương)",
      bankLabel: "Ngân hàng:",
      holderLabel: "Chủ tài khoản:",
      accountLabel: "Số tài khoản:",
      copyAcc: "Sao chép STK",
      copiedAcc: "Đã sao chép STK",
      downloadQr: "Tải mã QR",
      qrPending: "Mã QR đang được cập nhật",
    },
    footer: {
      thanks:
        "Cảm ơn mọi người đã dành thời gian xem thiệp và chung vui cùng Sơn & Hương",
    },
    nav: {
      schedule: "Lịch trình",
      rsvp: "Tham dự",
      wishes: "Lời chúc",
      album: "Album",
      gift: "Mừng cưới",
    },
    music: {
      play: "Phát nhạc nền",
      pause: "Tạm dừng nhạc nền",
      label: "Nhạc nền",
      noTrack: "Chưa có nhạc",
    },
  },
  en: {
    envelope: {
      skip: "Skip intro →",
      invitedBy: "Cordially Inviting",
      defaultGuest: "Dear Friends & Family",
      bothDaysPrefix: "Both Days",
      officialDateFull: "Sunday, January 17, 2027",
      tapSeal: "Tap the wax seal to open",
      openBtn: "Open Invitation",
    },
    hero: {
      invitedPrefix: "Warmly inviting",
      satDate: "Saturday, Jan 16, 2027",
      sunDate: "Sunday, Jan 17, 2027",
      ribbonLine1: "Sunday,",
      ribbonLine2: "January 17, 2027",
      countdownPrefix: "Counting down to",
      countdownDefault: "Counting down to our wedding day · Jan 17, 2027",
      days: "Days",
      hours: "Hours",
      minutes: "Mins",
      seconds: "Secs",
      ctaRsvp: "Confirm Attendance",
      ctaWish: "Send Wishes",
      scrollDown: "Scroll down",
    },
    events: {
      title: "Schedule & Venues",
      subtitle:
        "Reception times and locations for both families — tap Directions to open Google Maps right away.",
      invitedBadge: "Warmly Invited",
      invitedNamedBadge: (name: string) => `Warmly welcoming ${name}`,
      bothDaysTitle: "Celebrating Both Days Together",
      bothDaysLine: (guest: string, family: string, summary: string) =>
        `We'd love for ${guest} to join both celebrations with the ${family}: ${summary}!`,
      defaultFriend: "you",
      saveCalendarShort: "Add to Calendar",
      saveCalendarFull: "Add to Calendar",
      sharedVenueLabel: (family: string) =>
        `Venue · ${family} (same location for both days)`,
      directionsBtn: "Open in Google Maps",
      copyAddr: "Copy Address",
      copiedAddr: "Address Copied",
      copiedShort: "Copied",
      callSupport: (name: string, phone: string) =>
        `Need directions? Call ${name}: ${phone}`,
      monthTitle: "January · 2027",
      weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },
    couple: {
      title: "Bride & Groom",
      opening:
        "Thank you to both our families and friends for walking beside us all this time. We would love to welcome you to celebrate our wedding day.",
      parentsLabel: "Parents",
      tapToFlip: "Tap to flip card",
      tapToFlipBack: "Tap to flip back",
      backThankYou: (familyLabel: string) =>
        `Thank you for your presence and warm wishes on this joyful day with the ${familyLabel}.`,
    },
    rsvp: {
      title: "Confirm Attendance",
      subtitle:
        "Let us know if you can make it so both families can prepare a warm welcome and seats for you.",
      thankYou: (name: string) => `Thank you, ${name}!`,
      declinedMsg:
        "Thank you for letting Son & Huong know in advance. Sorry we'll miss you this time — let's catch up soon!",
      attendingMsg:
        "Son & Huong have received your confirmation. We can't wait to celebrate with you!",
      writeMoreWishes: "Leave a Wish",
      updateInfo: "Update Response",
      nameLabel: "Your Full Name *",
      namePlaceholder: "e.g. Alex Johnson",
      sideLabel: "Guest of",
      sideOptions: {
        groom: "Groom's Side",
        bride: "Bride's Side",
        both: "Mutual Friend",
      },
      slotLabel: "Which celebration will you attend?",
      bothDaysOption: (summary: string) => `Attending Both Days — ${summary}`,
      attendanceLabel: "Will you be attending? *",
      attendanceOptions: {
        attending: "Joyfully Attending",
        maybe: "Not Sure Yet",
        declined: "Regretfully Can't Make It",
      },
      guestCountLabel: "Number of Guests",
      noteLabel: "Message / Note (optional)",
      notePlaceholder: "e.g. Coming with a plus-one, dietary note, etc.",
      submitBtn: "Send Confirmation",
      submittingBtn: "Sending...",
      errName: "Please enter your name.",
      errNetwork: "Connection interrupted. Please check your internet and try again.",
      errGeneric: "Couldn't submit right now. Please try again.",
    },
    guestbook: {
      title: "Guestbook & Wishes",
      subtitle:
        "Leave a note or wedding wish for Son & Huong — we'll read every single message.",
      composerTitle: "Write Your Wish",
      nameLabel: "Your Name *",
      namePlaceholder: "Enter your display name...",
      sideLabel: "Guest of",
      sideOptions: {
        groom: "Groom's Side",
        bride: "Bride's Side",
        both: "Mutual Friend",
      },
      messageLabel: "Your Message *",
      messagePlaceholder: "Write a few words for Son & Huong...",
      presetHint: "Quick wish ideas (tap to fill):",
      presetChip: (n: number) => `Idea #${n}`,
      sentSuccess: "Your wish is live on the guestbook wall! Thank you so much.",
      submitBtn: "Post Wish",
      submittingBtn: "Posting...",
      wallCountSuffix: "wishes shared with the couple",
      filterAll: "All",
      emptyWall: "Be the first to leave a wish for Van Son & Lan Huong!",
      errName: "Please enter your name.",
      errMessage: "Please write a short message for Son & Huong.",
      errNetwork: "Connection interrupted. Please try again.",
    },
    gallery: {
      title: "Wedding Album",
      subtitle: (n: number) =>
        `A few favorite shots from our wedding shoot (${n} photos) — swipe through or tap any photo to view full size.`,
      emptySubtitle: "Our wedding photos will be updated here soon.",
      modeCoverflow: "3D Coverflow",
      modeGrid: "Photo Grid",
      tapToZoom: "Tap to view",
      showAll: (n: number) => `View all ${n} photos`,
      collapse: "Show fewer",
      close: "Close",
      prev: "Previous",
      next: "Next",
    },
    story: {
      title: "Our Love Story",
      subtitle:
        "A few honest chapters from a banh mi shop on Lunar New Year's Eve to the day we finally come home together.",
      groomNote: "— Told from the Groom's perspective —",
      morePhotos: (n: number) => `+${n} more`,
      viewAllPhotos: (n: number) => `View all ${n} memories`,
      close: "Close",
    },
    gift: {
      bannerTitle: "Wedding Gift Box",
      bannerDesc:
        "If you're far away or unable to attend in person, we've included our wedding gift details here for your convenience.",
      openBtn: "Open Wedding Gift (QR)",
      modalTitle: "Wedding Gift Box",
      modalDesc: "Thank you for your warm wishes and kindness to Son & Huong.",
      tabGroom: "Groom (Van Son)",
      tabBride: "Bride (Lan Huong)",
      bankLabel: "Bank:",
      holderLabel: "Account Holder:",
      accountLabel: "Account Number:",
      copyAcc: "Copy Account No.",
      copiedAcc: "Copied!",
      downloadQr: "Save QR",
      qrPending: "QR code coming soon",
    },
    footer: {
      thanks:
        "Thank you for taking the time to view our invitation and celebrate with Son & Huong",
    },
    nav: {
      schedule: "Schedule",
      rsvp: "Attend",
      wishes: "Wishes",
      album: "Album",
      gift: "Gift",
    },
    music: {
      play: "Play music",
      pause: "Pause music",
      label: "Music",
      noTrack: "No track",
    },
  },
} as const;
