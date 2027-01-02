import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/** Mọi trang dựng sẵn, đọc thẳng từ tệp tĩnh. Chủ shop đăng nội dung mới thì build lại cả web (ADR-008). */
const config = defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
config.buildCommand = "npm run build:next";

export default config;
