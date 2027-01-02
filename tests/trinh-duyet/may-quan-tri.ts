import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { noiDungSchema, type TrangThai } from "@/domain/noi-dung";
import { TEP_THE } from "../../scripts/khoa-thu";

const doc = (tep: string) => JSON.parse(readFileSync(`src/content/${tep}.json`, "utf8")) as unknown;

/** Trạng thái đủ thứ để xem giao diện: có nháp, có lần đăng trước, Cloudflare đang dựng quá lâu. */
const noiDung = noiDungSchema.parse({
  "lien-he": { zalo: null, messenger: null, instagram: null, telegram: null },
  "nguoi-ban": { ten: null, diaChi: null, maSoThue: null, dienThoai: null, email: null },
  "dieu-khoan": {
    baoLoiNgay: 7,
    datCocPhanTram: 50,
    suaHinhLan: 2,
    giaoHangNgay: [2, 5],
    hoanTienNgay: 7,
    phanHoiNgay: 3,
    giaiQuyetNgay: 7,
  },
  mon: doc("mon"),
  "en/mon": doc("en/mon"),
  bo: doc("bo"),
  "en/bo": doc("en/bo"),
  dip: doc("dip"),
  "en/dip": doc("en/dip"),
  trang: doc("trang"),
  "en/trang": doc("en/trang"),
  "hoi-dap": doc("hoi-dap"),
  "en/hoi-dap": doc("en/hoi-dap"),
});
/** Món có đủ loại chỗ sửa: chữ dài, giá, ảnh mới tải lên. */
export const MON_SUA = "the-ten-vien-hoa";
export const TRANG_THAI: TrangThai = {
  email: "may-thu-co-dia-chi-that-dai@vi-du-ten-mien-dai.com",
  moi: { so: 3, luc: "2027-01-01T14:10:00.000Z", noiDung },
  soDangChay: 2,
  coDung: true,
  nhap: [
    {
      tep: "mon",
      phienBan: "c",
      luc: "2027-01-01T15:00:00.000Z",
      noiDung: noiDung.mon.map((m) =>
        m.slug === MON_SUA
          ? {
              ...m,
              gia: 75_000,
              cauTa: `${m.cauTa} Thêm một câu dài để xem chỗ cũ và chỗ mới đứng cạnh nhau có dễ đọc không.`,
              anh: [{ ...m.anh[0]!, tep: "tai-0123456789abcdef-1200x900", loai: "that" as const }, ...m.anh],
            }
          : m,
      ),
    },
    {
      tep: "en/mon",
      phienBan: "d",
      luc: "2027-01-01T15:00:00.000Z",
      noiDung: {
        ...noiDung["en/mon"],
        [MON_SUA]: {
          ...noiDung["en/mon"][MON_SUA]!,
          anh: [{ ta: "A name tag with flowers on a wooden table" }, ...noiDung["en/mon"][MON_SUA]!.anh],
        },
      },
    },
    {
      tep: "bo",
      phienBan: "e",
      luc: "2027-01-01T15:00:00.000Z",
      noiDung: noiDung.bo.map((b, i) =>
        i ? b : { ...b, tenMau: "Má Tư", mau: "troi", mon: ["hop-tim-xoay", ...b.mon.slice(1)] },
      ),
    },
    {
      tep: "dip",
      phienBan: "g",
      luc: "2027-01-01T15:00:00.000Z",
      noiDung: noiDung.dip.map((d) => (d.slug === "20-10" ? { ...d, hanDat: "2027-10-06", boDau: "cho-me" } : d)),
    },
    {
      tep: "trang",
      phienBan: "h",
      luc: "2027-01-01T15:00:00.000Z",
      noiDung: noiDung.trang.map((t) =>
        t.slug === "chinh-sach/giao-hang"
          ? { ...t, muc: t.muc.map((m, i) => (i ? m : { ...m, y: m.y.map(({ chu }) => ({ chu })) })) }
          : t,
      ),
    },
    {
      tep: "hoi-dap",
      phienBan: "i",
      luc: "2027-01-01T15:00:00.000Z",
      noiDung: noiDung["hoi-dap"].slice(1),
    },
    {
      tep: "dieu-khoan",
      phienBan: "a",
      luc: "2027-01-01T15:00:00.000Z",
      noiDung: { ...noiDung["dieu-khoan"], datCocPhanTram: 40, giaoHangNgay: [3, 6] },
    },
    {
      tep: "lien-he",
      phienBan: "b",
      luc: "2027-01-01T15:00:00.000Z",
      noiDung: {
        ...noiDung["lien-he"],
        messenger: "https://m.me/mot-ten-trang-rat-dai-de-thu-chu-xuong-dong-hay-khong",
      },
    },
  ],
  lanDang: [
    {
      so: 3,
      luc: "2027-01-01T14:10:00.000Z",
      doi: [
        { tep: "lien-he", truong: "zalo" },
        { tep: "dieu-khoan", truong: "giaiQuyetNgay" },
        { tep: "nguoi-ban", truong: "ten" },
        { tep: "mon", muc: MON_SUA, truong: "gia" },
        { tep: "bo", muc: "cho-me", truong: "mon" },
        { tep: "trang", muc: "chinh-sach/doi-tra", truong: "muc" },
      ],
    },
    { so: 2, luc: "2026-12-30T14:10:00.000Z", doi: [{ tep: "nguoi-ban", truong: "diaChi" }] },
    { so: 1, luc: "2026-12-30T14:10:00.000Z", doi: [] },
  ],
};

export async function giaTrangThai(page: Page, tt: TrangThai = TRANG_THAI) {
  await page.route("**/quan-tri/api/trang-thai", (r) => r.fulfill({ json: tt }));
  await page.route("**/quan-tri/api/anh?*", (r) => r.fulfill({ path: "brand/logo/bieu-tuong/icon-192.png" }));
}

/** Thẻ đăng nhập do `npm run preview` tạo, thay cho thẻ của Cloudflare Access. */
export const dauDangNhap = () => ({ "cf-access-jwt-assertion": readFileSync(TEP_THE, "utf8") });
