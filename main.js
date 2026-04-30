const { app, BrowserWindow, ipcMain, Tray, Menu } = require("electron");
const path = require("path");

const indexPath = path.join(__dirname, "index.html");
let tray = null;

function createPetWindow() {
  console.log("Creating pet window...");
  const win = new BrowserWindow({
    width: 380,
    height: 520,
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.js"),
    },
  });

  // 监听窗口移动请求
  ipcMain.on("move-window", (event, { dx, dy }) => {
    const [x, y] = win.getPosition();
    win.setPosition(x + dx, y + dy);
  });

  // 倒计时结束：将窗口移到屏幕中央并放大显示提醒
  let petBounds = null;
  ipcMain.on("show-alert", () => {
    const { screen } = require("electron");
    const display = screen.getPrimaryDisplay();
    const { width, height } = display.workAreaSize;
    petBounds = win.getBounds();
    // 使用屏幕的 80% 尺寸，让猫咪更大更醒目
    const alertW = Math.round(width * 0.8);
    const alertH = Math.round(height * 0.8);
    win.setBounds({
      x: Math.round((width - alertW) / 2),
      y: Math.round((height - alertH) / 2),
      width: alertW,
      height: alertH,
    });
  });

  ipcMain.on("hide-alert", () => {
    if (petBounds) {
      win.setBounds(petBounds);
      petBounds = null;
    }
  });

  const url = `file://${indexPath}?mode=pet`;
  console.log("Loading URL:", url);
  win.webContents.on("did-fail-load", (_event, errorCode, errorDescription, validatedURL) => {
    console.error("Failed to load:", { errorCode, errorDescription, validatedURL });
  });
  win.webContents.on("did-finish-load", () => {
    console.log("did-finish-load");
  });

  win.loadURL(url);

  win.once("ready-to-show", () => {
    win.show();
    win.focus();
  });

  // 创建系统托盘
  createTray(win);

  return win;
}

function createTray(win) {
  const iconPath = path.join(__dirname, "tray-icon.png");
  tray = new Tray(iconPath);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示猫咪',
      click: () => {
        win.show();
      }
    },
    {
      label: '隐藏猫咪',
      click: () => {
        win.hide();
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        app.quit();
      }
    }
  ]);

  tray.setToolTip('猫咪任务提醒器');
  tray.setContextMenu(contextMenu);

  // 点击托盘图标切换窗口显示/隐藏
  tray.on('click', () => {
    if (win.isVisible()) {
      win.hide();
    } else {
      win.show();
    }
  });
}

app.whenReady().then(() => {
  console.log("Electron app ready.");
  createPetWindow();
});

// 桌宠模式：不需要监听窗口关闭就退出（通常是透明小窗）。
app.on("window-all-closed", () => {});
