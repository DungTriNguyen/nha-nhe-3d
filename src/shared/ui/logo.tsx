import vang from "@brand/logo/svg/logo-nhan-nhe-ban-nho-nen-vang.svg";
import toi from "@brand/logo/svg/logo-nhan-nhe-ban-nho-nen-toi.svg";
import { thuongHieu } from "@/shared/config/brand";

type SvgTinh = { src: string; width: number; height: number };

/** Logo luôn nằm trên dải màu thương hiệu: Vàng mơ dùng bản nền vàng, bảng Lá và giao diện tối dùng bản nền tối. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <>
      <Hinh f={vang as SvgTinh} className={`${className} toi:hidden la:hidden`} />
      <Hinh f={toi as SvgTinh} className={`${className} hidden toi:block la:block`} lazy />
    </>
  );
}

function Hinh({ f, className, lazy }: { f: SvgTinh; className: string; lazy?: boolean }) {
  return (
    <img
      src={f.src}
      width={f.width}
      height={f.height}
      alt={thuongHieu.ten}
      className={className}
      loading={lazy ? "lazy" : undefined}
    />
  );
}
