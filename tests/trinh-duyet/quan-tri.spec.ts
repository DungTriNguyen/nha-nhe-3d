import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import type { TrangThai } from "@/domain/noi-dung";
import sharp from "sharp";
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

test("đi bằng phím Tab thì ô đang đứng không khuất sau thanh nút", async ({ page }) => {
  await giaTrangThai(page);
  await page.goto("/quan-tri/mon/sua?m=the-ten-vien-hoa");
  await page.locator('[id="ten"]').waitFor();
  const khuat = await page.evaluate(() => {
    const thanh = document.querySelector("[data-thanh-nut]")!;
    return [...document.querySelectorAll<HTMLElement>("main :is(input:not([hidden]), textarea, select, button, a)")]
      .filter((e) => {
        e.focus();
        return e.getBoundingClientRect().bottom > thanh.getBoundingClientRect().top;
      })
      .map((e) => e.id || e.textContent);
  });
  expect(khuat).toEqual([]);
});

test.describe("đã đăng nhập", () => {
  // Đọc lúc chạy bài, vì tệp thẻ chỉ có sau khi web chạy thử đã mở.
  test.use({ extraHTTPHeaders: ({}, dung) => dung(dauDangNhap()) });

  const trangThai = async (r: APIRequestContext) =>
    (await (await r.get("/quan-tri/api/trang-thai")).json()) as TrangThai;

  /** Bỏ nháp còn lại của lần chạy trước. */
  test.beforeEach(async ({ request, baseURL }) => {
    const { moi, nhap } = await trangThai(request);
    if (!nhap.length) return;
    const ds = nhap.map(({ tep, phienBan }) => ({ tep, noiDung: moi.noiDung[tep], phienBan }));
    const r = await request.put("/quan-tri/api/nhap", { data: { so: moi.so, ds }, headers: { origin: baseURL! } });
    expect(r.ok()).toBe(true);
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

  const MON = "the-ten-vien-hoa";
  const o = (page: Page, khoa: string) => page.locator(`[id="${khoa}"]`);
  const chonAnh = (page: Page, khoa: "anh" | "hinh", buffer: Buffer) =>
    page.locator(`input[data-o=${khoa}]`).setInputFiles({ name: "IMG_0001", mimeType: "image/png", buffer });
  const layAnh = async (r: APIRequestContext, ten: string) => {
    const kq = await r.get(`/quan-tri/api/anh?ten=${ten}`);
    expect(kq.status()).toBe(200);
    return sharp(await kq.body()).metadata();
  };

  test("sửa món, thay ảnh, xem thử, rồi đăng", async ({ page, request }) => {
    const dau = await trangThai(request);
    const cu = dau.moi.noiDung.mon.find((m) => m.slug === MON)!;
    await page.goto("/quan-tri/mon");
    await page.getByRole("link", { name: new RegExp(cu.ten) }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cu.ten);

    // Ảnh chụp có vị trí, to hơn mức cần.
    const nen = { r: 180, g: 90, b: 40 };
    const chup = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: nen } })
      .withExif({ IFD0: { Make: "May anh thu" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "10/1 46/1 0/1" } })
      .jpeg()
      .toBuffer();
    expect((await sharp(chup).metadata()).exif).toBeDefined();
    await chonAnh(page, "anh", chup);
    const moi = cu.anh.length;
    await expect(page.getByRole("heading", { name: `Ảnh ${moi + 1}` })).toBeVisible();

    // Thiếu lời tả thì không lưu được, con trỏ tới đúng ô.
    await nutGiu(page).click();
    await expect(page.getByText("Còn 2 ô chưa đúng.")).toBeVisible();
    await expect(o(page, `anh.${moi}.ta`)).toBeFocused();
    await o(page, `anh.${moi}.ta`).fill("Thẻ tên đặt trên bàn gỗ sáng");
    await o(page, `anh.${moi}.taEn`).fill("Name tag on a light wooden table");

    // Ảnh tách nền: ảnh còn phông thì không nhận, ảnh đúng thì cắt khít món.
    await chonAnh(page, "hinh", chup);
    await expect(page.getByText("còn nguyên phông nền")).toBeVisible();
    const khoi = await sharp({ create: { width: 400, height: 700, channels: 3, background: nen } })
      .png()
      .toBuffer();
    const trong = await sharp({
      create: { width: 1000, height: 1000, channels: 4, background: { ...nen, alpha: 0 } },
    })
      .composite([{ input: khoi, left: 100, top: 200 }])
      .png()
      .toBuffer();
    await chonAnh(page, "hinh", trong);
    await expect(o(page, "hinh.ta")).toHaveValue("");
    await o(page, "hinh.ta").fill("Thẻ tên đứng thẳng nhìn từ trước");
    await o(page, "hinh.taEn").fill("Name tag seen from the front");
    await page.getByLabel("Xanh trời").check();

    const ten = `Thẻ tên thử ${Date.now() % 1000}`;
    await o(page, "ten").fill(ten);
    await expect(page.getByText("xem lại câu tiếng Anh này")).toBeVisible();
    await o(page, "gia").fill("99.000");
    await expect(page.getByText(/Cả bộ .*: [\d.]+đ/)).toBeVisible();

    await page.getByRole("button", { name: "Xem thử" }).click();
    await expect(page).toHaveURL(/xem-thu/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(ten);
    await expect(page.locator(".khung-xem img")).toHaveAttribute("src", /anh\?ten=tai-[0-9a-f]{16}-400x700-trong$/);
    await expect
      .poll(() => page.locator(".khung-xem img").evaluate((e) => (e as HTMLImageElement).naturalWidth))
      .toBe(400);

    // Khách chưa thấy gì, trong nháp thì ảnh đã sạch thông tin chụp.
    const nhap = (await trangThai(request)).nhap.flatMap((n) => (n.tep === "mon" ? n.noiDung : []));
    const sua = nhap.find((m) => m.slug === MON)!;
    expect(sua).toMatchObject({ ten, gia: 99_000, hinh: { mau: "troi" } });
    const anh = await layAnh(request, sua.anh[moi]!.tep);
    expect(anh).toMatchObject({ format: "jpeg", width: 2000, height: 1333 });
    expect(anh.exif).toBeUndefined();

    await page.goto("/quan-tri/dang");
    await nutDang(page).click();
    await expect(page.getByRole("heading", { name: "Chưa có chỗ nào được sửa" })).toBeVisible();
    await expect(page.getByText(`Sửa ${ten}`).first()).toBeVisible();

    await page.getByRole("button", { name: "Quay lại bản này" }).first().click();
    await expect(page.getByText("Đã lấy nội dung bản cũ")).toBeVisible();
    await nutDang(page).click();
    await expect(page.getByRole("heading", { name: "Chưa có chỗ nào được sửa" })).toBeVisible();
    const sau = (await trangThai(request)).moi.noiDung.mon.find((m) => m.slug === MON)!;
    expect({ ...sau, capNhat: "" }).toEqual({ ...cu, capNhat: "" });
  });

  test("bản xem thử giữ khách ở lại, có tiếng Anh và cỡ điện thoại", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`/quan-tri/xem-thu?trang=/mon/${MON}`);
    await page.locator(".luoi-deu a").first().click();
    await expect(page).toHaveURL(/xem-thu\?trang=\/mon\/(?!the-ten-vien-hoa)/);
    await page.locator("#noi-dung").getByRole("link", { name: "Trang chủ" }).click();
    await expect(page.getByText("chỉ có trang món và trang bộ quà")).toBeVisible();
    await expect(page).toHaveURL(/xem-thu/);
    await page.getByRole("contentinfo").getByRole("link", { name: "English" }).click();
    await expect(page.locator("#noi-dung").getByRole("link", { name: "Home" })).toBeVisible();
    await page.getByRole("button", { name: "Điện thoại" }).click();
    const khung = page.frameLocator("iframe");
    await expect(khung.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(khung.getByText("Về chỗ sửa")).toHaveCount(0);
  });

  test("sửa món làm hỏng bộ quà thì báo ngay, không lưu", async ({ page, request }) => {
    await page.goto(`/quan-tri/mon/sua?m=hop-danh-thiep`);
    await o(page, "khac.toiDa").fill("2");
    await nutGiu(page).click();
    await expect(page.getByText(/đang in mẫu tên/)).toBeVisible();
    await o(page, "khac.toiDa").fill("16");
    const khac = (await trangThai(request)).moi.noiDung.mon.find((m) => m.slug === MON)!;
    await o(page, "seo.tieuDe").fill(khac.seo.tieuDe);
    await nutGiu(page).click();
    await expect(page.getByText(/Tiêu đề SEO bị trùng/)).toBeVisible();
    expect((await trangThai(request)).nhap).toEqual([]);
    await page.getByRole("button", { name: "Bỏ sửa" }).click();
    await expect(o(page, "seo.tieuDe")).not.toHaveValue(khac.seo.tieuDe);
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
