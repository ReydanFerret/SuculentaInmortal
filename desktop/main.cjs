// Inicia la ventana de Electron y sirve los archivos web desde un servidor local.
const { app, BrowserWindow, screen, dialog, Tray, Menu, nativeImage } = require('electron');
const { autoUpdater } = require('electron-updater');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const HOST = '127.0.0.1';
const DEFAULT_PORT = 41867;
const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webmanifest': 'application/manifest+json',
    '.woff2': 'font/woff2',
    '.webp': 'image/webp'
};

let server;
let windowPrincipal;
let temporizadorActualizaciones;
let iconoBandeja;
let salirDesdeBandeja = false;

function serveStaticFiles(root) {
    return http.createServer((request, response) => {
        if (!['GET', 'HEAD'].includes(request.method)) {
            response.writeHead(405, { Allow: 'GET, HEAD' }).end();
            return;
        }

        const requestOrigin = request.headers.origin;
        if (requestOrigin && requestOrigin !== windowPrincipal) {
            response.writeHead(403).end();
            return;
        }

        let pathname;
        try {
            pathname = decodeURIComponent(new URL(request.url, windowPrincipal).pathname);
        } catch {
            response.writeHead(400).end();
            return;
        }

        const relativePath = pathname.replace(/^\/+/, '') || 'index.html';
        const filePath = path.resolve(root, relativePath);
        const relativeToRoot = path.relative(root, filePath);
        if (relativeToRoot.startsWith('..') || path.isAbsolute(relativeToRoot)) {
            response.writeHead(403).end();
            return;
        }

        fs.stat(filePath, (statError, stat) => {
            const resolved = !statError && stat.isDirectory() ? path.join(filePath, 'index.html') : filePath;
            fs.readFile(resolved, (readError, content) => {
                if (readError) {
                    response.writeHead(404).end('No se encontró el archivo.');
                    return;
                }
                response.writeHead(200, {
                    'Content-Type': MIME_TYPES[path.extname(resolved).toLowerCase()] || 'application/octet-stream',
                    'X-Content-Type-Options': 'nosniff',
                    'Cache-Control': 'no-store'
                });
                if (request.method === 'HEAD') response.end();
                else response.end(content);
            });
        });
    });
}

function listen(port) {
    return new Promise((resolve, reject) => {
        const candidate = serveStaticFiles(path.join(app.getAppPath(), 'www'));
        candidate.once('error', reject);
        candidate.listen(port, HOST, () => {
            candidate.removeListener('error', reject);
            server = candidate;
            resolve(candidate.address().port);
        });
    });
}

async function startLocalServer() {
    const portFile = path.join(app.getPath('userData'), 'local-server-port');
    let port = DEFAULT_PORT;
    try {
        const saved = Number(fs.readFileSync(portFile, 'utf8'));
        if (Number.isInteger(saved) && saved >= 1024 && saved <= 65535) port = saved;
    } catch { /* Primera ejecución. */ }

    try {
        port = await listen(port);
    } catch (error) {
        if (error.code !== 'EADDRINUSE') throw error;
        for (let candidate = port + 1; candidate <= 65535; candidate++) {
            try {
                port = await listen(candidate);
                break;
            } catch (nextError) {
                if (nextError.code !== 'EADDRINUSE' || candidate === 65535) throw nextError;
            }
        }
    }
    fs.mkdirSync(path.dirname(portFile), { recursive: true });
    fs.writeFileSync(portFile, String(port), 'utf8');
    windowPrincipal = `http://${HOST}:${port}`;
    return windowPrincipal;
}

function createWindow(url) {
    const { width: workAreaWidth, height: workAreaHeight } = screen.getPrimaryDisplay().workAreaSize;
    const windowWidth = Math.min(1440, workAreaWidth);
    const windowHeight = Math.min(920, workAreaHeight);
    const window = new BrowserWindow({
        width: windowWidth,
        height: windowHeight,
        minWidth: Math.min(900, windowWidth),
        minHeight: Math.min(650, windowHeight),
        show: false,
        backgroundColor: '#f3f6f1',
        autoHideMenuBar: true,
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            backgroundThrottling: false
        }
    });
    window.removeMenu();
    window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    window.webContents.on('will-navigate', event => {
        if (!event.url.startsWith(url)) event.preventDefault();
    });
    window.once('ready-to-show', () => {
        window.show();
        configurarActualizacionesWindows(window);
    });
    window.on('close', event => {
        if (!salirDesdeBandeja) {
            event.preventDefault();
            window.hide();
        }
    });
    window.loadURL(url);
    return window;
}

// Mantiene Electron activo en la bandeja para que la ventana oculta pueda mostrar recordatorios.
function configurarIconoBandeja() {
    const rutaIcono = path.join(app.getAppPath(), 'www', 'img', 'logo.png');
    const imagen = nativeImage.createFromPath(rutaIcono).resize({ width: 16, height: 16 });
    iconoBandeja = new Tray(imagen);
    iconoBandeja.setToolTip('Suculenta Inmortal');
    iconoBandeja.setContextMenu(Menu.buildFromTemplate([
        {
            label: 'Abrir Suculenta Inmortal',
            click: () => {
                const ventana = BrowserWindow.getAllWindows()[0];
                ventana?.show();
                ventana?.focus();
            }
        },
        { type: 'separator' },
        {
            label: 'Salir y detener recordatorios',
            click: () => {
                salirDesdeBandeja = true;
                app.quit();
            }
        }
    ]));
    iconoBandeja.on('double-click', () => {
        const ventana = BrowserWindow.getAllWindows()[0];
        ventana?.show();
        ventana?.focus();
    });
}

function configurarActualizacionesWindows(window) {
    if (!app.isPackaged || process.platform !== 'win32' || process.env.PORTABLE_EXECUTABLE_DIR) return;

    const intervaloEntreChequeos = 30 * 60 * 1000;
    const intervaloReintento = 15 * 60 * 1000;
    let ultimaComprobacionExitosa = 0;
    let comprobacionEnCurso = false;
    let dialogoActualizacionAbierto = false;
    let versionListaNotificada = null;

    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.logger = console;
    autoUpdater.on('error', error => console.warn('No se pudo comprobar o descargar una actualización de Windows.', error));
    autoUpdater.on('update-downloaded', async info => {
        if (dialogoActualizacionAbierto || versionListaNotificada === info.version) return;
        dialogoActualizacionAbierto = true;
        versionListaNotificada = info.version;
        try {
            const options = {
                type: 'info',
                title: 'Actualización lista',
                message: `Suculenta Inmortal ${info.version} ya está descargada.`,
                detail: 'Reinicia ahora para instalarla o elige “Más tarde”; la actualización se instalará al cerrar la app.',
                buttons: ['Reiniciar y actualizar', 'Más tarde'],
                defaultId: 0,
                cancelId: 1,
                noLink: true
            };
            const result = await dialog.showMessageBox(window.isDestroyed() ? undefined : window, options);
            if (result.response === 0) autoUpdater.quitAndInstall(false, true);
        } finally {
            dialogoActualizacionAbierto = false;
        }
    });

    const comprobarActualizacion = async (forzar = false) => {
        if (comprobacionEnCurso || window.isDestroyed()) return;
        if (!forzar && Date.now() - ultimaComprobacionExitosa < intervaloEntreChequeos) return;

        comprobacionEnCurso = true;
        try {
            await autoUpdater.checkForUpdates();
            ultimaComprobacionExitosa = Date.now();
        } catch (error) {
            console.warn('No se pudo comprobar si hay una actualización de Windows; se volverá a intentar.', error);
        } finally {
            comprobacionEnCurso = false;
        }
    };

    // Comprueba al abrir, al volver a la ventana y periódicamente mientras siga abierta.
    setTimeout(() => comprobarActualizacion(true), 5000);
    window.on('focus', () => comprobarActualizacion());
    temporizadorActualizaciones = setInterval(() => comprobarActualizacion(), intervaloReintento);
}

// Windows necesita este identificador para mostrar las notificaciones.
app.setAppUserModelId('com.suculenta.inmortal.desktop');

const singleInstance = app.requestSingleInstanceLock();
if (!singleInstance) {
    app.quit();
} else {
    app.on('second-instance', () => {
        if (windowPrincipal) {
            const openWindow = BrowserWindow.getAllWindows()[0];
            if (openWindow) {
                if (openWindow.isMinimized()) openWindow.restore();
                if (!openWindow.isVisible()) openWindow.show();
                openWindow.focus();
            }
        }
    });

    app.whenReady().then(async () => {
        const url = await startLocalServer();
        windowPrincipal = url;
        configurarIconoBandeja();
        createWindow(url);
    }).catch(error => {
        console.error('No se pudo abrir Suculenta Inmortal:', error);
        app.quit();
    });

    // La app permanece activa cuando se oculta; solo se cierra desde el menú de la bandeja.
    app.on('window-all-closed', () => {});
    app.on('before-quit', () => {
        salirDesdeBandeja = true;
        clearInterval(temporizadorActualizaciones);
        server?.close();
        iconoBandeja?.destroy();
    });
}
