/* 极简静态文件服务器（零依赖），本地预览用。Netlify 部署时不需要它。 */
const http = require("http");
const fs = require("fs");
const path = require("path");

// 支持 --port / --host 以及位置参数，兼容 npm run dev -- --port 7100
const args = process.argv.slice(2);
let port = process.env.PORT || 7100;
let host = process.env.HOST || "0.0.0.0";
for (let i = 0; i < args.length; i++) {
  if ((args[i] === "--port" || args[i] === "-p") && args[i + 1]) port = args[++i];
  else if ((args[i] === "--host" || args[i] === "-h") && args[i + 1]) host = args[++i];
  else if (/^\d+$/.test(args[i])) port = args[i];
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon"
};

const root = __dirname;
http.createServer((req, res) => {
  let urlPath = decodeURIComponent(req.url.split("?")[0]);
  if (urlPath === "/") urlPath = "/index.html";
  const file = path.normalize(path.join(root, urlPath));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end("Forbidden"); }
  fs.readFile(file, (err, data) => {
    if (err) {
      // SPA 回退：非文件路径一律回 index.html
      fs.readFile(path.join(root, "index.html"), (e2, d2) => {
        if (e2) { res.writeHead(404); return res.end("Not Found"); }
        res.writeHead(200, { "Content-Type": MIME[".html"] });
        res.end(d2);
      });
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream" });
    res.end(data);
  });
}).listen(port, host, () => {
  console.log(`心灵解忧杂货铺 preview → http://localhost:${port}/`);
});
