import { useSyncExternalStore } from "react";
import type { LoiQuanTri, TepQuanTri, TrangThai } from "@/domain/noi-dung";
import { taoKhoNho } from "@/shared/lib/kho-nho";

/** Lỗi máy chủ báo, cộng hai lỗi chỉ trình duyệt thấy. */
export type LoiGoi = LoiQuanTri | { loi: "het-phien" | "khong-goi-duoc" };

/**
 * luc: lúc tải xong, để tính "hôm nay" và đã chờ dựng web bao lâu.
 * goiDung: lần gọi Cloudflare dựng web vừa rồi có được không, null là chưa gọi từ lúc mở trang.
 */
export type Web = { tt: TrangThai | null; loi: LoiGoi | null; luc: number; goiDung: boolean | null };
const TRONG: Web = { tt: null, loi: null, luc: 0, goiDung: null };
const khoWeb = taoKhoNho<Web>(() => TRONG);
export const useWeb = (): Web => useSyncExternalStore(khoWeb.nghe, khoWeb.doc, () => TRONG);

/** Chữ đã gõ mà chưa giữ nháp, theo từng ô. Nhớ trong thẻ trình duyệt này, nên đăng nhập lại vẫn còn. */
export type Soan = Record<string, string>;
const KHOA_SOAN = "quan-tri-soan";
const SOAN_TRONG: Soan = {};
const khoSoan = taoKhoNho<Soan>(
  () => {
    try {
      return JSON.parse(sessionStorage.getItem(KHOA_SOAN) ?? "{}") as Soan;
    } catch {
      return SOAN_TRONG;
    }
  },
  (moi) => {
    try {
      sessionStorage.setItem(KHOA_SOAN, JSON.stringify(moi));
    } catch {
      // Trình duyệt chặn lưu thì vẫn sửa được cho tới khi đóng trang.
    }
  },
);
export const useSoan = (): Soan => useSyncExternalStore(khoSoan.nghe, khoSoan.doc, () => SOAN_TRONG);
export const ghiSoan = (sua: (cu: Soan) => Soan) => khoSoan.ghi(sua(khoSoan.doc()));

/** than: ảnh thì gửi nguyên tệp, còn lại gửi JSON. */
async function goi<T>(
  cach: "GET" | "PUT" | "POST",
  viec: string,
  than?: unknown,
  thuLai = cach === "GET",
): Promise<T | LoiGoi> {
  const tep = than instanceof Blob ? than : null;
  try {
    const r = await fetch(`/quan-tri/api/${viec}`, {
      method: cach,
      cache: "no-store",
      // X-Requested-With: hết phiên thì Access trả lỗi 401, không chuyển sang trang đăng nhập mà fetch không đọc được.
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        ...(than !== undefined && { "Content-Type": tep ? tep.type : "application/json" }),
      },
      body: than === undefined ? undefined : (tep ?? JSON.stringify(than)),
    });
    const kq = (await r.json().catch(() => null)) as T | LoiGoi | null;
    // Worker vừa dậy có thể bị Cloudflare ngắt vì quá giờ tính toán, trả về trang lỗi chứ không phải JSON.
    if (!kq && r.status >= 500 && thuLai) return goi(cach, viec, than, false);
    return kq ?? { loi: r.status === 401 || r.status === 403 ? "het-phien" : "loi-may-chu" };
  } catch {
    return { loi: "khong-goi-duoc" };
  }
}
export const laLoi = (x: unknown): x is LoiGoi => typeof x === "object" && x !== null && "loi" in x;

let luotTai = 0;
/** Tải lại toàn bộ trạng thái. Lỗi thì vẫn giữ bản đang xem, chỉ thêm câu báo. */
export async function taiWeb(): Promise<void> {
  const luot = ++luotTai;
  const kq = await goi<TrangThai>("GET", "trang-thai");
  // Có lượt tải mới hơn thì bỏ kết quả này, để bản cũ không đè lên bản vừa lưu.
  if (luot !== luotTai) return;
  khoWeb.ghi(laLoi(kq) ? { ...khoWeb.doc(), loi: kq } : { ...khoWeb.doc(), tt: kq, loi: null, luc: Date.now() });
}

const KHONG_TOI_NOI: readonly string[] = ["het-phien", "khong-goi-duoc", "chua-dang-nhap"];

/**
 * Làm một việc rồi tải lại trạng thái. Trả về lỗi để nơi gọi hiện ngay cạnh nút vừa bấm.
 * Lỗi cũng tải lại, vì có thể đã lưu được một phần hoặc máy khác vừa sửa.
 */
async function lam<T>(viec: () => Promise<T | LoiGoi>): Promise<T | LoiGoi> {
  const kq = await viec();
  if (!laLoi(kq) || !KHONG_TOI_NOI.includes(kq.loi)) await taiWeb();
  return kq;
}

export type TepSua = { tep: TepQuanTri; noiDung: unknown };
/** Lưu các tệp vừa sửa trong một lần. Tệp nào giống hệt bản đã đăng thì máy chủ tự bỏ nháp. */
export const giuNhap = (ds: readonly TepSua[]) =>
  lam(() => {
    const { tt } = khoWeb.doc();
    const phienBan = (tep: TepQuanTri) => tt?.nhap.find((n) => n.tep === tep)?.phienBan ?? null;
    return goi<object>("PUT", "nhap", { so: tt?.moi.so, ds: ds.map((x) => ({ ...x, phienBan: phienBan(x.tep) })) });
  });

/** Ảnh gửi riêng, chưa nằm trong nháp cho tới khi bấm Giữ nháp. */
export const guiAnh = (ten: string, tep: Blob) => goi<object>("PUT", `anh?ten=${ten}`, tep);

type KqDang = { so: number; daGoi: boolean };
function nhoGoi(kq: KqDang | LoiGoi) {
  if (!laLoi(kq)) khoWeb.ghi({ ...khoWeb.doc(), goiDung: kq.daGoi });
  return kq;
}

export const dangWeb = (tt: TrangThai) =>
  lam(async () =>
    nhoGoi(
      await goi<KqDang>("POST", "dang", {
        so: tt.moi.so,
        nhap: Object.fromEntries(tt.nhap.map((n) => [n.tep, n.phienBan])),
      }),
    ),
  );
export const dungLai = () => lam(async () => nhoGoi(await goi<KqDang>("POST", "dung-lai", {})));
export const layLai = (so: number) => lam(() => goi<{ soTep: number }>("POST", "lay-lai", { so }));
