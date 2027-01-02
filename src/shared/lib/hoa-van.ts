import type { CSSProperties } from "react";
import type { OHoaVan } from "@/domain/hoa-van";

/**
 * Hoa văn của Nhận Nhé: tên người nhận xen chiếc nơ, hàng dưới lệch nửa nhịp.
 * Vẽ ra một ô lặp được, chỉ có độ trong, màu do CSS tô (lớp .hoa-van trong globals.css).
 */

/** Chiếc nơ, chép từ brand/logo/bieu-tuong/. */
export const NO =
  "M187.8 167.6Q194.7 154.6 197 142.1Q199.2 129.5 196.4 118.3Q193.5 107.1 185.3 97.6Q177.1 88.2 163.3 80.8Q143.7 70.4 124.1 67.3Q104.5 64.2 86.6 68.5Q68.7 72.7 53.7 84.7Q38.6 96.8 28 116.6Q21 129.9 18.8 142.3Q16.6 154.7 19.5 165.6Q22.4 176.5 30.3 186Q38.1 195.4 51.9 202.7Q71.5 213.2 91.1 216.3Q110.7 219.4 128.9 215.1Q147.1 210.9 162.3 199.1Q177.4 187.2 187.8 167.6ZM169.8 163.1Q166.4 169.5 157.1 171Q147.8 172.5 135.3 170.3Q122.7 168 108.6 163.6Q94.5 159.1 81.1 153.3Q67.7 147.6 57.3 142.1Q49.7 138 46.1 132.9Q42.5 127.7 46.2 120.9Q49.7 114.2 58.8 112.8Q67.9 111.3 80.5 113.3Q93 115.2 107 119.9Q121 124.6 134.4 130.4Q147.8 136.2 158.7 141.9Q166.3 146 169.9 151.1Q173.5 156.3 169.8 163.1ZM212.2 167.6Q205.3 154.6 203 142.1Q200.8 129.5 203.6 118.3Q206.5 107.1 214.7 97.6Q222.9 88.2 236.7 80.8Q256.3 70.4 275.9 67.3Q295.5 64.2 313.4 68.5Q331.3 72.7 346.3 84.7Q361.4 96.8 372 116.6Q379 129.9 381.2 142.3Q383.4 154.7 380.5 165.6Q377.6 176.5 369.7 186Q361.9 195.4 348.1 202.7Q328.5 213.2 308.9 216.3Q289.3 219.4 271.1 215.1Q252.9 210.9 237.7 199.1Q222.6 187.2 212.2 167.6ZM230.2 163.1Q233.6 169.5 242.9 171Q252.2 172.5 264.7 170.3Q277.3 168 291.4 163.6Q305.5 159.1 318.9 153.3Q332.3 147.6 342.7 142.1Q350.3 138 353.9 132.9Q357.5 127.7 353.8 120.9Q350.3 114.2 341.2 112.8Q332.1 111.3 319.5 113.3Q307 115.2 293 119.9Q279 124.6 265.6 130.4Q252.2 136.2 241.3 141.9Q233.7 146 230.1 151.1Q226.5 156.3 230.2 163.1ZM201.9 198.4 L203 203.6 L204.7 208.6 L206.7 213.5 L208.9 218.2 L211.3 222.8 L213.9 227.4 L216.7 231.8 L219.6 236.1 L222.7 240.3 L225.8 244.5 L229.1 248.6 L232.4 252.6 L235.8 256.6 L239.2 260.5 L242.7 264.4 L246.2 268.3 L249.7 272.2 L253.3 276 L256.8 279.9 L260.3 283.8 L263.8 287.8 L267.3 291.7 L270.7 295.7 L274 299.8 L277.4 303.9 L280.6 308.1 L283.8 312.4 L286.9 316.8 L289.9 321.3 L292.9 325.8 L295.8 330.5 L298.5 335.4 L301.2 340.3 L303.8 345.5 L306.3 350.8 L308.6 356.3 L305.1 296.7 L362.9 329 L358.9 322.3 L354.8 315.8 L350.5 309.6 L346.2 303.7 L341.8 298.1 L337.3 292.7 L332.8 287.5 L328.3 282.6 L323.7 277.8 L319.1 273.3 L314.5 269 L309.9 264.9 L305.3 260.9 L300.7 257.1 L296.2 253.5 L291.8 250 L287.4 246.6 L283.1 243.3 L278.8 240.1 L274.6 237 L270.6 234 L266.6 231 L262.7 228.1 L258.9 225.2 L255.2 222.3 L251.7 219.5 L248.2 216.7 L244.9 213.9 L241.7 211 L238.7 208.2 L235.7 205.3 L232.8 202.3 L230.1 199.3 L227.4 196.1 L224.9 192.9 L222.1 189.6ZM198.1 198.4 L197 203.6 L195.3 208.6 L193.3 213.5 L191.1 218.2 L188.7 222.8 L186.1 227.4 L183.3 231.8 L180.4 236.1 L177.3 240.3 L174.2 244.5 L170.9 248.6 L167.6 252.6 L164.2 256.6 L160.8 260.5 L157.3 264.4 L153.8 268.3 L150.3 272.2 L146.7 276 L143.2 279.9 L139.7 283.8 L136.2 287.8 L132.7 291.7 L129.3 295.7 L126 299.8 L122.6 303.9 L119.4 308.1 L116.2 312.4 L113.1 316.8 L110.1 321.3 L107.1 325.8 L104.2 330.5 L101.5 335.4 L98.8 340.3 L96.2 345.5 L93.7 350.8 L91.4 356.3 L94.9 296.7 L37.1 329 L41.1 322.3 L45.2 315.8 L49.5 309.6 L53.8 303.7 L58.2 298.1 L62.7 292.7 L67.2 287.5 L71.7 282.6 L76.3 277.8 L80.9 273.3 L85.5 269 L90.1 264.9 L94.7 260.9 L99.3 257.1 L103.8 253.5 L108.2 250 L112.6 246.6 L116.9 243.3 L121.2 240.1 L125.4 237 L129.4 234 L133.4 231 L137.3 228.1 L141.1 225.2 L144.8 222.3 L148.3 219.5 L151.8 216.7 L155.1 213.9 L158.3 211 L161.3 208.2 L164.3 205.3 L167.2 202.3 L169.9 199.3 L172.6 196.1 L175.1 192.9 L177.9 189.6ZM169 176a31 27 0 1 0 62 0a31 27 0 1 0 -62 0Z";

/** Biến CSS mà lớp .hoa-van đọc. */
export const kieuHoaVan = (duong: string, o: OHoaVan): CSSProperties =>
  ({ "--in": `url("${duong}")`, "--iw": `${o.rong}px`, "--ih": `${o.cao}px` }) as CSSProperties;

/** Cỡ chữ, cao một hàng, lề hai bên tên, bề rộng chiếc nơ. Tính bằng px. */
export const CO_CHU = 66;
const [HANG, LE, NO_RONG] = [104, 44, 46];
/** NO vẽ trong khung bắt đầu từ (12, 56), rộng 376. */
export const NO_TU = [12, 56] as const;
const NO_TI_LE = NO_RONG / 376;

type Cho = { x: number; y: number };

/** Chỗ đặt tên (giữa dòng, ngay chân chữ) và chỗ đặt nơ (góc trên bên trái). chuRong: bề rộng tên ở cỡ CO_CHU. */
export function xepHoaVan(chuRong: number): OHoaVan & { ten: Cho[]; no: Cho[]; tiLeNo: number } {
  const rong = Math.round(Math.max(130, chuRong + LE * 2 + NO_RONG));
  const cho = [rong / 2, 0].flatMap((dau, hang) =>
    [-1, 0, 1].map((lap) => ({ x: dau + lap * rong, giua: HANG * (hang + 0.5) })),
  );
  return {
    rong,
    cao: HANG * 2,
    chuRong: Math.ceil((chuRong / CO_CHU) * 1000),
    ten: cho.map(({ x, giua }) => ({ x, y: giua + CO_CHU * 0.27 })),
    no: cho.map(({ x, giua }) => ({ x: x + (rong - NO_RONG) / 2, y: giua - 161 * NO_TI_LE + 2 })),
    tiLeNo: NO_TI_LE,
  };
}

/** Điểm ảnh gấp đôi, để nét trên màn hình điện thoại. */
export const NET = 2;

/** Vẽ trong trình duyệt. Máy dựng web vẽ cùng một ô này bằng scripts/ve-hoa-van.ts. */
export function veHoaVan(vai: HTMLCanvasElement, ten: string, phong: string): OHoaVan {
  const v = vai.getContext("2d")!;
  const chu = `800 ${CO_CHU}px ${phong}`;
  v.font = chu;
  const { ten: choTen, no, tiLeNo, ...o } = xepHoaVan(v.measureText(ten).width);
  vai.width = o.rong * NET;
  vai.height = o.cao * NET;
  v.scale(NET, NET);
  v.font = chu;
  v.textAlign = "center";
  for (const { x, y } of choTen) v.fillText(ten, x, y);
  const hinhNo = new Path2D(NO);
  for (const { x, y } of no) {
    v.save();
    v.translate(x, y);
    v.scale(tiLeNo, tiLeNo);
    v.translate(-NO_TU[0], -NO_TU[1]);
    v.fill(hinhNo);
    v.restore();
  }
  return o;
}
