import type { NgonNgu } from "./ngon-ngu";

/** Ngày tính theo giờ Việt Nam. Việt Nam không đổi giờ mùa nên cộng thẳng 7 tiếng. */
const MOT_NGAY = 86_400_000;

const soNgay = (iso: string) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / MOT_NGAY);
const homNay = (luc: number) => Math.floor((luc + 7 * 3_600_000) / MOT_NGAY);

export function conBaoNhieuNgay(iso: string, luc: number): number {
  return soNgay(iso) - homNay(luc);
}

const THANG_ANH = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** 2027-03-08 thành 8/3, tiếng Anh là 8 March vì 8/3 dễ đọc nhầm thành tháng 8. */
export function ngayGon(iso: string, nn: NgonNgu): string {
  const [, thang, ngay] = iso.split("-");
  return nn === "en" ? `${Number(ngay)} ${THANG_ANH[Number(thang) - 1]}` : `${Number(ngay)}/${Number(thang)}`;
}

/** 2027-03-08 thành 8/3/2027 */
export const ngayDu = (iso: string, nn: NgonNgu): string =>
  `${ngayGon(iso, nn)}${nn === "en" ? " " : "/"}${iso.slice(0, 4)}`;

/** nhanTruoc: số ngày phải nhắn shop trước ngày sinh, chỉ có ở dịp quanh năm. */
export type LichDip = { ngayLe?: string; moTu?: string; hanDat?: string; nhanTruoc?: number };
export type TrangThaiDip = "quanh-nam" | "chua-mo" | "dang-nhan" | "het-han" | "da-qua";

export function trangThaiDip(d: LichDip, luc: number): TrangThaiDip {
  if (!d.ngayLe || !d.moTu || !d.hanDat) return "quanh-nam";
  if (conBaoNhieuNgay(d.ngayLe, luc) < 0) return "da-qua";
  if (conBaoNhieuNgay(d.hanDat, luc) < 0) return "het-han";
  return conBaoNhieuNgay(d.moTu, luc) > 0 ? "chua-mo" : "dang-nhan";
}

type CauLich = {
  chuaMo: (tu: string) => string;
  dangNhan: (con: number, han: string) => string;
  hetHan: (con: number) => string;
  daQua: string;
  coDinh: (tu: string, han: string) => string;
  quanhNam: (so: number) => string;
};
const CAU: Record<NgonNgu, CauLich> = {
  vi: {
    chuaMo: (tu) => `Nhận đặt từ ${tu}`,
    dangNhan: (con, han) => `Còn ${con} ngày, nhắn trước ${han}`,
    hetHan: (con) => (con === 0 ? "Hôm nay, đã hết hạn đặt" : `Còn ${con} ngày, đã hết hạn đặt`),
    daQua: "Đã qua, hẹn năm sau",
    coDinh: (tu, han) => `Nhận đặt từ ${tu}, nhắn trước ${han}.`,
    quanhNam: (so) => `Nhận đặt quanh năm, nhắn trước ngày sinh ${so} ngày.`,
  },
  en: {
    chuaMo: (tu) => `Orders open ${tu}`,
    dangNhan: (con, han) => `${con} day${con === 1 ? "" : "s"} left, message us before ${han}`,
    hetHan: (con) =>
      con === 0 ? "Today, orders are closed" : `${con} day${con === 1 ? "" : "s"} left, orders are closed`,
    daQua: "Over for this year",
    coDinh: (tu, han) => `Orders open ${tu}, message us before ${han}.`,
    quanhNam: (so) => `Orders open all year, message us ${so} day${so === 1 ? "" : "s"} before the birthday.`,
  },
};

/** Câu ngắn hiện cạnh tên dịp. */
export function cauLich(d: LichDip, luc: number, nn: NgonNgu): string | null {
  const tt = trangThaiDip(d, luc);
  if (tt === "quanh-nam") return null;
  const con = conBaoNhieuNgay(d.ngayLe!, luc);
  switch (tt) {
    case "chua-mo":
      return CAU[nn].chuaMo(ngayGon(d.moTu!, nn));
    case "dang-nhan":
      return CAU[nn].dangNhan(con, ngayGon(d.hanDat!, nn));
    case "het-han":
      return CAU[nn].hetHan(con);
    case "da-qua":
      return CAU[nn].daQua;
  }
}

/** Câu không đổi theo ngày hôm nay, để nằm trong HTML dựng sẵn. */
export function cauLichCoDinh(d: LichDip, nn: NgonNgu): string | null {
  if (d.moTu && d.hanDat) return CAU[nn].coDinh(ngayGon(d.moTu, nn), ngayGon(d.hanDat, nn));
  return d.nhanTruoc ? CAU[nn].quanhNam(d.nhanTruoc) : null;
}

const NGAY_TRONG_CAU: Record<NgonNgu, RegExp> = {
  vi: /(?<![\d/])\d{1,2}\/\d{1,2}(?![\d/])/g,
  en: new RegExp(`\\b\\d{1,2} (?:${THANG_ANH.join("|")})\\b`, "g"),
};
/** Ngày viết tay trong một câu mà không phải ngày lễ, ngày mở hay hạn đặt của dịp, có thể là ngày cũ bỏ quên. */
export function ngayLechLich(cau: string, d: LichDip, nn: NgonNgu): string[] {
  const dung = [d.ngayLe, d.moTu, d.hanDat].map((x) => x && ngayGon(x, nn));
  return [...new Set(cau.match(NGAY_TRONG_CAU[nn]) ?? [])].filter((x) => !dung.includes(x));
}

/** Dịp đang nhận đứng trước, gần ngày đứng trước. Dịp quanh năm ở giữa, dịp đã qua ở cuối. */
export function xepDip<T extends LichDip & { thuTu: number }>(ds: readonly T[], luc: number): T[] {
  const hang: Record<TrangThaiDip, number> = {
    "dang-nhan": 0,
    "quanh-nam": 1,
    "chua-mo": 2,
    "het-han": 3,
    "da-qua": 4,
  };
  return [...ds].sort((a, b) => {
    const theoTrangThai = hang[trangThaiDip(a, luc)] - hang[trangThaiDip(b, luc)];
    if (theoTrangThai) return theoTrangThai;
    if (a.ngayLe && b.ngayLe) return a.ngayLe < b.ngayLe ? -1 : 1;
    return a.thuTu - b.thuTu;
  });
}

/* ---------- Ngày hay tặng quà, dùng cho tờ lịch và câu chọn quà ở trang chủ ---------- */

export const NGAY_TANG = ["tet", "valentine", "8-3", "20-10", "20-11"] as const;
export type NgayTang = (typeof NGAY_TANG)[number];

export type NhanTruoc = Record<NgayTang | "sinh-nhat", number>;
/**
 * Nhắn shop trước ngày lễ chừng này ngày, gồm duyệt hình, in và giao. Tết nghỉ giao sớm nên lâu hơn.
 * Dịp nào có trang riêng thì theo hạn đặt trong dip.json, xem nhanTruoc.
 */
export const NHAN_TRUOC_NGAY: NhanTruoc = {
  tet: 12,
  valentine: 8,
  "8-3": 8,
  "20-10": 10,
  "20-11": 8,
  "sinh-nhat": 8,
};

/** Số ngày từ a tới b. */
export const cachNgay = (a: string, b: string): number => soNgay(b) - soNgay(a);
/** Hạn nhắn shop mà cả web dùng, để trang chủ và trang dịp không bao giờ ghi hai ngày khác nhau. */
export const nhanTruoc = (ds: readonly (LichDip & { slug: string })[]): NhanTruoc => ({
  ...NHAN_TRUOC_NGAY,
  ...Object.fromEntries(
    ds.flatMap((d) => {
      const so = d.ngayLe && d.hanDat ? cachNgay(d.hanDat, d.ngayLe) : d.nhanTruoc;
      return so ? [[d.slug, so]] : [];
    }),
  ),
});

const thanhIso = (so: number) => new Date(so * MOT_NGAY).toISOString().slice(0, 10);
export const luiNgay = (iso: string, so: number): string => thanhIso(soNgay(iso) - so);
/** Hôm nay theo giờ Việt Nam. */
export const ngayHomNay = (luc: number): string => thanhIso(homNay(luc));
/** 0 là chủ nhật. */
export const thuMay = (iso: string): number => new Date(`${iso}T00:00:00Z`).getUTCDay();

export function ngayCuaLe(le: NgayTang, nam: number): string {
  if (le === "tet") return ngayTet(nam);
  const [ngay, thang] = { valentine: [14, 2], "8-3": [8, 3], "20-10": [20, 10], "20-11": [20, 11] }[le] as [
    number,
    number,
  ];
  return `${nam}-${String(thang).padStart(2, "0")}-${String(ngay).padStart(2, "0")}`;
}

export type LeSapToi = { le: NgayTang; ngay: string; nhanTruoc: string };

/** Các ngày lễ gần nhất còn kịp đặt, gần nhất đứng trước. */
export function leSapToi(luc: number, so: number, truoc: NhanTruoc): LeSapToi[] {
  const nay = ngayHomNay(luc);
  const nam = Number(nay.slice(0, 4));
  return [nam, nam + 1]
    .flatMap((n) => NGAY_TANG.map((le) => ({ le, ngay: ngayCuaLe(le, n) })))
    .map((x) => ({ ...x, nhanTruoc: luiNgay(x.ngay, truoc[x.le]) }))
    .filter((x) => x.nhanTruoc >= nay)
    .sort((a, b) => (a.ngay < b.ngay ? -1 : 1))
    .slice(0, so);
}

/** Hạn nhắn shop của một ngày lễ, lần gần nhất còn kịp đặt. */
export const hanNhanLe = (le: NgayTang, luc: number, truoc: NhanTruoc): string =>
  leSapToi(luc, NGAY_TANG.length * 2, truoc).find((x) => x.le === le)!.nhanTruoc;

/**
 * Qua ngày lễ thì tính sang lần kế tiếp, để trang dịp dùng mãi mà không phải sửa ngày mỗi năm. Ngày mở và hạn đặt
 * dời theo đúng số ngày đó. Dịp không nằm trong NGAY_TANG thì giữ nguyên ngày đã ghi.
 */
export function dipKyToi<T extends LichDip & { slug: string }>(d: T, luc: number): T {
  const le = NGAY_TANG.find((x) => x === d.slug);
  const nay = ngayHomNay(luc);
  if (!le || !d.ngayLe || !d.moTu || !d.hanDat || d.ngayLe >= nay) return d;
  const nam = Number(nay.slice(0, 4));
  const ngayLe = [nam, nam + 1].map((n) => ngayCuaLe(le, n)).find((x) => x >= nay)!;
  const cach = (iso: string) => cachNgay(iso, d.ngayLe!);
  return { ...d, ngayLe, moTu: luiNgay(ngayLe, cach(d.moTu)), hanDat: luiNgay(ngayLe, cach(d.hanDat)) };
}

/* ---------- Âm lịch ---------- */

export type AmLich = { ngay: number; thang: number; nhuan: boolean; nam: number };

const san = Math.floor;
const sin = (do_: number) => Math.sin((do_ * Math.PI) / 180);
const TU_1970 = 2_440_588;
const jd = (iso: string) => soNgay(iso) + TU_1970;

/** Ngày sóc thứ k kể từ 1/1/1900, theo giờ Việt Nam. Công thức của Hồ Ngọc Đức, dựa trên Jean Meeus. */
function ngaySoc(k: number): number {
  const t = k / 1236.85;
  const [t2, t3] = [t * t, t * t * t];
  const m = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3;
  const n = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3;
  const f = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3;
  const goc =
    2415020.75933 +
    29.53058868 * k +
    0.0001178 * t2 -
    0.000000155 * t3 +
    0.00033 * sin(166.56 + 132.87 * t - 0.009173 * t2);
  const chinh =
    (0.1734 - 0.000393 * t) * sin(m) +
    0.0021 * sin(2 * m) -
    0.4068 * sin(n) +
    0.0161 * sin(2 * n) -
    0.0004 * sin(3 * n) +
    0.0104 * sin(2 * f) -
    0.0051 * sin(m + n) -
    0.0074 * sin(m - n) +
    0.0004 * sin(2 * f + m) -
    0.0004 * sin(2 * f - m) -
    0.0006 * sin(2 * f + n) +
    0.001 * sin(2 * f - n) +
    0.0005 * sin(2 * n + m);
  return san(goc + chinh - (-0.000278 + 0.000265 * t + 0.000262 * t2) + 0.5 + 7 / 24);
}

/** Mặt trời đang ở cung nào trong 12 cung, tính lúc nửa đêm giờ Việt Nam. */
function cungMatTroi(ngay: number): number {
  const t = (ngay - 0.5 - 7 / 24 - 2451545) / 36525;
  const m = 357.5291 + 35999.0503 * t - 0.0001559 * t * t;
  const l =
    280.46645 +
    36000.76983 * t +
    0.0003032 * t * t +
    (1.9146 - 0.004817 * t) * sin(m) +
    (0.019993 - 0.000101 * t) * sin(2 * m) +
    0.00029 * sin(3 * m);
  return san((((l % 360) + 360) % 360) / 30);
}

/** Ngày đầu tháng 11 âm lịch, tháng luôn chứa đông chí. */
function dauThang11(nam: number): number {
  const k = san((jd(`${nam}-12-31`) - 2415021) / 29.530588853);
  const s = ngaySoc(k);
  return cungMatTroi(s) >= 9 ? ngaySoc(k - 1) : s;
}

function thangNhuan(a: number): number {
  const k = san((a - 2415021.076998695) / 29.530588853 + 0.5);
  let i = 1;
  let truoc: number;
  let cung = cungMatTroi(ngaySoc(k + 1));
  do {
    truoc = cung;
    i++;
    cung = cungMatTroi(ngaySoc(k + i));
  } while (cung !== truoc && i < 14);
  return i - 1;
}

export function amLich(iso: string): AmLich {
  const so = jd(iso);
  const duong = Number(iso.slice(0, 4));
  const k = san((so - 2415021.076998695) / 29.530588853);
  let dau = ngaySoc(k + 1);
  if (dau > so) dau = ngaySoc(k);
  let a = dauThang11(duong);
  let b = a;
  let nam: number;
  if (a >= dau) {
    nam = duong;
    a = dauThang11(duong - 1);
  } else {
    nam = duong + 1;
    b = dauThang11(duong + 1);
  }
  const cach = san((dau - a) / 29);
  let thang = cach + 11;
  let nhuan = false;
  if (b - a > 365) {
    const l = thangNhuan(a);
    if (cach >= l) {
      thang = cach + 10;
      nhuan = cach === l;
    }
  }
  if (thang > 12) thang -= 12;
  if (thang >= 11 && cach < 4) nam--;
  return { ngay: so - dau + 1, thang, nhuan, nam };
}

/** Mùng 1 Tết rơi vào khoảng 20/1 tới 21/2 dương lịch. */
export function ngayTet(nam: number): string {
  for (let i = 0; i < 34; i++) {
    const iso = thanhIso(soNgay(`${nam}-01-20`) + i);
    const a = amLich(iso);
    if (a.ngay === 1 && a.thang === 1) return iso;
  }
  throw new Error(`Không tìm thấy mùng 1 Tết năm ${nam}`);
}

const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const THANG_AM = ["Giêng", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười", "Mười Một", "Chạp"];

export const canChi = (nam: number): string => `${CAN[(nam + 6) % 10]} ${CHI[(nam + 8) % 12]}`;

/** Mùng 1 tháng Giêng, Đinh Mùi. Bản tiếng Anh chỉ ghi số vì tên tháng, tên năm không dịch được gọn. */
export function cauAmLich(iso: string, nn: NgonNgu): string {
  const a = amLich(iso);
  if (nn === "en") return `Lunar ${a.ngay}/${a.thang}${a.nhuan ? " (leap)" : ""}`;
  return `${a.ngay < 11 ? "Mùng " : ""}${a.ngay} tháng ${THANG_AM[a.thang - 1]}${a.nhuan ? " nhuận" : ""}, ${canChi(a.nam)}`;
}

const THU: Record<NgonNgu, string[]> = {
  vi: ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};
export const tenThu = (iso: string, nn: NgonNgu): string => THU[nn][thuMay(iso)]!;
export const tenThang = (iso: string, nn: NgonNgu): string => {
  const thang = Number(iso.slice(5, 7));
  return nn === "en" ? THANG_ANH[thang - 1]! : `Tháng ${thang}`;
};
