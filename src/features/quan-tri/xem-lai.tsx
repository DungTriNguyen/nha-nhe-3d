"use client";

import { useState } from "react";
import { soSanh, type LanDang, type TrangThai } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { dangWeb, laLoi, layLai, useSoan, type LoiGoi } from "./kho";
import { BaoLoi, KhungMan } from "./khung-man";
import { hienGiaTri, hienLuc, tenCuaO } from "./o-nhap";
import { TinhTrang } from "./tinh-trang";

const t = chu.xemLai;

export function XemLai() {
  const soChuaGiu = Object.keys(useSoan()).length;
  const [ban, datBan] = useState(false);
  const [loi, datLoi] = useState<LoiGoi | null>(null);

  const dang = async (tt: TrangThai) => {
    datBan(true);
    const kq = await dangWeb(tt);
    datLoi(laLoi(kq) ? kq : null);
    datBan(false);
    if (!laLoi(kq)) scrollTo({ top: 0 });
  };

  return (
    <KhungMan
      de={t.de}
      con
      nut={({ tt }) =>
        tt.nhap.length > 0 && (
          <>
            {loi && <BaoLoi loi={loi} />}
            <button type="button" className="nut nut-son" disabled={ban} onClick={() => void dang(tt)}>
              {ban ? t.dangDang : t.dang}
            </button>
          </>
        )
      }
    >
      {({ tt, nd, luc }) => {
        const doi = soSanh(tt.moi.noiDung, nd);
        return (
          <>
            <TinhTrang tt={tt} luc={luc} />
            <section aria-labelledby="da-sua" className="grid gap-4">
              <h2 id="da-sua" className="text-[1.6rem]">
                {doi.length ? t.nCho(doi.length) : t.khongCo}
              </h2>
              {doi.length > 0 ? (
                <ul className="grid gap-3">
                  {doi.map((d) => (
                    <li key={`${d.tep}.${d.truong}`} className="the-o">
                      <h3 className="font-b text-[1.0625rem] font-bold">{tenCuaO(d)}</h3>
                      <p className="break-words">
                        {d.cu !== null && (
                          <>
                            <span className="sr-only">{t.trenWeb}: </span>
                            <s className="mr-3 text-phu">{hienGiaTri(d, d.cu)}</s>
                          </>
                        )}
                        <span className="sr-only">{t.thanh}: </span>
                        <b>{hienGiaTri(d, d.moi)}</b>
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-phu">{t.khongCoTa}</p>
              )}
              {soChuaGiu > 0 && <p className="font-semibold text-diem">{t.conChuaGiu(soChuaGiu)}</p>}
              {(soChuaGiu > 0 || doi.length === 0) && (
                <LienKet href="/quan-tri/thong-tin-shop" className="nut nut-vien justify-self-start">
                  {t.moShop}
                </LienKet>
              )}
            </section>
            <section aria-labelledby="truoc" className="grid gap-2">
              <h2 id="truoc" className="text-[1.6rem]">
                {t.truocDe}
              </h2>
              {tt.lanDang.length === 0 && <p className="text-phu">{t.chuaLan}</p>}
              <ul>
                {tt.lanDang.map((x) => (
                  <Lan key={x.so} lan={x} tt={tt} luc={luc} />
                ))}
              </ul>
            </section>
          </>
        );
      }}
    </KhungMan>
  );
}

function tenLan({ doi }: LanDang): string {
  if (!doi.length) return t.banGoc;
  const ten = doi.map(tenCuaO);
  return t.sua(ten.slice(0, 2).join(", ")) + (ten.length > 2 ? t.vaKhac(ten.length - 2) : "");
}

/** Một lần đăng trước. Đang có nháp thì hỏi lại, vì quay lại sẽ thay các chỗ sửa dở. */
function Lan({ lan, tt, luc }: { lan: LanDang; tt: TrangThai; luc: number }) {
  const [hoi, datHoi] = useState(false);
  const [ban, datBan] = useState(false);
  const [bao, datBao] = useState<LoiGoi | string | null>(null);

  const quay = async () => {
    datBan(true);
    const kq = await layLai(lan.so);
    datBao(laLoi(kq) ? kq : kq.soTep ? t.daLay : t.giongHet);
    datBan(false);
    datHoi(false);
    if (!laLoi(kq) && kq.soTep) scrollTo({ top: 0 });
  };

  return (
    <li className="grid gap-2 border-b border-ke py-3">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-semibold">{tenLan(lan)}</p>
          <p className="text-[.95rem] text-phu">{hienLuc(lan.luc, luc)}</p>
        </div>
        {lan.so === tt.moi.so ? (
          <p className="flex-none text-[.95rem] text-phu">{t.banNay}</p>
        ) : (
          <button
            type="button"
            className="min-h-11 flex-none text-right font-semibold text-diem"
            disabled={ban}
            onClick={() => (tt.nhap.length ? datHoi(true) : void quay())}
          >
            {t.quayLai}
          </button>
        )}
      </div>
      {hoi && (
        <div role="alert" className="grid gap-3">
          <p>{t.hoiBo}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="nut nut-vien" disabled={ban} onClick={() => void quay()}>
              {t.van}
            </button>
            <button type="button" className="nut" onClick={() => datHoi(false)}>
              {t.thoi}
            </button>
          </div>
        </div>
      )}
      {typeof bao === "string" ? <p role="status">{bao}</p> : bao && <BaoLoi loi={bao} />}
    </li>
  );
}
