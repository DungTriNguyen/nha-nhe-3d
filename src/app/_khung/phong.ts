import localFont from "next/font/local";

const phongDe = localFont({
  src: "../../../brand/chu/web/sansitaswashed.woff2",
  variable: "--f-d",
  display: "swap",
  weight: "300 900",
  fallback: ["Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});
const phongThan = localFont({
  src: [
    { path: "../../../brand/chu/web/livvic-regular.woff2", weight: "400" },
    { path: "../../../brand/chu/web/livvic-medium.woff2", weight: "500" },
    { path: "../../../brand/chu/web/livvic-semibold.woff2", weight: "600" },
    { path: "../../../brand/chu/web/livvic-bold.woff2", weight: "700" },
  ],
  variable: "--f-b",
  display: "swap",
  fallback: ["Segoe UI", "sans-serif"],
});

/** Đặt ở thẻ html của mọi khung trang. */
export const lopPhong = `${phongDe.variable} ${phongThan.variable}`;
