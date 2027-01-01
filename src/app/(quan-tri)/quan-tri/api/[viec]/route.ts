/** Chỉ dành cho `npm run dev`, vào thẳng không cần đăng nhập. Trên Cloudflare, worker.ts trả lời trước khi tới đây. */
async function xuLy(req: Request) {
  // Lúc build, NODE_ENV được ghi cứng thành "production", nên phần dưới không có trong web thật.
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  const { getCloudflareContext } = await import("@opennextjs/cloudflare");
  const { xuLyQuanTri } = await import("@/data/quan-tri");
  const { env } = await getCloudflareContext({ async: true });
  return xuLyQuanTri(req, env as Parameters<typeof xuLyQuanTri>[1], "may-dang-sua-code");
}

export { xuLy as GET, xuLy as POST, xuLy as PUT };
