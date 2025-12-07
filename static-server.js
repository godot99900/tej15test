import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import path from "path";
import { fileURLToPath } from "url";
import compression from "compression";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;

app.use(compression());

app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
});

const apiProxy = createProxyMiddleware({
  target: "http://localhost:3000",
  changeOrigin: true,
  timeout: 30000,
  proxyTimeout: 30000,
  on: {
    error: (err, req, res) => {
      console.log(`API Proxy error for ${req.url}:`, err.message);
      if (!res.headersSent) {
        res.status(503).json({ error: "Backend not ready", message: "Please wait for server to start" });
      }
    }
  }
});

const wsProxyMaster = createProxyMiddleware({
  target: "ws://localhost:3000",
  ws: true,
  changeOrigin: true,
});

const wsProxyW0 = createProxyMiddleware({
  target: "ws://localhost:3001",
  ws: true,
  changeOrigin: true,
  pathRewrite: { "^/w0": "" },
});

const wsProxyW1 = createProxyMiddleware({
  target: "ws://localhost:3002",
  ws: true,
  changeOrigin: true,
  pathRewrite: { "^/w1": "" },
});

const wsProxyW2 = createProxyMiddleware({
  target: "ws://localhost:3003",
  ws: true,
  changeOrigin: true,
  pathRewrite: { "^/w2": "" },
});

app.get("/api/cosmetics.json", (req, res) => {
  res.sendFile(path.join(__dirname, "static", "cosmetics", "cosmetics.json"));
});

app.get("/cosmetics/cosmetics.json", (req, res) => {
  res.sendFile(path.join(__dirname, "static", "cosmetics", "cosmetics.json"));
});

app.get("/config/links.json", (req, res) => {
  res.sendFile(path.join(__dirname, "static", "config", "links.json"));
});

app.get("/api/env", (req, res) => {
  res.json({ game_env: "dev" });
});

app.all("/api/*", apiProxy);
app.use("/socket", wsProxyMaster);
app.use("/w0", wsProxyW0);
app.use("/w1", wsProxyW1);
app.use("/w2", wsProxyW2);

app.use(express.static(path.join(__dirname, "static"), {
  index: false,
  setHeaders: (res) => {
    res.setHeader("Cache-Control", "no-cache");
  },
}));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "static", "index.html"));
});

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`FrontX server running on http://0.0.0.0:${PORT}`);
});

server.on("upgrade", (req, socket, head) => {
  const url = req.url;
  console.log(`WebSocket upgrade request for: ${url}`);
  
  if (url.startsWith("/w0")) {
    wsProxyW0.upgrade(req, socket, head);
  } else if (url.startsWith("/w1")) {
    wsProxyW1.upgrade(req, socket, head);
  } else if (url.startsWith("/w2")) {
    wsProxyW2.upgrade(req, socket, head);
  } else if (url.startsWith("/socket")) {
    wsProxyMaster.upgrade(req, socket, head);
  } else {
    console.log(`Unknown WebSocket path: ${url}`);
    socket.destroy();
  }
});
