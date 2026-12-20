// Serves out/ on this computer, the way a static host would. Usage: npm start [-- port]
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out", import.meta.url));
const port = Number(process.argv[2] ?? 3012);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8" };
const isFile = (path) => existsSync(path) && statSync(path).isFile();

if (!existsSync(root)) {
  console.error("There is no out folder yet. Run npm run build first.");
  process.exit(1);
}

createServer((req, res) => {
  const [path, query] = req.url.split("?");
  let file;
  try { file = normalize(join(root, decodeURIComponent(path))); } catch { res.writeHead(400).end(); return; }
  if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
  if (path.endsWith("/")) file = join(file, "index.html");
  else if (!isFile(file) && isFile(join(file, "index.html"))) {
    // One leading slash only, so the redirect can't leave this site.
    res.writeHead(301, { location: `/${path.replace(/^\/+/, "")}/${query ? `?${query}` : ""}` }).end();
    return;
  }
  const found = isFile(file);
  if (!found) file = join(root, "404.html");
  res.writeHead(found ? 200 : 404, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`Serving out/ at http://localhost:${port}`));
