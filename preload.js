const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  moveWindow: (dx, dy) => ipcRenderer.send("move-window", { dx, dy }),
  showAlert: () => ipcRenderer.send("show-alert"),
  hideAlert: () => ipcRenderer.send("hide-alert"),
});

