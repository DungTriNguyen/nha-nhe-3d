"use client";

import { useState } from "react";
import { soSanh, type LanDang, type NoiDung, type ThayDoi, type TrangThai } from "@/domain/noi-dung";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { LienKet } from "@/shared/ui/lien-ket";
import { AnhNho, type BangAnhNho } from "./anh-nho";
import { dangWeb, laLoi, layLai, useSoan, type LoiGoi, type Soan } from "./kho";
import { BaoLoi, KhungMan } from "./khung-man";
import { O_HAI_TIENG } from "./mon-form";
import { anhCua, DAU_SHOP, dauMon, hienLuc, hienThayDoi, tenCuaO } from "./o-nhap";
import { TinhTrang } from "./tinh-trang";

const t = chu.xemLai;

/** Nơi sửa một chỗ: trang Thông tin shop, hoặc trang của món. */
type Noi = { href: string; ten: string };
const noiCua = (nd: NoiDung, muc?: string): Noi =>
  muc
    ? { href: `/quan-tri/mon/sua?m=${muc}`, ten: nd.mon.find((m) => m.slug === muc)?.ten ?? muc }
    : { href: "/quan-tri/thong-tin-shop", ten: chu.shop.de };

/** Gom các chỗ đã sửa theo nơi sửa, giữ thứ tự. */
function gomNhom(doi: readonly ThayDoi[]): [string | undefined, ThayDoi[]][] {
  const nhom = new Map<string | undefined, ThayDoi[]>();
  for (const d of doi) nhom.set(d.muc, [...(nhom.get(d.muc) ?? []), d]);
  return [...nhom];
}

/** Những nơi còn chữ gõ dở chưa giữ nháp. */
const noiChuaGiu = (soan: Soan, nd: NoiDung): Noi[] => {
  const khoa = Object.keys(soan);
  return [
    ...(khoa.some((k) => k.startsWith(DAU_SHOP)) ? [noiCua(nd)] : []),
    ...nd.mon.filter((m) => khoa.some((k) => k.startsWith(dauMon(m.slug)))).map((m) => noiCua(nd, m.slug)),
  ];
};

export function XemLai({ bang }: { bang: BangAnhNho }) {
  const soan = useSoan();
  const soChuaGiu = Object.keys(soan).length;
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
      ve="/quan-tri"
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
              {doi.length === 0 && <p className="text-phu">{t.khongCoTa}</p>}
              {gomNhom(doi).map(([muc, ds]) => {
                const noi = noiCua(nd, muc);
                return (
                  <section key={noi.href} aria-label={noi.ten} className="grid gap-2">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-[1.25rem]">{noi.ten}</h3>
                      <div className="flex flex-none gap-5">
                        {muc && (
                          <LienChu href={`/quan-tri/xem-thu?trang=/mon/${muc}`} ten={chu.xemThu.de} cua={noi.ten} />
                        )}
                        <LienChu href={noi.href} ten={t.suaTiep} cua={noi.ten} />
                      </div>
                    </div>
                    <ul className="grid gap-3">
                      {ds.map((d) => (
                        <ChoSua key={`${d.tep}.${d.truong}`} d={d} ds={ds} bang={bang} />
                      ))}
                    </ul>
                  </section>
                );
              })}
              {soChuaGiu > 0 && (
                <div className="grid gap-1">
                  <p className="font-semibold text-diem">{t.conChuaGiu(soChuaGiu)}</p>
                  <ul>
                    {noiChuaGiu(soan, nd).map((x) => (
                      <li key={x.href}>
                        <LienKet
                          href={x.href}
                          className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                        >
                          {x.ten}
                        </LienKet>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
            <section aria-labelledby="truoc" className="grid gap-2">
              <h2 id="truoc" className="text-[1.6rem]">
                {t.truocDe}
              </h2>
              {tt.lanDang.length === 0 && <p className="text-phu">{t.chuaLan}</p>}
              <ul>
                {tt.lanDang.map((x) => (
                  <Lan key={x.so} lan={x} tt={tt} nd={nd} luc={luc} />
                ))}
              </ul>
            </section>
          </>
        );
      }}
    </KhungMan>
  );
}

const LienChu = ({ href, ten, cua }: { href: string; ten: string; cua: string }) => (
  <LienKet
    href={href}
    aria-label={`${ten}, ${cua}`}
    className="inline-flex min-h-11 items-center font-semibold text-diem underline underline-offset-4"
  >
    {ten}
  </LienKet>
);

/** Một chỗ đã sửa: cũ gạch ngang, mới in đậm. Chữ dài thì mỗi bên một khối, ảnh thì kèm ảnh nhỏ. */
function ChoSua({ d, ds, bang }: { d: ThayDoi; ds: readonly ThayDoi[]; bang: BangAnhNho }) {
  const { cu, moi } = hienThayDoi(d);
  const ngan = [...cu, ...moi].length <= 2 && [...cu, ...moi].join("").length < 70;
  // Món có câu tiếng Anh đi kèm mà câu đó chưa đổi thì nhắc, lỡ quên.
  const coAnh = d.tep === "mon" && O_HAI_TIENG.has(d.truong);
  const quenAnh = coAnh && !ds.some((x) => x.tep === "en/mon" && x.truong === d.truong);
  const anhBen = (x: unknown) =>
    anhCua(d, x).map((tep) => <AnhNho key={tep} bang={bang} tep={tep} className="size-16" />);
  const trong = d.cu === null || d.cu === undefined;
  return (
    <li className="the-o">
      <h4 className="font-b text-[1.0625rem] font-bold">{tenCuaO(d)}</h4>
      {ngan && !anhCua(d, d.cu).length && !anhCua(d, d.moi).length ? (
        <p className="break-words">
          {!trong && cu.length > 0 && (
            <>
              <span className="sr-only">{t.trenWeb}: </span>
              <s className="mr-3 text-phu">{cu.join(", ")}</s>
            </>
          )}
          <span className="sr-only">{t.thanh}: </span>
          <b>{moi.join(", ")}</b>
        </p>
      ) : (
        <dl className="grid w-full gap-3">
          {(
            [
              [t.trenWeb, cu, d.cu],
              [t.thanh, moi, d.moi],
            ] as const
          )
            .filter(([, dong, x]) => dong.length || anhCua(d, x).length)
            .map(([nhan, dong, x], i) => (
              <div key={nhan} className="grid gap-1.5">
                <dt className="text-[.95rem] text-phu">{nhan}</dt>
                <dd className={`grid gap-1.5 break-words ${i ? "" : "text-phu"}`}>
                  {anhCua(d, x).length > 0 && <span className="flex flex-wrap gap-2">{anhBen(x)}</span>}
                  {dong.map((y) => (
                    <span key={y}>{y}</span>
                  ))}
                </dd>
              </div>
            ))}
        </dl>
      )}
      {quenAnh && <p className="text-[.95rem] text-phu">{t.chuaSuaAnh}</p>}
    </li>
  );
}

/** Món thì gọi theo tên món, thông tin shop thì gọi theo tên ô. */
function tenLan({ doi }: LanDang, nd: NoiDung): string {
  if (!doi.length) return t.banGoc;
  const ten = [...new Set(doi.map((d) => (d.muc ? noiCua(nd, d.muc).ten : tenCuaO(d))))];
  return t.sua(ten.slice(0, 2).join(", ")) + (ten.length > 2 ? t.vaKhac(ten.length - 2) : "");
}

/** Một lần đăng trước. Đang có nháp thì hỏi lại, vì quay lại sẽ thay các chỗ sửa dở. */
function Lan({ lan, tt, nd, luc }: { lan: LanDang; tt: TrangThai; nd: NoiDung; luc: number }) {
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
          <p className="font-semibold">{tenLan(lan, nd)}</p>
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
