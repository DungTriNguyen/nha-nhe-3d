import type { AnhDayDu } from "@/domain/mon";
import type { Chu } from "@/shared/config/chu-giao-dien";

/** Ảnh không phải ảnh món thật thì phải ghi rõ trên ảnh (AGENTS.md). Nhận chu từ ngoài vì cả máy chủ lẫn trình duyệt đều vẽ. */
export function NhanAnh({ loai, chu, tren }: { loai: AnhDayDu["loai"]; chu: Chu; tren?: "anh" }) {
  if (loai === "that") return null;
  const { hinhXemThu, anhTacGia, anhTam } = chu.chung;
  const nhan = { "xem-thu": hinhXemThu, "tac-gia": anhTacGia, tam: anhTam };
  return <span className={`nhan-anh ${tren === "anh" ? "nhan-tren-anh" : ""}`}>{nhan[loai]}</span>;
}
