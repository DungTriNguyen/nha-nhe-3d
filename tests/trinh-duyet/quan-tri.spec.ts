import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import type { TrangThai } from "@/domain/noi-dung";
import { dauDangNhap, giaTrangThai, TRANG_THAI } from "./may-quan-tri";

/** Mọi bài dùng chung một kho D1 trên máy, nên chạy lần lượt. */
test.describe.configure({ mode: "serial" });
test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

const nutGiu = (p: Page) => p.getByRole("button", { name: "Giữ nháp" });
const nutDang = (p: Page) => p.getByRole("button", { name: "Đăng lên web" });
const soZalo = () => `09${String(Date.now()).slice(-8)}`;

test("chưa đăng nhập thì không thấy gì", async ({ page, request }) => {
  expect((await request.get("/quan-tri/api/trang-thai")).status()).toBe(401);
  await page.goto("/quan-tri/thong-tin-shop");
  await expect(page.getByText("Chưa nhận ra bạn")).toBeVisible();
  await expect(page.getByLabel("Zalo")).toHaveCount(0);
});

test.describe("đã đăng nhập", () => {
  // Đọc lúc chạy bài, vì tệp thẻ chỉ có sau khi web chạy thử đã mở.
  test.use({ extraHTTPHeaders: ({}, dung) => dung(dauDangNhap()) });

  const trangThai = async (r: APIRequestContext) =>
    (await (await r.get("/quan-tri/api/trang-thai")).json()) as TrangThai;

  /** Bỏ nháp còn lại của lần chạy trước. */
  test.beforeEach(async ({ request, baseURL }) => {
    const { moi, nhap } = await trangThai(request);
    for (const { tep, phienBan } of nhap) {
      const r = await request.put("/quan-tri/api/nhap", {
        data: { tep, noiDung: moi.noiDung[tep], phienBan, so: moi.so },
        headers: { origin: baseURL! },
      });
      expect(r.ok()).toBe(true);
    }
  });

  test("sửa, giữ nháp, xem lại, đăng, rồi quay lại bản cũ", async ({ page, request }) => {
    const dau = await trangThai(request);
    const so = soZalo();
    await page.goto("/quan-tri");
    await page.getByRole("link", { name: /Thông tin shop/ }).click();

    const zalo = page.getByLabel("Zalo");
    await zalo.fill("zalo.me/abc");
    await nutGiu(page).click();
    await expect(page.getByText("Còn 1 ô chưa đúng.")).toBeVisible();
    await expect(zalo).toBeFocused();
    await expect(zalo).toHaveAttribute("aria-invalid", "true");

    await zalo.fill(so);
    await nutGiu(page).click();
    await expect(page.getByText("Đã giữ nháp.")).toBeVisible();
    await expect(zalo).toHaveValue(`https://zalo.me/${so}`);
    await page.reload();
    await expect(zalo).toHaveValue(`https://zalo.me/${so}`);

    await page.getByRole("link", { name: "Xem lại 1 chỗ đã sửa" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: `zalo.me/${so}` })).toBeVisible();
    await nutDang(page).click();
    await expect(page.getByRole("heading", { name: "Chưa có chỗ nào được sửa" })).toBeVisible();

    const sau = await trangThai(request);
    expect(sau.moi.so).toBeGreaterThan(dau.moi.so);
    expect(sau.moi.noiDung["lien-he"].zalo).toBe(`https://zalo.me/${so}`);
    expect(sau.nhap).toEqual([]);

    // Dòng thứ hai là bản ngay trước lần vừa đăng.
    await page.getByRole("button", { name: "Quay lại bản này" }).first().click();
    await expect(page.getByRole("heading", { name: "1 chỗ đã sửa" })).toBeVisible();
    expect((await trangThai(request)).moi.so).toBe(sau.moi.so);
    await nutDang(page).click();
    await expect(page.getByRole("heading", { name: "Chưa có chỗ nào được sửa" })).toBeVisible();
    expect((await trangThai(request)).moi.noiDung).toEqual(dau.moi.noiDung);
  });

  test("bỏ sửa rồi lấy lại được", async ({ page, request }) => {
    await page.goto("/quan-tri/thong-tin-shop");
    const coc = page.getByLabel("Tiền cọc");
    const cu = await coc.inputValue();
    await coc.fill("35");
    await nutGiu(page).click();
    await expect(page.getByText("Đã giữ nháp.")).toBeVisible();
    await page.getByRole("button", { name: "Bỏ sửa" }).click();
    await expect(coc).toHaveValue(cu);
    expect((await trangThai(request)).nhap).toEqual([]);
    await page.getByRole("button", { name: "Lấy lại" }).click();
    await expect(coc).toHaveValue("35");
  });

  test("hai máy cùng sửa thì máy sau được báo, chữ vừa gõ không mất", async ({ page, context }) => {
    const kia = await context.newPage();
    await page.goto("/quan-tri/thong-tin-shop");
    await kia.goto("/quan-tri/thong-tin-shop");
    await page.getByLabel("Zalo").fill(soZalo());
    await kia.getByLabel("Messenger").fill("m.me/shop-thu");
    await nutGiu(page).click();
    await expect(page.getByText("Đã giữ nháp.")).toBeVisible();

    await nutGiu(kia).click();
    await expect(kia.getByText("vừa được sửa ở chỗ khác")).toBeVisible();
    await expect(kia.getByLabel("Messenger")).toHaveValue("m.me/shop-thu");
    await expect(kia.getByLabel("Zalo")).not.toHaveValue("");
    await nutGiu(kia).click();
    await expect(kia.getByRole("link", { name: "Xem lại 2 chỗ đã sửa" })).toBeVisible();
  });

  test("hết phiên đăng nhập thì tải lại trang, chữ vừa gõ vẫn còn", async ({ page }) => {
    await page.goto("/quan-tri/thong-tin-shop");
    await page.getByLabel("Địa chỉ").fill("12 Lê Lợi");
    await page.route("**/quan-tri/api/nhap", (r) => r.fulfill({ status: 401, body: "<html>Access</html>" }));
    await nutGiu(page).click();
    await expect(page.getByText("Phiên đăng nhập đã hết")).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Địa chỉ")).toHaveValue("12 Lê Lợi");
    await page.goto("/quan-tri/dang");
    await expect(page.getByText("Còn 1 ô chưa giữ nháp")).toBeVisible();
  });

  test("chưa gọi được Cloudflare thì có nút gọi lại", async ({ page }) => {
    const luc = new Date().toISOString();
    await giaTrangThai(page, { ...TRANG_THAI, moi: { ...TRANG_THAI.moi, luc } });
    await page.goto("/quan-tri/dang");
    await expect(page.getByText("Cloudflare đang dựng lại web")).toBeVisible();
    await page.route("**/quan-tri/api/dang", (r) => r.fulfill({ json: { so: 3, daGoi: false } }));
    await nutDang(page).click();
    await expect(page.getByText("chưa gọi được Cloudflare")).toBeVisible();
    await page.route("**/quan-tri/api/dung-lai", (r) => r.fulfill({ json: { so: 3, daGoi: true } }));
    await page.getByRole("button", { name: "Dựng lại" }).click();
    await expect(page.getByText("Cloudflare đang dựng lại web")).toBeVisible();
  });
});
