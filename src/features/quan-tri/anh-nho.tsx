import { duongAnhGoc, laAnhTai } from "@/domain/anh-tai";
import type { MauO, Mon } from "@/domain/mon";

/** Địa chỉ ảnh cỡ nhỏ của các ảnh có sẵn trong web này, theo tên ảnh. */
export type BangAnhNho = Readonly<Record<string, string>>;

type Props = { bang: BangAnhNho; tep: string; mau?: MauO; className?: string };

/** Ảnh nhỏ để nhận ra món. Ảnh tách nền thì đứng trên màu ô của nó. Luôn có chữ đi cạnh nên không cần lời tả. */
export function AnhNho({ bang, tep, mau, className = "size-20" }: Props) {
  return (
    <span
      data-g={mau}
      className={`block flex-none overflow-hidden rounded-xl ${mau ? "bg-(--n) p-2" : "bg-o"} ${className}`}
    >
      <img
        src={laAnhTai(tep) ? duongAnhGoc(tep) : bang[tep]}
        alt=""
        loading="lazy"
        decoding="async"
        className={`size-full ${mau ? "object-contain" : "object-cover"}`}
      />
    </span>
  );
}

/** Ảnh đại diện của một món: ảnh tách nền, chưa có thì ảnh chụp đầu tiên. */
export const AnhDaiDien = ({ mon, ...con }: { mon: Pick<Mon, "anh" | "hinh"> } & Omit<Props, "tep" | "mau">) => (
  <AnhNho tep={mon.hinh?.tep ?? mon.anh[0]!.tep} mau={mon.hinh?.mau} {...con} />
);
