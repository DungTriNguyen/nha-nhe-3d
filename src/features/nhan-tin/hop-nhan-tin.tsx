"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DS_KENH, type Kenh, type LienHe } from "@/domain/lien-he";
import { kenhNhan } from "@/shared/config/lien-he";
import { useChu } from "@/shared/lib/ngon-ngu";
import { BieuTuong } from "@/shared/ui/bieu-tuong";
import { chep } from "./chep";
import { khoNhan } from "./kho";

const linkCoLoi = (k: Kenh, link: string, loi: string): string =>
  kenhNhan[k].nhanSan ? `${link}?text=${encodeURIComponent(loi)}` : link;

/** Hộp soạn lời nhắn, đặt một lần ở khung chung của web. */
export function HopNhanTin({ lienHe }: { lienHe: LienHe }) {
  const mo = useSyncExternalStore(khoNhan.nghe, khoNhan.doc, () => null);
  const hop = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (mo && !hop.current?.open) hop.current?.showModal();
  }, [mo]);

  return (
    <dialog
      ref={hop}
      className="hop"
      aria-labelledby="nhan-tin-de"
      onClose={() => khoNhan.ghi(null)}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      {mo && <NoiDung key={mo.loi} lienHe={lienHe} loiDau={mo.loi} dong={() => hop.current?.close()} />}
    </dialog>
  );
}

function NoiDung({ lienHe, loiDau, dong }: { lienHe: LienHe; loiDau: string; dong: () => void }) {
  const chu = useChu();
  const coLink = DS_KENH.some((k) => lienHe[k]);
  const [loi, datLoi] = useState(loiDau);
  const [baoTin, datBaoTin] = useState("");
  const o = useRef<HTMLTextAreaElement>(null);

  const chepLoi = async (kenh?: Kenh) => {
    if (await chep(loi)) {
      datBaoTin(kenh && !kenhNhan[kenh].nhanSan ? chu.nhanTin.daChepDan(kenhNhan[kenh].ten) : chu.nhanTin.daChep);
    } else {
      o.current?.focus();
      o.current?.select();
      datBaoTin(chu.nhanTin.khongChep);
    }
  };

  return (
    <div className="grid gap-4 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="nhan-tin-de" className="text-[1.6rem]">
          {chu.nhanTin.tieuDe}
        </h2>
        <button type="button" className="nut-tron -mr-2" aria-label={chu.chung.dong} onClick={dong}>
          <BieuTuong ten="x" />
        </button>
      </div>
      <p className="text-phu">{chu.nhanTin.ta}</p>
      <label className="grid gap-2 text-[.95rem] font-semibold">
        {chu.nhanTin.noiDung}
        <textarea
          ref={o}
          rows={9}
          className="o-nhap resize-y leading-normal"
          value={loi}
          onChange={(e) => datLoi(e.target.value)}
        />
      </label>
      <button type="button" className={`nut ${coLink ? "nut-vien" : "nut-son"}`} onClick={() => void chepLoi()}>
        <BieuTuong ten="copy" className="size-5" />
        {chu.nhanTin.chep}
      </button>
      {/* Biểu tượng của Zalo chính là chữ Zalo, nên kênh này chỉ ghi tên. */}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {DS_KENH.map((k) => (
          <li key={k}>
            {lienHe[k] ? (
              <a
                className="kenh"
                href={linkCoLoi(k, lienHe[k], loi)}
                target="_blank"
                rel="noopener"
                onClick={() => void chepLoi(k)}
              >
                {k !== "zalo" && <BieuTuong ten={k} />}
                {kenhNhan[k].ten}
              </a>
            ) : (
              <span className="kenh text-phu">
                {k !== "zalo" && <BieuTuong ten={k} />}
                {kenhNhan[k].ten}
              </span>
            )}
          </li>
        ))}
      </ul>
      <p role="status" className="min-h-[1.6em] text-[.95rem]">
        {baoTin || (coLink ? "" : chu.nhanTin.chuaCoLink)}
      </p>
    </div>
  );
}
