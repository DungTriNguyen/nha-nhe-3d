/** "Hộp quà nhỏ" thành "hop-qua-nho", dùng cho địa chỉ trang và tên tệp. */
export const khongDau = (x: string): string =>
  x
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
