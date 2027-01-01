import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

const oTen = (p: Page) => p.getByRole("main").getByLabel("Tặng ai?");
const bang = (p: Page) => p.getByRole("dialog");
const mo = (p: Page, duong = "/") => p.goto(duong, { waitUntil: "networkidle" });
const chon = (p: Page, ten: string) => p.getByRole("main").getByRole("button", { name: ten, exact: true }).click();
const xemLai = (p: Page) => p.getByRole("button", { name: "Xem lại", exact: true }).click();
/** Lời nhắn khách sẽ gửi, đọc trong hộp thoại nhắn shop. */
const loiNhan = async (p: Page) => {
  await bang(p).getByRole("button", { name: "Nhắn shop đặt quà" }).click();
  await expect(p.getByRole("heading", { name: "Lời nhắn gửi shop" })).toBeVisible();
  return p.getByRole("dialog").getByRole("textbox").inputValue();
};

test("gõ tên, chọn món, lời nhắn đủ để shop làm, link không lộ phần riêng", async ({ page }) => {
  await mo(page);
  await expect(page.getByRole("button", { name: "Xem lại", exact: true })).toBeHidden();
  await oTen(page).fill("Dì Sáu");
  await chon(page, "Chọn cành tulip");
  await chon(page, "Chọn bình hoa trái tim");
  await xemLai(page);
  await expect(bang(page).getByRole("heading", { name: "Quà cho Dì Sáu" })).toBeVisible();
  await bang(page)
    .getByLabel(/^Lời nhắn dọc chân tim/)
    .fill("Con thương dì");
  await bang(page).getByLabel("Cần trước ngày").fill("2027-10-18");
  await bang(page)
    .getByLabel(/^Gửi thẳng người nhận/)
    .check();
  const tin = await loiNhan(page);
  for (const x of [
    "tặng Dì Sáu",
    'Cành tulip (P5-02), chữ "Dì Sáu"',
    'chữ "Con thương dì"',
    "305.000đ",
    "18/10/2027",
    "/xem-qua?",
  ])
    expect(tin).toContain(x);
  const link = tin.match(/https?:\S+/)![0];
  expect(link).not.toMatch(/2027|ngay|gui/);
});

test("đổi trang, tải lại thì tên và món còn nguyên", async ({ page }) => {
  await mo(page);
  await oTen(page).fill("Bé Na");
  await chon(page, "Chọn thẻ tên");
  await page
    .getByRole("link", { name: /Móc khóa tên/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/mon\/moc-khoa-ten$/);
  await expect(oTen(page)).toHaveValue("Bé Na");
  await page.reload();
  await expect(oTen(page)).toHaveValue("Bé Na");
  await expect(page.getByText("Quà cho Bé Na, 1 món")).toBeVisible();
});

test("link mở lại đúng phần quà, bấm sửa thì về đúng phần đó", async ({ page }) => {
  await mo(page, "/xem-qua?ten=%C3%94ng+T%C6%B0&mon=ong-but-to-ong.the-ten&chu2=Ba");
  await expect(page.getByRole("heading", { name: "Quà cho Ông Tư" })).toBeVisible();
  await expect(page.getByText("Chữ: Ba")).toBeVisible();
  await expect(page.getByText("175.000đ")).toBeVisible();
  await expect(page.locator("footer .ten-lon")).toContainText("Ông Tư");
  await page.getByRole("button", { name: "Sửa phần quà này" }).click();
  await expect(bang(page).getByLabel("Tặng ai?")).toHaveValue("Ông Tư");
  await expect(bang(page).getByRole("button", { name: "Bỏ ống bút tổ ong" })).toBeVisible();
});

test("link bị sửa bậy vẫn mở được, không chạy mã lạ", async ({ page }) => {
  await mo(page, "/xem-qua?ten=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E&mon=abc~~,,&chu1=" + "x".repeat(900));
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("img[src=x]")).toHaveCount(0);
  await expect(page.getByText("Link này không có món nào.")).toBeVisible();
});

test("tên dài quá sức món thì báo ngay ở lưới, ở trang món và ở bảng xem lại", async ({ page }) => {
  await mo(page);
  await oTen(page).fill("Nguyễn Uyên My");
  await expect(page.getByText("Tên dài quá, tối đa 10 ký tự").first()).toBeVisible();
  await mo(page, "/mon/danh-dau-sach-meo");
  await expect(page.getByText(/Món này ghi được tối đa 8 ký tự, bạn đang có 14/)).toBeVisible();
  await chon(page, "Chọn món này");
  await xemLai(page);
  await expect(bang(page).getByText(/Có món đang quá dài chữ/)).toBeVisible();
});

test("ký tự không in được thì nói rõ", async ({ page }) => {
  await mo(page);
  await oTen(page).fill("Mẹ 😀");
  await expect(page.getByText(/Không in được ký tự 😀/)).toBeVisible();
});

test("chọn cả bộ, đủ sáu món thì báo chứ không im lặng", async ({ page }) => {
  await mo(page, "/qua/cho-me");
  await chon(page, "Chọn cả 3 món");
  await expect(bang(page).getByRole("listitem").filter({ hasText: "đ" })).toHaveCount(3);
  await mo(page, "/qua/cho-dong-nghiep");
  await chon(page, "Chọn cả 3 món");
  await mo(page);
  await chon(page, "Chọn thẻ tên");
  await expect(page.getByText(/Đã đủ 6 món/)).toBeVisible();
});

test("nhắn riêng món đang xem, không kèm món đã chọn trước đó", async ({ page }) => {
  await mo(page);
  await chon(page, "Chọn thẻ tên");
  await mo(page, "/mon/hoa-tulip");
  await chon(page, "Nhắn shop món này");
  const tin = await bang(page).getByRole("textbox").inputValue();
  expect(tin).toContain("P5-02");
  expect(tin).not.toContain("P5-09");
});

test("chọn món thì hộp quà hiện tên người nhận, không chắn nút, rồi tự tan", async ({ page }) => {
  await mo(page);
  await oTen(page).fill("Dì Sáu");
  // Món bay bằng chính ảnh đang hiện, nên đợi ảnh của ô đó tải xong như khách đang nhìn thấy.
  const anh = page
    .getByRole("listitem")
    .filter({ has: page.getByRole("button", { name: "Chọn thẻ tên", exact: true }) })
    .locator("img");
  await anh.scrollIntoViewIfNeeded();
  await expect.poll(() => anh.evaluate((a: HTMLImageElement) => a.complete && a.naturalWidth > 0)).toBe(true);
  await chon(page, "Chọn thẻ tên");
  const goi = page.locator(".goi");
  await expect(goi.locator("b")).toHaveText("Dì Sáu");
  await expect(goi.locator(".goi-mon")).toHaveCount(1);
  await xemLai(page);
  await expect(bang(page).getByText(/không kèm hộp hay nơ/)).toBeVisible();
  await expect(goi).toHaveCount(0);
});

test("chọn cả bộ thì ba món cùng vào hộp rồi bảng xem lại mới mở", async ({ page }) => {
  await mo(page, "/qua/cho-me");
  await chon(page, "Chọn cả 3 món");
  await expect(page.locator(".goi .goi-mon")).toHaveCount(3);
  await expect(bang(page)).toBeVisible();
});

test("chọn cả bộ rồi sang trang khác ngay thì bảng xem lại không tự mở", async ({ page }) => {
  await mo(page, "/qua/cho-me");
  await chon(page, "Chọn cả 3 món");
  await page.getByRole("banner").getByRole("link").first().click();
  await expect(page).toHaveURL(/\/$/, { timeout: 1000 });
  await page.waitForTimeout(1500);
  await expect(bang(page)).toBeHidden();
});

test("máy giảm chuyển động thì không có hộp quà, bảng mở ngay", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mo(page, "/qua/cho-me");
  await chon(page, "Chọn cả 3 món");
  await expect(bang(page)).toBeVisible({ timeout: 800 });
  await expect(page.locator(".goi")).toHaveCount(0);
});

test("đổi giao diện tối và đổi ngôn ngữ, tải lại vẫn giữ", async ({ page }) => {
  await mo(page, "/qua/cho-me");
  await page.locator("footer").getByRole("button", { name: "Giao diện tối" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-giao-dien", "toi");
  await page.locator("footer").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/qua\/cho-me$/);
  await expect(page.getByRole("main").getByLabel("Who is it for?")).toBeVisible();
});

test("gõ tên thì hoa văn cả trang in tên đó, xóa tên thì về tên mẫu", async ({ page }) => {
  await mo(page);
  const nen = () => page.locator(".mo-to").evaluate((e) => getComputedStyle(e, "::before").maskImage);
  const mau = await nen();
  expect(mau).toContain("/hoa-van/me.");
  await oTen(page).fill("Dì Sáu");
  await expect.poll(nen).toMatch(/blob:|data:/);
  await expect(page.locator("footer .ten-lon")).toContainText("Dì Sáu");
  await oTen(page).fill("");
  await expect.poll(nen).toBe(mau);
});

test("đổi câu chọn quà thì ba món đổi theo, không vượt tầm giá", async ({ page }) => {
  await mo(page);
  const cau = page.locator("#cau");
  await cau.getByLabel("Tặng ai").selectOption({ label: "ba" });
  await expect(oTen(page)).toHaveValue("Ba");
  await cau.getByLabel("Tầm giá").selectOption({ label: "dưới 100 nghìn" });
  await expect(cau.getByRole("listitem")).toHaveCount(3);
  const gia = (await cau.getByRole("listitem").locator("b").allTextContents()).map((x) => Number(x.replace(/\D/g, "")));
  expect(Math.max(...gia)).toBeLessThan(100_000);
});

test("ngày sinh nhật ghi ở tờ lịch thì có trong lời nhắn, không có trong link", async ({ page }) => {
  await mo(page);
  await page.getByLabel("Chọn ngày sinh nhật").fill("2027-08-14");
  await expect(page.locator("#dip")).toContainText("Nhắn trước 6/8");
  await chon(page, "Chọn thẻ tên");
  await xemLai(page);
  const tin = await loiNhan(page);
  expect(tin).toMatch(/14\/0?8\/2027/);
  expect(tin.match(/https?:\S+/)![0]).not.toContain("2027");
});

test("qua 20/10 thì trang dịp tự sang năm sau, không báo đã qua", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-11-01T03:00:00Z"));
  await mo(page, "/dip/20-10");
  const dau = page.getByRole("main").locator("header");
  await expect(dau.locator(".to-lich")).toContainText("2028");
  await expect(dau).toContainText("Nhận đặt từ 20/8");
  await expect(dau).not.toContainText("Đã qua");
});

test("hộp quà ở đầu trang đếm số món và mở bảng xem lại", async ({ page }) => {
  await mo(page);
  await chon(page, "Chọn thẻ tên");
  const nut = page.getByRole("banner").getByRole("button", { name: /1 món/ });
  await nut.click();
  await expect(bang(page).getByRole("button", { name: "Bỏ thẻ tên" })).toBeVisible();
});

test("tiếp cận: bảng xem lại, thanh đáy và thực đơn", async ({ page }) => {
  await mo(page);
  await chon(page, "Chọn thẻ tên");
  const soat = async () => {
    await page.waitForTimeout(400);
    const kq = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa", "best-practice"]).analyze();
    expect(kq.violations.map((v) => `${v.id} ${v.nodes.map((n) => n.target).join()}`)).toEqual([]);
  };
  await soat();
  await xemLai(page);
  await soat();
  await bang(page).getByRole("button", { name: "Đóng" }).click();
  await page.getByRole("button", { name: "Mở thực đơn" }).click();
  await soat();
});

for (const rong of [360, 390, 768, 1024, 1280, 1440])
  for (const duong of ["/", "/en"])
    test(`logo nằm đúng giữa đầu trang ở ${rong} px, ${duong}`, async ({ page }) => {
      await page.setViewportSize({ width: rong, height: 800 });
      await mo(page, duong);
      const lech = await page.evaluate(() => {
        const r = document.querySelector("header a img:not([loading=lazy])")!.getBoundingClientRect();
        return Math.abs(r.left + r.width / 2 - document.documentElement.clientWidth / 2);
      });
      expect(lech).toBeLessThanOrEqual(1);
    });

test.describe("không có JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("vẫn thấy ảnh, giá và link sang món khác", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#mon").getByRole("heading", { name: "Bình hoa trái tim" })).toBeVisible();
    await expect(page.getByText("220.000đ").first()).toBeVisible();
    await expect(page.locator('a[href="/mon/hoa-tulip"]').first()).toBeAttached();
  });
});
