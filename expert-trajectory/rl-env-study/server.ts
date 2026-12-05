// 本地静态服务：portless rl-env-study bun server.ts
// 在 Pages 仓库里预览整站时，设 SITE_ROOT=<仓库根目录>，站内的绝对链接（/bench-reading/ 等）才能打开。
import { join, normalize } from "node:path";

const root = process.env.SITE_ROOT ?? import.meta.dir;
const port = Number(process.env.PORT ?? 4174);

Bun.serve({
  port,
  async fetch(req) {
    let path = decodeURIComponent(new URL(req.url).pathname);
    if (path.endsWith("/")) path += "index.html";
    const full = normalize(join(root, path));
    if (!full.startsWith(root)) return new Response("forbidden", { status: 403 });
    const file = Bun.file(full);
    if (!(await file.exists())) return new Response("not found", { status: 404 });
    return new Response(file, { headers: { "Cache-Control": "no-cache" } });
  },
});
console.log(`rl-env-study on :${port}`);
