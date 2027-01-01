import { ThongTinShop } from "@/features/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";

export const metadata = { title: chuQuanTri.shop.de };

export default function Page() {
  return <ThongTinShop />;
}
