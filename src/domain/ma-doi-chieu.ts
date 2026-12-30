/** Bỏ các chữ dễ nhìn nhầm: I, L, O, U. */
const BANG = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** Mã 4 ký tự tính từ một chuỗi. Cùng chuỗi thì cùng mã, ở máy nào cũng vậy. */
export function ma4(chuoi: string): string {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(chuoi)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = (h ^ (h >>> 13)) >>> 0;
  let ma = "";
  for (let i = 0; i < 4; i++) ma += BANG[(h >>> (i * 5)) & 31];
  return ma;
}
