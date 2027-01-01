import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noiDungDangDung } from "@/data/noi-dung";
import { docKho, ghiNoiDung } from "../../scripts/lay-noi-dung";

const noiDung = noiDungDangDung();
const ban = { so: 3, luc: "2027-01-02T03:00:00.000Z", sua: { "lien-he": "2027-01-02" }, noiDung };
const hong = (stderr: string) => () => {
  throw Object.assign(new Error("Command failed"), { stdout: "", stderr });
};

describe("lấy nội dung đã đăng lúc dựng web", () => {
  it("đọc được thì ghi đè đúng các tệp trang quản trị giữ", () => {
    const doc = docKho((tep) => writeFileSync(tep, JSON.stringify(ban)));
    expect(doc).toEqual(ban);
    const tam = mkdtempSync(join(tmpdir(), "thu-"));
    ghiNoiDung(doc!, tam);
    expect(readdirSync(tam).sort()).toEqual([...Object.keys(noiDung), "ban-chay"].map((x) => `${x}.json`).sort());
    expect(JSON.parse(readFileSync(join(tam, "lien-he.json"), "utf8"))).toEqual(noiDung["lien-he"]);
    expect(JSON.parse(readFileSync(join(tam, "ban-chay.json"), "utf8"))).toMatchObject({ so: 3, luc: ban.luc });
  });
  it("chưa bật R2 hoặc chưa đăng lần nào thì dùng nội dung trong repo", () => {
    expect(docKho(hong("✘ [ERROR] The specified key does not exist."))).toBeNull();
    expect(docKho(hong('{"errors":[{"code":10042,"message":"Please enable R2"}]}'))).toBeNull();
  });
  it("lỗi khác thì dừng build, không lùi về nội dung cũ", () => {
    expect(() => docKho(hong('{"errors":[{"code":10000,"message":"Authentication error"}]}'))).toThrow("dừng build");
    expect(() => docKho(hong("fetch failed"))).toThrow("dừng build");
    expect(() => docKho((tep) => writeFileSync(tep, '{"so":1}'))).toThrow("dừng build");
    expect(() => docKho(() => {})).toThrow("dừng build");
  });
});
