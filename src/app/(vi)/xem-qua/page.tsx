import { seo, Trang } from "@/app/_trang/xem-qua";

export const generateMetadata = () => seo("vi");

export default function Page() {
  return <Trang nn="vi" />;
}
