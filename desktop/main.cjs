// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai
// Type-Mala desktop shell (Windows, macOS, Linux). Serves the bundled offline web
// app from a private app:// origin so ES modules work and local progress keeps a
// stable origin between launches. No network access, telemetry or auto-update.
const { app, BrowserWindow, protocol, net, shell, Menu } = require("electron");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const WEB_ROOT = path.join(__dirname, "web");
protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, allowServiceWorkers: false } }
]);

let mainWindow = null;
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });
}

function resolveRequest(url) {
  const { pathname } = new URL(url);
  let rel = decodeURIComponent(pathname);
  if (rel === "/" || rel === "") rel = "/index.html";
  const file = path.resolve(WEB_ROOT, "." + rel);
  if (file !== WEB_ROOT && !file.startsWith(WEB_ROOT + path.sep)) return null;
  return file;
}

// CI smoke test: load the real UI, type a word, save it to on-device storage, then exit 0/1.
function runSmoke(win) {
  const errors = [];
  win.webContents.on("console-message", (event) => {
    const level = event.level ?? event.params?.level;
    if (level === "error" || level === 3) errors.push(String(event.message ?? event.params?.message));
  });
  win.webContents.once("did-finish-load", async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      const result = await win.webContents.executeJavaScript(`(async () => {
        const t = document.getElementById("typing");
        const units = [...document.querySelectorAll("#target .unit")].slice(0, 4).map(s => s.textContent);
        for (let i = 1; i <= units.length; i++) {
          t.value = units.slice(0, i).join("");
          t.dispatchEvent(new Event("input", { bubbles: true }));
          await new Promise(r => setTimeout(r, 400));
        }
        document.getElementById("finish").click();
        await new Promise(r => setTimeout(r, 800));
        return { hint: document.getElementById("hint").textContent, title: document.title, total: document.getElementById("total").textContent,
          mala: document.getElementById("mala").getAttribute("aria-valuenow"), version: document.getElementById("app-version").textContent };
      })()`);
      console.log("SMOKE", JSON.stringify(result), "errors:", JSON.stringify(errors));
      const ok = result.title.includes("Type-Mala") && Number(result.total) >= 1 && errors.length === 0;
      app.exit(ok ? 0 : 1);
    } catch (error) {
      console.error("SMOKE failed", error);
      app.exit(1);
    }
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1120,
    height: 820,
    minWidth: 380,
    minHeight: 560,
    show: false,
    title: "Type-Mala · टाइप-माला",
    backgroundColor: "#0c1c2c",
    autoHideMenuBar: true,
    icon: path.join(__dirname, "build", "icon.png"),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false }
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^(https:|mailto:)/i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith("app://type-mala/")) {
      event.preventDefault();
      if (/^mailto:/i.test(url)) shell.openExternal(url);
    }
  });
  if (process.argv.includes("--smoke")) runSmoke(mainWindow);
  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.on("closed", () => { mainWindow = null; });
  mainWindow.loadURL("app://type-mala/index.html");
}

app.whenReady().then(() => {
  protocol.handle("app", request => {
    const file = resolveRequest(request.url);
    if (!file) return new Response("Forbidden", { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
  if (process.platform !== "darwin") Menu.setApplicationMenu(null);
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
