"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import { kyTuKhongKhacDuoc } from "@/domain/chu-khac";
import { NO } from "@/shared/lib/hoa-van";
import { taoKhoNho } from "@/shared/lib/kho-nho";
import type { MonHien } from "./bo-mon";
import { useQua } from "./kho";

/**
 * Hiệu ứng gói quà: bấm chọn bộ thì ba món bay vào hộp, nắp đóng, chiếc nơ hiện cùng tên người nhận rồi tất cả tự tan.
 * Chỉ là hình vui của web, shop không bán hộp hay nơ (ADR-005, ADR-006). Chuyển động nằm hết ở CSS (lớp .goi).
 */

/** Ảnh món đang hiện trên trang và chỗ đứng của nó, để bay từ đúng chỗ đó. */
type Bay = { slug: string; src: string; x: number; y: number; rong: number; cao: number };
const khoGoi = taoKhoNho<{ lan: number; bay: Bay[] } | null>(() => null);
let lan = 0;

/** Khách kịp thấy tên trên nơ rồi bảng xem lại mới mở, tính bằng mili giây. */
const XEM_XONG = 1100;

/** Ảnh của món gần nút vừa bấm nhất, đã tải và đang nằm trong màn hình. Dùng lại ảnh này nên không tải thêm gì. */
function timAnh(mon: MonHien, nut: Element): Bay | null {
  const giua = (r: DOMRect) => [r.left + r.width / 2, r.top + r.height / 2] as const;
  const [nx, ny] = giua(nut.getBoundingClientRect());
  let gan: { xa: number; bay: Bay } | null = null;
  for (const a of document.querySelectorAll<HTMLImageElement>(`main img[src*="/anh/${(mon.hinh ?? mon.anh).tep}."]`)) {
    const r = a.getBoundingClientRect();
    if (!a.complete || !a.naturalWidth || !r.width || r.bottom < 0 || r.top > innerHeight) continue;
    const [x, y] = giua(r);
    const xa = Math.hypot(x - nx, y - ny);
    if (!gan || xa < gan.xa)
      gan = { xa, bay: { slug: mon.slug, src: a.currentSrc, x: r.left, y: r.top, rong: r.width, cao: r.height } };
  }
  return gan?.bay ?? null;
}

/** Chạy hiệu ứng cho các món vừa thêm. Trả về số mili giây nên đợi trước khi mở bảng, máy giảm chuyển động thì là 0. */
export function goiQua(mon: MonHien[], nut: Element): number {
  if (!mon.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  khoGoi.ghi({ lan: ++lan, bay: mon.flatMap((m) => timAnh(m, nut) ?? []) });
  return XEM_XONG;
}

/** Đặt một lần ở khung chung, chỉ có mặt trong lúc hiệu ứng chạy. */
export function GoiQua() {
  const goi = useSyncExternalStore(khoGoi.nghe, khoGoi.doc, () => null);
  const ten = useQua().qua.ten.trim();
  if (!goi) return null;
  return (
    <div
      key={goi.lan}
      className="goi"
      aria-hidden="true"
      onAnimationEnd={(e) => e.target === e.currentTarget && khoGoi.ghi(null)}
    >
      <span className="goi-long" />
      {goi.bay.map((b, i) => (
        // Ảnh đã có sẵn trên trang, chỉ vẽ lại ở chỗ cũ.

        <img
          key={b.slug}
          src={b.src}
          alt=""
          className="goi-mon"
          style={
            {
              "--x": `${b.x}px`,
              "--y": `${b.y}px`,
              "--r": `${b.rong}px`,
              "--h": `${b.cao}px`,
              "--nho": 64 / Math.max(b.rong, b.cao),
              "--tre": `${i * 40}ms`,
            } as CSSProperties
          }
        />
      ))}
      <span className="goi-than hoa-van" />
      <span className="goi-nap" />
      <span className="goi-no">
        <svg viewBox="12 56 376 302">
          <path d={NO} />
        </svg>
        {ten && !kyTuKhongKhacDuoc(ten).length && <b>{ten}</b>}
      </span>
    </div>
  );
}
