import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import type { TrangThai } from "@/domain/noi-dung";
import { TEP_THE } from "../../scripts/khoa-thu";

/** Trạng thái đủ thứ để xem giao diện: có nháp, có lần đăng trước, Cloudflare đang dựng quá lâu. */
const noiDung: TrangThai["moi"]["noiDung"] = {
  "lien-he": { zalo: null, messenger: null, instagram: null, telegram: null },
  "nguoi-ban": { ten: null, diaChi: null, maSoThue: null, dienThoai: null, email: null },
  "dieu-khoan": {
    demo: true,
    baoLoiNgay: 7,
    datCocPhanTram: 50,
    suaHinhLan: 2,
    giaoHangNgay: [2, 5],
    hoanTienNgay: 7,
    phanHoiNgay: 3,
    giaiQuyetNgay: 7,
  },
};
export const TRANG_THAI: TrangThai = {
  email: "may-thu-co-dia-chi-that-dai@vi-du-ten-mien-dai.com",
  moi: { so: 3, luc: "2027-01-01T14:10:00.000Z", noiDung },
  soDangChay: 2,
  coDung: true,
  nhap: [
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
      ],
    },
    { so: 2, luc: "2026-12-30T14:10:00.000Z", doi: [{ tep: "nguoi-ban", truong: "diaChi" }] },
    { so: 1, luc: "2026-12-30T14:10:00.000Z", doi: [] },
  ],
};

export const giaTrangThai = (page: Page, tt: TrangThai = TRANG_THAI) =>
  page.route("**/quan-tri/api/trang-thai", (r) => r.fulfill({ json: tt }));

/** Thẻ đăng nhập do `npm run preview` tạo, thay cho thẻ của Cloudflare Access. */
export const dauDangNhap = () => ({ "cf-access-jwt-assertion": readFileSync(TEP_THE, "utf8") });
