"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { soSanh, TEP_QUAN_TRI, type NoiDung, type TrangThai } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { ghiSoan, giuNhap, laLoi, useSoan, type LoiGoi, type Soan } from "./kho";
import { BaoLoi, KhungMan } from "./khung-man";
import { docO, giaTriO, khoaO, O_SHOP, raChu } from "./o-nhap";
import { O } from "./o";

const t = chu.shop;
const FORM = "thong-tin-shop";
const TEP_SHOP = TEP_QUAN_TRI.filter((tep) => O_SHOP.some((o) => o.tep === tep));

type Bao = { cau?: string; loi?: LoiGoi; layLai?: Soan };

export function ThongTinShop() {
  const soan = useSoan();
  const [xem, datXem] = useState<ReadonlySet<string>>(new Set());
  const [ban, datBan] = useState(false);
  const [bao, datBao] = useState<Bao>({});
  const nutXem = useRef<HTMLAnchorElement>(null);

  // Giữ nháp xong thì nút vừa bấm đổi thành link Xem lại, đưa con trỏ sang đó để người dùng bàn phím không bị lạc.
  useEffect(() => {
    if (bao.cau === t.daGiu) nutXem.current?.focus({ preventScroll: true });
  }, [bao.cau]);

  const chuTrongO = (nd: NoiDung, khoa: string) => {
    const o = O_SHOP.find((x) => khoaO(x) === khoa)!;
    return soan[khoa] ?? raChu(giaTriO(nd, o));
  };

  /** Gõ về đúng chữ đang lưu thì ô đó không còn là chỗ sửa. */
  const go = (nd: NoiDung, khoa: string, x: string) => {
    const o = O_SHOP.find((y) => khoaO(y) === khoa)!;
    ghiSoan((cu) => {
      const moi = { ...cu, [khoa]: x };
      if (x === raChu(giaTriO(nd, o))) delete moi[khoa];
      return moi;
    });
    datBao({});
  };

  const giu = async (e: FormEvent, nd: NoiDung) => {
    e.preventDefault();
    const sua = O_SHOP.filter((o) => khoaO(o) in soan).map((o) => ({ o, kq: docO(o, soan[khoaO(o)]!) }));
    const sai = sua.filter((x) => !x.kq.ok);
    if (sai.length) {
      datXem(new Set([...xem, ...sai.map((x) => khoaO(x.o))]));
      datBao({ cau: t.conSai(sai.length) });
      document.getElementById(khoaO(sai[0]!.o))?.focus();
      return;
    }
    datBan(true);
    const kq = await giuNhap(
      TEP_SHOP.filter((tep) => sua.some((x) => x.o.tep === tep)).map((tep) => ({
        tep,
        noiDung: {
          ...nd[tep],
          ...Object.fromEntries(sua.flatMap(({ o, kq }) => (o.tep === tep && kq.ok ? [[o.truong, kq.gt]] : []))),
        },
      })),
    );
    if (laLoi(kq)) datBao({ loi: kq });
    else {
      // Ô nào gõ thêm trong lúc đang gửi thì vẫn còn là chỗ chưa giữ.
      const biet = new Set(O_SHOP.map(khoaO));
      ghiSoan((cu) => Object.fromEntries(Object.entries(cu).filter(([k, x]) => biet.has(k) && x !== soan[k])));
      datXem(new Set());
      datBao({ cau: t.daGiu });
    }
    datBan(false);
  };

  /** Về lại đúng như trên web. Nhớ chữ vừa bỏ để lấy lại được. */
  const boSua = async ({ moi, nhap }: TrangThai, nd: NoiDung) => {
    const truoc = Object.fromEntries(
      O_SHOP.map((o) => [khoaO(o), chuTrongO(nd, khoaO(o)), raChu(giaTriO(moi.noiDung, o))] as const)
        .filter(([, dangCo, trenWeb]) => dangCo !== trenWeb)
        .map(([khoa, dangCo]) => [khoa, dangCo]),
    );
    datBan(true);
    const coNhap = TEP_SHOP.filter((tep) => nhap.some((n) => n.tep === tep));
    const kq = await giuNhap(coNhap.map((tep) => ({ tep, noiDung: moi.noiDung[tep] })));
    if (laLoi(kq)) datBao({ loi: kq });
    else {
      ghiSoan(() => ({}));
      datXem(new Set());
      datBao({ cau: t.daBo, layLai: truoc });
    }
    datBan(false);
  };

  return (
    <KhungMan
      de={t.de}
      con
      nut={({ tt, nd }) => {
        const chuaGiu = Object.keys(soan).length > 0;
        const n = soSanh(tt.moi.noiDung, nd).length;
        return (
          <>
            {bao.loi && <BaoLoi loi={bao.loi} />}
            <p role="status" className="text-[.95rem] empty:hidden">
              {bao.cau}
              {bao.layLai && (
                <button
                  type="button"
                  className="ml-2 min-h-11 font-semibold text-diem underline underline-offset-4"
                  onClick={() => {
                    ghiSoan(() => bao.layLai!);
                    datBao({});
                  }}
                >
                  {t.layLai}
                </button>
              )}
            </p>
            <div className="grid grid-cols-[auto_1fr] gap-3">
              <button
                type="button"
                className="nut nut-vien"
                disabled={ban || (!chuaGiu && !n)}
                onClick={() => void boSua(tt, nd)}
              >
                {chu.boSua}
              </button>
              {!chuaGiu && n > 0 ? (
                <LienKet ref={nutXem} href="/quan-tri/dang" className="nut nut-son px-3">
                  {chu.xemLaiNCho(n)}
                </LienKet>
              ) : (
                <button type="submit" form={FORM} className="nut nut-son" disabled={ban || !chuaGiu}>
                  {ban ? chu.dangGiu : chu.giuNhap}
                </button>
              )}
            </div>
          </>
        );
      }}
    >
      {({ nd }) => (
        <form id={FORM} noValidate className="grid gap-12" onSubmit={(e) => void giu(e, nd)}>
          {TEP_SHOP.map((tep) => (
            <section key={tep} aria-labelledby={`de-${tep}`} className="grid gap-5">
              <div className="grid gap-1.5">
                <h2 id={`de-${tep}`} className="text-[1.6rem]">
                  {t.nhom[tep].de}
                </h2>
                <p className="text-phu">{t.nhom[tep].ta}</p>
              </div>
              {O_SHOP.filter((o) => o.tep === tep).map((o) => {
                const khoa = khoaO(o);
                const x = chuTrongO(nd, khoa);
                return (
                  <O
                    key={khoa}
                    o={o}
                    chu={x}
                    sai={xem.has(khoa) && khoa in soan && !docO(o, x).ok}
                    go={(moi) => go(nd, khoa, moi)}
                    roi={() => datXem((cu) => new Set([...cu, khoa]))}
                  />
                );
              })}
            </section>
          ))}
        </form>
      )}
    </KhungMan>
  );
}
