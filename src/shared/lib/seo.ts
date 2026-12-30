import type { Metadata } from "next";
import type { AnhDayDu, BoDayDu, MonDayDu } from "@/domain/mon";
import { duongTheo, MAC_DINH, NGON_NGU, type NgonNgu } from "@/domain/ngon-ngu";
import { thuongHieu } from "@/shared/config/brand";
import { lienHe } from "@/shared/config/lien-he";
import bieuTuong from "@brand/logo/bieu-tuong/icon-512.png";
import { duongDanAnh } from "@/shared/ui/anh";

/** SEO dùng chung cho mọi trang (ADR-002). SITE_URL và DEPLOY_ENV được ghi cứng lúc build. */
const GOC = process.env.SITE_URL ?? "http://localhost:3000";

export const choLenGoogle = process.env.DEPLOY_ENV === "production";

/** Địa chỉ đầy đủ. duong ghi theo bản tiếng Việt, có nn thì ra địa chỉ của ngôn ngữ đó. */
export function diaChi(duong: string, nn: NgonNgu = MAC_DINH): string {
  return `${GOC}${duongTheo(nn, duong)}`;
}

/** Các bản ngôn ngữ của một trang, cho thẻ hreflang và sitemap. Máy dùng ngôn ngữ khác thì mở bản tiếng Việt. */
export const cacBan = (duong: string): Record<string, string> => ({
  ...Object.fromEntries(NGON_NGU.map((nn) => [nn, diaChi(duong, nn)])),
  "x-default": diaChi(duong),
});

const MA_VUNG: Record<NgonNgu, string> = { vi: "vi-VN", en: "en" };
const OG_VUNG: Record<NgonNgu, string> = { vi: "vi_VN", en: "en_US" };

type TrangSeo = {
  nn: NgonNgu;
  /** Địa chỉ theo bản tiếng Việt. */
  duong: string;
  tieuDe: string;
  moTa: string;
  /** Tên tệp trong public/og, do scripts/anh-chia-se.ts tạo. */
  anhChiaSe: string;
  /** Trang này đủ điều kiện lên Google chưa. Bản preview thì luôn chặn. */
  lenGoogle: boolean;
  /** Trang chủ: tiêu đề đã có tên thương hiệu, không ghép thêm. */
  nguyenTieuDe?: boolean;
  /** Bài viết: ngày đăng và ngày sửa. */
  bai?: { dang: string; capNhat: string };
};

export function pageMetadata({ nn, duong, tieuDe, moTa, anhChiaSe, lenGoogle, nguyenTieuDe, bai }: TrangSeo): Metadata {
  const url = diaChi(duong, nn);
  const day = nguyenTieuDe ? tieuDe : `${tieuDe} | ${thuongHieu.ten}`;
  const anh = diaChi(`/og/${anhChiaSe}.jpg`);
  return {
    title: { absolute: day },
    description: moTa,
    alternates: { canonical: url, languages: cacBan(duong) },
    robots: choLenGoogle && lenGoogle ? { "max-image-preview": "large" } : { index: false, follow: true },
    openGraph: {
      ...(bai ? { type: "article", publishedTime: bai.dang, modifiedTime: bai.capNhat } : { type: "website" as const }),
      url,
      title: day,
      description: moTa,
      siteName: thuongHieu.ten,
      locale: OG_VUNG[nn],
      alternateLocale: NGON_NGU.filter((x) => x !== nn).map((x) => OG_VUNG[x]),
      images: [{ url: anh, width: 1200, height: 630, type: "image/jpeg", alt: tieuDe }],
    },
    twitter: { card: "summary_large_image", title: day, description: moTa, images: [anh] },
  };
}

const MA_SHOP = `${GOC}/#shop`;

const tenDai = (nn: NgonNgu) => `${thuongHieu.ten}, ${thuongHieu.nganhHang[nn]}`;

export function shopLd(nn: NgonNgu) {
  const kenh = Object.values(lienHe).flatMap((k) => (k.link ? [k.link] : []));
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": MA_SHOP,
    name: thuongHieu.ten,
    description: tenDai(nn),
    url: diaChi("/"),
    logo: `${GOC}${bieuTuong.src}`,
    image: diaChi("/og/trang-chu.jpg"),
    areaServed: { "@type": "Country", name: "Vietnam" },
    ...(kenh.length && { sameAs: kenh }),
  };
}

export function webLd(nn: NgonNgu) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${diaChi("/", nn)}#web`,
    name: thuongHieu.ten,
    alternateName: tenDai(nn),
    url: diaChi("/", nn),
    inLanguage: MA_VUNG[nn],
    publisher: { "@id": MA_SHOP },
  };
}

export function duongDanLd(buoc: { ten: string; href: string }[], nn: NgonNgu) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: buoc.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: b.ten,
      item: diaChi(b.href, nn),
    })),
  };
}

type HangLd = { ten: string; moTa: string; anh: AnhDayDu[]; duong: string; gia: number; ma?: string };

/** Giá phải đúng như đang hiện trên trang. Không có đánh giá thật thì không khai điểm sao. */
function hangLd({ ten, moTa, anh, duong, gia, ma }: HangLd, nn: NgonNgu) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: ten,
    description: moTa,
    ...(ma && { sku: ma }),
    image: anh.map((a) => diaChi(duongDanAnh(a, 1200))),
    brand: { "@type": "Brand", name: thuongHieu.ten },
    offers: {
      "@type": "Offer",
      url: diaChi(duong, nn),
      price: gia,
      priceCurrency: "VND",
      itemCondition: "https://schema.org/NewCondition",
      availability: "https://schema.org/MadeToOrder",
      seller: { "@id": MA_SHOP, "@type": "Organization", name: thuongHieu.ten },
    },
  };
}

export const monLd = (m: MonDayDu, nn: NgonNgu) =>
  hangLd({ ten: m.ten, moTa: m.seo.moTa, anh: m.anh, duong: `/mon/${m.slug}`, gia: m.gia, ma: m.ma }, nn);

export const boLd = (b: BoDayDu, nn: NgonNgu) =>
  hangLd(
    { ten: b.tieuDe, moTa: b.seo.moTa, anh: b.mon.map((m) => m.anh[0]!), duong: `/qua/${b.slug}`, gia: b.gia },
    nn,
  );

export function danhSachLd(goc: "/mon" | "/qua", ds: { slug: string }[], nn: NgonNgu) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: ds.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: diaChi(`${goc}/${x.slug}`, nn) })),
  };
}
