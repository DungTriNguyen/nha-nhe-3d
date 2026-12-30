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

/** Hoa văn vẽ sẵn của các tên mặc định, do scripts/hoa-van.ts ghi ra. */
export function hoaVanSan(ten: string): HoaVanSan {
  const x = ds[ten];
  if (!x) throw new Error(`Chưa có hoa văn cho tên “${ten}”, chạy npm run hoa-van`);
  const { tep, ...o } = x;
  return { ...o, duong: `/hoa-van/${tep}` };
}
