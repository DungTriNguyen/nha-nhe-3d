"use client";

import { useId, type ReactNode } from "react";
import { docDanhSach, rutTenDai, SO_BO_NHIEU, xetDanhSach, type DongTen } from "@/domain/danh-sach";
import { dinhDangTien } from "@/domain/gia";
import { goiY } from "@/domain/goi-y";
import { soanTinNhieu } from "@/domain/tin-nhan";
import { useQua } from "@/features/chon-qua";
import { moNhanTin } from "@/features/nhan-tin";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { useNhieuBo } from "./kho";

/** Danh sách dài mà sai nhiều thì chỉ hiện chừng này dòng, khách sửa dần là các dòng sau hiện lên. */
const HIEN_TOI_DA = 12;

/** Đặt nhiều bộ: chọn bộ, dán danh sách tên, xem tên nào cần sửa. hinh: ảnh từng bộ, máy chủ vẽ sẵn. */
export function DatNhieu({ hinh }: { hinh: Record<string, ReactNode> }) {
  const chu = useChu();
  const t = chu.soLuong;
  const nn = useNn();
  const id = useId();
  const { ds, dsBo, rieng, doiRieng } = useQua();
  const { van, bo: slug, doi } = useNhieuBo();

  const bo = dsBo.find((b) => b.slug === slug) ?? goiY(dsBo, "dong-nghiep");
  const mon = bo.mon.flatMap((s) => ds.find((m) => m.slug === s) ?? []);
  const ten = docDanhSach(van);
  const canXem = xetDanhSach(ten, mon).filter((x) => x.khongVua.length || x.kyTu.length || x.trungDong);
  const gia = (n: number) => dinhDangTien(bo.gia * n, nn);

  return (
    <div className="grid gap-x-[5vw] gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div className="grid content-start gap-9">
        <fieldset>
          <legend className="mb-3 font-d text-[1.6rem] leading-tight font-extrabold">{t.chonBo}</legend>
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4">
            {dsBo.map((b) => (
              <label key={b.slug} className="chon-bo">
                <input
                  type="radio"
                  name={`${id}-bo`}
                  className="sr-only"
                  checked={b.slug === bo.slug}
                  onChange={() => doi({ bo: b.slug })}
                />
                {hinh[b.slug]}
                <span className="grid leading-snug">
                  <b className="font-semibold">{b.ten}</b>
                  <span className="text-phu tabular-nums">{dinhDangTien(b.gia, nn)}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor={`${id}-ten`} className="font-d text-[1.6rem] leading-tight font-extrabold">
            {t.ten}
          </label>
          <p id={`${id}-ta`} className="mt-1 mb-3 text-phu">
            {t.tenTa}
          </p>
          <textarea
            id={`${id}-ten`}
            rows={10}
            className="o-nhap resize-y leading-relaxed"
            placeholder={t.tenMau}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            aria-describedby={`${id}-ta ${id}-kiem`}
            value={van}
            onChange={(e) => doi({ van: e.target.value })}
          />
        </div>
      </div>

      <div className="hop-dat grid content-start gap-5 self-start lg:sticky lg:top-[calc(var(--cao-dau)+20px)]">
        <div>
          <h2 className="text-[clamp(1.9rem,2.6vw,2.5rem)]">{t.soBo(ten.length)}</h2>
          <p className="mt-2 text-phu">
            {t.giaBo(gia(1))} {ten.length > 1 && ten.length < SO_BO_NHIEU ? t.tamTinh(gia(ten.length)) : t.baoRieng}
          </p>
        </div>
        <div id={`${id}-kiem`} role="status" className="empty:hidden">
          {ten.length > 0 &&
            (canXem.length ? (
              <>
                <p className="font-semibold text-diem">{t.canXem(canXem.length)}</p>
                <ul className="mt-1">
                  {canXem.slice(0, HIEN_TOI_DA).map((x) => (
                    <li key={x.dong} className="border-t border-ke py-2.5 first:border-t-0">
                      <b className="font-semibold break-words">
                        {x.dong}. {x.ten}
                      </b>
                      <span className="block text-phu first-letter:uppercase">{viSao(x, t)}</span>
                    </li>
                  ))}
                </ul>
                {canXem.length > HIEN_TOI_DA && <p className="text-phu">{t.conNua(canXem.length - HIEN_TOI_DA)}</p>}
              </>
            ) : (
              <p className="font-semibold">{t.vuaHet}</p>
            ))}
        </div>
        {canXem.some((x) => x.khongVua.length) && (
          <button type="button" className="nut nut-vien" onClick={() => doi({ van: rutTenDai(ten, mon).join("\n") })}>
            {t.rut}
          </button>
        )}
        <label className="grid gap-2 border-t border-ke pt-5 font-semibold">
          {chu.chon.ngay}
          <input
            type="date"
            className="o-nhap max-w-[16rem]"
            value={rieng.ngay}
            onChange={(e) => doiRieng({ ngay: e.target.value })}
          />
        </label>
        <button
          type="button"
          className="nut nut-son"
          onClick={() => moNhanTin(soanTinNhieu({ ten, ngay: rieng.ngay }, bo, ds, nn))}
        >
          {t.nhan}
        </button>
        <p className="text-[.95rem] text-phu">{t.rieng}</p>
        {van && (
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-self-start underline underline-offset-4"
            onClick={() => doi({ van: "" })}
          >
            {t.xoa}
          </button>
        )}
      </div>
    </div>
  );
}

const viSao = (x: DongTen, t: ReturnType<typeof useChu>["soLuong"]): string =>
  [
    ...(x.khongVua.length ? [t.quaDai(x.khongVua.join(", ").toLowerCase())] : []),
    ...(x.kyTu.length ? [t.kyTu(x.kyTu.join(" "))] : []),
    ...(x.trungDong ? [t.trung(x.trungDong)] : []),
  ].join(", ");
