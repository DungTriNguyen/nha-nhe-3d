import { expect, test, type Page } from "@playwright/test";

const oTen = (page: Page) => page.getByLabel("Danh sách tên");
const kiem = (page: Page) => page.getByRole("main").getByRole("status");

async function mo(page: Page, duong = "/so-luong") {
  await page.goto(duong, { waitUntil: "networkidle" });
}

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test("dán danh sách thì đếm số bộ, chỉ ra tên dài, tên trùng, ký tự lạ", async ({ page }) => {
  await mo(page);
  await oTen(page).fill("1. Chị Hà\n2. Nguyễn Thị Minh Hạnh\n3. chị hà\n4. An ♥");
  await expect(page.getByRole("heading", { name: "4 bộ, mỗi bộ một tên" })).toBeVisible();
  await expect(kiem(page)).toContainText("3 tên cần xem lại");
  await expect(kiem(page).getByRole("listitem")).toHaveText([
    /2\. Nguyễn Thị Minh Hạnh.*dài quá/,
    /3\. chị hà.*trùng với tên số 1/,
    /4\. An ♥.*không in được ♥/,
  ]);
  await page.getByRole("button", { name: "Rút tên dài còn hai chữ cuối" }).click();
  await expect(oTen(page)).toHaveValue("Chị Hà\nMinh Hạnh\nchị hà\nAn ♥");
});

test("đổi bộ thì giá, giới hạn chữ và lời nhắn đổi theo, từ mười bộ không tự tính tiền", async ({ page }) => {
  await mo(page);
  const main = page.getByRole("main");
  await oTen(page).fill("Minh Hạnh\nBảo");
  await expect(kiem(page)).toContainText("Tên nào cũng vừa cả ba món.");
  await expect(main).toContainText("Tạm tính 510.000đ.");
  await main.getByText("Cho thầy cô", { exact: true }).click();
  await expect(kiem(page)).toContainText("Dài quá với kẹp giữ trang sách", { ignoreCase: true });
  await main.getByLabel("Cần trước ngày").fill("2027-11-18");
  await page.getByRole("button", { name: "Nhắn shop hỏi giá" }).click();
  const tin = await page.getByRole("dialog").getByRole("textbox").inputValue();
  expect(tin).toContain("đặt 2 bộ cho thầy cô, mỗi bộ một tên:\n1. Minh Hạnh\n2. Bảo\n");
  expect(tin).toContain("18/11/2027");
  await page.keyboard.press("Escape");
  await oTen(page).fill(Array.from({ length: 10 }, (_, i) => `An ${i}`).join("\n"));
  await expect(main).not.toContainText("Tạm tính");
  await expect(main).toContainText("Từ mười bộ shop báo giá riêng");
});

test("danh sách chỉ nằm trên máy: tải lại còn, xóa là hết, không gửi đi đâu", async ({ page }) => {
  const gui: string[] = [];
  page.on("request", (r) => gui.push(`${r.url()} ${r.postData() ?? ""}`));
  await mo(page);
  await oTen(page).fill("Tên Riêng Tư");
  await page.reload();
  await expect(oTen(page)).toHaveValue("Tên Riêng Tư");
  await page.getByRole("button", { name: "Xóa danh sách" }).click();
  await expect(oTen(page)).toHaveValue("");
  expect(await page.evaluate(() => localStorage.getItem("p5-danh-sach"))).toBeNull();
  expect(gui.filter((x) => /Riêng|Ri%C3%AAng/.test(x))).toEqual([]);
  expect(page.url()).toMatch(/\/so-luong$/);
});

test("trang sinh nhật: ghi ngày thì ra hạn nhắn shop", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-07-01T03:00:00Z"));
  await mo(page, "/dip/sinh-nhat");
  await page.getByLabel("Chọn ngày sinh nhật").fill("2027-08-14");
  await expect(page.getByRole("main").locator("header")).toContainText("Nhắn trước 6/8, còn 36 ngày");
});

test("trang chủ dẫn tới trang sinh nhật, đặt số lượng và hỏi đáp", async ({ page }) => {
  await mo(page, "/");
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "Xem quà cho dịp Sinh nhật" })).toHaveAttribute("href", "/dip/sinh-nhat");
  await expect(main.getByRole("link", { name: "Đặt số lượng" })).toHaveAttribute("href", "/so-luong");
  await main.getByRole("link", { name: "Xem mọi câu hỏi" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Hỏi đáp" })).toBeVisible();
});
