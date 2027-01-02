"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import type { HoaVanSan } from "@/domain/hoa-van";
import { ngayHomNay } from "@/domain/lich";
import type { NgonNgu } from "@/domain/ngon-ngu";
import type { NoiDung } from "@/domain/noi-dung";
import { TEN_TRANG } from "@/domain/trang";
import { kieuTenMau, ThanWeb } from "@/app/_khung/than-web";
import { ThanBo } from "@/app/_trang/than-bo";
import { ThanCachDat } from "@/app/_trang/than-cach-dat";
import { ThanChinhSach } from "@/app/_trang/than-chinh-sach";
import { ThanDip } from "@/app/_trang/than-dip";
import { ThanHoiDap } from "@/app/_trang/than-hoi-dap";
import { ThanLienHe } from "@/app/_trang/than-lien-he";
import { ThanMon } from "@/app/_trang/than-mon";
import { ThanNguonMau } from "@/app/_trang/than-nguon-mau";
import { ThanSoLuong } from "@/app/_trang/than-so-luong";
import { ThanTrangChu } from "@/app/_trang/than-trang-chu";
import { timHoaVan } from "@/data/hoa-van";
import { khoVoi } from "@/data/noi-dung-sua";
import { KhungXemThu, type TrangXemThu } from "@/features/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { CO_CHU, veHoaVan } from "@/shared/lib/hoa-van";
import { NgonNguEn } from "@/shared/lib/ngon-ngu-en";
import { NgonNguVi } from "@/shared/lib/ngon-ngu-vi";

const t = chuQuanTri.xemThu;

/** Tên mẫu mới thì máy dựng web chưa vẽ hoa văn, nên vẽ tạm ngay trong trình duyệt. */
async function veTenMoi(nd: NoiDung): Promise<Record<string, HoaVanSan>> {
  const phong = getComputedStyle(document.documentElement).getPropertyValue("--f-d");
  const ds = nd.bo.map((b) => b.tenMau).filter((ten) => !timHoaVan(ten));
  const ve = async (ten: string) => {
    await document.fonts.load(`800 ${CO_CHU}px ${phong}`, ten).catch(() => {});
    const vai = document.createElement("canvas");
    const o = veHoaVan(vai, ten, phong);
    return [ten, { ...o, duong: vai.toDataURL("image/png") }] as const;
  };
  return Object.fromEntries(await Promise.all(ds.map(ve)));
}

async function docWeb(nd: NoiDung, nn: NgonNgu) {
  const kho = khoVoi(nd, nn, await veTenMoi(nd));
  const [mon, bo, dip, lienHe, nguoiBan, hoi, trang] = await Promise.all([
    kho.dsMon(),
    kho.dsBo(),
    kho.dsDip(),
    kho.lienHe(),
    kho.nguoiBan(),
    kho.hoiDap(),
    Promise.all(TEN_TRANG.map(kho.trang)),
  ]);
  const luc = Date.now();
  return { nn, mon, bo, dip, lienHe, nguoiBan, hoi, trang, luc, ngay: ngayHomNay(luc) };
}
type Web = Awaited<ReturnType<typeof docWeb>>;

/** Thân của từng trang, null khi không có trang này. */
function than(web: Web, duong: string, cau?: string): ReactNode {
  const { nn, mon, bo, dip, luc } = web;
  const ten = TEN_TRANG.find((t) => duong === (t === "trang-chu" ? "/" : `/${t}`));
  const trang = web.trang.find((t) => t.slug === ten);
  if (ten && trang)
    switch (ten) {
      case "trang-chu":
        return <ThanTrangChu {...web} trang={trang} />;
      case "so-luong":
        return <ThanSoLuong {...web} trang={trang} />;
      case "cach-dat":
        return <ThanCachDat {...web} trang={trang} />;
      case "hoi-dap":
        return <ThanHoiDap {...web} trang={trang} mo={cau} />;
      case "nguon-mau":
        return <ThanNguonMau {...web} trang={trang} />;
      case "lien-he":
        return <ThanLienHe {...web} trang={trang} />;
      default:
        return <ThanChinhSach {...web} ten={ten} trang={trang} />;
    }
  const [, loai, slug] = duong.split("/");
  const m = loai === "mon" && mon.find((x) => x.slug === slug);
  if (m) return <ThanMon nn={nn} mon={m} dsBo={bo} />;
  const b = loai === "qua" && bo.find((x) => x.slug === slug);
  if (b) return <ThanBo nn={nn} bo={b} dsBo={bo} />;
  const d = loai === "dip" && dip.find((x) => x.slug === slug);
  return d ? <ThanDip nn={nn} dip={d} luc={luc} /> : null;
}

/** Bản xem thử vẽ bằng chính các thành phần của trang khách, chỉ khác là dữ liệu lấy từ nháp. */
export function XemThu() {
  return <KhungXemThu>{(x) => <Trang {...x} />}</KhungXemThu>;
}

function Trang({ nd, nn, duong, cau }: TrangXemThu) {
  const [web, datWeb] = useState<Web | string | null>(null);
  useEffect(() => {
    let thoi = false;
    docWeb(nd, nn).then(
      (x) => !thoi && datWeb(x),
      (e: unknown) => !thoi && datWeb(e instanceof Error ? e.message : String(e)),
    );
    return () => {
      thoi = true;
    };
  }, [nd, nn]);
  // Câu hỏi vừa sửa có thể nằm tận cuối trang.
  useEffect(() => {
    if (web && cau) document.querySelector(".gap-mo[open]")?.scrollIntoView({ block: "center" });
  }, [web, cau]);

  if (!web) return <p className="bien py-8">{chuQuanTri.dangMo}</p>;
  if (typeof web === "string")
    return (
      <p role="alert" className="bien py-8 font-semibold text-diem">
        {t.hong} {web}
      </p>
    );
  const Nguon = web.nn === "en" ? NgonNguEn : NgonNguVi;
  return (
    <div lang={web.nn} data-hv="" style={kieuTenMau(web.nn)}>
      <Nguon>
        <ThanWeb {...web}>
          <Fragment key={duong}>
            {than(web, duong, cau) ?? <h1 className="bien py-16 text-[1.6rem]">{t.khongCo}</h1>}
          </Fragment>
        </ThanWeb>
      </Nguon>
    </div>
  );
}
