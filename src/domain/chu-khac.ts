/** Luật cho chữ khách gõ: ký tự nào in và khắc được. */

/** Chữ Latin có dấu, số, khoảng trắng và vài dấu câu có trong cả hai phông. */
const KY_TU_DUOC = /^[\p{Script=Latin}\p{M}0-9 .,&'’!?+\-/]$/u;

/** Gộp dấu về một dạng, bỏ khoảng trắng thừa. Cùng một tên thì phải ra cùng một chuỗi. */
export function chuanHoa(chu: string): string {
  return chu.normalize("NFC").replace(/\s+/g, " ").trim();
}

export function kyTuKhongKhacDuoc(chu: string): string[] {
  return [...new Set([...chu.normalize("NFC")].filter((k) => !KY_TU_DUOC.test(k) && !/\s/.test(k)))];
}
