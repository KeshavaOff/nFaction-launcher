const { contextBridge, ipcRenderer } = require('electron');
const call = c => a => ipcRenderer.invoke(c, a);
contextBridge.exposeInMainWorld('api', {
  login: call('login'), resume: call('resume'), logout: call('logout'), play: call('play'), info: call('info'),
  onEtat: f => ipcRenderer.on('etat', (_, e) => f(e))
});
