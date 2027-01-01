import { seo, Trang } from "@/app/_trang/chinh-sach";

export const generateMetadata = () => seo("chinh-sach/giao-hang", "vi");

export default function Page() {
  return <Trang trang="chinh-sach/giao-hang" nn="vi" />;
}
