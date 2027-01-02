import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { noiDungDangDung } from "@/data/noi-dung";
import { KHOA_GOI_ANH, khoaAnh } from "@/domain/anh-tai";
import { thongSoAnhSchema } from "@/domain/mon";
import { dungAnhTaiLen, type KhoTep } from "../../scripts/anh-tai-len";
import { docBanDang, ghiNoiDung, khoR2 } from "../../scripts/lay-noi-dung";
import { tepCua } from "../../scripts/thu-nho";

const noiDung = noiDungDangDung();
const ban = { so: 3, luc: "2027-01-02T03:00:00.000Z", sua: { "lien-he": "2027-01-02" }, noiDung };
const thuMucTam = () => mkdtempSync(join(tmpdir(), "thu-"));

/** Giả lệnh wrangler: tệp cần ghi ra nằm ở tham số cuối. */
const kho = (lam: (tep: string) => void) => khoR2("--local", { chay: async (_, ts) => lam(ts.at(-1)!) });
const hong = (stderr: string) =>
  kho(() => {
    throw Object.assign(new Error("Command failed"), { stdout: "", stderr });
  });

describe("lấy nội dung đã đăng lúc dựng web", () => {
  it("đọc được thì ghi đè đúng các tệp trang quản trị giữ", async () => {
    const doc = await docBanDang(kho((tep) => writeFileSync(tep, JSON.stringify(ban))));
    expect(doc).toEqual(ban);
    const tam = thuMucTam();
    mkdirSync(join(tam, "en"));
    ghiNoiDung(doc!, tam);
    const tep = [...readdirSync(tam), ...readdirSync(join(tam, "en")).map((x) => `en/${x}`)].filter((x) => x !== "en");
    expect(tep.sort()).toEqual([...Object.keys(noiDung), "ban-chay"].map((x) => `${x}.json`).sort());
    expect(JSON.parse(readFileSync(join(tam, "lien-he.json"), "utf8"))).toEqual(noiDung["lien-he"]);
    expect(JSON.parse(readFileSync(join(tam, "en/mon.json"), "utf8"))).toEqual(noiDung["en/mon"]);
    expect(JSON.parse(readFileSync(join(tam, "ban-chay.json"), "utf8"))).toMatchObject({ so: 3, luc: ban.luc });
  });
  it("chưa bật R2 hoặc chưa đăng lần nào thì dùng nội dung trong repo", async () => {
    expect(await docBanDang(hong("✘ [ERROR] The specified key does not exist."))).toBeNull();
    expect(await docBanDang(hong('{"errors":[{"code":10042,"message":"Please enable R2"}]}'))).toBeNull();
  });
  it("lỗi khác thì dừng build, không lùi về nội dung cũ", async () => {
    for (const k of [
      hong('{"errors":[{"code":10000,"message":"Authentication error"}]}'),
      hong("fetch failed"),
      kho((tep) => writeFileSync(tep, '{"so":1}')),
      kho(() => {}),
    ])
      await expect(docBanDang(k)).rejects.toThrow("dừng build");
  });
});

describe("ảnh chủ shop tải lên", () => {
  const A = "tai-aaaaaaaaaaaaaaaa-700x500";
  const B = "tai-bbbbbbbbbbbbbbbb-640x640-trong";

  /** Kho giả là một thư mục, nhớ lại những lần đọc ghi. */
  async function dungKho() {
    const goc = thuMucTam();
    const viec: string[] = [];
    const duong = (khoa: string) => join(goc, khoa.replaceAll("/", "_"));
    const nen = { r: 200, g: 120, b: 60 };
    await sharp({ create: { width: 700, height: 500, channels: 3, background: nen } })
      .jpeg()
      .toFile(duong(khoaAnh(A)));
    await sharp({ create: { width: 640, height: 640, channels: 4, background: { ...nen, alpha: 1 } } })
      .png()
      .toFile(duong(khoaAnh(B)));
    const k: KhoTep = {
      async lay(khoa, tep) {
        viec.push(`lay ${khoa}`);
        if (!existsSync(duong(khoa))) return false;
        copyFileSync(duong(khoa), tep);
        return true;
      },
      async cat(khoa, tep) {
        viec.push(`cat ${khoa}`);
        copyFileSync(tep, duong(khoa));
      },
    };
    return { k, viec, duong };
  }

  it("làm đủ cỡ, lần sau lấy lại từ gói, chỉ làm ảnh mới", async () => {
    const { k, viec } = await dungKho();
    const ra1 = thuMucTam();
    const lan1 = await dungAnhTaiLen([A], k, ra1);
    expect(thongSoAnhSchema.parse(lan1[A])).toMatchObject({ rong: 700, cao: 500 });
    expect(readdirSync(ra1).sort()).toEqual(tepCua(A, lan1[A]!).sort());
    expect(viec).toEqual([`lay ${KHOA_GOI_ANH}`, `lay ${khoaAnh(A)}`, `cat ${KHOA_GOI_ANH}`]);

    viec.length = 0;
    const ra2 = thuMucTam();
    const lan2 = await dungAnhTaiLen([A, B], k, ra2);
    expect(lan2[A]).toEqual(lan1[A]);
    // Hộp vuông nhìn thẳng thì cắt khít xong không còn chỗ trong suốt nào, vẫn là ảnh tách nền.
    expect(lan2[B]).toMatchObject({ trong: true });
    expect(viec).toEqual([`lay ${KHOA_GOI_ANH}`, `lay ${khoaAnh(B)}`, `cat ${KHOA_GOI_ANH}`]);
    expect(readdirSync(ra2).sort()).toEqual([...tepCua(A, lan2[A]!), ...tepCua(B, lan2[B]!)].sort());

    viec.length = 0;
    await dungAnhTaiLen([A, B], k, thuMucTam());
    expect(viec).toEqual([`lay ${KHOA_GOI_ANH}`]);
  });
  it("gói hỏng thì làm lại từ ảnh gốc, không cất được gói thì vẫn dựng", async () => {
    const { k, duong } = await dungKho();
    writeFileSync(duong(KHOA_GOI_ANH), "hỏng");
    const cat = () => Promise.reject(new Error("không có quyền"));
    expect(Object.keys(await dungAnhTaiLen([A], { ...k, cat }, thuMucTam()))).toEqual([A]);
  });
  it("mất ảnh gốc thì dừng build", async () => {
    const { k } = await dungKho();
    await expect(dungAnhTaiLen(["tai-cccccccccccccccc-10x10"], k, thuMucTam())).rejects.toThrow("dừng build");
  });
  it("không dùng ảnh tải lên thì không đụng tới kho", async () => {
    const { k, viec } = await dungKho();
    expect(await dungAnhTaiLen([], k, thuMucTam())).toEqual({});
    expect(viec).toEqual([]);
  });
});
