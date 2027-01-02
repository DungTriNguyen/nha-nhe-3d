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
        // Ô nhiều dòng thì trình duyệt chỉ cuộn tới dòng có con trỏ, là dòng đầu.
        const { top, bottom } = e.getBoundingClientRect();
        return Math.min(bottom, top + 44) > thanh.getBoundingClientRect().top;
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

  test("thêm món, xếp vào bộ quà, xem thử, đăng, món bị thay thôi bán", async ({ page, request }) => {
    const dau = await trangThai(request);
    const bo = dau.moi.noiDung.bo[0]!;
    const cu = dau.moi.noiDung.mon.find((m) => m.slug === bo.mon[0])!;
    await page.goto("/quan-tri/mon");
    await page.getByRole("link", { name: "Thêm món" }).click();
    await o(page, "ten").fill("Đèn ngủ đám mây");
    await expect(page.getByText("/mon/den-ngu-dam-may")).toBeVisible();
    await nutGiu(page).click();
    await expect(page.getByText(/^Còn \d+ ô chưa đúng/)).toBeVisible();
    await expect(page.locator("[data-o=anh]:focus, [data-sai]:focus, [aria-invalid=true]:focus")).toHaveCount(1);

    const chup = await sharp({ create: { width: 900, height: 600, channels: 3, background: { r: 40, g: 90, b: 160 } } })
      .jpeg()
      .toBuffer();
    await chonAnh(page, "anh", chup);
    for (const [khoa, chu] of Object.entries({
      "anh.0.ta": "Đèn ngủ đám mây đặt trên bàn",
      "anh.0.taEn": "Cloud night light on a table",
      "en.ten": "Cloud night light",
      cauTa: "Đèn ngủ hình đám mây, ghi tên ở chân đèn.",
      "en.cauTa": "A cloud night light with a name on the base.",
      viSao: "Bé nào cũng thích có đèn mang tên mình.",
      "en.viSao": "Every child likes a light with their own name.",
      moTa: "Ánh sáng dịu, để cạnh giường cho bé hay bạn thân đều hợp.",
      "en.moTa": "Soft light for a bedside table, for a child or a close friend.",
      luuY: "Lau bằng khăn khô, tránh nắng gắt.",
      "en.luuY": "Wipe with a dry cloth and keep out of strong sun.",
      gia: "210.000",
      "khac.nhan": "Tên ở chân đèn",
      "en.khac.nhan": "Name on the base",
      "khac.toiDa": "10",
      "thietKe.ten": "Cloud lamp",
      "thietKe.tacGia": "Ann",
      "thietKe.link": "https://vi.du/den",
      "seo.tieuDe": "Đèn ngủ đám mây in 3D có tên",
      "en.seo.tieuDe": "3D printed cloud night light with a name",
      "seo.moTa":
        "Đèn ngủ in 3D hình đám mây, ghi tên ở chân đèn, ánh sáng dịu, hợp đặt đầu giường cho bé hay bạn thân.",
      "en.seo.moTa":
        "A 3D printed cloud night light with a name on the base, soft light for a child or a close friend.",
    }))
      await o(page, khoa).fill(chu);
    for (const [ten, chu] of [
      ["Dài", "100"],
      ["Rộng", "100"],
      ["Cao", "80"],
      ["Từ", "3"],
      ["Đến", "5"],
    ] as const)
      await page.getByLabel(ten, { exact: true }).fill(chu);
    await nutGiu(page).click();
    await expect(page).toHaveURL(/m=den-ngu-dam-may/);
    await expect(page.getByText("Đã giữ nháp món mới")).toBeVisible();
    await expect(page.getByRole("button", { name: "Xem thử" })).toHaveCount(0);

    await page.goto(`/quan-tri/bo/sua?m=${bo.slug}`);
    await o(page, "mon.0").selectOption("den-ngu-dam-may");
    await expect(page.getByText(`Đăng xong thì web thôi bán ${cu.ten}`)).toBeVisible();
    // Lời tả còn gọi tên món cũ thì nhắc. Sửa câu đó xong thì thôi, câu tiếng Anh của nó đổi sang lời nhắc khác.
    const nhac = page.getByText("Bộ vừa đổi món");
    await expect(nhac).toHaveCount(6);
    await o(page, "cauTa").fill("Đèn ngủ đám mây, giá treo dây chuyền và một thẻ tên viền hoa.");
    await expect(nhac).toHaveCount(4);
    await o(page, "tenMau").fill("Bà nội kính yêu của con");
    await nutGiu(page).click();
    await expect(o(page, "tenMau")).toBeFocused();
    await o(page, "tenMau").fill("Má Tư");
    await page.getByRole("button", { name: "Xem thử" }).click();
    await expect(page).toHaveURL(new RegExp(`xem-thu\\?trang=/qua/${bo.slug}`));
    // Tên mới chưa có hoa văn vẽ sẵn thì bản xem thử tự vẽ.
    await expect(page.locator('#noi-dung [style*="data:image/png"]').first()).toBeVisible();
    await page
      .locator("#noi-dung")
      .getByRole("link", { name: /Đèn ngủ đám mây/ })
      .first()
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Đèn ngủ đám mây");

    await page.goto("/quan-tri/dang");
    const nhom = page.getByRole("region", { name: "Đèn ngủ đám mây" });
    await expect(nhom.getByText("Món mới")).toBeVisible();
    await nutDang(page).click();
    await expect(page.getByRole("heading", { name: "Chưa có chỗ nào được sửa" })).toBeVisible();
    const { noiDung } = (await trangThai(request)).moi;
    expect(noiDung.bo[0]).toMatchObject({ tenMau: "Má Tư", mon: ["den-ngu-dam-may", ...bo.mon.slice(1)] });
    expect(noiDung.mon.find((m) => m.slug === cu.slug)!.boCu).toBe(bo.slug);
    await page.goto("/quan-tri/mon");
    await expect(page.getByRole("region", { name: "Chưa nằm trong bộ nào" }).getByText(cu.ten)).toBeVisible();

    await page.goto("/quan-tri/dang");
    await page.getByRole("button", { name: "Quay lại bản này" }).first().click();
    await expect(page.getByText("Bỏ khỏi trang quản trị")).toBeVisible();
    await nutDang(page).click();
    await expect(page.getByRole("heading", { name: "Chưa có chỗ nào được sửa" })).toBeVisible();
    const sau = (await trangThai(request)).moi.noiDung;
    const boNgay = <T extends object>(ds: readonly T[]) => ds.map((x) => ({ ...x, capNhat: "" }));
    expect(boNgay(sau.mon)).toEqual(boNgay(dau.moi.noiDung.mon));
    expect(boNgay(sau.bo)).toEqual(boNgay(dau.moi.noiDung.bo));
  });

  test("món chưa lên web thì xóa được", async ({ page, request, baseURL }) => {
    const { moi } = await trangThai(request);
    const goc = moi.noiDung.mon[0]!;
    const seo = { tieuDe: "Món thử chưa lên web", moTa: `Món thử, ${goc.seo.moTa}`.slice(0, 160) };
    const thu = { ...goc, slug: "mon-thu", ma: "P5-90", slugCu: [], ten: "Món thử", seo };
    const en = { ...moi.noiDung["en/mon"][goc.slug]!, seo: { ...seo, tieuDe: "Test item" } };
    const r = await request.put("/quan-tri/api/nhap", {
      headers: { origin: baseURL! },
      data: {
        so: moi.so,
        ds: [
          { tep: "mon", noiDung: [...moi.noiDung.mon, thu], phienBan: null },
          { tep: "en/mon", noiDung: { ...moi.noiDung["en/mon"], "mon-thu": en }, phienBan: null },
        ],
      },
    });
    expect(r.ok()).toBe(true);
    await page.goto("/quan-tri/mon");
    await page
      .getByRole("region", { name: "Chưa nằm trong bộ nào" })
      .getByRole("link", { name: /Món thử/ })
      .click();
    await page.getByRole("button", { name: "Xóa món này" }).click();
    await page.getByRole("button", { name: "Thôi" }).click();
    expect((await trangThai(request)).nhap).toHaveLength(2);
    await page.getByRole("button", { name: "Xóa món này" }).click();
    await page.getByRole("button", { name: "Vẫn xóa" }).click();
    await expect(page).toHaveURL(/\/quan-tri\/mon$/);
    expect((await trangThai(request)).nhap).toEqual([]);
  });

  test("sửa dịp: hạn đặt gõ theo số ngày, câu còn ghi ngày cũ thì nhắc, xem thử thấy ngay", async ({
    page,
    request,
  }) => {
    await page.goto("/quan-tri/dip");
    await page.getByRole("link", { name: /Mùng 8 tháng 3/ }).click();
    await expect(page.getByText("không phải ngày lễ, ngày mở hay hạn đặt")).toHaveCount(0);
    await o(page, "hanDat").fill("90");
    await nutGiu(page).click();
    await expect(page.getByText("Số ngày mở phải lớn hơn")).toBeVisible();
    await o(page, "hanDat").fill("10");
    await expect(page.getByText(/^Câu này có ghi 28\/2/).first()).toBeVisible();
    await o(page, "boDau").selectOption({ label: "Cho thầy cô" });
    await page.getByRole("button", { name: "Xem thử" }).click();
    await expect(page).toHaveURL(/xem-thu\?trang=\/dip\/8-3/);
    await expect(page.locator('#noi-dung a[href*="/qua/"]').first()).toContainText("Cho thầy cô");

    await page.goto("/quan-tri/dang");
    await expect(page.getByRole("region", { name: "Mùng 8 tháng 3" }).getByText("Hạn đặt")).toBeVisible();
    const nhap = (await trangThai(request)).nhap.flatMap((n) => (n.tep === "dip" ? n.noiDung : []));
    expect(nhap.find((d) => d.slug === "8-3")).toMatchObject({ hanDat: "2027-02-26", boDau: "cho-thay-co" });
  });

  test("sửa dịp sinh nhật: một số ngày, câu đầu trang và tờ lịch cùng đổi", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-07-01T03:00:00Z"));
    await page.goto("/quan-tri/dip/sua?m=sinh-nhat");
    await o(page, "nhanTruoc").fill("15");
    await page.getByRole("button", { name: "Xem thử" }).click();
    const dau = page.locator("#noi-dung header").first();
    await expect(dau).toContainText("Nhận đặt quanh năm, nhắn trước ngày sinh 15 ngày.");
    await page.getByLabel("Chọn ngày sinh nhật").fill("2027-08-14");
    await expect(dau).toContainText("Nhắn trước 30/7");
  });

  test("bản xem thử giữ khách ở lại, có tiếng Anh và cỡ điện thoại", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`/quan-tri/xem-thu?trang=/mon/${MON}`);
    await page.locator(".luoi-deu a").first().click();
    await expect(page).toHaveURL(/xem-thu\?trang=\/mon\/(?!the-ten-vien-hoa)/);
    await page.locator("#noi-dung").getByRole("link", { name: "Trang chủ" }).click();
    await expect(page).toHaveURL(/xem-thu\?trang=\/$/);
    await expect(page.locator("h1")).toHaveText("Quà in 3D có tên người nhận");
    await page.getByRole("contentinfo").getByRole("link", { name: "Cách đặt" }).click();
    await expect(page).toHaveURL(/xem-thu\?trang=\/cach-dat/);
    await page.getByRole("contentinfo").getByRole("link", { name: "English" }).click();
    await expect(page.locator("#noi-dung").getByRole("link", { name: "Home" })).toBeVisible();
    await page.getByRole("button", { name: "Điện thoại" }).click();
    const khung = page.frameLocator("iframe");
    await expect(khung.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(khung.getByText("Về chỗ sửa")).toHaveCount(0);
  });

  test("việc còn thiếu dẫn tới trang chính sách, chốt một dòng, thêm một dòng, xem thử, xem lại", async ({
    page,
    request,
  }) => {
    await page.goto("/quan-tri");
    await page.getByRole("link", { name: /Việc còn thiếu/ }).click();
    await expect(page.getByRole("link", { name: /Link nhắn tin/ })).toBeVisible();
    await page.getByRole("link", { name: /Giao hàng và thanh toán/ }).click();
    await expect(page.getByText("Còn 9 dòng đề xuất.")).toBeInViewport();

    const dong = page.getByRole("listitem").filter({ hasText: "không cộng thêm thuế" }).last();
    await dong.getByRole("button", { name: /^Chốt/ }).click();
    await expect(page.getByText("Còn 8 dòng đề xuất.")).toBeVisible();
    await expect(dong.getByRole("button", { name: /^Sửa/ })).toBeFocused();

    await page.getByRole("button", { name: /^Thêm dòng.*Trả tiền/ }).click();
    const [vi, en] = [o(page, "muc.1.y.4.chu"), o(page, "muc.1.y.4.chuEn")];
    await expect(vi).toBeFocused();
    await vi.fill("Đơn từ mười bộ thì cọc {tiền cọc}%.");
    await nutGiu(page).click();
    await expect(page.getByText("Còn 2 ô chưa đúng.")).toBeVisible();
    await expect(page.getByText(/^Không có con số nào tên {tiền cọc}/)).toBeVisible();
    await vi.fill("Đơn từ mười bộ thì cọc {phần trăm cọc}%.");
    await expect(page.getByText("Đơn từ mười bộ thì cọc 50%.").first()).toBeVisible();
    await en.fill("For ten sets or more you pay a {phần trăm cọc}% deposit.");
    await page.getByRole("button", { name: "Xem thử" }).click();
    await expect(page).toHaveURL(/xem-thu\?trang=\/chinh-sach\/giao-hang/);
    const moi = page.locator("#noi-dung li", { hasText: "Đơn từ mười bộ thì cọc 50%." });
    await expect(moi).toBeVisible();
    await expect(page.locator("#noi-dung li", { hasText: "không cộng thêm thuế" })).not.toContainText("Đề xuất");

    const nhap = (await trangThai(request)).nhap.flatMap((n) => (n.tep === "trang" ? n.noiDung : []));
    const giao = nhap.find((t) => t.slug === "chinh-sach/giao-hang")!;
    expect(giao.muc[0]!.y[3]).toEqual({ chu: "Giá bộ là giá cuối cùng, không cộng thêm thuế." });
    expect(giao.muc[1]!.y[4]).toEqual({ chu: "Đơn từ mười bộ thì cọc {datCocPhanTram}%." });

    await page.goto("/quan-tri/dang");
    const xem = page.getByRole("region", { name: "Giao hàng và thanh toán" });
    await expect(xem.getByText("Đơn từ mười bộ thì cọc 50%.")).toBeVisible();
    await xem
      .getByRole("link", { name: /^Sửa tiếp/ })
      .first()
      .click();
    await expect(page).toHaveURL(/trang\/sua\?m=chinh-sach\/giao-hang/);
  });

  test("sửa câu tiếng Việt thì nhắc xem câu tiếng Anh, bỏ dòng thì con trỏ tới nút kế tiếp", async ({ page }) => {
    await page.goto("/quan-tri/trang/sua?m=cach-dat");
    await page.getByRole("button", { name: /^Sửa/ }).nth(1).click();
    const dau = o(page, "muc.0.y.0.chu");
    await expect(dau).toBeFocused();
    await expect(page.getByText("xem lại câu tiếng Anh này")).toHaveCount(0);
    await dau.fill("Bạn gõ tên người nhận trước, rồi chọn bộ ba món.");
    await expect(page.getByText("xem lại câu tiếng Anh này")).toBeVisible();
    await page.getByRole("button", { name: "Bỏ dòng này" }).click();
    await expect(page.getByRole("button", { name: /^Thêm dòng/ }).first()).toBeFocused();
    await expect(page.getByText("Đề xuất")).toHaveCount(0);
  });

  test("thêm câu hỏi, xem thử mở đúng câu, đăng, rồi xóa và lấy lại", async ({ page, request }) => {
    const dau = await trangThai(request);
    const hoi = `Có giao trong ngày ${Date.now()} không?`;
    await page.goto("/quan-tri/trang");
    await page.getByRole("link", { name: "Thêm câu hỏi" }).click();
    await o(page, "hoi").fill(hoi.slice(0, -1));
    await nutGiu(page).click();
    await expect(o(page, "hoi")).toHaveAttribute("aria-invalid", "true");
    await o(page, "hoi").fill(hoi);
    await o(page, "en.hoi").fill("Can you deliver on the same day?");
    await o(page, "dap").fill("Chưa, shop in theo tên nên cần vài ngày.");
    await o(page, "en.dap").fill("Not yet. We print each name to order, so it takes a few days.");
    await o(page, "nhom").selectOption({ label: "Giao hàng" });
    await nutGiu(page).click();
    await expect(page.getByText("Đã giữ nháp câu hỏi mới.")).toBeVisible();
    await page
      .getByRole("button", { name: "Xem thử" })
      .or(page.getByRole("link", { name: "Xem thử" }))
      .click();
    await expect(page.getByText("Chưa, shop in theo tên nên cần vài ngày.")).toBeInViewport();
    await page.getByRole("link", { name: "Về chỗ sửa" }).click();
    await expect(o(page, "hoi")).toHaveValue(hoi);

    await page.goto("/quan-tri/dang");
    await expect(page.getByText("Câu hỏi mới")).toBeVisible();
    await nutDang(page).click();
    await expect(page.getByRole("heading", { name: "Chưa có chỗ nào được sửa" })).toBeVisible();

    await page.goto("/quan-tri/trang");
    await page.getByRole("link", { name: hoi }).click();
    await page.getByRole("button", { name: "Xóa câu hỏi này" }).click();
    await expect(page.getByRole("heading", { name: "Sẽ bỏ khỏi web khi đăng" })).toBeVisible();
    await expect(page.getByRole("link", { name: hoi })).toHaveCount(0);
    await page.getByRole("button", { name: /^Lấy lại/ }).click();
    await expect(page.getByRole("link", { name: hoi })).toBeVisible();
    expect((await trangThai(request)).nhap).toEqual([]);

    await page.getByRole("link", { name: hoi }).click();
    await page.getByRole("button", { name: "Xóa câu hỏi này" }).click();
    await expect(page.getByRole("heading", { name: "Sẽ bỏ khỏi web khi đăng" })).toBeVisible();
    await page.goto("/quan-tri/dang");
    await expect(page.getByText("Bỏ khỏi web")).toBeVisible();
    await nutDang(page).click();
    await expect(page.getByRole("heading", { name: "Chưa có chỗ nào được sửa" })).toBeVisible();
    expect((await trangThai(request)).moi.noiDung).toEqual(dau.moi.noiDung);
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
