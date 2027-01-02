"use client";

import { dinhDangTien } from "@/domain/gia";
import { DIP_CAU, goiY, NGUOI_NHAN, type NguoiNhan } from "@/domain/goi-y";
import { conBaoNhieuNgay, hanNhanLe, ngayGon, NGAY_TANG, type NhanTruoc } from "@/domain/lich";
import { useQua } from "@/features/chon-qua";
import type { Khung } from "@/shared/lib/co-anh";
import { useLuc } from "@/shared/lib/dung-trinh-duyet";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import { NenMon } from "@/shared/ui/o-mon";
import { doiCau, useCau } from "./kho";

/** Ô ảnh bên trái thẻ gợi ý. Món ở đây cao 82% ô, ở ô thường là 68%, nên bề cao tính thêm phần chênh. */
const O_GOI: Khung = [
  { tu: 1104, rong: 13, cao: 21 },
  { tu: 640, rong: 29, cao: 33 },
  { rong: 38, cao: 66 },
];

/** Một câu hai chỗ trống: tặng ai thì ra bộ quà, nhân dịp gì thì ra hạn nhắn shop. */
export function CauChon({ lucDung, truoc }: { lucDung: number; truoc: NhanTruoc }) {
  const chu = useChu();
  const t = chu.cau;
  const nn = useNn();
  const cau = useCau(lucDung, truoc);
  const { ds, dsBo, qua, doiTen } = useQua();
  const bo = goiY(dsBo, cau.ai);
  const luc = useLuc();
  const le = NGAY_TANG.find((x) => x === cau.dip);
  const han = le && hanNhanLe(le, luc ?? lucDung, truoc);

  const doiAi = (ai: NguoiNhan) => {
    doiCau({ ai });
    // Khách đã gõ tên riêng thì giữ nguyên, chỉ đổi khi tên đang là một cách gọi chung.
    if (!qua.ten.trim() || (Object.values(t.goi) as string[]).includes(qua.ten.trim())) doiTen(t.goi[ai]);
  };

  return (
    <>
      <h2 className="sr-only">{t.de}</h2>
      <p className="cau-chu">
        {t.noi[0]} <Chon nhan={t.nhan[0]!} ds={NGUOI_NHAN} chu={t.ai} gt={cau.ai} doi={doiAi} /> {t.noi[1]}{" "}
        <Chon nhan={t.nhan[1]!} ds={DIP_CAU} chu={t.dip} gt={cau.dip} doi={(dip) => doiCau({ dip })} />
        {t.noi[2]}
      </p>
      <div className="goi-bo">
        <p aria-live="polite">
          <b>{t.bo(bo.ten, dinhDangTien(bo.gia, nn))}</b>
          {han && (
            <span>
              {chu.lich.nhanTruoc(ngayGon(han, nn))}
              {luc !== null && `, ${chu.lich.con(conBaoNhieuNgay(han, luc))}`}
            </span>
          )}
        </p>
        <LienKet href={`/qua/${bo.slug}`} className="nut nut-son max-sm:w-full">
          {t.xemBo}
        </LienKet>
      </div>
      <ul className="goi-y">
        {bo.mon
          .flatMap((s) => ds.find((m) => m.slug === s) ?? [])
          .map((m) => (
            <li key={m.slug}>
              <LienKet href={`/mon/${m.slug}`} className="the-goi group">
                <NenMon mon={m} chu={chu} khung={O_GOI} trangTri />
                <span className="grid content-start gap-1.5 p-4 lg:p-5">
                  <h3>{m.ten}</h3>
                  <span>{m.viSao}</span>
                  <u>{t.xemMon}</u>
                </span>
              </LienKet>
            </li>
          ))}
      </ul>
    </>
  );
}

function Chon<T extends string>({
  nhan,
  ds,
  chu,
  gt,
  doi,
}: {
  nhan: string;
  ds: readonly T[];
  chu: Record<T, string>;
  gt: T;
  doi: (moi: T) => void;
}) {
  return (
    <select aria-label={nhan} value={gt} onChange={(e) => doi(e.target.value as T)}>
      {ds.map((x) => (
        <option key={x} value={x}>
          {chu[x]}
        </option>
      ))}
    </select>
  );
}
