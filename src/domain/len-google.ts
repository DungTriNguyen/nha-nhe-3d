/** Trang nào được cho lên Google. Sitemap và thẻ robots cùng dùng một luật này. */
type MonGon = { demo: boolean };
type BoGon = { demo: boolean; dip: string[]; mon: MonGon[] };

export const DU_BO = 3;

export const monLenGoogle = (m: MonGon): boolean => !m.demo;

/** Bộ có một món còn là mẫu thì cả bộ vẫn là mẫu. */
export const boLenGoogle = (b: Pick<BoGon, "demo" | "mon">): boolean => !b.demo && b.mon.every(monLenGoogle);

export const dipLenGoogle = (slug: string, bo: readonly BoGon[]): boolean =>
  bo.filter((b) => boLenGoogle(b) && b.dip.includes(slug)).length >= DU_BO;

/** Trang chủ và các trang chung: có ít nhất một món thật, và chủ shop đã chốt điều khoản vì trang có nêu con số. */
export const trangChungLenGoogle = (mon: readonly MonGon[], khoan: { demo: boolean }): boolean =>
  mon.some(monLenGoogle) && !khoan.demo;
