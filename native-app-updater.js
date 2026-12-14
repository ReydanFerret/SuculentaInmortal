// Comprueba si hay una versión nueva para Android y coordina su instalación.
(() => {
    const capacitor = window.Capacitor;
    const appPlugin = window.capacitorApp?.App;
    const updater = capacitor?.registerPlugin?.('AppUpdater');
    const releasesApi = 'https://api.github.com/repos/ReydanFerret/SuculentaInmortal/releases/latest';
    const ultimoChequeoKey = 'suculenta-android-update-check';
    const intervaloMinimoChequeos = 30 * 60 * 1000;
    let actualizacionPendiente = null;
    let abriendoAjustes = false;
    let comprobacionEnCurso = false;
    let actualizacionPospuestaEnEstaSesion = false;

    function compararVersiones(a, b) {
        // Compara versiones semánticas de tres componentes; devuelve cero si no son válidas.
        const partesA = String(a).replace(/^v/i, '').split('.').map(Number);
        const partesB = String(b).replace(/^v/i, '').split('.').map(Number);
        if (partesA.length !== 3 || partesB.length !== 3 || [...partesA, ...partesB].some(Number.isNaN)) return 0;
        for (let index = 0; index < 3; index++) {
            if (partesA[index] !== partesB[index]) return partesA[index] > partesB[index] ? 1 : -1;
        }
        return 0;
    }

    async function instalarAPK(asset) {
        // Solicita permiso de instalación antes de descargar y verificar la APK.
        const permiso = await updater.canInstallPackages();
        if (!permiso.allowed) {
            actualizacionPendiente = asset;
            abriendoAjustes = true;
            const mensaje = 'Android necesita permitir que Suculenta Inmortal instale actualizaciones. Activa “Permitir desde esta fuente” y vuelve a la app; la descarga continuará después.';
            if (window.mostrarEmergenteApp) await window.mostrarEmergenteApp(mensaje); else alert(mensaje);
            await updater.openInstallSettings();
            return;
        }
        actualizacionPendiente = null;
        abriendoAjustes = false;
        await updater.downloadAndInstall({ url: asset.browser_download_url, sha256: asset.digest.slice('sha256:'.length) });
    }

    async function comprobarActualizacionAndroid(forzar = false) {
        // Revisa cada media hora como máximo y permite reintentar si falla la conexión.
        if (!capacitor?.isNativePlatform?.() || capacitor.getPlatform() !== 'android' || !appPlugin || !updater) return;
        if (comprobacionEnCurso || actualizacionPospuestaEnEstaSesion) return;
        const ahora = Date.now();
        const ultimoChequeo = Number(localStorage.getItem(ultimoChequeoKey) || 0);
        if (!forzar && ahora - ultimoChequeo < intervaloMinimoChequeos) return;

        comprobacionEnCurso = true;
        try {
            const infoApp = await appPlugin.getInfo();
            const response = await fetch(releasesApi, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' });
            if (!response.ok) throw new Error(`GitHub respondió ${response.status}`);
            const release = await response.json();
            localStorage.setItem(ultimoChequeoKey, String(Date.now()));
            const version = String(release.tag_name || '').replace(/^v/i, '');
            if (!/^\d+\.\d+\.\d+$/.test(version) || compararVersiones(version, infoApp.version) <= 0) return;

            const apk = (release.assets || []).find(asset => asset.name === `SuculentaVer.${version}.apk`);
            if (!apk?.browser_download_url || !/^sha256:[a-f0-9]{64}$/i.test(apk.digest || '')) {
                throw new Error('La APK o su huella de verificación no está disponible en la última versión.');
            }

            const mensaje = `Hay una actualización de Suculenta Inmortal (${version}). ¿Descargarla e iniciar la instalación? Android te pedirá confirmar la instalación.`;
            const aceptar = window.confirmarEmergenteApp
                ? await window.confirmarEmergenteApp(mensaje, 'Actualización disponible')
                : confirm(mensaje);
            if (!aceptar) {
                // Posponer solo durante esta sesión y volver a comprobar al abrir la app de nuevo.
                actualizacionPospuestaEnEstaSesion = true;
                localStorage.removeItem(ultimoChequeoKey);
                return;
            }

            try {
                await instalarAPK(apk);
            } catch (error) {
                const mensajeError = error.message || 'No se pudo descargar la actualización.';
                if (window.mostrarEmergenteApp) await window.mostrarEmergenteApp(mensajeError); else alert(mensajeError);
                return;
            }
        } catch (error) {
            console.warn('No se pudo comprobar la actualización de Android.', error);
        } finally {
            comprobacionEnCurso = false;
        }
    }

    async function reanudarActualizacion() {
        if (!actualizacionPendiente || !abriendoAjustes) return;
        abriendoAjustes = false;
        try {
            const permiso = await updater.canInstallPackages();
            if (!permiso.allowed) {
                actualizacionPendiente = null;
                const mensaje = 'No se habilitó la instalación desde esta fuente. Puedes volver a intentarlo cuando quieras.';
                if (window.mostrarEmergenteApp) await window.mostrarEmergenteApp(mensaje); else alert(mensaje);
                return;
            }
            await instalarAPK(actualizacionPendiente);
        } catch (error) {
            actualizacionPendiente = null;
            console.warn('No se pudo instalar la actualización de Android.', error);
            const mensajeError = error.message || 'No se pudo iniciar la actualización.';
            if (window.mostrarEmergenteApp) await window.mostrarEmergenteApp(mensajeError); else alert(mensajeError);
        }
    }

    appPlugin?.addListener?.('appStateChange', ({ isActive }) => {
        if (isActive && actualizacionPendiente) reanudarActualizacion();
        else if (isActive) comprobarActualizacionAndroid();
    });

    document.addEventListener('DOMContentLoaded', () => {
        // Consulta al iniciar para que una actualización descartada vuelva a aparecer al reabrir.
        window.setTimeout(() => comprobarActualizacionAndroid(true), 3500);
    });
    window.setInterval(() => comprobarActualizacionAndroid(), 15 * 60 * 1000);
    window.SuculentaAppUpdater = { comprobarActualizacionAndroid: () => comprobarActualizacionAndroid(true) };
})();
