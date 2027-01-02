import { z } from "zod";
import bang from "@/content/hoa-van.json";
import type { HoaVanSan } from "@/domain/hoa-van";

const ds = z
  .record(
    z.string(),
    z.object({
      tep: z.string().regex(/^[a-z0-9.-]+\.webp$/),
      rong: z.number().int().positive(),
      cao: z.number().int().positive(),
      chuRong: z.number().int().positive(),
    }),
  )
  .parse(bang);

/** Hoa văn vẽ sẵn của tên mẫu, do scripts/hoa-van.ts ghi ra lúc dựng web. null: tên này chưa vẽ. */
export function timHoaVan(ten: string): HoaVanSan | null {
  const { tep, ...o } = ds[ten] ?? {};
  return tep ? ({ ...o, duong: `/hoa-van/${tep}` } as HoaVanSan) : null;
}

export function hoaVanSan(ten: string): HoaVanSan {
  const x = timHoaVan(ten);
  if (!x) throw new Error(`Chưa có hoa văn cho tên “${ten}”, chạy npm run hoa-van`);
  return x;
}
