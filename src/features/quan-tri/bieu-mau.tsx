import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { soSanh, type NoiDung, type ThayDoi, type TrangThai } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { ghiSoan, giuNhap, laLoi, useSoan, type LoiGoi, type Soan, type TepSua } from "./kho";
import { BaoLoi } from "./khung-man";

/** Một biểu mẫu: cách đổi nội dung thành chữ trong ô và ngược lại. */
export type MauSua = {
  /** Đứng đầu khóa của mọi ô, để chữ gõ dở ở trang này không lẫn sang trang khác. */
  dau: string;
  ra: (nd: NoiDung) => Soan;
  /** Còn ô sai thì trả về sai theo ô, không thì trả về các tệp cần lưu. */
  doc: (nd: NoiDung, f: Soan) => { ds: TepSua[]; sai: null } | { ds: null; sai: Record<string, string> };
  /** Các tệp sau khi đưa phần của biểu mẫu này về như trên web. */
  boVe: (moi: NoiDung, nd: NoiDung) => TepSua[];
  cuaMinh: (d: ThayDoi) => boolean;
  /** Kiểm cả web bằng đúng luật lúc dựng, trả về câu lỗi. */
  kiem?: (nd: NoiDung) => Promise<string | null>;
};

type Bao = { cau?: string; loi?: LoiGoi; layLai?: Soan };

/** Phần chung của các biểu mẫu: chữ chưa giữ, báo ô sai, giữ nháp, bỏ sửa rồi lấy lại. */
export function useBieuMau({ dau, ra, doc, boVe, cuaMinh, kiem }: MauSua, cauDau?: string) {
  const soan = useSoan();
  const [xem, datXem] = useState<ReadonlySet<string>>(new Set());
  const [ban, datBan] = useState(false);
  const [bao, datBao] = useState<Bao>({ cau: cauDau });

  const dangGo = Object.fromEntries(
    Object.entries(soan).flatMap(([k, x]) => (k.startsWith(dau) ? [[k.slice(dau.length), x]] : [])),
  );
  const chuTrong = (nd: NoiDung): Soan => ({ ...ra(nd), ...dangGo });
  const themDau = (f: Soan): Soan => Object.fromEntries(Object.entries(f).map(([k, x]) => [dau + k, x]));
  /** Kiểm cả web trước khi lưu, để nháp lúc nào cũng dựng được. */
  const luu = async (nd: NoiDung, ds: TepSua[]) => {
    const cau = await kiem?.({ ...nd, ...Object.fromEntries(ds.map((x) => [x.tep, x.noiDung])) });
    return cau ? ({ loi: "sai-noi-dung", ta: cau } as const) : giuNhap(ds);
  };
  const boHet = (cu: Soan): Soan => Object.fromEntries(Object.entries(cu).filter(([k]) => !k.startsWith(dau)));

  return {
    ban,
    bao,
    cuaMinh,
    chuaGiu: Object.keys(dangGo).length > 0,
    chuTrong,
    /** Câu báo của một ô, chỉ hiện sau khi người dùng đã rời ô đó hoặc đã bấm Giữ nháp. */
    saiO: (sai: Record<string, string> | null, o: string) => (sai?.[o] && xem.has(o) ? sai[o] : null),
    roi: (o: string) => datXem((cu) => (cu.has(o) ? cu : new Set([...cu, o]))),

    /** Gõ về đúng chữ đang lưu thì ô đó không còn là chỗ sửa. x là hàm khi chữ mới tính từ chữ đang có. */
    go(nd: NoiDung, o: string, x: string | ((cu: string) => string)) {
      const dangLuu = ra(nd)[o] ?? "";
      ghiSoan((cu) => {
        const chuMoi = typeof x === "string" ? x : x(cu[dau + o] ?? dangLuu);
        const moi = { ...cu, [dau + o]: chuMoi };
        if (chuMoi === dangLuu) delete moi[dau + o];
        return moi;
      });
      datBao({});
    },

    /** Lưu thẳng, không qua các ô, ví dụ xóa cả mục. Trả về true khi đã lưu xong. */
    async luuThang(nd: NoiDung, ds: TepSua[]): Promise<boolean> {
      datBan(true);
      const kq = await luu(nd, ds);
      if (laLoi(kq)) datBao({ loi: kq });
      else ghiSoan(boHet);
      datBan(false);
      return !laLoi(kq);
    },

    /** Trả về true khi đã lưu xong. */
    async giu(nd: NoiDung): Promise<boolean> {
      const { ds, sai } = doc(nd, chuTrong(nd));
      if (sai) {
        flushSync(() => {
          datXem(new Set([...xem, ...Object.keys(sai)]));
          datBao({ cau: chu.conSai(Object.keys(sai).length) });
        });
        document.querySelector<HTMLElement>('form :is([aria-invalid="true"], [data-sai])')?.focus();
        return false;
      }
      datBan(true);
      const kq = await luu(nd, ds);
      const duoc = !laLoi(kq);
      if (duoc) {
        // Ô nào gõ thêm trong lúc đang gửi thì vẫn còn là chỗ chưa giữ.
        ghiSoan((cu) =>
          Object.fromEntries(
            Object.entries(cu).filter(([k, x]) => !k.startsWith(dau) || x !== dangGo[k.slice(dau.length)]),
          ),
        );
        datXem(new Set());
      }
      datBao(duoc ? { cau: chu.daGiu } : { loi: kq });
      datBan(false);
      return duoc;
    },

    /** Về lại đúng như trên web. Nhớ chữ vừa bỏ để lấy lại được. Trả về true khi xong. */
    async boSua({ moi, nhap }: TrangThai, nd: NoiDung): Promise<boolean> {
      const trenWeb = ra(moi.noiDung);
      const truoc = Object.fromEntries(Object.entries(chuTrong(nd)).filter(([o, x]) => x !== trenWeb[o]));
      datBan(true);
      const ds = boVe(moi.noiDung, nd).filter((x) => nhap.some((n) => n.tep === x.tep));
      const kq = ds.length ? await luu(nd, ds) : {};
      if (laLoi(kq)) datBao({ loi: kq });
      else {
        ghiSoan(boHet);
        datXem(new Set());
        datBao({ cau: chu.daBo, layLai: truoc });
      }
      datBan(false);
      return !laLoi(kq);
    },

    layLai() {
      ghiSoan((cu) => ({ ...cu, ...themDau(bao.layLai ?? {}) }));
      datBao({});
    },
  };
}
export type BieuMau = ReturnType<typeof useBieuMau>;

/** Hỏi lại trước khi bỏ hẳn một mục chưa lên web. */
export type XoaMuc = { nut: string; hoi: string; van: string; xong: () => void };

/** Thanh nút ở đáy biểu mẫu: bỏ sửa, xem thử, giữ nháp. Không còn gì để giữ thì nút chính đổi thành link Xem lại. */
export function ThanhNut({
  bm,
  tt,
  nd,
  idForm,
  xemThu,
  xoa,
}: {
  bm: BieuMau;
  tt: TrangThai;
  nd: NoiDung;
  idForm: string;
  xemThu?: ReactNode;
  /** Mục chưa lên web lần nào: nút Bỏ sửa thành nút xóa mục. */
  xoa?: XoaMuc;
}) {
  const [hoi, datHoi] = useState(false);
  const { bao, ban, chuaGiu } = bm;
  const nutXem = useRef<HTMLAnchorElement>(null);
  // Giữ nháp xong thì nút vừa bấm đổi thành link Xem lại, đưa con trỏ sang đó để người dùng bàn phím không bị lạc.
  useEffect(() => {
    if (bao.cau === chu.daGiu) nutXem.current?.focus({ preventScroll: true });
  }, [bao.cau]);

  const doi = soSanh(tt.moi.noiDung, nd);
  const coSua = chuaGiu || doi.some(bm.cuaMinh);
  const bo = async () => {
    if (await bm.boSua(tt, nd)) xoa?.xong();
    datHoi(false);
  };
  const chinh = `nut nut-son px-3 ${xemThu ? "max-sm:col-span-2" : ""}`;
  return (
    <>
      {bao.loi && <BaoLoi loi={bao.loi} />}
      <div className="flex flex-wrap items-center gap-x-3">
        <p role="status" className="text-[.95rem] empty:hidden">
          {bao.cau}
        </p>
        {bao.layLai && Object.keys(bao.layLai).length > 0 && (
          <button
            type="button"
            className="min-h-11 font-semibold text-diem underline underline-offset-4"
            onClick={bm.layLai}
          >
            {chu.layLai}
          </button>
        )}
      </div>
      {hoi && xoa && (
        <div role="alert" className="grid gap-3">
          <p>{xoa.hoi}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="nut nut-vien" disabled={ban} onClick={() => void bo()}>
              {xoa.van}
            </button>
            <button type="button" className="nut" onClick={() => datHoi(false)}>
              {chu.thoi}
            </button>
          </div>
        </div>
      )}
      {xemThu && !coSua ? (
        <div className="grid">{xemThu}</div>
      ) : (
        <div className={`grid gap-3 ${xemThu ? "grid-cols-2 sm:grid-cols-[auto_auto_1fr]" : "grid-cols-[auto_1fr]"}`}>
          <button
            type="button"
            className="nut nut-vien px-4"
            disabled={ban || !coSua}
            onClick={() => (xoa ? datHoi(true) : void bo())}
          >
            {xoa?.nut ?? chu.boSua}
          </button>
          {xemThu}
          {!chuaGiu && doi.length > 0 ? (
            <LienKet ref={nutXem} href="/quan-tri/dang" className={chinh}>
              {chu.xemLaiNCho(doi.length)}
            </LienKet>
          ) : (
            <button type="submit" form={idForm} className={chinh} disabled={ban || !chuaGiu}>
              {ban ? chu.dangGiu : chu.giuNhap}
            </button>
          )}
        </div>
      )}
    </>
  );
}
