/**
 * Ảnh chia sẻ 1200 × 630 cho từng món, từng bộ quà, từng dịp và trang chủ: public/og/<tên>.jpg.
 * Cùng kiểu với web: logo trên nền thương hiệu, món tách nền đứng trên ô màu có hoa văn in tên.
 * JPEG vì Zalo, Facebook, Messenger đọc ổn định hơn WebP. Không vẽ chữ để không phụ thuộc phông của máy build.
 * Tự chạy trước mỗi lần build, tệp ra không đưa lên git.
 */
import { mkdir, readFile, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { monDangBan, monTrungBay } from "../src/domain/trung-bay";

const W = 1200;
const H = 630;
/** Dải logo bên trái, phần còn lại là ô món. */
const DAI = 330;
const O = W - DAI;
const RA = "public/og";

type Anh = { tep: string };
type Hinh = Anh & { mau: string; canh?: string };
type Mon = { slug: string; anh: Anh[]; hinh?: Hinh };
type Bang = Record<string, { ma: string; rong: number; cao: number; co: number[] }>;
type HoaVan = Record<string, { tep: string; rong: number; cao: number }>;
type Brand = {
  themes: { mo: { dai: string } };
  papers: { colors: Record<string, { nen: string; muc: string }> };
};
type Viec = { ten: string; mau: string; hoaVan: string; mon: Mon[] };

const doc = async <T>(p: string) => JSON.parse(await readFile(p, "utf8")) as T;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

async function main() {
  const [moiMon, bo, dip, bang, brand, hoaVan] = await Promise.all([
    doc<Mon[]>("src/content/mon.json"),
    doc<{ slug: string; mon: string[]; mau: string; tenMau: string; dip: string[] }[]>("src/content/bo.json"),
    doc<{ slug: string; boDau?: string }[]>("src/content/dip.json"),
    doc<Bang>("src/content/anh.json"),
    doc<Brand>("brand/brand.json"),
    doc<HoaVan>("src/content/hoa-van.json"),
  ]);
  // Món ngoài bộ thì không có trang, nên không cần ảnh chia sẻ.
  const mon = monDangBan(moiMon, bo);
  const tim = (slug: string) => mon.find((m) => m.slug === slug)!;
  const boDau = (d: { slug: string; boDau?: string }) =>
    bo.find((b) => (d.boDau ? b.slug === d.boDau : b.dip.includes(d.slug)))!;
  const viec: Viec[] = [
    {
      ten: "trang-chu",
      mau: "hong",
      hoaVan: "Mẹ",
      mon: monTrungBay(mon).slice(0, 3),
    },
    ...mon.map((m) => ({ ten: `mon-${m.slug}`, mau: m.hinh?.mau ?? "mo", hoaVan: "Mẹ", mon: [m] })),
    ...bo.map((b) => ({ ten: `qua-${b.slug}`, mau: b.mau, hoaVan: b.tenMau, mon: b.mon.slice(0, 3).map(tim) })),
    ...dip.map((d) => {
      const b = boDau(d);
      return { ten: `dip-${d.slug}`, mau: b.mau, hoaVan: b.tenMau, mon: b.mon.slice(0, 3).map(tim) };
    }),
  ];
  await mkdir(RA, { recursive: true });
  const logo = await sharp("brand/logo/svg/logo-nhan-nhe-nen-vang.svg", { density: 200 })
    .resize({ width: 250 })
    .png()
    .toBuffer();
  const logoCao = (await sharp(logo).metadata()).height ?? 0;

  /** Hoa văn tô màu mực, lặp kín ô món. Mực là 82% màu nền pha màu mực, như lớp .o-mon trên web. */
  async function nenO(mau: string, ten: string): Promise<OverlayOptions[]> {
    const giay = brand.papers.colors[mau]!;
    const [n, m] = [rgb(giay.nen), rgb(giay.muc)];
    const muc = n.map((x, i) => Math.round(x * 0.82 + m[i]! * 0.18)) as [number, number, number];
    const h = hoaVan[ten]!;
    const [rong, cao] = [Math.round(h.rong * 0.8), Math.round(h.cao * 0.8)];
    const matNa = await sharp(join("public/hoa-van", h.tep)).resize(rong, cao).extractChannel("alpha").toBuffer();
    const oHoa = await sharp({
      create: { width: rong, height: cao, channels: 3, background: { r: muc[0], g: muc[1], b: muc[2] } },
    })
      .joinChannel(matNa)
      .png()
      .toBuffer();
    const o = await sharp({ create: { width: O, height: H, channels: 3, background: giay.nen } })
      .composite([{ input: oHoa, tile: true, top: 0, left: 0 }])
      .png()
      .toBuffer();
    return [{ input: o, left: DAI, top: 0 }];
  }

  /** Đặt một món vào ô rộng w tính từ x. Ảnh gốc cắt mép nào thì áp sát mép đó. */
  async function datMon(m: Mon, x: number, w: number): Promise<OverlayOptions[]> {
    const a: Hinh | Anh = m.hinh ?? m.anh[0]!;
    const canh = "canh" in a ? a.canh : undefined;
    const t = bang[a.tep];
    if (!t) throw new Error(`Ảnh ${a.tep} chưa có trong src/content/anh.json, chạy npm run anh`);
    const tep = join("public/anh", `${a.tep}.${t.ma}-${t.co.find((c) => c >= w) ?? t.co.at(-1)!}.webp`);
    if (!m.hinh) return [{ input: await sharp(tep).resize(w, H, { fit: "cover" }).toBuffer(), left: x, top: 0 }];
    const vua = Math.min((w * 0.9) / t.rong, (H * 0.86) / t.cao);
    const [rong, cao] = [Math.round(t.rong * vua), Math.round(t.cao * vua)];
    const left = canh === "trai" ? x : Math.round(x + (w - rong) / 2);
    const top = canh === "tren" ? 0 : canh === "day" ? H - cao : Math.round((H - cao) / 2);
    const hinh = await sharp(tep).resize(rong, cao, { fit: "fill" }).png().toBuffer();
    // Bóng đổ nhẹ như trên web. Nới viền để bóng không bị cắt cụt.
    const vien = 24;
    const noi = await sharp(hinh)
      .ensureAlpha()
      .extend({ top: vien, bottom: vien, left: vien, right: vien, background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    const den = await sharp(noi).extractChannel("alpha").png().toBuffer();
    const mo = await sharp(den).blur(8).linear(0.3, 0).toColourspace("b-w").png().toBuffer();
    const bong = await sharp({
      create: { width: rong + vien * 2, height: cao + vien * 2, channels: 3, background: { r: 50, g: 20, b: 10 } },
    })
      .joinChannel(mo)
      .png()
      .toBuffer();
    const [bx, by] = [left - vien + 10, top - vien + 12];
    // Phần bóng tràn khỏi khung thì cắt đi, vì sharp không cho lớp đè lớn hơn khung.
    const [cx, cy] = [Math.max(0, DAI - bx), Math.max(0, -by)];
    const cw = Math.min(rong + vien * 2 - cx, W - Math.max(bx, DAI));
    const ch = Math.min(cao + vien * 2 - cy, H - Math.max(by, 0));
    const bongCat = await sharp(bong).extract({ left: cx, top: cy, width: cw, height: ch }).toBuffer();
    return [
      { input: bongCat, left: Math.max(bx, DAI), top: Math.max(by, 0) },
      { input: hinh, left, top },
    ];
  }

  /** Món cắt mép trái đứng đầu, món sát mép trên hay dưới đứng cuối, rộng hẹp theo dáng món. */
  const thuTu = (m: Mon) => ({ trai: 0, tren: 2, day: 2 })[m.hinh?.canh ?? ""] ?? 1;
  const dang = (m: Mon) => {
    const t = bang[(m.hinh ?? m.anh[0]!).tep]!;
    return Math.sqrt(t.rong / t.cao);
  };

  await Promise.all(
    viec.map(async (v) => {
      const xep = [...v.mon].sort((a, b) => thuTu(a) - thuTu(b));
      const tong = xep.reduce((t, m) => t + dang(m), 0);
      let x = DAI;
      const lop: OverlayOptions[] = [];
      for (const m of xep) {
        const w = Math.floor((O * dang(m)) / tong);
        lop.push(...(await datMon(m, x, w)));
        x += w;
      }
      await sharp({ create: { width: W, height: H, channels: 3, background: brand.themes.mo.dai } })
        .composite([
          ...(await nenO(v.mau, v.hoaVan)),
          ...lop,
          { input: logo, left: 40, top: Math.round((H - logoCao) / 2) },
        ])
        .jpeg({ quality: 84, mozjpeg: true })
        .toFile(join(RA, `${v.ten}.jpg`));
    }),
  );
  const giu = new Set(viec.map((v) => `${v.ten}.jpg`));
  for (const f of await readdir(RA)) if (!giu.has(f)) await rm(join(RA, f));
  console.log(`og: ${giu.size} ảnh trong ${RA}/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
