const { app, BrowserWindow, ipcMain, safeStorage, shell } = require('electron');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const { Client } = require('minecraft-launcher-core');
const { Auth } = require('msmc');
const { status } = require('minecraft-server-util');
const cfg = require('../config.json');

const root = path.join(app.getPath('appData'), '.nfaction');
const session = path.join(root, 'session.bin');
const FORGE = '1.7.10-10.13.4.1614-1.7.10';
let win, token;
const send = (msg, pct) => win.webContents.send('etat', { msg, pct });

async function download(url, dest) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Téléchargement impossible (${r.status}) : ${url}`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
}

function remember(xbox) {
  if (safeStorage.isEncryptionAvailable())
    fs.writeFileSync(session, safeStorage.encryptString(xbox.save()));
}

async function login(interactive) {
  const auth = new Auth('select_account');
  let xbox;
  if (fs.existsSync(session)) {
    try { xbox = await auth.refresh(safeStorage.decryptString(fs.readFileSync(session))); } catch {}
  }
  if (!xbox && interactive) xbox = await auth.launch('electron');
  if (!xbox) return null;
  token = await xbox.getMinecraft();
  remember(xbox);
  return token.mclc().name;
}

function findJava(dir) {
  if (!fs.existsSync(dir)) return null;
  for (const d of fs.readdirSync(dir)) {
    const p = path.join(dir, d, 'bin', 'javaw.exe');
    if (fs.existsSync(p)) return p;
  }
  return null;
}

async function java8() {
  const dir = path.join(root, 'java');
  if (findJava(dir)) return findJava(dir);
  send('Installation de Java 8…');
  const zip = path.join(root, 'java.zip');
  await download('https://api.adoptium.net/v3/binary/latest/8/ga/windows/x64/jre/hotspot/normal/eclipse', zip);
  const q = s => `'${s.replace(/'/g, "''")}'`;
  execFileSync('powershell', ['-NoProfile', '-Command', `Expand-Archive -Force -LiteralPath ${q(zip)} -DestinationPath ${q(dir)}`]);
  fs.unlinkSync(zip);
  return findJava(dir);
}

// manifest.json : { "mods": [ { "name": "x.jar", "url": "https://...", "sha1": "..." } ] }
async function syncMods() {
  if (!cfg.manifest) return;
  const r = await fetch(cfg.manifest);
  if (!r.ok) throw new Error('Liste des mods introuvable.');
  const { mods } = await r.json();
  const dir = path.join(root, 'mods');
  fs.mkdirSync(dir, { recursive: true });
  const sha = f => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');
  const wanted = new Set();
  for (const [i, m] of mods.entries()) {
    const name = path.basename(m.name), dest = path.join(dir, name);
    wanted.add(name);
    send(`Mods : ${name}`, (i / mods.length) * 100);
    if (!fs.existsSync(dest) || sha(dest) !== m.sha1) await download(m.url, dest);
    if (sha(dest) !== m.sha1) throw new Error(`Fichier corrompu : ${name}`);
  }
  for (const f of fs.readdirSync(dir))
    if (!wanted.has(f)) fs.rmSync(path.join(dir, f), { recursive: true, force: true });
}

async function play(ram) {
  if (!token && !(await login(false))) throw new Error('Connecte-toi d’abord.');
  fs.mkdirSync(root, { recursive: true });
  const javaPath = await java8();
  const forge = path.join(root, 'forge', `forge-${FORGE}-universal.jar`);
  if (!fs.existsSync(forge)) {
    send('Téléchargement de Forge…');
    await download(`https://maven.minecraftforge.net/net/minecraftforge/forge/${FORGE}/forge-${FORGE}-universal.jar`, forge);
  }
  await syncMods();
  // pas d'écran de chargement Forge
  fs.mkdirSync(path.join(root, 'config'), { recursive: true });
  fs.writeFileSync(path.join(root, 'config', 'splash.properties'), 'enabled=false\n');
  const launcher = new Client();
  let log = '';
  launcher.on('progress', p => send(`Téléchargement : ${p.type}`, (p.task / p.total) * 100));
  const journal = path.join(root, 'launcher.log');
  fs.writeFileSync(journal, '');
  const secret = token.mclc().access_token;
  const note = m => fs.appendFileSync(journal, String(m).split(secret).join('***') + '\n');
  launcher.on('debug', m => { log = String(m); note(m); });
  launcher.on('data', note);
  launcher.on('close', code => { win.show(); send(code ? `Le jeu s’est arrêté (code ${code}).` : 'Prêt'); });
  const gb = Math.min(12, Math.max(2, Number(ram) || 3));
  const proc = await launcher.launch({
    authorization: { ...token.mclc(), user_properties: '{}' },
    root, javaPath, forge,
    version: { number: '1.7.10', type: 'release' },
    memory: { max: `${gb}G`, min: '1G' },
    customLaunchArgs: ['--server', cfg.ip, '--port', String(cfg.port)]
  });
  if (!proc) throw new Error(`Lancement impossible. ${log}`);
  send('Jeu lancé', 100);
  win.hide();
}

app.whenReady().then(() => {
  // mise à jour automatique (ignorée si electron-updater n'est pas installé)
  try { require('electron-updater').autoUpdater.checkForUpdatesAndNotify().catch(console.error); }
  catch (e) { console.error(e); }
  fs.mkdirSync(root, { recursive: true });
  win = new BrowserWindow({ width: 1100, height: 680, useContentSize: true, resizable: false, autoHideMenuBar: true,
    title: cfg.nom, webPreferences: { preload: path.join(__dirname, 'preload.js') } });
  win.loadFile(path.join(__dirname, 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  let busy = false;
  ipcMain.handle('login', () => login(true));
  ipcMain.handle('resume', () => login(false));
  ipcMain.handle('logout', () => { token = null; fs.rmSync(session, { force: true }); });
  ipcMain.handle('play', async (_, ram) => {
    if (busy) return;
    busy = true;
    try { await play(ram); } finally { busy = false; }
  });
  ipcMain.handle('info', async () => {
    const base = { liens: cfg.liens || {}, textes: cfg.textes || {} };
    try { const r = await status(cfg.ip, cfg.port); return { ...base, n: r.players.online }; }
    catch { return { ...base, n: null }; }
  });
});
app.on('window-all-closed', () => app.quit());
