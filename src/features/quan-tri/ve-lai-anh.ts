import { ANH_TOI_DA, maTep, tenAnhTai } from "@/domain/anh-tai";

/**
 * Vẽ lại ảnh ngay trên máy người chọn: thu nhỏ, bỏ vị trí chụp và mọi thông tin kèm theo (ADR-009).
 * Chỉ dùng những gì Safari trên iPhone cũng có, nên ảnh chụp ra JPEG và ảnh tách nền ra PNG.
 */
const CANH = { chup: 2000, tach: 1600 };
const CANH_IT_NHAT = 600;
/** Ảnh điện thoại có thể tới 48 triệu điểm, to hơn mức Safari cho vẽ, nên thu về cỡ này trước khi cắt viền. */
const CANH_NHAP = 3000;

export type LoiAnh = "khong-mo-duoc" | "nho-qua" | "chua-tach-nen" | "nang-qua";
export type AnhDaVe = { ten: string; tep: Blob };

type Vung = { x: number; y: number; rong: number; cao: number };

function ve(nguon: CanvasImageSource, tu: Vung, canh: number, nen: boolean) {
  const tiLe = Math.min(1, canh / Math.max(tu.rong, tu.cao));
  const vai = document.createElement("canvas");
  vai.width = Math.max(1, Math.round(tu.rong * tiLe));
  vai.height = Math.max(1, Math.round(tu.cao * tiLe));
  const but = vai.getContext("2d", { willReadFrequently: !nen })!;
  but.imageSmoothingQuality = "high";
  if (nen) {
    // JPEG không có độ trong, chỗ trong suốt sẽ thành đen nếu không lót trắng.
    but.fillStyle = "white";
    but.fillRect(0, 0, vai.width, vai.height);
  }
  but.drawImage(nguon, tu.x, tu.y, tu.rong, tu.cao, 0, 0, vai.width, vai.height);
  return vai;
}

/** Khung vừa khít món. Ảnh gần như không có chỗ trong suốt thì trả về null. */
function vungMon(vai: HTMLCanvasElement): Vung | null {
  const { width, height } = vai;
  const diem = vai.getContext("2d")!.getImageData(0, 0, width, height).data;
  let [trai, tren, phai, duoi, trong] = [width, height, -1, -1, 0];
  for (let i = 3, n = 0; i < diem.length; i += 4, n++) {
    if (diem[i]! < 16) {
      trong++;
      continue;
    }
    const x = n % width;
    const y = (n - x) / width;
    if (x < trai) trai = x;
    if (x > phai) phai = x;
    if (y < tren) tren = y;
    if (y > duoi) duoi = y;
  }
  if (phai < 0 || trong < width * height * 0.03) return null;
  return { x: trai, y: tren, rong: phai - trai + 1, cao: duoi - tren + 1 };
}

export async function veLaiAnh(tep: Blob, tach: boolean): Promise<AnhDaVe | LoiAnh> {
  const anh = await createImageBitmap(tep).catch(() => null);
  if (!anh) return "khong-mo-duoc";
  const ca = { x: 0, y: 0, rong: anh.width, cao: anh.height };
  let vai: HTMLCanvasElement;
  if (tach) {
    const nhap = ve(anh, ca, CANH_NHAP, false);
    const mon = vungMon(nhap);
    if (!mon) return "chua-tach-nen";
    vai = ve(nhap, mon, CANH.tach, false);
  } else vai = ve(anh, ca, CANH.chup, true);
  anh.close();
  if (Math.max(vai.width, vai.height) < CANH_IT_NHAT) return "nho-qua";

  const kq = await new Promise<Blob | null>((xong) => vai.toBlob(xong, tach ? "image/png" : "image/jpeg", 0.88));
  if (!kq) return "khong-mo-duoc";
  if (kq.size > ANH_TOI_DA) return "nang-qua";
  const ma = await maTep(await kq.arrayBuffer());
  return { ten: tenAnhTai(ma, { rong: vai.width, cao: vai.height, trong: tach }), tep: kq };
}
