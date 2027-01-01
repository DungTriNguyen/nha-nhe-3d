import { seo, Trang } from "@/app/_trang/chinh-sach";

export const generateMetadata = () => seo("chinh-sach/giao-hang", "en");

export default function Page() {
  return <Trang trang="chinh-sach/giao-hang" nn="en" />;
}
