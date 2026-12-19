import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// Landing page chạy độc lập với website chính: root, .env, public và dist đều nằm
// trong landing-halong/. Giao diện dùng lại CSS, ảnh và dữ liệu của website chính
// bằng cách import (chỉ đọc) từ ../src và ../assets; không sửa file nào ở đó.
const here = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
  root: here,
  envDir: here,
  publicDir: "public",
  base: "/",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: false,
  },
  server: {
    fs: { allow: [repoRoot] },
  },
});
