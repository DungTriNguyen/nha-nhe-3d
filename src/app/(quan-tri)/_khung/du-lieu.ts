import { anhCoSan } from "@/data";
import { laAnhTai } from "@/domain/anh-tai";
import type { BangAnhNho } from "@/features/quan-tri";
import { duongDanAnh } from "@/shared/ui/anh";

/**
 * Ảnh nhỏ của các ảnh có sẵn trong repo, vốn đã công khai. Ảnh tải lên thì mở qua /quan-tri/api, nơi kiểm đăng nhập,
 * nên không ghi tên ở đây.
 */
export const bangAnhNho = (): BangAnhNho =>
  Object.fromEntries(
    Object.entries(anhCoSan())
      .filter(([tep]) => !laAnhTai(tep))
      .map(([tep, a]) => [tep, duongDanAnh({ tep, ...a }, 300)]),
  );
