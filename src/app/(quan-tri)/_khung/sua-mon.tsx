"use client";

import type { ComponentProps } from "react";
import type { NoiDung } from "@/domain/noi-dung";
import { SuaMon } from "@/features/quan-tri";

/** Nạp dữ liệu cả web lúc bấm Giữ nháp, để mở trang sửa không phải chờ. */
const kiem = async (nd: NoiDung) => (await import("@/data/noi-dung")).kiemNoiDung(nd);

export const SuaMonCoKiem = (props: Omit<ComponentProps<typeof SuaMon>, "kiem">) => <SuaMon {...props} kiem={kiem} />;
