import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

const oTen = (p: Page) => p.getByRole("main").getByLabel("Tặng ai?");
const bang = (p: Page) => p.getByRole("dialog");
const mo = (p: Page, duong = "/") => p.goto(duong, { waitUntil: "networkidle" });
const chon = (p: Page, ten: string) => p.getByRole("main").getByRole("button", { name: ten, exact: true }).click();
const CHON_BO = "Chọn cả 3 món";
const dongBang = (p: Page) => bang(p).getByRole("button", { name: "Đóng" }).click();
const xemLai = (p: Page) => p.getByRole("button", { name: "Xem lại", exact: true }).click();
/** Lời nhắn khách sẽ gửi, đọc trong hộp thoại nhắn shop. */
const loiNhan = async (p: Page) => {
  await bang(p).getByRole("button", { name: "Nhắn shop đặt quà" }).click();
  await expect(p.getByRole("heading", { name: "Lời nhắn gửi shop" })).toBeVisible();
  return p.getByRole("dialog").getByRole("textbox").inputValue();
};

test("gõ tên, chọn bộ, lời nhắn đủ để shop làm, link không lộ phần riêng", async ({ page }) => {
  await mo(page);
  await expect(page.getByRole("button", { name: "Xem lại", exact: true })).toBeHidden();
  await oTen(page).fill("Dì Sáu");
  await page
    .locator("#tang-ai")
    .getByRole("link", { name: /Cho mẹ/ })
    .click();
  await expect(oTen(page)).toHaveValue("Dì Sáu");
  await chon(page, CHON_BO);
  await expect(bang(page).getByRole("heading", { name: "Quà cho Dì Sáu" })).toBeVisible();
  await bang(page)
    .getByLabel(/^Tên trên đế/)
    .fill("Con thương dì");
  await bang(page).getByLabel("Cần trước ngày").fill("2027-10-18");
  await bang(page)
    .getByLabel(/^Gửi thẳng người nhận/)
    .check();
  const tin = await loiNhan(page);
  for (const x of [
    "tặng Dì Sáu",
    'Bộ lót ly hoa cúc (P5-13), chữ "Dì Sáu"',
    'Giá treo dây chuyền (P5-14), chữ "Con thương dì"',
    "Thẻ tên viền hoa (P5-11)",
    "295.000đ",
    "18/10/2027",
    "/xem-qua?",
  ])
    expect(tin).toContain(x);
  const link = tin.match(/https?:\S+/)![0];
  expect(link).not.toMatch(/2027|ngay|gui/);
});

test("đổi trang, tải lại thì tên và bộ còn nguyên", async ({ page }) => {
  await mo(page, "/qua/cho-me");
  await oTen(page).fill("Bé Na");
  await chon(page, CHON_BO);
  await dongBang(page);
  await page
    .getByRole("main")
    .getByRole("link", { name: /Giá treo dây chuyền/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/mon\/gia-treo-day-chuyen$/);
  await expect(oTen(page)).toHaveValue("Bé Na");
  await page.reload();
  await expect(oTen(page)).toHaveValue("Bé Na");
  await expect(page.getByText("Quà cho Bé Na, 3 món")).toBeVisible();
});

test("link mở lại đúng phần quà, bấm sửa thì về đúng phần đó", async ({ page }) => {
  await mo(page, "/xem-qua?ten=%C3%94ng+T%C6%B0&mon=gia-de-kinh.gia-doc-sach.kep-trang-sach&chu2=Ba");
  await expect(page.getByRole("heading", { name: "Quà cho Ông Tư" })).toBeVisible();
  await expect(page.getByText("Chữ: Ba")).toBeVisible();
  await expect(page.getByText("280.000đ")).toBeVisible();
  await expect(page.locator("footer .ten-lon")).toContainText("Ông Tư");
  await page.getByRole("button", { name: "Sửa phần quà này" }).click();
  await expect(bang(page).getByLabel("Tặng ai?")).toHaveValue("Ông Tư");
  await expect(bang(page).getByText("Giá để kính")).toBeVisible();
});

test("link món lẻ thì không nhận, chỉ đường tới các bộ quà", async ({ page }) => {
  await mo(page, "/xem-qua?ten=An&mon=gia-de-kinh");
  await expect(page.getByText(/Link này không có bộ quà nào/)).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "Xem các bộ quà" })).toBeVisible();
});

test("link bị sửa bậy vẫn mở được, không chạy mã lạ", async ({ page }) => {
  await mo(page, "/xem-qua?ten=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E&mon=abc~~,,&chu1=" + "x".repeat(900));
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("img[src=x]")).toHaveCount(0);
  await expect(page.getByText(/Link này không có bộ quà nào/)).toBeVisible();
});

test("tên dài quá sức món thì báo ngay ở lưới, ở trang món và ở bảng xem lại", async ({ page }) => {
  await mo(page);
  await oTen(page).fill("Nguyễn Uyên My");
  await expect(page.getByText("Tên dài quá, tối đa 8 ký tự").first()).toBeVisible();
  await mo(page, "/mon/kep-trang-sach");
  await expect(page.getByText(/Món này ghi được tối đa 8 ký tự, bạn đang có 14/)).toBeVisible();
  await chon(page, CHON_BO);
  await expect(bang(page).getByText(/Có món đang quá dài chữ/)).toBeVisible();
});

test("ký tự không in được thì nói rõ", async ({ page }) => {
  await mo(page);
  await oTen(page).fill("Mẹ 😀");
  await expect(page.getByText(/Không in được ký tự 😀/)).toBeVisible();
});

test("mỗi lần một bộ: đang có bộ này thì bộ khác hiện nút đổi, bấm là thay hẳn", async ({ page }) => {
  await mo(page, "/qua/cho-me");
  await chon(page, CHON_BO);
  await expect(bang(page).getByRole("listitem").filter({ hasText: "tối đa" })).toHaveCount(3);
  await mo(page, "/qua/cho-dong-nghiep");
  await chon(page, "Đổi sang bộ này");
  await expect(bang(page).getByRole("listitem").filter({ hasText: "tối đa" })).toHaveCount(3);
  await expect(bang(page).getByText("Lịch để bàn dùng mãi")).toBeVisible();
  await expect(bang(page).getByText("Bộ lót ly hoa cúc")).toHaveCount(0);
  await bang(page).getByRole("button", { name: "Bỏ bộ này" }).click();
  await expect(bang(page).getByText("Chưa chọn bộ nào.")).toBeVisible();
});

test("không có chỗ nào mua lẻ: trang món dẫn về cả bộ với giá cả bộ", async ({ page }) => {
  await mo(page);
  await expect(page.locator("#mon").getByRole("button")).toHaveCount(0);
  await expect(page.locator("#mon")).not.toContainText("đ,");
  await mo(page, "/mon/dau-vo-cuc");
  await expect(page.getByText(/cả bộ 185\.000đ/)).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "Quà in 3D tặng người yêu" })).toHaveAttribute(
    "href",
    "/qua/cho-nguoi-yeu",
  );
});

test("nhắn riêng bộ đang xem, không kèm bộ đã chọn trước đó", async ({ page }) => {
  await mo(page, "/qua/cho-me");
  await chon(page, CHON_BO);
  await mo(page, "/mon/hop-tim-xoay");
  await chon(page, "Nhắn shop đặt quà");
  const tin = await bang(page).getByRole("textbox").inputValue();
  for (const ma of ["P5-15", "P5-16", "P5-17"]) expect(tin).toContain(ma);
  expect(tin).not.toContain("P5-13");
});

test("chọn bộ thì ba món vào hộp, nơ hiện tên người nhận, rồi bảng xem lại mới mở và hộp tự tan", async ({ page }) => {
  await mo(page, "/qua/cho-me");
  await oTen(page).fill("Dì Sáu");
  // Món bay bằng chính ảnh đang hiện, nên đợi ảnh tải xong như khách đang nhìn thấy.
  const anh = page.locator(".khung-xem img");
  await expect
    .poll(() =>
      anh.evaluateAll((ds) =>
        ds.every((a) => (a as HTMLImageElement).complete && (a as HTMLImageElement).naturalWidth > 0),
      ),
    )
    .toBe(true);
  await chon(page, CHON_BO);
  const goi = page.locator(".goi");
  await expect(goi.locator("b")).toHaveText("Dì Sáu");
  await expect(goi.locator(".goi-mon")).toHaveCount(3);
  await expect(bang(page)).toBeVisible();
  await expect(bang(page).getByText(/không kèm hộp hay nơ/)).toBeVisible();
  await expect(goi).toHaveCount(0);
});

test("đã chọn bộ rồi bấm lại thì mở bảng ngay, không gói lại", async ({ page }) => {
  await mo(page, "/qua/cho-me");
  await chon(page, CHON_BO);
  await expect(bang(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".goi")).toHaveCount(0);
  await chon(page, "Đã chọn, xem lại");
  await expect(page.locator(".goi")).toHaveCount(0);
  await expect(bang(page)).toBeVisible();
});

test("chọn cả bộ rồi sang trang khác ngay thì bảng xem lại không tự mở", async ({ page }) => {
  await mo(page, "/qua/cho-me");
  await chon(page, CHON_BO);
  await page.getByRole("banner").getByRole("link").first().click();
  await expect(page).toHaveURL(/\/$/, { timeout: 1000 });
  await page.waitForTimeout(1500);
  await expect(bang(page)).toBeHidden();
});

test("máy giảm chuyển động thì không có hộp quà, bảng mở ngay", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mo(page, "/qua/cho-me");
  await chon(page, CHON_BO);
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

test("đổi câu chọn quà thì bộ quà và hạn nhắn đổi theo", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-09-30T03:00:00Z"));
  await mo(page);
  const cau = page.locator("#cau");
  await cau.getByLabel("Tặng ai").selectOption({ label: "ba" });
  await expect(oTen(page)).toHaveValue("Ba");
  await expect(cau.getByRole("listitem")).toHaveCount(3);
  await expect(cau.getByRole("link", { name: "Xem bộ này" })).toHaveAttribute("href", "/qua/cho-thay-co");
  await cau.getByLabel("Nhân dịp").selectOption({ label: "ngày 20 tháng 10" });
  await expect(cau).toContainText("Nhắn trước 10/10, còn 10 ngày");
  await cau.getByLabel("Nhân dịp").selectOption({ label: "một ngày thường" });
  await expect(cau).not.toContainText("Nhắn trước");
});

test("ngày sinh nhật ghi ở tờ lịch thì có trong lời nhắn, không có trong link", async ({ page }) => {
  await mo(page);
  await page.getByLabel("Chọn ngày sinh nhật").fill("2027-08-14");
  await expect(page.locator("#dip")).toContainText("Nhắn trước 6/8");
  await mo(page, "/qua/cho-me");
  await chon(page, CHON_BO);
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
  await mo(page, "/qua/cho-me");
  await chon(page, CHON_BO);
  await dongBang(page);
  const nut = page.getByRole("banner").getByRole("button", { name: /3 món/ });
  await nut.click();
  await expect(bang(page).getByText("Thẻ tên viền hoa")).toBeVisible();
});

test("tiếp cận: bảng xem lại, thanh đáy và thực đơn", async ({ page }) => {
  await mo(page, "/qua/cho-me");
  await chon(page, CHON_BO);
  await dongBang(page);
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
    await expect(page.locator("#mon").getByRole("heading", { name: "Bộ lót ly hoa cúc" })).toBeVisible();
    await expect(page.getByText("Cả bộ 295.000đ").first()).toBeVisible();
    await expect(page.locator('a[href="/mon/hop-tim-xoay"]').first()).toBeAttached();
  });
});
