const POCKETBASE_URL_PREDETERMINADA = 'https://kewfzeqnb8obr0b.ba7w.pocketbasecloud.com';
const CLAVE_URL_POCKETBASE = 'suculenta-pocketbase-url';
// Clave pública VAPID; la clave privada solo vive como secreto de GitHub Actions.
const CLAVE_PUBLICA_VAPID = 'BCgNG37mz0NdCfF0heHjD0PDR84dL2T0QXyy76REfGc3ConaxcojypXPHn2B9xWb6SK0drUdxkFQ51dSkUpooxU';
// Mantiene siempre la instancia oficial y reemplaza cualquier dirección guardada anteriormente.
const POCKETBASE_URL = POCKETBASE_URL_PREDETERMINADA;
if (localStorage.getItem(CLAVE_URL_POCKETBASE) && localStorage.getItem(CLAVE_URL_POCKETBASE) !== POCKETBASE_URL_PREDETERMINADA) {
    localStorage.removeItem('pb_auth');
}
localStorage.setItem(CLAVE_URL_POCKETBASE, POCKETBASE_URL_PREDETERMINADA);
const CABECERA_SALTAR_AVISO_TUNEL = 'localtonet-skip-warning';

function cabecerasAccesoTunel() {
    return window.Capacitor?.isNativePlatform?.() === true
        ? { [CABECERA_SALTAR_AVISO_TUNEL]: '1' }
        : {};
}

function crearClientePocketBase(url) {
    const cliente = new PocketBase(url);
    cliente.beforeSend = (requestUrl, options) => {
        options.headers = Object.assign({}, options.headers, cabecerasAccesoTunel());
        return { url: requestUrl, options };
    };
    return cliente;
}

let pb = crearClientePocketBase(POCKETBASE_URL);
const CLAVE_IDIOMA_PENDIENTE_CUENTA = 'suculenta-idioma-pendiente-cuenta';

async function sincronizarIdiomaPreferidoCuenta(usuarioId, idioma) {
    if (!usuarioId || !['es', 'en', 'fr', 'it', 'eo', 'ia'].includes(idioma)) return;
    const pendiente = { usuarioId, idioma };
    localStorage.setItem(CLAVE_IDIOMA_PENDIENTE_CUENTA, JSON.stringify(pendiente));
    try {
        await pb.collection('users').update(usuarioId, { idioma });
        const valorActual = JSON.parse(localStorage.getItem(CLAVE_IDIOMA_PENDIENTE_CUENTA) || 'null');
        if (valorActual?.usuarioId === usuarioId && valorActual?.idioma === idioma) {
            localStorage.removeItem(CLAVE_IDIOMA_PENDIENTE_CUENTA);
        }
    } catch (error) {
        console.warn('No se pudo sincronizar el idioma preferido de la cuenta; se volverá a intentar al iniciar sesión.', error);
    }
}

window.addEventListener('suculenta-idioma-cambiado', event => {
    const usuario = pb.authStore.model;
    if (!pb.authStore.isValid || !usuario?.id || !['es', 'en', 'fr', 'it', 'eo', 'ia'].includes(event.detail?.idioma)) return;
    sincronizarIdiomaPreferidoCuenta(usuario.id, event.detail.idioma);
});

window.addEventListener('suculenta-idioma-cambiado', () => {
    // Rebuilds the visible calendar and dynamic summaries with the selected locale.
    renderizarCalendario();
    renderizarResumenCuidados();
    renderizarEsquejes();
    renderizarSalud();
});

const CLAVE_CONFIGURACION = 'suculenta-configuracion';
const DB_FONDOS = 'suculenta-fondos';
const STORE_FONDOS = 'imagenes';
function nombresCalendario(idioma = document.documentElement.lang || 'es') {
    const locales = { es: 'es-ES', en: 'en-US', fr: 'fr-FR', it: 'it-IT', eo: 'eo', ia: 'ia' };
    const locale = locales[idioma] || 'es-ES';
    const mesBase = new Date(2026, 0, 1);
    const diaBase = new Date(2026, 0, 5); // Lunes
    return {
        meses: Array.from({ length: 12 }, (_, index) => new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(mesBase.getFullYear(), index, 1))),
        dias: Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(diaBase.getFullYear(), diaBase.getMonth(), diaBase.getDate() + index)))
    };
}
const IMAGEN_PREDETERMINADA = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAwIiBoZWlnaHQ9IjM1MCIgdmlld0JveD0iMCAwIDUwMCAzNTAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHJlY3Qgd2lkdGg9IjUwMCIgaGVpZ2h0PSIzNTAiIGZpbGw9IiNlMmU4ZjAiLz4KICBDASVBY2xlIGN4PSIyNTAiIGN5PSIxMjAiIHI9IjcwIiBmaWxsPSIjZmZmZmZmIi8+CiAgPHBhdGggZD0iTTM0MCAyMzBjMjAtNjUgODAtMTEwIDExMC0xMjAgMjYtMTAgNDktMjYgNjItNDggMTktMzEgMTQtNjYtMTUtODVTMzYxIDcwIDMzMiA3MGMtMzEtMTktNjYtMTQtODUgMTUtMjQgMzEtMzUgNjctMjUgOTJjMjUgNjAgNzAgMTA1IDExMCAxMjAgMzAgMTAgNjAgMTAgOTQgMCAzMCAxNSA2NSA0NSA4NSIgZmlsbD0iIzQ0OTI3MyIvPgo8L3N2Zz4=';
const NIVELES_SOL = {
    poco: { label: 'Poco sol', className: 'low-sun' },
    indirecto: { label: 'Sol indirecto', className: 'indirect-sun' },
    directo: { label: 'Sol directo', className: 'direct-sun' }
};
const NIVEL_SOL_PREDETERMINADO = 'indirecto';

// Estado de la sesión y de la pantalla que se está mostrando.
let usuarioActual = null;
let modoLocalActivo = false;
const CLAVE_PERFIL_LOCAL = 'suculenta-perfil-local';
const CLAVE_MODO_LOCAL = 'suculenta-modo-local';
let plantas = [];
let registrosCuidado = [];
const PREFIJO_METADATOS_DESHACER_CUIDADO = '__suculenta-undo__:';
let diarioNube = [];
let medicionesAmbiente = [];
let esquejes = [];
let registrosSalud = [];
let plantasMostradas = [];
let cargaPlantasExitosa = false;
let colaRecordatoriosAndroid = Promise.resolve();
let mesActual = new Date().getMonth();
let anioActual = new Date().getFullYear();
let filtroCalendario = 'todos';
let filtroEsquejes = 'todos';
let urlPreviaIdentificacion = '';
let filtroSalud = 'todos';
let respaldoPreparado = null;
let galeriaLightboxEstado = { planta: -1, foto: 0, fotos: [] };
let indiceEdicionActual = null;
let configuracion = {
    theme: 'light',
    customColor: '#4d8b4d'
};

// Referencias a los elementos de inicio de sesión y registro.
const casillaSinFertilizanteSeco = document.getElementById('no-fertilizer');
const casillaSinFertilizanteLiquido = document.getElementById('no-liquid-fertilizer');
const pantallaInicioSesion = document.getElementById('login-screen');
const formularioInicioSesion = document.getElementById('login-form');
const pantallaRegistro = document.getElementById('register-screen');
const formularioRegistro = document.getElementById('register-form');
const botonMostrarRegistro = document.getElementById('toggle-register');
const botonMostrarInicioSesion = document.getElementById('toggle-login');
const textoUsuario = document.getElementById('user-display');
const botonCerrarSesion = document.getElementById('logout-btn');

function mostrarNombreUsuario(nombre, esLocal = false) {
    const prefijo = esLocal ? '' : 'Bienvenido, ';
    const sufijo = esLocal ? ' · solo este dispositivo' : '';
    textoUsuario.innerHTML = `${prefijo}<span data-no-translate>${escaparHTML(nombre)}</span>${sufijo}`;
}

// Referencias a los elementos principales de la aplicación.
const formularioPlanta = document.getElementById('plant-form');
const tituloFormulario = document.getElementById('form-title');
const botonEnviar = document.getElementById('submit-button');
const botonCancelarEdicion = document.getElementById('cancel-edit-button');
const grillaPlantas = document.getElementById('plants-grid');
const galeriaGrid = document.getElementById('galeria-grid');
const contenedorCalendario = document.getElementById('calendar');
const interruptorTema = document.getElementById('theme-switch');
const selectorColor = document.getElementById('color-picker');
const selectorFondo = document.getElementById('wallpaper-picker');
const botonBorrarFondos = document.getElementById('clear-wallpapers');
const botonesPestana = document.querySelectorAll('.tab-btn');
const secciones = document.querySelectorAll('.section');
const inputArchivoImagen = document.getElementById('plant-image-file');
const vistaPreviaImagen = document.getElementById('image-preview');
const imagenVistaPrevia = document.getElementById('preview-img');
const modalDia = document.getElementById('day-modal');
const tituloModal = document.getElementById('modal-date-title');
const cuerpoModal = document.getElementById('modal-body');
const botonCerrarModalDia = document.getElementById('close-day-modal');
const modalGaleria = document.getElementById('gallery-lightbox');
const dialogoConfirmacionCuidado = document.getElementById('care-confirm-dialog');
const tituloConfirmacionCuidado = document.getElementById('care-confirm-title');
const mensajeConfirmacionCuidado = document.getElementById('care-confirm-message');
let temporizadorAvisoCuidado;
let colaDialogosAplicacion = Promise.resolve();

// Muestra un mensaje temporal debajo de un formulario.
function mostrarMensaje(elementId, mensaje, esError = false) {
    const elemento = document.getElementById(elementId);
    if (elemento) {
        elemento.textContent = mensaje;
        elemento.className = 'login-message' + (esError ? ' error' : ' success');
        setTimeout(() => {
            elemento.textContent = '';
            elemento.className = 'login-message';
        }, 3000);
    }
}

// Muestra avisos y confirmaciones centrados con botones de aceptar y cancelar.
function abrirDialogoAplicacion(titulo, mensaje, opciones = {}) {
    const botonCancelar = dialogoConfirmacionCuidado.querySelector('.care-dialog-cancel');
    const botonConfirmar = dialogoConfirmacionCuidado.querySelector('.care-dialog-confirm');
    const botonCerrar = document.getElementById('close-app-dialog');
    const traducir = texto => window.SuculentaI18n?.traducir(String(texto)) ?? String(texto);
    const mostrar = () => new Promise(resolve => {
        tituloConfirmacionCuidado.textContent = traducir(titulo);
        mensajeConfirmacionCuidado.textContent = traducir(mensaje);
        botonCancelar.hidden = !opciones.confirmacion;
        botonCancelar.textContent = traducir(opciones.textoCancelar || 'Cancelar');
        botonConfirmar.textContent = traducir(opciones.textoConfirmar || (opciones.confirmacion ? 'Confirmar' : 'Aceptar'));
        botonCancelar.onclick = () => dialogoConfirmacionCuidado.close('cancel');
        botonConfirmar.onclick = () => dialogoConfirmacionCuidado.close('confirm');
        botonCerrar.onclick = () => dialogoConfirmacionCuidado.close('cancel');
        dialogoConfirmacionCuidado.addEventListener('close', () => resolve(dialogoConfirmacionCuidado.returnValue === 'confirm'), { once: true });
        dialogoConfirmacionCuidado.showModal();
    });
    const resultado = colaDialogosAplicacion.then(mostrar, mostrar);
    colaDialogosAplicacion = resultado.then(() => undefined, () => undefined);
    return resultado;
}

// Expone el emergente para mensajes de la app y del actualizador nativo.
window.mostrarEmergenteApp = mensaje => abrirDialogoAplicacion('Aviso', String(mensaje));
window.confirmarEmergenteApp = (mensaje, titulo = 'Confirmar acción') =>
    abrirDialogoAplicacion(titulo, String(mensaje), { confirmacion: true });

// Redirige los avisos heredados al mismo diálogo centrado de la aplicación.
window.alert = mensaje => {
    void window.mostrarEmergenteApp(String(mensaje));
};

// Conserva el nombre usado por las confirmaciones de cuidados ya existentes.
function confirmarAccionCuidado(titulo, mensaje) {
    return abrirDialogoAplicacion(titulo, mensaje, { confirmacion: true });
}

// Muestra un aviso temporal después de guardar y permite cerrarlo manualmente.
function mostrarAvisoCuidado(mensaje) {
    let aviso = document.getElementById('care-action-toast');
    if (!aviso) {
        aviso = document.createElement('div');
        aviso.id = 'care-action-toast';
        aviso.className = 'care-action-toast';
        aviso.setAttribute('role', 'status');
        aviso.setAttribute('aria-live', 'polite');
        const texto = document.createElement('span');
        const cerrar = document.createElement('button');
        cerrar.type = 'button';
        cerrar.textContent = '×';
        cerrar.setAttribute('aria-label', 'Cerrar aviso');
        cerrar.addEventListener('click', () => aviso.classList.remove('visible'));
        aviso.append(texto, cerrar);
        document.body.appendChild(aviso);
    }
    aviso.querySelector('span').textContent = mensaje;
    aviso.classList.add('visible');
    clearTimeout(temporizadorAvisoCuidado);
    temporizadorAvisoCuidado = setTimeout(() => aviso.classList.remove('visible'), 4000);
}

// Permite mostrar u ocultar cada contraseña desde su propio campo.
document.querySelectorAll('.password-toggle').forEach(boton => {
    boton.addEventListener('click', () => {
        const campo = boton.parentElement.querySelector('input');
        const mostrar = campo.type === 'password';
        campo.type = mostrar ? 'text' : 'password';
        const etiqueta = mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña';
        boton.dataset.visible = String(mostrar);
        boton.setAttribute('aria-pressed', String(mostrar));
        boton.setAttribute('aria-label', etiqueta);
        boton.title = etiqueta;
    });
});

dialogoConfirmacionCuidado.querySelector('.care-dialog-cancel').addEventListener('click', () => dialogoConfirmacionCuidado.close('cancel'));
dialogoConfirmacionCuidado.querySelector('.care-dialog-confirm').addEventListener('click', () => dialogoConfirmacionCuidado.close('confirm'));
dialogoConfirmacionCuidado.addEventListener('cancel', event => {
    event.preventDefault();
    dialogoConfirmacionCuidado.close('cancel');
});
dialogoConfirmacionCuidado.addEventListener('click', event => {
    if (event.target === dialogoConfirmacionCuidado) dialogoConfirmacionCuidado.close('cancel');
});

function describirErrorPocketBase(error, accion) {
    const respuesta = error?.response;
    const estado = respuesta?.status;
    const datos = respuesta?.data || {};
    const erroresCampos = datos?.data && typeof datos.data === 'object'
        ? datos.data
        : datos;
    const detalles = Object.entries(erroresCampos || {})
        .filter(([, valor]) => valor && typeof valor === 'object' && valor.message)
        .map(([campo, valor]) => `${campo}: ${valor.message}`);

    if (detalles.length) {
        return `No se pudo ${accion}:\n${detalles.join('\n')}`;
    }

    if (respuesta && (respuesta.message || estado)) {
        const mensaje = respuesta.message || error?.message || 'El servidor rechazó la solicitud.';
        return `No se pudo ${accion} (HTTP ${estado || '?'}): ${mensaje}`;
    }

    return `No llegó respuesta de PocketBase (${POCKETBASE_URL}). Comprueba que el servidor esté disponible en ${POCKETBASE_URL}/api/health.`;
}

function configurarNavegacionMovil() {
    const contenedor = document.querySelector('.nav-container');
    const boton = document.getElementById('mobile-menu-toggle');
    if (!contenedor || !boton || boton.dataset.inicializado === 'true') return;
    boton.dataset.inicializado = 'true';

    boton.addEventListener('click', () => {
        const abierto = contenedor.classList.toggle('mobile-menu-open');
        boton.setAttribute('aria-expanded', String(abierto));
        boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    });
    botonesPestana.forEach(btn => btn.addEventListener('click', () => {
        cambiarPestana(btn.dataset.tab);
        contenedor.classList.remove('mobile-menu-open');
        boton.setAttribute('aria-expanded', 'false');
        boton.setAttribute('aria-label', 'Abrir menú');
    }));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            contenedor.classList.remove('mobile-menu-open');
            boton.setAttribute('aria-expanded', 'false');
            boton.setAttribute('aria-label', 'Abrir menú');
        }
    });
}

// Botones para alternar entre el inicio de sesión y el registro.
botonMostrarRegistro.addEventListener('click', () => {
    document.getElementById('register-language').value = window.SuculentaI18n?.obtenerIdioma() || 'es';
    pantallaInicioSesion.classList.add('hidden');
    pantallaRegistro.classList.remove('hidden');
});

botonMostrarInicioSesion.addEventListener('click', () => {
    pantallaRegistro.classList.add('hidden');
    pantallaInicioSesion.classList.remove('hidden');
});

formularioRegistro.addEventListener('submit', async (e) => {
    e.preventDefault();

    const usuario = document.getElementById('register-username').value.trim();
    const password = document.getElementById('register-password').value;
    const passwordConfirm = document.getElementById('register-password-confirm').value;
    const idiomaCuenta = ['es', 'en', 'fr', 'it', 'eo', 'ia'].includes(document.getElementById('register-language').value)
        ? document.getElementById('register-language').value : 'es';

    if (!usuario) {
        mostrarMensaje('register-message', 'Ingresa un usuario', true);
        return;
    }

    if (password.length < 8) {
        mostrarMensaje('register-message', 'La contraseña debe tener al menos 8 caracteres', true);
        return;
    }

    if (password !== passwordConfirm) {
        mostrarMensaje('register-message', 'Las contraseñas no coinciden', true);
        return;
    }

    try {

        await pb.collection("users").create({
            email: `${usuario}@suculenta.local`,
            password: password,
            passwordConfirm: passwordConfirm,
            usuario: usuario,
            idioma: idiomaCuenta
        });

        mostrarMensaje(
            'register-message',
            'Cuenta creada correctamente.'
        );

        formularioRegistro.reset();
        window.SuculentaI18n?.establecerIdioma(idiomaCuenta);

        setTimeout(() => {
            pantallaRegistro.classList.add('hidden');
            pantallaInicioSesion.classList.remove('hidden');
        }, 1000);

    } catch (error) {
        console.error('Error al crear la cuenta en PocketBase:', error);
        alert(describirErrorPocketBase(error, 'crear la cuenta'));

    }
});

document.getElementById('use-local-mode').addEventListener('click', async () => {
    const nombre = document.getElementById('login-username').value.trim() || localStorage.getItem(CLAVE_PERFIL_LOCAL) || 'Local';
    localStorage.setItem(CLAVE_PERFIL_LOCAL, nombre);
    modoLocalActivo = true;
    localStorage.setItem(CLAVE_MODO_LOCAL, 'true');
    usuarioActual = { id: `local-${nombre.toLocaleLowerCase().replace(/[^a-z0-9_-]/g, '-')}`, usuario: nombre };
    mostrarNombreUsuario(nombre, true);
    pantallaInicioSesion.classList.add('hidden');
    await cargarPlantas();
    renderizarVistasPrincipales();
});

formularioInicioSesion.addEventListener('submit', async (e) => {
    e.preventDefault();

    const usuario = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    if (!usuario || !password) {
        mostrarMensaje('login-message', 'Completa todos los campos', true);
        return;
    }

    try {

        const authData = await pb.collection("users").authWithPassword(
            `${usuario}@suculenta.local`,
            password
        );

        usuarioActual = authData.record;
        aplicarIdiomaPreferido(usuarioActual);
        modoLocalActivo = false;
        localStorage.removeItem(CLAVE_MODO_LOCAL);
        migrarColaPerfilLocal(usuarioActual);

        mostrarNombreUsuario(usuarioActual.usuario);

        pantallaInicioSesion.classList.add("hidden");

        formularioInicioSesion.reset();

        await cargarPlantas();
        await procesarColaOffline();

        renderizarVistasPrincipales();

    } catch (error) {

        console.error(error);

        const mensaje = error?.response?.status === 400
            ? 'Usuario o contraseña incorrectos. Si tu cuenta estaba en otro servidor, crea una cuenta en este.'
            : describirErrorPocketBase(error, 'iniciar sesión');
        mostrarMensaje('login-message', mensaje, true);

    }
});

botonCerrarSesion.addEventListener('click', async () => {

    localStorage.setItem(claveLocal('suculenta-recordatorios-activos'), 'false');
    cancelarRecordatoriosAndroid();
    await sincronizarSuscripcionPush().catch(error => console.warn('No se pudo retirar la suscripción push al cerrar sesión.', error));

    pb.authStore.clear();

    usuarioActual = null;
    modoLocalActivo = false;
    localStorage.removeItem(CLAVE_MODO_LOCAL);
    plantas = [];

    formularioInicioSesion.reset();
    formularioRegistro.reset();

    pantallaInicioSesion.classList.remove('hidden');

    textoUsuario.textContent = 'Usuario';

});

async function cargarPlantas() {
    if (modoLocalActivo && usuarioActual) {
        plantas = leerCacheLocal('suculenta-plantas-cache');
        registrosCuidado = leerCacheLocal('suculenta-cuidados-cache');
        diarioNube = leerCacheLocal('suculenta-diario-cache');
        medicionesAmbiente = leerCacheLocal('suculenta-ambiente-cache');
        esquejes = leerCacheLocal('suculenta-esquejes-cache');
        registrosSalud = leerCacheLocal('suculenta-salud-cache');
        mezclarCuidadosPendientes(); mezclarDiariosPendientes();
        cargaPlantasExitosa = true;
        return;
    }

    if (!usuarioActual) {
        plantas = [];
        cargaPlantasExitosa = false;
        return;
    }

    try {

        const registros = await pb.collection("plantas").getFullList({
            sort: "created",
            filter: `user="${usuarioActual.id}"`
        });

        plantas = registros.map(planta => normalizarPlanta({
            id: planta.id,
            nombre: planta.nombre,
            nombrecientifico: planta.nombrecientifico,
            imagen: planta.imagen
                ? pb.files.getURL(planta, planta.imagen)
                : IMAGEN_PREDETERMINADA,
            fotosgaleria: planta.fotosgaleria
                ? planta.fotosgaleria.map(f =>
                    pb.files.getURL(planta, f)
                )
                : [],
            fotosgaleriafechas: planta.fotosgaleriafechas || [],
            frecuenciariego: Number(planta.frecuenciariego),
            frecuenciafertilizante: planta.frecuenciafertilizante,
            frecuenciafertilizanteliquido: planta.frecuenciafertilizanteliquido,
            nivelsol: planta.nivelsol,
            ubicacion: planta.ubicacion || '',
            notas: planta.notas || '',
            avisoriego: planta.avisoriego,
            avisoabono: planta.avisoabono,
            horaaviso: planta.horaaviso || '',
            updated: planta.updated,
            fechaultimoriego: planta.fechaultimoriego,
            fechaultimafertilizacion: planta.fechaultimafertilizacion,
            fechaultimafertilizacionliquida: planta.fechaultimafertilizacionliquida,
            fechacreacion: planta.created
        }));
        cargaPlantasExitosa = true;
        localStorage.setItem(claveLocal('suculenta-plantas-cache'), JSON.stringify(plantas));
        await cargarRegistrosSincronizados();

    }
    catch(error){

        console.error(error);
        try { plantas = JSON.parse(localStorage.getItem(claveLocal('suculenta-plantas-cache')) || '[]'); }
        catch (cacheError) { plantas = []; }
        try { registrosCuidado = JSON.parse(localStorage.getItem(claveLocal('suculenta-cuidados-cache')) || '[]'); }
        catch (cacheError) { registrosCuidado = []; }
        mezclarCuidadosPendientes();
        try { diarioNube = JSON.parse(localStorage.getItem(claveLocal('suculenta-diario-cache')) || '[]'); }
        catch (cacheError) { diarioNube = []; }
        mezclarDiariosPendientes();
        cargaPlantasExitosa = false;

    }

}

async function cargarRegistrosSincronizados() {
    if (!usuarioActual) return;
    try {
        registrosCuidado = await pb.collection('cuidados').getFullList({ sort: '-fecha', filter: `user="${usuarioActual.id}"` });
        mezclarCuidadosPendientes();
        localStorage.setItem(claveLocal('suculenta-cuidados-cache'), JSON.stringify(registrosCuidado));
    } catch (error) {
        try { registrosCuidado = JSON.parse(localStorage.getItem(claveLocal('suculenta-cuidados-cache')) || '[]'); }
        catch (cacheError) { registrosCuidado = []; }
        mezclarCuidadosPendientes();
    }
    try {
        medicionesAmbiente = await pb.collection('mediciones_ambiente').getFullList({ sort: '-fecha', filter: `user="${usuarioActual.id}"` });
        await migrarAmbienteLocalAntiguo();
        medicionesAmbiente = await pb.collection('mediciones_ambiente').getFullList({ sort: '-fecha', filter: `user="${usuarioActual.id}"` });
        const ultimaPorPlanta = {};
        medicionesAmbiente.forEach(m => { if (!ultimaPorPlanta[m.planta]) ultimaPorPlanta[m.planta] = { temperature: m.temperatura ?? null, humidity: m.humedad ?? null, date: fechaAString(new Date(m.fecha)) }; });
        const local = leerRegistrosLocales('suculenta-ambiente');
        Object.assign(local, ultimaPorPlanta);
        leerColaOffline().filter(op => op.tipo === 'ambiente').forEach(op => {
            const anterior = local[op.plantaId];
            if (!anterior || new Date(op.fecha) >= new Date(anterior.date || 0)) local[op.plantaId] = { temperature: op.temperatura, humidity: op.humedad, date: fechaAString(new Date(op.fecha)) };
        });
        guardarRegistrosLocales('suculenta-ambiente', local);
        localStorage.setItem(claveLocal('suculenta-ambiente-cache'), JSON.stringify(medicionesAmbiente));
    } catch (error) {
        try { medicionesAmbiente = JSON.parse(localStorage.getItem(claveLocal('suculenta-ambiente-cache')) || '[]'); }
        catch (cacheError) { medicionesAmbiente = []; }
    }
    try {
        diarioNube = await pb.collection('diario').getFullList({ sort: '-fecha', filter: `user="${usuarioActual.id}"` });
        await migrarDiarioLocalAntiguo();
        mezclarDiariosPendientes();
        localStorage.setItem(claveLocal('suculenta-diario-cache'), JSON.stringify(diarioNube));
    } catch (error) {
        try { diarioNube = JSON.parse(localStorage.getItem(claveLocal('suculenta-diario-cache')) || '[]'); }
        catch (cacheError) { diarioNube = []; }
        const diarioLocal = leerRegistrosLocales('suculenta-diario');
        Object.entries(diarioLocal).forEach(([plantaId, entries]) => (entries || []).forEach((entry, index) => {
            if (!diarioNube.some(item => item.planta === plantaId && item.fecha === entry.date && item.texto === entry.text)) {
                diarioNube.push({ id: `legacy-${plantaId}-${index}`, planta: plantaId, fecha: entry.date, texto: entry.text, fotoData: entry.photo, pending: false });
            }
        }));
        mezclarDiariosPendientes();
    }
    try { esquejes = await pb.collection('esquejes').getFullList({ sort: '-fecha_inicio', filter: `user="${usuarioActual.id}"` }); }
    catch (error) { try { esquejes = JSON.parse(localStorage.getItem(claveLocal('suculenta-esquejes-cache')) || '[]'); } catch { esquejes = []; } }
    try { registrosSalud = await pb.collection('incidentes_salud').getFullList({ sort: '-fecha_detectado', filter: `user="${usuarioActual.id}"` }); }
    catch (error) { try { registrosSalud = JSON.parse(localStorage.getItem(claveLocal('suculenta-salud-cache')) || '[]'); } catch { registrosSalud = []; } }
    localStorage.setItem(claveLocal('suculenta-esquejes-cache'), JSON.stringify(esquejes));
    localStorage.setItem(claveLocal('suculenta-salud-cache'), JSON.stringify(registrosSalud));
}

async function migrarAmbienteLocalAntiguo() {
    const marker = claveLocal('suculenta-ambiente-migrado');
    if (localStorage.getItem(marker) === 'true') return;
    const local = leerRegistrosLocales('suculenta-ambiente');
    for (const [plantaId, medicion] of Object.entries(local)) {
        if (!plantas.some(planta => planta.id === plantaId)) continue;
        if (leerColaOffline().some(op => op.tipo === 'ambiente' && op.plantaId === plantaId)) continue;
        const registro = { user: usuarioActual.id, planta: plantaId, fecha: medicion.date ? new Date(medicion.date).toISOString() : new Date().toISOString() };
        if (medicion.temperature !== null && medicion.temperature !== undefined) registro.temperatura = Number(medicion.temperature);
        if (medicion.humidity !== null && medicion.humidity !== undefined) registro.humedad = Number(medicion.humidity);
        try { medicionesAmbiente.push(await pb.collection('mediciones_ambiente').create(registro)); }
        catch (error) { console.warn('Las mediciones locales aún no se migraron.', error); return; }
    }
    localStorage.setItem(marker, 'true');
}

function mezclarDiariosPendientes() {
    const pendientes = leerColaOffline().filter(op => op.tipo === 'diario-crear');
    pendientes.forEach(op => {
        const existe = diarioNube.some(entry => entry.pending && entry.planta === op.plantaId && entry.fecha === op.fecha && entry.texto === op.texto);
        if (!existe) diarioNube.push({ id: `local-${op.queuedAt || op.fecha}`, planta: op.plantaId, fecha: op.fecha, texto: op.texto, fotoData: op.foto, pending: true });
    });
}

function mezclarCuidadosPendientes() {
    leerColaOffline().filter(op => op.tipo === 'cuidado').forEach(op => {
        const existe = registrosCuidado.some(item => item.pending && item.planta === op.plantaId && item.fecha === op.fecha && item.tipo === op.tipoCuidado);
        if (!existe) registrosCuidado.push({ id: `local-${op.queuedAt || op.fecha}-${op.tipoCuidado}`, planta: op.plantaId, fecha: op.fecha, tipo: op.tipoCuidado, nota: op.nota || '', grupoDeshacer: op.grupoDeshacer, pending: true });
    });
}

// Lee el dato interno que permite restaurar la fecha anterior sin mostrarlo en el historial.
function leerMetadatosDeshacerCuidado(registro) {
    if (typeof registro?.nota !== 'string' || !registro.nota.startsWith(PREFIJO_METADATOS_DESHACER_CUIDADO)) return null;
    try { return JSON.parse(registro.nota.slice(PREFIJO_METADATOS_DESHACER_CUIDADO.length)); }
    catch { return null; }
}

// Crea metadatos privados dentro del campo de nota que ya existe en la colección cuidados.
function crearNotaDeshacerCuidado(grupo, tipo, fechaAnterior) {
    return `${PREFIJO_METADATOS_DESHACER_CUIDADO}${JSON.stringify({ grupo, fechaAnterior: fechaAnterior || null })}`;
}

// Deshace el último grupo de cuidados registrado para una planta.
async function deshacerUltimoCuidado(plantaId) {
    const planta = plantas.find(item => item.id === plantaId);
    if (!planta) return;

    const historico = registrosCuidado
        .filter(registro => registro.planta === plantaId || registro.plantaId === plantaId)
        .sort((a, b) => new Date(b.created || b.fecha || 0) - new Date(a.created || a.fecha || 0));
    const ultimo = historico[0];
    if (!ultimo) return;

    const metadatosUltimo = leerMetadatosDeshacerCuidado(ultimo);
    const registrosADeshacer = metadatosUltimo?.grupo
        ? historico.filter(registro => leerMetadatosDeshacerCuidado(registro)?.grupo === metadatosUltimo.grupo)
        : historico.filter(registro => registro.fecha === ultimo.fecha);
    if (!registrosADeshacer.length) return;

    const fechaTexto = formatearFechaGuardada(ultimo.fecha);
    if (!await confirmarAccionCuidado('Deshacer cuidado', `¿Deshacer el último cuidado de “${planta.nombre}” registrado el ${fechaTexto}?`)) return;

    const camposPorTipo = {
        riego: 'fechaultimoriego',
        fertilizacion: 'fechaultimafertilizacion',
        fertilizacion_liquida: 'fechaultimafertilizacionliquida'
    };
    const restaurar = {};
    const anteriores = {};
    for (const registro of registrosADeshacer) {
        const campo = camposPorTipo[registro.tipo];
        if (!campo) continue;
        const meta = leerMetadatosDeshacerCuidado(registro);
        let fechaAnterior = meta?.fechaAnterior;
        if (!meta) {
            const instanteRegistro = new Date(registro.created || registro.fecha);
            const anterior = historico.find(item => item.tipo === registro.tipo && new Date(item.created || item.fecha) < instanteRegistro);
            fechaAnterior = anterior?.fecha || planta.created || planta.fechacreacion || null;
        }
        restaurar[campo] = fechaAnterior || null;
        anteriores[campo] = planta[campo] || null;
    }
    if (!Object.keys(restaurar).length) return;

    const cola = leerColaOffline();
    const todasPendientes = registrosADeshacer.every(registro => registro.pending);
    if (todasPendientes) {
        const grupos = new Set(registrosADeshacer.map(registro => leerMetadatosDeshacerCuidado(registro)?.grupo).filter(Boolean));
        const tipos = new Set(registrosADeshacer.map(registro => registro.tipo));
        guardarRegistrosLocales('suculenta-cola-offline', cola.filter(op => !(op.tipo === 'cuidado' && op.plantaId === plantaId && (grupos.has(op.grupoDeshacer) || (!op.grupoDeshacer && tipos.has(op.tipoCuidado) && op.fecha === ultimo.fecha)))));
        actualizarEstadoSincronizacion();
        registrosCuidado = registrosCuidado.filter(registro => !registrosADeshacer.includes(registro));
        Object.assign(planta, restaurar);
        localStorage.setItem(claveLocal('suculenta-cuidados-cache'), JSON.stringify(registrosCuidado));
        localStorage.setItem(claveLocal('suculenta-plantas-cache'), JSON.stringify(plantas));
        renderizarVistasPrincipales();
        return;
    }

    if (modoLocalActivo || !navigator.onLine) {
        alert('Este cuidado ya está sincronizado y necesitas conexión para deshacerlo.');
        return;
    }

    try {
        await pb.collection('plantas').update(plantaId, restaurar);
        try {
            for (const registro of registrosADeshacer) {
                if (!registro.pending && !String(registro.id).startsWith('local-')) {
                    await pb.collection('cuidados').delete(registro.id);
                }
            }
        } catch (error) {
            await pb.collection('plantas').update(plantaId, anteriores);
            throw error;
        }
        if (registrosADeshacer.some(registro => registro.pending)) {
            const grupos = new Set(registrosADeshacer.map(registro => leerMetadatosDeshacerCuidado(registro)?.grupo).filter(Boolean));
            const tipos = new Set(registrosADeshacer.map(registro => registro.tipo));
            guardarRegistrosLocales('suculenta-cola-offline', cola.filter(op => !(op.tipo === 'cuidado' && op.plantaId === plantaId && (grupos.has(op.grupoDeshacer) || (!op.grupoDeshacer && tipos.has(op.tipoCuidado) && op.fecha === ultimo.fecha)))));
            actualizarEstadoSincronizacion();
        }
        Object.assign(planta, restaurar);
        registrosCuidado = registrosCuidado.filter(registro => !registrosADeshacer.includes(registro));
        localStorage.setItem(claveLocal('suculenta-cuidados-cache'), JSON.stringify(registrosCuidado));
        renderizarVistasPrincipales();
    } catch (error) {
        console.error('No se pudo deshacer el último cuidado.', error);
        alert('No se pudo deshacer el cuidado. Comprueba la conexión e inténtalo de nuevo.');
    }
}

async function migrarDiarioLocalAntiguo() {
    const marker = claveLocal('suculenta-diario-migrado');
    if (localStorage.getItem(marker) === 'true' || !cargaPlantasExitosa) return;
    const local = leerRegistrosLocales('suculenta-diario');
    const legacyEntries = Object.entries(local).flatMap(([plantaId, entries]) => (entries || []).map(entry => ({ plantaId, ...entry })));
    if (!legacyEntries.length) { localStorage.setItem(marker, 'true'); return; }
    try {
        const migradas = new Set(JSON.parse(localStorage.getItem(claveLocal('suculenta-diario-entradas-migradas')) || '[]'));
        for (const entry of legacyEntries) {
            const llave = `${entry.plantaId}|${entry.date}|${entry.text}`;
            if (migradas.has(llave)) continue;
            const fd = new FormData();
            fd.append('user', usuarioActual.id);
            fd.append('planta', entry.plantaId);
            fd.append('fecha', new Date(entry.date || Date.now()).toISOString());
            fd.append('texto', entry.text || '');
            if (entry.photo?.startsWith('data:')) fd.append('foto', archivoDesdeDataURL(entry.photo, 'diario.jpg'));
            await pb.collection('diario').create(fd);
            migradas.add(llave);
            localStorage.setItem(claveLocal('suculenta-diario-entradas-migradas'), JSON.stringify([...migradas]));
        }
        localStorage.setItem(marker, 'true');
        diarioNube = await pb.collection('diario').getFullList({ sort: '-fecha', filter: `user="${usuarioActual.id}"` });
    } catch (error) { console.warn('El diario anterior aún no se pudo migrar.', error); }
}

// Funciones auxiliares compartidas para fechas, HTML, imágenes y datos.
function pad(numero) {
    return numero.toString().padStart(2, '0');
}

function fechaAString(fecha) {
    return `${fecha.getFullYear()}-${pad(fecha.getMonth() + 1)}-${pad(fecha.getDate())}`;
}

// Escapa texto antes de insertarlo con innerHTML para evitar interpretarlo como HTML.
function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    }[caracter]));
}

// Convierte una fecha guardada al formato AAAA-MM-DD.
function formatearFechaGuardada(valor) {
    if (!valor) return 'Sin registro';
    const fecha = new Date(valor);
    if (isNaN(fecha.getTime())) return 'Sin registro';
    return fechaAString(fecha);
}

// Unifica la galería cuando llega como jsonb o como texto JSON.
function normalizarFotosGaleria(valor) {
    if (Array.isArray(valor)) {
        return valor.filter(Boolean);
    }

    if (typeof valor === 'string' && valor.trim()) {
        try {
            const fotos = JSON.parse(valor);
            return Array.isArray(fotos) ? fotos.filter(Boolean) : [];
        } catch (error) {
            return [];
        }
    }

    return [];
}

// Devuelve las fotos de la galería o, si no hay, la imagen principal.
function obtenerFotosPlanta(planta) {
    const fotos = normalizarFotosGaleria(planta.fotosgaleria);
    if (fotos.length > 0) return fotos;
    return [planta.imagen || IMAGEN_PREDETERMINADA];
}

function obtenerNivelSol(valor) {
    return NIVELES_SOL[valor] ? valor : NIVEL_SOL_PREDETERMINADO;
}

function obtenerInfoSol(valor) {
    return NIVELES_SOL[obtenerNivelSol(valor)];
}

function obtenerNivelSolFormulario() {
    const seleccionado = document.querySelector('input[name="sunlight-level"]:checked');
    return obtenerNivelSol(seleccionado?.value);
}

function seleccionarNivelSolFormulario(valor) {
    const nivel = obtenerNivelSol(valor);
    const opcion = document.querySelector(`input[name="sunlight-level"][value="${nivel}"]`);
    if (opcion) opcion.checked = true;
}

// Genera el mosaico de imágenes que comparten las tarjetas y la galería.
function crearMosaicoFotos(planta, altTexto, limite = 4, opciones = {}) {
    const fotos = obtenerFotosPlanta(planta).slice(0, limite);
    const claseCantidad = `count-${Math.min(fotos.length, limite)}`;
    const puedeEliminar = opciones.eliminable && normalizarFotosGaleria(planta.fotosgaleria).length > 0;
    return `
        <div class="photo-mosaic ${claseCantidad}">
            ${fotos.map((foto, index) => `
                <div class="photo-tile">
                    <img src="${foto}" data-url-original="${foto}" alt="${altTexto}${index > 0 ? ` ${index + 1}` : ''}" onerror="manejarErrorImagen(this)">
                    ${puedeEliminar ? `<button class="gallery-delete-photo" data-indice-planta="${opciones.indicePlanta}" data-indice-foto="${index}" type="button" aria-label="Eliminar foto">Eliminar</button>` : ''}
                </div>
            `).join('')}
        </div>
    `;
}

// Interpreta una fecha AAAA-MM-DD en hora local para evitar cambios de día por zona horaria.
function parsearFechaYMD(valor) {
    const [anio, mes, dia] = valor.split('-').map(Number);
    return new Date(anio, mes - 1, dia);
}

// Normaliza datos antiguos y nuevos para que el resto del código use una sola estructura.
function normalizarPlanta(planta) {
    planta.nombrecientifico = planta.nombrecientifico || '';
    planta.notas = typeof planta.notas === 'string' ? planta.notas : '';
    planta.ubicacion = planta.ubicacion || '';
    const avisosConfigurados = Boolean(planta.horaaviso);
    planta.avisoriego = !avisosConfigurados || (planta.avisoriego !== false && planta.avisoriego !== 'false');
    planta.avisoabono = !avisosConfigurados || (planta.avisoabono !== false && planta.avisoabono !== 'false');
    planta.horaaviso = planta.horaaviso || '09:00';
    planta.fotosgaleria = normalizarFotosGaleria(planta.fotosgaleria);
    planta.fotosgaleriafechas = normalizarFechasGaleria(planta.fotosgaleriafechas, planta.fotosgaleria.length);
    planta.nivelsol = obtenerNivelSol(planta.nivelsol || planta.nivelSol);

    // Convierte la frecuencia del fertilizante a un número.
    planta.frecuenciafertilizante = Number(planta.frecuenciafertilizante);
    planta.frecuenciafertilizanteliquido = Number(planta.frecuenciafertilizanteliquido);

    // Si el valor no es válido, guarda un valor nulo.
    if (
        isNaN(planta.frecuenciafertilizante) ||
        planta.frecuenciafertilizante <= 0
    ) {
        planta.frecuenciafertilizante = null;
        planta.fechaultimafertilizacion = null;
    }

    if (
        isNaN(planta.frecuenciafertilizanteliquido) ||
        planta.frecuenciafertilizanteliquido <= 0
    ) {
        planta.frecuenciafertilizanteliquido = null;
        planta.fechaultimafertilizacionliquida = null;
    }

    // Mantiene la compatibilidad con los datos anteriores.
    if (
    planta.frecuenciaRiego !== undefined &&
    planta.frecuenciariego === undefined
) {
    planta.frecuenciariego = planta.frecuenciaRiego;
}

    if (
        planta.frecuenciaFertilizante !== undefined &&
        planta.frecuenciafertilizante === undefined
    ) {
        planta.frecuenciafertilizante =
            planta.frecuenciaFertilizante;
    }

    if (
        planta.fechaUltimoRiego &&
        !planta.fechaultimoriego
    ) {
        planta.fechaultimoriego =
            planta.fechaUltimoRiego;
    }

    if (
        planta.fechaUltimaFertilizacion &&
        !planta.fechaultimafertilizacion
    ) {
        planta.fechaultimafertilizacion =
            planta.fechaUltimaFertilizacion;
    }

    if (
        planta.fechaUltimaFertilizacionLiquida &&
        !planta.fechaultimafertilizacionliquida
    ) {
        planta.fechaultimafertilizacionliquida =
            planta.fechaUltimaFertilizacionLiquida;
    }

    if (planta.fechaultimorriego && !planta.fechaultimoriego) {
        planta.fechaultimoriego = planta.fechaultimorriego;
        delete planta.fechaultimorriego;
    }

    if (!planta.fechaultimoriego) {
        planta.fechaultimoriego =
            planta.fechacreacion ||
            new Date().toISOString();
    }

    // Crea la fecha únicamente si la planta tiene fertilizante.
    if (
        planta.frecuenciafertilizante !== null &&
        !planta.fechaultimafertilizacion
    ) {
        planta.fechaultimafertilizacion =
            planta.fechacreacion ||
            new Date().toISOString();
    }

    if (
        planta.frecuenciafertilizanteliquido !== null &&
        !planta.fechaultimafertilizacionliquida
    ) {
        planta.fechaultimafertilizacionliquida =
            planta.fechacreacion ||
            new Date().toISOString();
    }

    return planta;
}

// Las fechas se guardan por índice para conservar la relación con el orden de PocketBase.
function normalizarFechasGaleria(valor, cantidadFotos) {
    let fechas = valor;
    if (typeof fechas === 'string') {
        try { fechas = JSON.parse(fechas); } catch { fechas = []; }
    }
    if (!Array.isArray(fechas)) fechas = [];
    return Array.from({ length: cantidadFotos }, (_, indice) => {
        const fecha = String(fechas[indice] || '').slice(0, 10);
        return /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha : '';
    });
}

function cargarConfiguracion() {
    const guardado = localStorage.getItem(CLAVE_CONFIGURACION);
    if (guardado) {
        try {
            configuracion = { ...configuracion, ...JSON.parse(guardado) };
        } catch (error) {
            console.error('Error al cargar configuraciones:', error);
        }
    }
}

function guardarConfiguracion() {
    localStorage.setItem(CLAVE_CONFIGURACION, JSON.stringify(configuracion));
}

function abrirDBFondos() {
    // Abre la base local que almacena las fotos de fondo seleccionadas.
    return new Promise((resolve, reject) => {
        const solicitud = indexedDB.open(DB_FONDOS, 1);
        solicitud.onupgradeneeded = () => solicitud.result.createObjectStore(STORE_FONDOS);
        solicitud.onsuccess = () => resolve(solicitud.result);
        solicitud.onerror = () => reject(solicitud.error);
    });
}

async function guardarFondos(files) {
    // Reemplaza el conjunto de fondos guardados por las imágenes elegidas.
    const db = await abrirDBFondos();
    const tx = db.transaction(STORE_FONDOS, 'readwrite');
    const store = tx.objectStore(STORE_FONDOS);
    store.clear();
    for (let i = 0; i < files.length; i++) store.put(files[i], `fondo-${i}`);
    await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); });
    db.close();
    configuracion.wallpaperCount = files.length;
    guardarConfiguracion();
    if (botonBorrarFondos) botonBorrarFondos.disabled = files.length === 0;
}

async function aplicarFondosGuardados() {
    // Recupera los fondos del dispositivo y comienza a alternarlos.
    if (!('indexedDB' in window)) return;
    try {
        const db = await abrirDBFondos();
        const tx = db.transaction(STORE_FONDOS, 'readonly');
        const store = tx.objectStore(STORE_FONDOS);
        const imagenes = await new Promise((resolve, reject) => {
            const req = store.getAll();
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
        db.close();
        const fondos = imagenes.filter(Boolean);
        configuracion.wallpaperCount = fondos.length;
        guardarConfiguracion();
        if (botonBorrarFondos) botonBorrarFondos.disabled = fondos.length === 0;
        iniciarRotacionFondos(fondos);
    } catch (error) { console.warn('No se pudieron cargar las fotos de fondo.', error); }
}

let urlsFondos = [];
let indiceFondo = 0;
function iniciarRotacionFondos(imagenes) {
    // Crea direcciones temporales para las imágenes y las cambia cada diez segundos.
    urlsFondos.forEach(URL.revokeObjectURL);
    urlsFondos = imagenes.map(URL.createObjectURL);
    indiceFondo = 0;
    document.body.classList.toggle('has-wallpaper', urlsFondos.length > 0);
    const mostrar = () => {
        if (!urlsFondos.length) return;
        document.body.style.setProperty('--wallpaper-image', `url("${urlsFondos[indiceFondo]}")`);
        indiceFondo = (indiceFondo + 1) % urlsFondos.length;
    };
    mostrar();
    clearInterval(window.wallpaperRotationTimer);
    if (urlsFondos.length > 1) window.wallpaperRotationTimer = setInterval(mostrar, 10000);
}

function iniciarNieve() {
    // Dibuja copos ligeros en diciembre; el lienzo no bloquea la interacción.
    if (new Date().getMonth() !== 11) return;
    const canvas = document.getElementById('snow-canvas');
    const ctx = canvas.getContext('2d');
    const copos = [];
    let ancho = 0, alto = 0, frame;
    const ajustar = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        ancho = window.innerWidth; alto = window.innerHeight;
        canvas.width = ancho * ratio; canvas.height = alto * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        const cantidad = Math.min(100, Math.max(24, Math.round(ancho * alto / 14000)));
        while (copos.length < cantidad) copos.push({ x: Math.random() * ancho, y: Math.random() * alto, r: 1 + Math.random() * 2.7, v: 0.5 + Math.random() * 1.3, d: (Math.random() - 0.5) * 0.55 });
        copos.length = cantidad;
    };
    const dibujar = () => {
        ctx.clearRect(0, 0, ancho, alto); ctx.fillStyle = 'rgba(255,255,255,.78)';
        for (const c of copos) {
            ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
            c.y += c.v; c.x += c.d + Math.sin(c.y / 45) * 0.25;
            if (c.y > alto + 4) { c.y = -4; c.x = Math.random() * ancho; }
            if (c.x < -4) c.x = ancho + 4; else if (c.x > ancho + 4) c.x = -4;
        }
        frame = requestAnimationFrame(dibujar);
    };
    ajustar(); window.addEventListener('resize', ajustar); dibujar();
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(frame); else dibujar(); });
}

// Calcula si el texto sobre el color principal debe ser claro u oscuro.
function obtenerColorContraste(hexColor) {
    const hex = hexColor.replace('#', '');
    const rojo = parseInt(hex.slice(0, 2), 16);
    const verde = parseInt(hex.slice(2, 4), 16);
    const azul = parseInt(hex.slice(4, 6), 16);
    const brillo = (rojo * 299 + verde * 587 + azul * 114) / 1000;
    return brillo > 150 ? '#0f172a' : '#ffffff';
}

// Aplica el color elegido a variables CSS usadas por botones y acentos.
function aplicarColorPersonalizado(color) {
    const contraste = obtenerColorContraste(color);
    document.documentElement.style.setProperty('--accent', color);
    document.documentElement.style.setProperty('--accent-light', color);
    document.documentElement.style.setProperty('--accent-contrast', contraste);
    document.body.style.setProperty('--accent', color);
    document.body.style.setProperty('--accent-light', color);
    document.body.style.setProperty('--accent-contrast', contraste);
}

// Sincroniza el estado de tema con el body y los controles visuales.
function aplicarTema() {
    document.body.classList.toggle('dark-mode', configuracion.theme === 'dark');
    interruptorTema.checked = configuracion.theme === 'dark';
    selectorColor.value = configuracion.customColor;
    aplicarColorPersonalizado(configuracion.customColor);
}

// Cambia entre el tema claro y el oscuro, y guarda la elección.
function cambiarTema() {
    configuracion.theme = configuracion.theme === 'light' ? 'dark' : 'light';
    aplicarTema();
    guardarConfiguracion();
}

// Guarda el nuevo color principal elegido por el usuario.
function cambiarColorPersonalizado(color) {
    configuracion.customColor = color;
    aplicarColorPersonalizado(color);
    guardarConfiguracion();
}

// Convierte un archivo seleccionado en una dirección de datos Base64.
// Se usa para la vista previa inmediata del formulario; las fotos finales
// se guardan en el almacenamiento de archivos de la aplicación.
function archivoABase64(archivo) {
    return new Promise((resolve, reject) => {
        const lector = new FileReader();
        lector.onload = () => resolve(lector.result);
        lector.onerror = () => reject(new Error('No se pudo leer el archivo.'));
        lector.readAsDataURL(archivo);
    });
}


async function descargarImagenPocketBase(url) {
    const esNativo = window.Capacitor?.isNativePlatform?.() === true;
    const http = window.Capacitor?.Plugins?.CapacitorHttp || window.CapacitorHttp;

    if (esNativo && http?.get) {
        const respuesta = await http.get({
            url,
            headers: cabecerasAccesoTunel(),
            responseType: 'blob',
            connectTimeout: 15000,
            readTimeout: 20000
        });
        if (respuesta.status < 200 || respuesta.status >= 300) {
            throw new Error(`PocketBase respondió HTTP ${respuesta.status}.`);
        }
        const base64 = String(respuesta.data || '').replace(/^data:[^,]*;base64,/i, '').replace(/\s/g, '');
        if (!base64) throw new Error('PocketBase devolvió una imagen vacía.');
        const binario = atob(base64);
        const bytes = new Uint8Array(binario.length);
        for (let indice = 0; indice < binario.length; indice += 1) bytes[indice] = binario.charCodeAt(indice);
        const tipo = respuesta.headers?.['content-type'] || respuesta.headers?.['Content-Type'] || 'image/jpeg';
        return new Blob([bytes], { type: tipo });
    }

    const fetchWeb = window.CapacitorWebFetch || window.fetch.bind(window);
    const respuesta = await fetchWeb(url, {
        headers: cabecerasAccesoTunel()
    });
    if (!respuesta.ok) throw new Error(`PocketBase respondió HTTP ${respuesta.status}.`);
    return respuesta.blob();
}

// Si falla una imagen HTTP en WebView, la descarga como datos para evitar que se corrompa.
function manejarErrorImagen(img) {
    if (!img || img.dataset.recuperandoImagen === 'true') return;
    const url = img.dataset.urlOriginal || img.currentSrc || img.src;
    img.onerror = null;
    if (url && url.startsWith(POCKETBASE_URL) && typeof fetch === 'function') {
        img.dataset.recuperandoImagen = 'true';
        descargarImagenPocketBase(url).then(blob => {
            const urlTemporal = URL.createObjectURL(blob);
            img.onload = () => {
                URL.revokeObjectURL(urlTemporal);
                img.onload = null;
            };
            img.src = urlTemporal;
            img.classList.remove('broken-image');
        }).catch(error => {
            console.warn('No se pudo cargar una imagen de PocketBase:', error);
            img.src = IMAGEN_PREDETERMINADA;
            img.classList.add('broken-image');
        });
        return;
    }
    img.src = IMAGEN_PREDETERMINADA;
    img.classList.add('broken-image');
}

// Suma la frecuencia a la última fecha registrada para calcular la siguiente.
function calcularSiguienteFecha(fechaAnterior, frecuenciaDias) {
    const fecha = new Date(fechaAnterior);
    fecha.setHours(0, 0, 0, 0);
    fecha.setDate(fecha.getDate() + frecuenciaDias);
    return fecha;
}

// Devuelve la clase CSS del estado: al día, próximo o atrasado.
function obtenerEstadoCuidado(fechaObjetivo, frecuenciaDias) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const objetivo = new Date(fechaObjetivo);
    objetivo.setHours(0, 0, 0, 0);

    const diasRestantes = Math.ceil((objetivo.getTime() - hoy.getTime()) / 86400000);
    if (diasRestantes < 0) return 'overdue';
    if (diasRestantes <= frecuenciaDias / 2) return 'soon';
    return 'ok';
}

// Genera las fechas que corresponden al mes visible en el calendario.
function obtenerDiasDelMes(anio, mes) {
    const diasEnMes = new Date(anio, mes + 1, 0).getDate();
    const dias = [];
    for (let i = 1; i <= diasEnMes; i++) {
        dias.push(new Date(anio, mes, i));
    }
    return dias;
}

// Indica si una fecha coincide con la siguiente actividad programada.
function esDiaProgramado(fecha, fechaAnterior, frecuenciaDias) {
    if (!fechaAnterior || frecuenciaDias <= 0) return false;
    const siguiente = calcularSiguienteFecha(fechaAnterior, frecuenciaDias);
    return fechaAString(siguiente) === fechaAString(fecha);
}

// Resume si un día tiene programado riego, fertilización o ambas actividades.
function usaFertilizanteSeco(planta) {
    return planta.frecuenciafertilizante !== null &&
        planta.frecuenciafertilizante !== undefined &&
        !isNaN(planta.frecuenciafertilizante);
}

function usaFertilizanteLiquido(planta) {
    return planta.frecuenciafertilizanteliquido !== null &&
        planta.frecuenciafertilizanteliquido !== undefined &&
        !isNaN(planta.frecuenciafertilizanteliquido);
}

// Resume las tareas de riego y los dos tipos de fertilización de un día.
function obtenerMarcacionesDia(fecha) {
    let tieneRiego = false;
    let tieneFertilizacionSeca = false;
    let tieneFertilizacionLiquida = false;

    plantas.forEach(planta => {
        if (esDiaProgramado(fecha, planta.fechaultimoriego, planta.frecuenciariego)) {
            tieneRiego = true;
        }
        if (
            usaFertilizanteSeco(planta) &&
            esDiaProgramado(fecha, planta.fechaultimafertilizacion, planta.frecuenciafertilizante)
        ) {
            tieneFertilizacionSeca = true;
        }
        if (
            usaFertilizanteLiquido(planta) &&
            esDiaProgramado(fecha, planta.fechaultimafertilizacionliquida, planta.frecuenciafertilizanteliquido)
        ) {
            tieneFertilizacionLiquida = true;
        }
    });

    return {
        riego: tieneRiego,
        fertilizacion: tieneFertilizacionSeca,
        fertilizacionLiquida: tieneFertilizacionLiquida
    };
}

// Lista las tareas que corresponden a una fecha para poblar el modal.
function obtenerPlantasParaFecha(fecha) {
    const tareas = [];
    plantas.forEach((planta, index) => {
        const siguienteRiego = calcularSiguienteFecha(planta.fechaultimoriego, planta.frecuenciariego);
        let siguienteFertilizacionSeca = null;
        let siguienteFertilizacionLiquida = null;

        if (usaFertilizanteSeco(planta) && planta.fechaultimafertilizacion) {
            siguienteFertilizacionSeca = calcularSiguienteFecha(
                planta.fechaultimafertilizacion,
                planta.frecuenciafertilizante
            );
        }

        if (usaFertilizanteLiquido(planta) && planta.fechaultimafertilizacionliquida) {
            siguienteFertilizacionLiquida = calcularSiguienteFecha(
                planta.fechaultimafertilizacionliquida,
                planta.frecuenciafertilizanteliquido
            );
        }

        if (fecha.getTime() >= siguienteRiego.getTime()) {
            tareas.push({ index, planta, tipo: 'riego', fecha: siguienteRiego });
        }
        if (siguienteFertilizacionSeca && fecha.getTime() >= siguienteFertilizacionSeca.getTime()) {
            tareas.push({ index, planta, tipo: 'fertilizacion', fecha: siguienteFertilizacionSeca });
        }
        if (siguienteFertilizacionLiquida && fecha.getTime() >= siguienteFertilizacionLiquida.getTime()) {
            tareas.push({ index, planta, tipo: 'fertilizacion_liquida', fecha: siguienteFertilizacionLiquida });
        }
    });
    return tareas;
}

// Resume los cuidados que vencieron o corresponden al día actual.
function renderizarResumenCuidados() {
    const resumen = document.getElementById('care-overview-content');
    if (!resumen) return;
    if (!plantas.length) {
        resumen.innerHTML = '<p class="empty-state">Añade una planta para ver sus cuidados pendientes.</p>';
        return;
    }

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const tareas = [];
    const agregarTareaSiPendiente = (planta, tipo, fechaAnterior, frecuencia) => {
        if (!fechaAnterior || !Number.isFinite(Number(frecuencia)) || Number(frecuencia) <= 0) return;
        const fecha = calcularSiguienteFecha(fechaAnterior, Number(frecuencia));
        if (!Number.isFinite(fecha.getTime()) || fecha > hoy) return;
        tareas.push({ planta: planta.nombre, tipo, fecha });
    };

    plantas.forEach(planta => {
        agregarTareaSiPendiente(planta, 'Riego', planta.fechaultimoriego, planta.frecuenciariego);
        if (usaFertilizanteSeco(planta)) {
            agregarTareaSiPendiente(planta, 'Fertilización seca', planta.fechaultimafertilizacion, planta.frecuenciafertilizante);
        }
        if (usaFertilizanteLiquido(planta)) {
            agregarTareaSiPendiente(planta, 'Fertilización líquida', planta.fechaultimafertilizacionliquida, planta.frecuenciafertilizanteliquido);
        }
    });

    const riegos = tareas.filter(tarea => tarea.tipo === 'Riego').length;
    const fertilizaciones = tareas.length - riegos;
    const locale = document.documentElement.lang || 'es';
    const formatoFecha = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
    const listaTareas = tareas
        .sort((a, b) => a.fecha - b.fecha || String(a.planta).localeCompare(String(b.planta), locale))
        .slice(0, 6);

    resumen.innerHTML = `
        <div class="care-overview-stats">
            <article class="care-overview-stat"><strong>${riegos}</strong><span>Riegos pendientes</span></article>
            <article class="care-overview-stat"><strong>${fertilizaciones}</strong><span>Fertilizaciones pendientes</span></article>
            <article class="care-overview-stat"><strong>${plantas.length}</strong><span>Plantas registradas</span></article>
        </div>
        ${listaTareas.length ? `
            <ul class="care-overview-list">
                ${listaTareas.map(tarea => `<li><span><strong data-no-translate>${escaparHTML(tarea.planta)}</strong> · ${tarea.tipo}</span><time datetime="${fechaAString(tarea.fecha)}">${formatoFecha.format(tarea.fecha)}</time></li>`).join('')}
            </ul>
            ${tareas.length > listaTareas.length ? `<p class="care-overview-more">+${tareas.length - listaTareas.length} cuidados pendientes</p>` : ''}
        ` : '<p class="care-overview-clear">No hay cuidados vencidos ni programados para hoy.</p>'}
    `;
}

// Genera el contenido visible a partir del estado que está en memoria.
function renderizarPlantas() {
    renderizarResumenCuidados();
    grillaPlantas.innerHTML = '';

    if (plantas.length === 0) {
        grillaPlantas.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: var(--text-secondary);">Aun no has anadido plantas. Empieza agregando tu primera suculenta.</p>';
        return;
    }

    const normalizarBusqueda = texto => String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
    const terminosBusqueda = normalizarBusqueda(document.getElementById('plant-search')?.value || '').trim().split(/\s+/).filter(Boolean);
    const filtro = document.getElementById('plant-filter')?.value || 'todas';
    const orden = document.getElementById('plant-sort')?.value || 'nombre';
    plantasMostradas = plantas.filter(planta => {
        const base = normalizarBusqueda(`${planta.nombre} ${planta.nombrecientifico || ''} ${planta.ubicacion || ''} ${planta.notas || ''}`);
        if (!terminosBusqueda.every(termino => base.includes(termino))) return false;
        const riegoVencido = calcularSiguienteFecha(planta.fechaultimoriego, planta.frecuenciariego) <= new Date();
        const abonoVencido = (usaFertilizanteSeco(planta) && calcularSiguienteFecha(planta.fechaultimafertilizacion, planta.frecuenciafertilizante) <= new Date()) || (usaFertilizanteLiquido(planta) && calcularSiguienteFecha(planta.fechaultimafertilizacionliquida, planta.frecuenciafertilizanteliquida) <= new Date());
        if (filtro === 'pendientes' && !riegoVencido && !abonoVencido) return false;
        if (filtro === 'riego' && !riegoVencido) return false;
        if (filtro === 'fertilizacion' && !abonoVencido) return false;
        return true;
    });
    const locale = document.documentElement.lang || 'es';
    plantasMostradas.sort((a, b) => {
        if (orden === 'riego') {
            return calcularSiguienteFecha(a.fechaultimoriego, a.frecuenciariego) - calcularSiguienteFecha(b.fechaultimoriego, b.frecuenciariego)
                || String(a.nombre || '').localeCompare(String(b.nombre || ''), locale);
        }
        if (orden === 'ubicacion') {
            return String(a.ubicacion || '').localeCompare(String(b.ubicacion || ''), locale)
                || String(a.nombre || '').localeCompare(String(b.nombre || ''), locale);
        }
        return String(a.nombre || '').localeCompare(String(b.nombre || ''), locale);
    });
    if (!plantasMostradas.length) {
        grillaPlantas.innerHTML = '<p class="empty-state">No hay plantas que coincidan con la búsqueda o el filtro.</p>';
        return;
    }

    plantasMostradas.forEach(planta => {
        const index = plantas.indexOf(planta);
        const proximoRiego = calcularSiguienteFecha(
            planta.fechaultimoriego,
            planta.frecuenciariego
        );
        const tieneFertilizanteSeco = usaFertilizanteSeco(planta);
        const tieneFertilizanteLiquido = usaFertilizanteLiquido(planta);
        let proximaFertilizacionSeca = null;
        let proximaFertilizacionLiquida = null;

        if (tieneFertilizanteSeco) {
            proximaFertilizacionSeca = calcularSiguienteFecha(
                planta.fechaultimafertilizacion,
                planta.frecuenciafertilizante
            );
        }

        if (tieneFertilizanteLiquido) {
            proximaFertilizacionLiquida = calcularSiguienteFecha(
                planta.fechaultimafertilizacionliquida,
                planta.frecuenciafertilizanteliquido
            );
        }

        const estadoRiego = obtenerEstadoCuidado(proximoRiego, planta.frecuenciariego);
        const estadoFertilizacionSeca = tieneFertilizanteSeco
            ? obtenerEstadoCuidado(proximaFertilizacionSeca, planta.frecuenciafertilizante)
            : '';
        const estadoFertilizacionLiquida = tieneFertilizanteLiquido
            ? obtenerEstadoCuidado(proximaFertilizacionLiquida, planta.frecuenciafertilizanteliquido)
            : '';

        const nombreSeguro = escaparHTML(planta.nombre);
        const nombreCientificoSeguro = escaparHTML(planta.nombrecientifico);
        const ubicacionSegura = escaparHTML(planta.ubicacion || 'Ubicación sin indicar');
        const notasPreview = planta.notas ? escaparHTML(planta.notas.trim().slice(0, 110)) : 'Sin notas';
        const infoSol = obtenerInfoSol(planta.nivelsol);
        const ultimoRiegoTexto = formatearFechaGuardada(planta.fechaultimoriego);
        const ultimaFertilizacionSecaTexto = formatearFechaGuardada(planta.fechaultimafertilizacion);
        const ultimaFertilizacionLiquidaTexto = formatearFechaGuardada(planta.fechaultimafertilizacionliquida);
        const tieneCuidadosParaDeshacer = registrosCuidado.some(registro => registro.planta === planta.id || registro.plantaId === planta.id);
        const card = document.createElement('div');

        card.className = 'plant-card';
        card.dataset.plantId = planta.id;

        card.innerHTML = `
            ${crearMosaicoFotos(planta, nombreSeguro)}
            <div class="plant-info">
                <h3 class="plant-name" data-no-translate>${nombreSeguro}</h3>
                ${planta.nombrecientifico ? `<p class="scientific-name" data-no-translate>${nombreCientificoSeguro}</p>` : ''}
                <p class="plant-location">📍 ${planta.ubicacion ? `<span data-no-translate>${ubicacionSegura}</span>` : ubicacionSegura}</p>

                <div class="plant-details">
                    <div class="detail care-detail">
                        <span class="care-status-icon watering-icon ${estadoRiego}" aria-hidden="true"></span>
                        <strong>Siguiente riego</strong>
                        <span class="next-care-date" title="Ultimo riego: ${ultimoRiegoTexto}">${fechaAString(proximoRiego)}</span>
                    </div>

                    <div class="detail">
                        <strong>Frecuencia riego</strong>
                        <span>${planta.frecuenciariego} dias</span>
                    </div>

                    <div class="detail sunlight-detail ${infoSol.className}">
                        <span class="sunlight-dot" aria-hidden="true"></span>
                        <strong>Sol</strong>
                        <span>${infoSol.label}</span>
                    </div>

                    ${tieneFertilizanteSeco ? `
                    <div class="detail care-detail">
                        <span class="care-status-icon fertilizing-icon ${estadoFertilizacionSeca}" aria-hidden="true"></span>
                        <strong>Siguiente fertilizado seco</strong>
                        <span class="next-care-date" title="Ultimo seco: ${ultimaFertilizacionSecaTexto}">${fechaAString(proximaFertilizacionSeca)}</span>
                    </div>

                    <div class="detail">
                        <strong>Frecuencia seco</strong>
                        <span>${planta.frecuenciafertilizante} dias</span>
                    </div>
                    ` : ''}

                    ${tieneFertilizanteLiquido ? `
                    <div class="detail care-detail">
                        <span class="care-status-icon liquid-fertilizing-icon ${estadoFertilizacionLiquida}" aria-hidden="true"></span>
                        <strong>Siguiente fertilizante liquido</strong>
                        <span class="next-care-date" title="Ultimo liquido: ${ultimaFertilizacionLiquidaTexto}">${fechaAString(proximaFertilizacionLiquida)}</span>
                    </div>

                    <div class="detail">
                        <strong>Frecuencia liquido</strong>
                        <span>${planta.frecuenciafertilizanteliquido} dias</span>
                    </div>
                    ` : ''}
                </div>

                <div class="notes-preview ${planta.notas ? 'has-notes' : 'empty-notes'}" ${planta.notas ? 'data-no-translate' : ''}>${notasPreview}</div>
                <div class="plant-actions">
                    <div class="plant-action-group">
                        <div class="care-action-item">
                            <button class="care-done-btn" data-index="${index}" data-care="riego" type="button" aria-label="Registrar riego para ${nombreSeguro}" title="Regué">
                                <span class="care-action-mask watering-icon" aria-hidden="true"></span>
                            </button>
                            <span class="care-action-label">Riego</span>
                        </div>
                        ${tieneFertilizanteSeco ? `<div class="care-action-item">
                        <button class="care-done-btn" data-index="${index}" data-care="fertilizacion" type="button" aria-label="Registrar abonado para ${nombreSeguro}" title="Aboné">
                            <span class="care-action-mask fertilizing-icon" aria-hidden="true"></span>
                        </button><span class="care-action-label">Abono</span></div>` : ''}
                        ${tieneFertilizanteLiquido ? `<div class="care-action-item">
                        <button class="care-done-btn" data-index="${index}" data-care="fertilizacion_liquida" type="button" aria-label="Registrar fertilizante líquido para ${nombreSeguro}" title="Fertilizante líquido">
                            <svg class="care-action-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 3h6v3l1.5 1.5V9h.5A2 2 0 0 1 19 11v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h.5V7.5L9 6V3Z"/><path d="M8 14h8M9 17h6"/></svg>
                        </button><span class="care-action-label">Fertilizante líquido</span></div>` : ''}
                        <div class="care-action-item">
                        <button class="care-done-btn care-all-btn" data-index="${index}" data-care="todo" type="button" aria-label="Registrar todos los cuidados de ${nombreSeguro}" title="Registrar riego y fertilizantes">
                            <svg class="care-action-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/></svg>
                        </button>
                        <span class="care-action-label">Todo</span>
                        </div>
                        <div class="care-action-item">
                            <button class="undo-care-btn" data-plant-id="${escaparHTML(planta.id)}" type="button" aria-label="Deshacer el último cuidado de ${nombreSeguro}" title="Deshacer cuidado" ${tieneCuidadosParaDeshacer ? '' : 'disabled'}>
                                <svg class="care-action-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-2"/></svg>
                            </button>
                            <span class="care-action-label">Deshacer</span>
                        </div>
                        <button class="edit-btn" data-index="${index}" type="button">Editar</button>
                        <button class="delete-btn" data-index="${index}" type="button">Eliminar</button>
                    </div>
                </div>
            </div>
        `;

        grillaPlantas.appendChild(card);
    });

    document.querySelectorAll('.care-done-btn').forEach(btn => btn.addEventListener('click', async () => {
        const idx = Number(btn.dataset.index);
        await marcarAccionRealizada(idx, btn.dataset.care, new Date());
    }));

    document.querySelectorAll('.undo-care-btn').forEach(btn => btn.addEventListener('click', () => deshacerUltimoCuidado(btn.dataset.plantId)));

document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {

        const index = parseInt(e.target.dataset.index, 10);
        const plantaId = plantas[index].id;

        if (!await window.confirmarEmergenteApp(`¿Seguro que deseas eliminar "${plantas[index].nombre}"?`, 'Confirmar eliminación')) {
            return;
        }

        try {

            await pb.collection("plantas").delete(plantaId);

            plantas.splice(index, 1);

            renderizarVistasPrincipales();

            alert("Planta eliminada correctamente.");

        } catch (error) {

            console.error(error);

            if (modoLocalActivo || !navigator.onLine || error.status === 0 || error.name === 'TypeError') {
                guardarEnColaOffline({ tipo: 'planta-eliminar', idLocal: plantaId, versionBase: plantas[index]?.updated });
                plantas.splice(index, 1);
                localStorage.setItem(claveLocal('suculenta-plantas-cache'), JSON.stringify(plantas));
                renderizarVistasPrincipales();
                alert('Eliminación pendiente; se sincronizará cuando vuelva la conexión.');
                return;
            }

            alert("No se pudo eliminar la planta.");

        }

    });
});
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index, 10);
            cargarFormularioEdicion(index);
        });
    });
}

const ETAPAS_ESQUEJE = { corte: 'Corte reciente', cicatrizando: 'Cicatrizando', enraizando: 'Enraizando', listo_trasplante: 'Listo para trasplante', trasplantado: 'Trasplantado', sobrevivio_trasplante: 'Sobrevivió al trasplante', fallido: 'No prosperó' };
const ESTADOS_SALUD = { activo: 'Activo', observacion: 'En observación', resuelto: 'Resuelto' };

function opcionesPlantasHTML(seleccionada = '') {
    return plantas.map(planta => `<option value="${escaparHTML(planta.id)}" ${planta.id === seleccionada ? 'selected' : ''}>${escaparHTML(planta.nombre)}</option>`).join('');
}

function enlazarCambioRegistroCaracteristica(lista, selector, { coleccion, campo, registros, asignarRegistros, renderizar, mensajeError }) {
    lista.querySelectorAll(selector).forEach(select => select.addEventListener('change', async () => {
        const id = select.dataset.id;
        const valor = select.value;
        try {
            const actualizado = modoLocalActivo
                ? { ...registros.find(registro => registro.id === id), [campo]: valor }
                : await pb.collection(coleccion).update(id, { [campo]: valor });
            if (modoLocalActivo) guardarEnColaOffline({ tipo: 'registro-actualizar', coleccion, id, cambios: { [campo]: valor } });
            const actualizados = registros.map(registro => registro.id === actualizado.id ? actualizado : registro);
            asignarRegistros(actualizados);
            guardarCacheCaracteristica(coleccion, actualizados);
            renderizar();
        } catch {
            alert(mensajeError);
        }
    }));
}

function renderizarEsquejes() {
    const form = document.getElementById('cutting-form');
    const lista = document.getElementById('cuttings-list');
    if (!form || !lista) return;
    form.elements.planta.innerHTML = opcionesPlantasHTML();
    if (!plantas.length) {
        const mensajeVacio = window.SuculentaI18n?.traducir('Agrega una planta para registrar sus esquejes.') || 'Agrega una planta para registrar sus esquejes.';
        const resumenVacio = document.getElementById('cutting-review-summary');
        if (resumenVacio) resumenVacio.textContent = mensajeVacio;
        lista.innerHTML = `<p class="empty-state">${mensajeVacio}</p>`;
        return;
    }
    const hoy = fechaAString(new Date());
    const filtro = document.getElementById('cutting-filter')?.value || filtroEsquejes;
    filtroEsquejes = filtro;
    const revisionVencida = item => Boolean(item.fecha_revision && String(item.fecha_revision).slice(0, 10) <= hoy && !['sobrevivio_trasplante', 'fallido'].includes(item.etapa));
    const revisionesPendientes = esquejes.filter(revisionVencida);
    const resumen = document.getElementById('cutting-review-summary');
    const traducir = texto => window.SuculentaI18n?.traducir(texto) || texto;
    if (resumen) resumen.textContent = revisionesPendientes.length
        ? window.SuculentaI18n?.obtenerIdioma() === 'en'
            ? `${revisionesPendientes.length} cutting${revisionesPendientes.length === 1 ? '' : 's'} need${revisionesPendientes.length === 1 ? 's' : ''} review.`
            : window.SuculentaI18n?.obtenerIdioma() === 'fr'
                ? `${revisionesPendientes.length} bouture${revisionesPendientes.length === 1 ? '' : 's'} à vérifier.`
                : window.SuculentaI18n?.obtenerIdioma() === 'it'
                    ? `${revisionesPendientes.length} talea${revisionesPendientes.length === 1 ? '' : 'e'} da controllare.`
                    : window.SuculentaI18n?.obtenerIdioma() === 'eo'
                        ? `${revisionesPendientes.length} tranĉaĵo${revisionesPendientes.length === 1 ? '' : 'j'} bezonas kontrolon.`
                        : window.SuculentaI18n?.obtenerIdioma() === 'ia'
                            ? `${revisionesPendientes.length} talea${revisionesPendientes.length === 1 ? '' : 's'} necessita verification.`
                            : `${revisionesPendientes.length} esqueje${revisionesPendientes.length === 1 ? '' : 's'} requiere${revisionesPendientes.length === 1 ? '' : 'n'} revisión.`
        : traducir('No hay revisiones vencidas.');
    const esquejesFiltrados = esquejes.filter(item => {
        if (filtro === 'revision') return revisionVencida(item);
        if (filtro === 'sin-revision') return !item.fecha_revision && !['sobrevivio_trasplante', 'fallido'].includes(item.etapa);
        return true;
    });
    lista.innerHTML = esquejesFiltrados.map(item => {
        const madre = plantas.find(p => p.id === item.planta);
        const fotosRemotas = normalizarFotosGaleria(item.fotos);
        const fotosLocales = Array.isArray(item.fotosLocal) ? item.fotosLocal : [];
        const fotosHTML = [...fotosRemotas.map(nombre => ({ src: pb.files.getURL(item, nombre), alt: nombre })), ...fotosLocales.map((src, i) => ({ src, alt: `Foto local ${i + 1}` }))]
            .map(foto => `<a class="cutting-photo-link" href="${escaparHTML(foto.src)}" target="_blank" rel="noopener noreferrer"><img class="cutting-progress-photo" src="${escaparHTML(foto.src)}" alt="${escaparHTML(foto.alt)}" loading="lazy"></a>`).join('');
        const cantidadFotos = fotosRemotas.length + fotosLocales.length;
        const fechaInicioCorte = String(item.fecha_inicio || '').slice(0, 10);
        const fechaRevisionCorte = String(item.fecha_revision || '').slice(0, 10);
        const diasSeguimiento = item.fecha_inicio ? Math.max(0, Math.floor((parsearFechaYMD(hoy) - parsearFechaYMD(String(item.fecha_inicio).slice(0, 10))) / 86400000)) : 0;
        const revisionAtrasada = revisionVencida(item);
        const tituloEsqueje = item.nombre
            ? `<h3 data-no-translate>${escaparHTML(item.nombre)}</h3>`
            : `<h3>Esqueje de <span data-no-translate>${escaparHTML(madre?.nombre || 'planta')}</span></h3>`;
        return `<article class="feature-record-card ${revisionAtrasada ? 'cutting-review-overdue' : ''}"><div>${tituloEsqueje}<p><span data-no-translate>${escaparHTML(madre?.nombre || 'Planta eliminada')}</span> · Inicio: ${escaparHTML(fechaInicioCorte || 'Sin registro')}</p><p>Tiempo de seguimiento: <strong>${diasSeguimiento} días</strong></p><p>Etapa: <strong>${ETAPAS_ESQUEJE[item.etapa] || escaparHTML(item.etapa)}</strong></p>${item.fecha_revision ? `<p class="cutting-review-date">Próxima revisión: <strong>${escaparHTML(fechaRevisionCorte)}</strong>${revisionAtrasada ? '<span class="cutting-overdue-badge">Revisión pendiente</span>' : ''}</p>` : ''}${item.notas ? `<p data-no-translate>${escaparHTML(item.notas)}</p>` : ''}<h4 class="cutting-photos-title">Fotos de avance (${cantidadFotos})</h4><div class="cutting-photo-gallery">${fotosHTML || '<span class="empty-state">Todavía no hay fotos.</span>'}</div><label class="cutting-photo-add">Agregar fotos de avance<input class="cutting-photo-input" data-id="${escaparHTML(item.id)}" type="file" accept="image/*" multiple ${cantidadFotos >= 10 ? 'disabled' : ''}><small>${cantidadFotos}/10 fotos</small></label></div><label>Actualizar etapa<select class="cutting-stage" data-id="${escaparHTML(item.id)}">${Object.entries(ETAPAS_ESQUEJE).map(([key, label]) => `<option value="${key}" ${item.etapa === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label><label class="cutting-review-edit">Programar revisión<input class="cutting-review-date-input" data-id="${escaparHTML(item.id)}" type="date" value="${escaparHTML(fechaRevisionCorte)}"></label><button class="feature-delete-btn" data-kind="cutting" data-id="${escaparHTML(item.id)}" type="button">Eliminar</button></article>`;
    }).join('') || `<p class="empty-state">${traducir(esquejes.length ? 'No hay esquejes que coincidan con este filtro.' : 'Todavía no registraste esquejes.')}</p>`;
    enlazarCambioRegistroCaracteristica(lista, '.cutting-stage', {
        coleccion: 'esquejes', campo: 'etapa', registros: esquejes,
        asignarRegistros: actualizados => { esquejes = actualizados; },
        renderizar: renderizarEsquejes,
        mensajeError: 'No se pudo actualizar la etapa. Confirma que PocketBase Mobile ya importó la colección esquejes.'
    });
    lista.querySelectorAll('.cutting-review-date-input').forEach(input => input.addEventListener('change', async () => {
        const item = esquejes.find(esqueje => esqueje.id === input.dataset.id);
        if (!item) return;
        try {
            const valor = input.value;
            if (modoLocalActivo || item.id.startsWith('local-')) {
                guardarEnColaOffline({ tipo: 'registro-actualizar', coleccion: 'esquejes', id: item.id, cambios: { fecha_revision: valor } });
                item.fecha_revision = valor;
                item.pending = true;
            } else {
                const actualizado = await pb.collection('esquejes').update(item.id, { fecha_revision: valor });
                esquejes = esquejes.map(esqueje => esqueje.id === item.id ? actualizado : esqueje);
            }
            guardarCacheCaracteristica('esquejes', esquejes);
            renderizarEsquejes();
        } catch (error) {
            alert('No se pudo actualizar la fecha de revisión.');
            renderizarEsquejes();
        }
    }));
    lista.querySelectorAll('.cutting-photo-input').forEach(input => input.addEventListener('change', () => agregarFotosAvanceEsqueje(input)));
}

async function agregarFotosAvanceEsqueje(input) {
    const item = esquejes.find(esqueje => esqueje.id === input.dataset.id);
    const archivos = Array.from(input.files || []);
    if (!item || !archivos.length) return;
    const cantidadActual = normalizarFotosGaleria(item.fotos).length + (item.fotosLocal?.length || 0);
    if (archivos.length + cantidadActual > 10) {
        alert(`Este esqueje admite hasta 10 fotos; ya tiene ${cantidadActual}.`);
        input.value = '';
        return;
    }
    try {
        const fotos = await Promise.all(archivos.map(archivo => comprimirFotoDiario(archivo, 720, 0.55)));
        if (modoLocalActivo || !navigator.onLine) {
            guardarEnColaOffline({ tipo: 'registro-fotos', coleccion: 'esquejes', id: item.id, fotos });
            item.fotosLocal = [...(item.fotosLocal || []), ...fotos];
            item.pending = true;
        } else {
            const datos = new FormData();
            fotos.forEach((foto, i) => datos.append('fotos+', archivoDesdeDataURL(foto, `avance-esqueje-${Date.now()}-${i + 1}.jpg`)));
            const actualizado = await pb.collection('esquejes').update(item.id, datos);
            esquejes = esquejes.map(esqueje => esqueje.id === item.id ? actualizado : esqueje);
        }
        guardarCacheCaracteristica('esquejes', esquejes);
        renderizarEsquejes();
    } catch (error) {
        console.error(error);
        alert('No se pudieron guardar las fotos. Revisa la conexión y que PocketBase tenga el campo fotos en esquejes.');
    } finally { input.value = ''; }
}

function renderizarSalud() {
    const form = document.getElementById('health-form');
    const lista = document.getElementById('health-list');
    if (!form || !lista) return;
    form.elements.planta.innerHTML = opcionesPlantasHTML();
    if (!plantas.length) { lista.innerHTML = `<p class="empty-state">${window.SuculentaI18n?.traducir('Agrega una planta para registrar problemas de salud.') || 'Agrega una planta para registrar problemas de salud.'}</p>`; return; }
    const hoy = fechaAString(new Date());
    const seguimientoVencido = item => Boolean(item.fecha_seguimiento && String(item.fecha_seguimiento).slice(0, 10) <= hoy && item.estado !== 'resuelto');
    const vencidos = registrosSalud.filter(seguimientoVencido).length;
    const resumen = document.getElementById('health-follow-up-summary');
    const idioma = window.SuculentaI18n?.obtenerIdioma() || 'es';
    if (resumen) resumen.textContent = vencidos
        ? idioma === 'en' ? `${vencidos} follow-up${vencidos === 1 ? '' : 's'} overdue.` : idioma === 'fr' ? `${vencidos} suivi${vencidos === 1 ? '' : 's'} en retard.` : idioma === 'it' ? `${vencidos} controllo${vencidos === 1 ? '' : 'i'} in ritardo.` : idioma === 'eo' ? `${vencidos} sekva kontrolo${vencidos === 1 ? '' : 'j'} malfruas.` : idioma === 'ia' ? `${vencidos} sequente verification${vencidos === 1 ? '' : 'es'} retardate.` : `${vencidos} seguimiento${vencidos === 1 ? '' : 's'} vencido${vencidos === 1 ? '' : 's'}.`
        : (window.SuculentaI18n?.traducir('No hay seguimientos vencidos.') || 'No hay seguimientos vencidos.');
    const filtro = document.getElementById('health-filter')?.value || filtroSalud;
    filtroSalud = filtro;
    const registrosFiltrados = registrosSalud.filter(item => {
        if (filtro === 'seguimiento') return seguimientoVencido(item);
        if (filtro === 'activos') return item.estado !== 'resuelto';
        return true;
    });
    lista.innerHTML = registrosFiltrados.map(item => {
        const planta = plantas.find(p => p.id === item.planta);
        const fotos = normalizarFotosGaleria(item.fotos);
        const fotosLocales = Array.isArray(item.fotosLocal) ? item.fotosLocal : [];
        const fotosHTML = [...fotos.map(nombre => ({ src: pb.files.getURL(item, nombre), nombre })), ...fotosLocales.map(src => ({ src, nombre: '' }))]
            .map(foto => `<a class="health-photo-link" href="${escaparHTML(foto.src)}" target="_blank" rel="noopener noreferrer"><img src="${escaparHTML(foto.src)}" alt="Foto de seguimiento de ${escaparHTML(item.problema)}" loading="lazy"></a>`).join('');
        const cantidadFotos = fotos.length + fotosLocales.length;
        const atraso = seguimientoVencido(item);
        return `<article class="feature-record-card health-record-card ${atraso ? 'health-follow-up-overdue' : ''}"><div><h3 data-no-translate>${escaparHTML(item.problema)}</h3><p><span data-no-translate>${escaparHTML(planta?.nombre || 'Planta eliminada')}</span> · ${escaparHTML(item.tipo)} · Detectado: ${escaparHTML(String(item.fecha_detectado || '').slice(0, 10))}</p><p>Estado: <strong>${ESTADOS_SALUD[item.estado] || escaparHTML(item.estado)}</strong></p>${item.sintomas ? `<p><b>Síntomas:</b> <span data-no-translate>${escaparHTML(item.sintomas)}</span></p>` : ''}${item.tratamiento ? `<p><b>Tratamiento:</b> <span data-no-translate>${escaparHTML(item.tratamiento)}</span></p>` : ''}${item.fecha_seguimiento ? `<p>Seguimiento: <strong>${escaparHTML(String(item.fecha_seguimiento).slice(0, 10))}</strong>${atraso ? '<span class="health-overdue-badge">Seguimiento vencido</span>' : ''}</p>` : ''}<h4>Fotos de evolución (${cantidadFotos})</h4><div class="health-photo-gallery">${fotosHTML || '<span class="empty-state">Todavía no hay fotos.</span>'}</div><label class="health-photo-add">Agregar fotos de evolución<input class="health-photo-input" data-id="${escaparHTML(item.id)}" type="file" accept="image/*" multiple ${cantidadFotos >= 10 ? 'disabled' : ''}><small>${cantidadFotos}/10 fotos</small></label></div><label>Estado<select class="health-state" data-id="${escaparHTML(item.id)}">${Object.entries(ESTADOS_SALUD).map(([key, label]) => `<option value="${key}" ${item.estado === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label><button class="feature-delete-btn" data-kind="health" data-id="${escaparHTML(item.id)}" type="button">Eliminar</button></article>`;
    }).join('') || `<p class="empty-state">${window.SuculentaI18n?.traducir(registrosSalud.length ? 'No hay problemas que coincidan con este filtro.' : 'Todavía no hay problemas registrados.') || 'Todavía no hay problemas registrados.'}</p>`;
    enlazarCambioRegistroCaracteristica(lista, '.health-state', {
        coleccion: 'incidentes_salud', campo: 'estado', registros: registrosSalud,
        asignarRegistros: actualizados => { registrosSalud = actualizados; },
        renderizar: renderizarSalud,
        mensajeError: 'No se pudo actualizar el estado. Confirma que PocketBase Mobile ya importó incidentes_salud.'
    });
    lista.querySelectorAll('.health-photo-input').forEach(input => input.addEventListener('change', () => agregarFotosEvolucionSalud(input)));
}

async function agregarFotosEvolucionSalud(input) {
    const item = registrosSalud.find(registro => registro.id === input.dataset.id);
    const archivos = Array.from(input.files || []);
    if (!item || !archivos.length) return;
    const cantidadActual = normalizarFotosGaleria(item.fotos).length + (item.fotosLocal?.length || 0);
    if (cantidadActual + archivos.length > 10) {
        alert(`Este registro admite hasta 10 fotos; ya tiene ${cantidadActual}.`);
        input.value = '';
        return;
    }
    try {
        const fotos = await Promise.all(archivos.map(archivo => comprimirFotoDiario(archivo, 900, 0.7)));
        if (modoLocalActivo || !navigator.onLine || item.id.startsWith('local-')) {
            guardarEnColaOffline({ tipo: 'registro-fotos', coleccion: 'incidentes_salud', id: item.id, fotos });
            item.fotosLocal = [...(item.fotosLocal || []), ...fotos];
            item.pending = true;
        } else {
            const datos = new FormData();
            fotos.forEach((foto, indice) => datos.append('fotos+', archivoDesdeDataURL(foto, `evolucion-${Date.now()}-${indice + 1}.jpg`)));
            const actualizado = await pb.collection('incidentes_salud').update(item.id, datos);
            registrosSalud = registrosSalud.map(registro => registro.id === item.id ? actualizado : registro);
        }
        guardarCacheCaracteristica('salud', registrosSalud);
        renderizarSalud();
    } catch (error) {
        console.error(error);
        alert('No se pudieron guardar las fotos de evolución. Revisa la conexión y el esquema de PocketBase.');
    } finally { input.value = ''; }
}

function guardarCacheCaracteristica(tipo, registros) {
    localStorage.setItem(claveLocal(`suculenta-${tipo === 'esquejes' ? 'esquejes' : 'salud'}-cache`), JSON.stringify(registros));
}

// Muestra la galería y conecta la selección de fotos de cada planta.
function renderizarGaleria() {
    galeriaGrid.innerHTML = '';

    if (plantas.length === 0) {
        galeriaGrid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: var(--text-secondary);">No hay plantas para mostrar en la galeria.</p>';
        return;
    }

    plantas.forEach((planta, index) => {
        const item = document.createElement('div');
        item.className = 'galeria-item';
        const nombreSeguro = escaparHTML(planta.nombre);
        const nombreCientificoSeguro = escaparHTML(planta.nombrecientifico);
        const fotosGaleria = normalizarFotosGaleria(planta.fotosgaleria);
        const cantidadFotos = fotosGaleria.length;
        const totalVisible = cantidadFotos || 1;
        item.innerHTML = `
            <div class="galeria-media">
                ${crearMosaicoFotos(planta, nombreSeguro, Math.max(totalVisible, 4), { eliminable: true, indicePlanta: index })}
            </div>
            <div class="galeria-info">
                <div>
                    <h4>${nombreSeguro}</h4>
                    ${planta.nombrecientifico ? `<p>${nombreCientificoSeguro}</p>` : ''}
                    <span>${cantidadFotos} foto${cantidadFotos === 1 ? '' : 's'} de galeria</span>
                </div>
                <label class="gallery-add-btn">
                    Agregar fotos
                    <input type="file" class="gallery-file-input" data-index="${index}" accept="image/*" multiple>
                </label>
            </div>
        `;
        galeriaGrid.appendChild(item);
    });

    document.querySelectorAll('.gallery-file-input').forEach(entrada => {
        entrada.addEventListener('change', manejarCargaFotosGaleria);
    });

    document.querySelectorAll('.gallery-delete-photo').forEach(boton => {
        boton.addEventListener('click', manejarEliminacionFotoGaleria);
    });
    galeriaGrid.querySelectorAll('.photo-tile').forEach((tile, indiceFoto) => {
        const imagen = tile.querySelector('img');
        const etiquetaFecha = document.createElement('small');
        etiquetaFecha.className = 'photo-date-badge';
        const plantaCard = tile.closest('.galeria-item');
        const indicePlanta = [...galeriaGrid.querySelectorAll('.galeria-item')].indexOf(plantaCard);
        const planta = plantas[indicePlanta];
        const fechas = normalizarFechasGaleria(planta?.fotosgaleriafechas, normalizarFotosGaleria(planta?.fotosgaleria).length);
        const fecha = fechas[indiceFoto] || (!normalizarFotosGaleria(planta?.fotosgaleria).length ? String(planta?.fechacreacion || '').slice(0, 10) : '');
        etiquetaFecha.textContent = fecha || 'Fecha no registrada';
        tile.appendChild(etiquetaFecha);
        imagen?.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            abrirGaleriaLightbox(indicePlanta, indiceFoto);
        });
    });
}

function obtenerFotosFechaGaleria(planta) {
    const fotos = obtenerFotosPlanta(planta);
    const fechasGuardadas = normalizarFechasGaleria(planta?.fotosgaleriafechas, normalizarFotosGaleria(planta?.fotosgaleria).length);
    const esFotoPrincipal = normalizarFotosGaleria(planta?.fotosgaleria).length === 0;
    return fotos.map((url, indice) => ({
        url,
        fecha: esFotoPrincipal ? String(planta?.fechacreacion || '').slice(0, 10) : (fechasGuardadas[indice] || '')
    }));
}

function mostrarFotoGaleriaLightbox() {
    const planta = plantas[galeriaLightboxEstado.planta];
    const foto = galeriaLightboxEstado.fotos[galeriaLightboxEstado.foto];
    if (!planta || !foto || !modalGaleria) return;
    const imagen = document.getElementById('gallery-lightbox-image');
    imagen.src = foto.url;
    imagen.alt = `${planta.nombre} · ${galeriaLightboxEstado.foto + 1}`;
    const idioma = window.SuculentaI18n?.obtenerIdioma() || 'es';
    const fecha = foto.fecha
        ? new Intl.DateTimeFormat(idioma, { dateStyle: 'medium' }).format(parsearFechaYMD(foto.fecha))
        : ({ en: 'Date not recorded', fr: 'Date non renseignée', it: 'Data non registrata', eo: 'Dato ne registrita', ia: 'Data non registrate', es: 'Fecha no registrada' }[idioma] || 'Fecha no registrada');
    document.getElementById('gallery-lightbox-caption').textContent = `${planta.nombre} · ${fecha} · ${galeriaLightboxEstado.foto + 1}/${galeriaLightboxEstado.fotos.length}`;
}

function abrirGaleriaLightbox(indicePlanta, indiceFoto) {
    galeriaLightboxEstado = { planta: indicePlanta, foto: indiceFoto, fotos: obtenerFotosFechaGaleria(plantas[indicePlanta]) };
    if (!galeriaLightboxEstado.fotos.length) return;
    mostrarFotoGaleriaLightbox();
    modalGaleria.classList.remove('hidden');
    document.body.classList.add('gallery-lightbox-open');
    document.getElementById('gallery-lightbox-close').focus();
}

function moverGaleriaLightbox(delta) {
    if (modalGaleria?.classList.contains('hidden') || !galeriaLightboxEstado.fotos.length) return;
    galeriaLightboxEstado.foto = (galeriaLightboxEstado.foto + delta + galeriaLightboxEstado.fotos.length) % galeriaLightboxEstado.fotos.length;
    mostrarFotoGaleriaLightbox();
}

function cerrarGaleriaLightbox() {
    if (!modalGaleria) return;
    modalGaleria.classList.add('hidden');
    document.body.classList.remove('gallery-lightbox-open');
}

function renderizarVistasPrincipales() {
    renderizarPlantas();
    renderizarSelectorGaleriaIdentificar();
    renderizarHistorialIdentificaciones();
    renderizarCalendario();
    renderizarGaleria();
    renderizarDiario();
    actualizarEstadoRecordatorios();
    revisarRecordatorios();
    document.getElementById('reminder-time').value = localStorage.getItem(claveLocal('suculenta-hora-recordatorio')) || '09:00';
    sincronizarRecordatoriosAndroid();
    actualizarEstadoSincronizacion();
    renderizarEsquejes();
    renderizarSalud();
}

function renderizarSelectorGaleriaIdentificar() {
    const selector = document.getElementById('identify-gallery-photo');
    if (!selector) return;
    const seleccionAnterior = selector.value;
    const opciones = ['<option value="">Selecciona una foto de tus plantas</option>'];
    plantas.forEach((planta, indicePlanta) => {
        const fotos = normalizarFotosGaleria(planta.fotosgaleria);
        const fuentes = fotos.length ? fotos : (planta.imagen && planta.imagen !== IMAGEN_PREDETERMINADA ? [planta.imagen] : []);
        fuentes.forEach((url, indiceFoto) => {
            const indiceOriginal = fotos.length ? indiceFoto : -1;
            opciones.push(`<option value="${indicePlanta}:${indiceOriginal}">${escaparHTML(planta.nombre)} · Foto ${indiceFoto + 1}</option>`);
        });
    });
    selector.innerHTML = opciones.join('');
    if ([...selector.options].some(opcion => opcion.value === seleccionAnterior)) selector.value = seleccionAnterior;
}

function obtenerURLFotoGaleriaIdentificacion(valor) {
    const [indicePlanta, indiceFoto] = String(valor || '').split(':').map(Number);
    const planta = plantas[indicePlanta];
    if (!planta || !Number.isInteger(indiceFoto)) return '';
    if (indiceFoto < 0) return planta.imagen && planta.imagen !== IMAGEN_PREDETERMINADA ? planta.imagen : '';
    return normalizarFotosGaleria(planta.fotosgaleria)[indiceFoto] || '';
}

async function manejarCargaFotosGaleria(e) {

    const entrada = e.target;
    const index = parseInt(entrada.dataset.index, 10);
    const planta = plantas[index];

    const archivos = Array.from(entrada.files || []);

    if (!planta || archivos.length === 0) return;

    try {
        const fechasNuevas = archivos.map(() => fechaAString(new Date()));
        if (modoLocalActivo || !navigator.onLine) {
            const fotos = await Promise.all(archivos.map(comprimirFotoDiario));
            guardarEnColaOffline({ tipo: 'galeria-agregar', idLocal: planta.id, fotos, fechas: fechasNuevas, versionBase: planta.updated });
            const fechasAnteriores = normalizarFechasGaleria(planta.fotosgaleriafechas, normalizarFotosGaleria(planta.fotosgaleria).length);
            planta.fotosgaleria = normalizarFotosGaleria(planta.fotosgaleria).concat(fotos);
            planta.fotosgaleriafechas = fechasAnteriores.concat(fechasNuevas);
            localStorage.setItem(claveLocal('suculenta-plantas-cache'), JSON.stringify(plantas));
            entrada.value = '';
            renderizarVistasPrincipales();
            alert('Fotos guardadas en este dispositivo; se subirán cuando vuelva la conexión.');
            return;
        }
        const formData = new FormData();
        // El sufijo + le indica a PocketBase que agregue las fotos sin reemplazar las existentes.
        archivos.forEach(archivo => formData.append("fotosgaleria+", archivo));
        const fechasAnteriores = normalizarFechasGaleria(planta.fotosgaleriafechas, normalizarFotosGaleria(planta.fotosgaleria).length);
        formData.append('fotosgaleriafechas', JSON.stringify(fechasAnteriores.concat(fechasNuevas)));
        await pb.collection("plantas").update(planta.id, formData);

        entrada.value = "";

        await cargarPlantas();
        await procesarColaOffline();

        renderizarVistasPrincipales();

        alert("Fotos agregadas correctamente.");

    }  catch (error) {

    console.error(error);

    if (modoLocalActivo || !navigator.onLine || error.status === 0 || error.name === 'TypeError') {
        try {
            const fotos = await Promise.all(archivos.map(comprimirFotoDiario));
            guardarEnColaOffline({ tipo: 'galeria-agregar', idLocal: planta.id, fotos, fechas: fechasNuevas, versionBase: planta.updated });
            const fechasAnteriores = normalizarFechasGaleria(planta.fotosgaleriafechas, normalizarFotosGaleria(planta.fotosgaleria).length);
            planta.fotosgaleria = normalizarFotosGaleria(planta.fotosgaleria).concat(fotos);
            planta.fotosgaleriafechas = fechasAnteriores.concat(fechasNuevas);
            localStorage.setItem(claveLocal('suculenta-plantas-cache'), JSON.stringify(plantas));
            entrada.value = '';
            renderizarVistasPrincipales();
            alert('Fotos guardadas en este dispositivo; se subirán cuando vuelva la conexión.');
            return;
        } catch (offlineError) { alert(offlineError.message || 'No se pudo guardar el cambio sin conexión.'); return; }
    }
    alert(JSON.stringify(error.response, null, 2));

}

}

async function manejarEliminacionFotoGaleria(e) {

    e.stopPropagation();

    const indicePlanta = parseInt(e.currentTarget.dataset.indicePlanta, 10);
    const indiceFoto = parseInt(e.currentTarget.dataset.indiceFoto, 10);

    const planta = plantas[indicePlanta];

    const fotosActuales = normalizarFotosGaleria(planta?.fotosgaleria);

    if (!planta || !fotosActuales[indiceFoto]) return;

    if (!await window.confirmarEmergenteApp("¿Eliminar esta foto de la galería?", 'Confirmar eliminación')) return;

    try {

        const fotoEliminada = fotosActuales[indiceFoto];
        await actualizarFotosGaleria(planta, fotosActuales.filter((_, i) => i !== indiceFoto), fotoEliminada);

    } catch (error) {

        console.error(error);

        alert("No se pudo eliminar la foto.");

    }

}

async function actualizarFotosGaleria(planta, fotosgaleria, fotoEliminada) {
    const localImage = fotoEliminada?.startsWith('data:');
    const fotosAnteriores = normalizarFotosGaleria(planta.fotosgaleria);
    const indiceEliminado = fotosAnteriores.indexOf(fotoEliminada);
    const fechasActualizadas = normalizarFechasGaleria(planta.fotosgaleriafechas, fotosAnteriores.length).filter((_, indice) => indice !== indiceEliminado);
    if (modoLocalActivo || !navigator.onLine || localImage) {
        if (localImage) {
            const cola = leerColaOffline();
            const indexOp = cola.findIndex(op => op.tipo === 'galeria-agregar' && op.idLocal === planta.id && op.fotos.includes(fotoEliminada));
            if (indexOp >= 0) {
                const indiceLocal = cola[indexOp].fotos.indexOf(fotoEliminada);
                cola[indexOp].fotos = cola[indexOp].fotos.filter(foto => foto !== fotoEliminada);
                if (Array.isArray(cola[indexOp].fechas)) cola[indexOp].fechas.splice(indiceLocal, 1);
                if (!cola[indexOp].fotos.length) cola.splice(indexOp, 1);
                localStorage.setItem(claveLocal('suculenta-cola-offline'), JSON.stringify(cola));
            }
        } else {
            const nombreArchivo = decodeURIComponent(new URL(fotoEliminada, location.href).pathname.split('/').pop());
            guardarEnColaOffline({ tipo: 'galeria-eliminar', idLocal: planta.id, nombreArchivo, fechas: fechasActualizadas, versionBase: planta.updated });
        }
        planta.fotosgaleria = fotosgaleria;
        planta.fotosgaleriafechas = fechasActualizadas;
        localStorage.setItem(claveLocal('suculenta-plantas-cache'), JSON.stringify(plantas));
        renderizarVistasPrincipales();
        return;
    }
    const nombreArchivo = decodeURIComponent(new URL(fotoEliminada, location.href).pathname.split('/').pop());
    const formData = new FormData();
    formData.append('fotosgaleria-', nombreArchivo);
    formData.append('fotosgaleriafechas', JSON.stringify(fechasActualizadas));
    try {
        await pb.collection('plantas').update(planta.id, formData);
    } catch (error) {
        if (modoLocalActivo || !navigator.onLine || error.status === 0 || error.name === 'TypeError') {
            guardarEnColaOffline({ tipo: 'galeria-eliminar', idLocal: planta.id, nombreArchivo, fechas: fechasActualizadas, versionBase: planta.updated });
            planta.fotosgaleria = fotosgaleria;
            planta.fotosgaleriafechas = fechasActualizadas;
            localStorage.setItem(claveLocal('suculenta-plantas-cache'), JSON.stringify(plantas));
            renderizarVistasPrincipales();
            return;
        }
        throw error;
    }
    planta.fotosgaleria = fotosgaleria;
    planta.fotosgaleriafechas = fechasActualizadas;
    localStorage.setItem(claveLocal('suculenta-plantas-cache'), JSON.stringify(plantas));
    renderizarVistasPrincipales();
}

// Muestra el mes actual, marca los días con tareas y conecta la navegación.
function renderizarCalendario() {
    const primerDiaMes = new Date(anioActual, mesActual, 1);
    let diaSemanaInicio = primerDiaMes.getDay() - 1;
    if (diaSemanaInicio < 0) diaSemanaInicio = 6;
    const dias = obtenerDiasDelMes(anioActual, mesActual);

    contenedorCalendario.innerHTML = `
        <div class="calendar-header">
            <h3>${nombresCalendario().meses[mesActual]}</h3>
            <div class="calendar-nav">
                <button id="prev-month" type="button">← Anterior</button>
                <button id="today" type="button">Hoy</button>
                <button id="next-month" type="button">Siguiente →</button>
            </div>
        </div>
        <label class="calendar-care-filter" for="calendar-care-filter">Mostrar en calendario
            <select id="calendar-care-filter">
                <option value="todos" ${filtroCalendario === 'todos' ? 'selected' : ''}>Todos los cuidados</option>
                <option value="riego" ${filtroCalendario === 'riego' ? 'selected' : ''}>Riego</option>
                <option value="fertilizacion" ${filtroCalendario === 'fertilizacion' ? 'selected' : ''}>Fertilización seca</option>
                <option value="fertilizacion_liquida" ${filtroCalendario === 'fertilizacion_liquida' ? 'selected' : ''}>Fertilización líquida</option>
            </select>
        </label>
        <div class="calendar-grid">
            ${nombresCalendario().dias.map(dia => `<div class="day-name">${dia}</div>`).join('')}
            ${Array(diaSemanaInicio).fill('<div class="day"></div>').join('')}
            ${dias.map(fecha => {
                const marcaciones = obtenerMarcacionesDia(fecha);
                const verRiego = filtroCalendario === 'todos' || filtroCalendario === 'riego';
                const verSeco = filtroCalendario === 'todos' || filtroCalendario === 'fertilizacion';
                const verLiquido = filtroCalendario === 'todos' || filtroCalendario === 'fertilizacion_liquida';
                const tieneRiegoVisible = verRiego && marcaciones.riego;
                const tieneSecoVisible = verSeco && marcaciones.fertilizacion;
                const tieneLiquidoVisible = verLiquido && marcaciones.fertilizacionLiquida;
                const esHoy = fecha.toDateString() === new Date().toDateString();
                const clases = ['day'];
                if (esHoy) clases.push('today');
                const tieneFertilizante = tieneSecoVisible || tieneLiquidoVisible;
                if (tieneRiegoVisible && tieneFertilizante) clases.push('both');
                else if (tieneRiegoVisible) clases.push('watering');
                else if (tieneFertilizante) clases.push('fertilizing');
                if (tieneLiquidoVisible) clases.push('liquid-fertilizing');
                const iconos = [];
                if (tieneRiegoVisible) iconos.push('<img src="img/regar.png" alt="Riego" class="day-icon">');
                if (tieneSecoVisible) iconos.push('<img src="img/abonar.png" alt="Seco" class="day-icon">');
                if (tieneLiquidoVisible) iconos.push('<span class="day-icon liquid-day-icon" role="img" aria-label="Fertilizante líquido" title="Fertilizante líquido"></span>');
                const etiquetas = [];
                if (tieneRiegoVisible) etiquetas.push('Riego');
                if (tieneSecoVisible) etiquetas.push('Seco');
                if (tieneLiquidoVisible) etiquetas.push('Liquido');
                const etiqueta = etiquetas.join(' + ');
                return `
                    <div class="${clases.join(' ')}" data-date="${fechaAString(fecha)}">
                        <div class="day-number">${fecha.getDate()}</div>
                        <div class="day-icons">${iconos.join('')}</div>
                        <div class="day-label">${etiqueta}</div>
                    </div>
                `;
            }).join('')}
        </div>
    `;

    document.getElementById('prev-month').addEventListener('click', () => {
        mesActual--;
        if (mesActual < 0) {
            mesActual = 11;
            anioActual--;
        }
        renderizarCalendario();
    });

    document.getElementById('next-month').addEventListener('click', () => {
        mesActual++;
        if (mesActual > 11) {
            mesActual = 0;
            anioActual++;
        }
        renderizarCalendario();
    });

    document.getElementById('today').addEventListener('click', () => {
        const hoy = new Date();
        mesActual = hoy.getMonth();
        anioActual = hoy.getFullYear();
        renderizarCalendario();
    });

    document.getElementById('calendar-care-filter').addEventListener('change', event => {
        filtroCalendario = event.target.value;
        renderizarCalendario();
    });

    contenedorCalendario.querySelectorAll('.day[data-date]').forEach(day => {
        day.addEventListener('click', () => {
            mostrarModalDia(parsearFechaYMD(day.dataset.date), filtroCalendario);
        });
    });
}

// Activa una pestaña y oculta las demás secciones.
function cambiarPestana(tabId) {
    secciones.forEach(section => section.classList.remove('active'));
    botonesPestana.forEach(btn => btn.classList.remove('active'));
    const targetSection = document.getElementById(`${tabId}-section`);
    const targetBtn = document.querySelector(`[data-tab="${tabId}"]`);
    if (targetSection) targetSection.classList.add('active');
    if (targetBtn) targetBtn.classList.add('active');
    if (tabId === 'diario') renderizarDiario();
    if (tabId === 'esquejes') renderizarEsquejes();
    if (tabId === 'salud') renderizarSalud();
}

function sincronizarFertilizanteCheckbox(checkbox, entrada) {
    if (!checkbox || !entrada) return;

    if (checkbox.checked) {
        entrada.disabled = true;
        entrada.value = '';
    } else {
        entrada.disabled = false;
        if (!entrada.value) entrada.value = '30';
    }
}

// Restablece el formulario para volver al modo «añadir planta».
function limpiarFormulario() {
    indiceEdicionActual = null;
    formularioPlanta.reset();
    document.getElementById('plant-notes').value = '';
    inputArchivoImagen.value = '';
    imagenVistaPrevia.src = IMAGEN_PREDETERMINADA;
    imagenVistaPrevia.classList.add('broken-image');
    vistaPreviaImagen.style.display = 'none';
    seleccionarNivelSolFormulario(NIVEL_SOL_PREDETERMINADO);
    document.getElementById('plant-location').value = '';
    document.getElementById('plant-reminder-water').checked = true;
    document.getElementById('plant-reminder-fertilizer').checked = true;
    document.getElementById('plant-reminder-time').value = '09:00';
    casillaSinFertilizanteSeco.checked = false;
    casillaSinFertilizanteLiquido.checked = false;
    sincronizarFertilizanteCheckbox(casillaSinFertilizanteSeco, document.getElementById('fertilizing-frequency'));
    sincronizarFertilizanteCheckbox(casillaSinFertilizanteLiquido, document.getElementById('liquid-fertilizing-frequency'));
    tituloFormulario.textContent = 'Añadir nueva planta';
    botonEnviar.textContent = 'Guardar planta';
    botonCancelarEdicion.classList.add('hidden');
}

// Carga una planta existente en el formulario para editarla.
function cargarFormularioEdicion(index) {
    const planta = plantas[index];
    if (!planta) return;

    indiceEdicionActual = index;
    tituloFormulario.textContent = 'Editar planta';
    botonEnviar.textContent = 'Guardar cambios';
    botonCancelarEdicion.classList.remove('hidden');
    document.getElementById('plant-name').value = planta.nombre;
    document.getElementById('plant-scientific-name').value = planta.nombrecientifico || '';
    document.getElementById('plant-location').value = planta.ubicacion || '';
    document.getElementById('plant-reminder-water').checked = planta.avisoriego !== false;
    document.getElementById('plant-reminder-fertilizer').checked = planta.avisoabono !== false;
    document.getElementById('plant-reminder-time').value = planta.horaaviso || '09:00';
    document.getElementById('plant-notes').value = planta.notas || '';
    document.getElementById('watering-frequency').value = planta.frecuenciariego;
    seleccionarNivelSolFormulario(planta.nivelsol);

    const noFertiliza = planta.frecuenciafertilizante === null;
    const noFertilizaLiquido = planta.frecuenciafertilizanteliquido === null;
    const fertilizingInput = document.getElementById('fertilizing-frequency');
    const liquidFertilizingInput = document.getElementById('liquid-fertilizing-frequency');
    casillaSinFertilizanteSeco.checked = noFertiliza;
    casillaSinFertilizanteLiquido.checked = noFertilizaLiquido;
    fertilizingInput.value = noFertiliza ? '' : planta.frecuenciafertilizante;
    liquidFertilizingInput.value = noFertilizaLiquido ? '' : planta.frecuenciafertilizanteliquido;
    sincronizarFertilizanteCheckbox(casillaSinFertilizanteSeco, fertilizingInput);
    sincronizarFertilizanteCheckbox(casillaSinFertilizanteLiquido, liquidFertilizingInput);

    imagenVistaPrevia.src = planta.imagen || IMAGEN_PREDETERMINADA;
    if (planta.imagen) {
        imagenVistaPrevia.classList.remove('broken-image');
        vistaPreviaImagen.style.display = 'block';
    } else {
        imagenVistaPrevia.classList.add('broken-image');
        vistaPreviaImagen.style.display = 'none';
    }
    inputArchivoImagen.value = '';
    cambiarPestana('control');
}

// Abre la ventana de un día para consultar tareas o registrar una actividad.
function obtenerTextoTipoActividad(tipo) {
    const textos = {
        riego: 'Riego',
        fertilizacion: 'Fertilizado seco',
        fertilizacion_liquida: 'Fertilizante liquido'
    };
    return textos[tipo] || tipo;
}

function obtenerTextoTiposActividad(tipos) {
    return tipos.map(obtenerTextoTipoActividad).join(' + ');
}

function crearBotonActividad(index, tipo, fecha, texto) {
    const boton = document.createElement('button');
    boton.className = 'task-btn';
    boton.type = 'button';
    boton.textContent = texto || `${obtenerTextoTipoActividad(tipo)} listo`;
    boton.addEventListener('click', () => {
        marcarAccionRealizada(parseInt(index, 10), tipo, fecha);
    });
    return boton;
}

function obtenerActividadesManualesPlanta(planta) {
    const actividades = [{ tipo: 'riego', texto: 'Registrar riego' }];

    if (usaFertilizanteSeco(planta)) {
        actividades.push({ tipo: 'fertilizacion', texto: 'Registrar seco' });
    }
    if (usaFertilizanteLiquido(planta)) {
        actividades.push({ tipo: 'fertilizacion_liquida', texto: 'Registrar liquido' });
    }
    if (usaFertilizanteSeco(planta) && usaFertilizanteLiquido(planta)) {
        actividades.push({ tipo: 'fertilizantes', texto: 'Registrar ambos fertilizantes' });
    }
    if (usaFertilizanteSeco(planta) || usaFertilizanteLiquido(planta)) {
        actividades.push({ tipo: 'todo', texto: 'Registrar todo' });
    }

    return actividades;
}

// Abre el modal de un dia con tareas programadas y registro manual.
function mostrarModalDia(fecha, filtro = 'todos') {
    const idioma = window.SuculentaI18n?.obtenerIdioma() || 'es';
    const locale = ({ es: 'es-ES', en: 'en-US', fr: 'fr-FR', it: 'it-IT', eo: 'eo', ia: 'ia' })[idioma] || 'es-ES';
    const fechaTexto = new Intl.DateTimeFormat(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(fecha);
    tituloModal.textContent = `Actividades para el ${fechaTexto}`;
    cuerpoModal.innerHTML = '';

    const tareas = obtenerPlantasParaFecha(fecha).filter(tarea => filtro === 'todos' || tarea.tipo === filtro);
    if (plantas.length === 0) {
        cuerpoModal.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Aun no hay plantas cargadas.</p>';
    } else {
        if (tareas.length === 0) {
            cuerpoModal.innerHTML = '<p style="text-align: center; color: var(--text-secondary); margin-bottom: 1rem;">No hay tareas programadas para este dia. Puedes registrar una actividad manualmente.</p>';
        }

        const plantasMap = {};
        tareas.forEach(tarea => {
            if (!plantasMap[tarea.index]) {
                plantasMap[tarea.index] = { planta: tarea.planta, tipos: [] };
            }
            plantasMap[tarea.index].tipos.push(tarea.tipo);
        });

        Object.entries(plantasMap).forEach(([index, data]) => {
            const item = document.createElement('div');
            item.className = 'task-card';
            item.innerHTML = `
                <div>
                    <h4>${escaparHTML(data.planta.nombre)}</h4>
                    <p>Tipo: ${obtenerTextoTiposActividad(data.tipos)}</p>
                    <p>Programado para: ${fechaAString(fecha)}</p>
                </div>
            `;

            const grupoBotones = document.createElement('div');
            grupoBotones.className = 'task-actions';

            data.tipos.forEach(tipo => {
                grupoBotones.appendChild(crearBotonActividad(index, tipo, fecha));
            });

            if (data.tipos.length > 1) {
                const todosBtn = document.createElement('button');
                todosBtn.className = 'task-btn task-btn-success';
                todosBtn.type = 'button';
                todosBtn.textContent = 'Registrar pendientes';
                todosBtn.addEventListener('click', () => {
                    marcarAccionRealizada(parseInt(index, 10), data.tipos, fecha);
                });
                grupoBotones.appendChild(todosBtn);
            }

            item.appendChild(grupoBotones);
            cuerpoModal.appendChild(item);
        });

        const registroManual = document.createElement('div');
        registroManual.className = 'task-card task-card-manual';
        registroManual.innerHTML = `
            <div>
                <h4>Registrar actividad manual</h4>
                <p>Elige una planta y marca solo las actividades que usa.</p>
            </div>
        `;

        const plantaSelect = document.createElement('select');
        plantaSelect.className = 'task-select';
        plantaSelect.innerHTML = plantas.map((planta, index) => `<option value="${index}">${escaparHTML(planta.nombre)}</option>`).join('');

        const accionesManuales = document.createElement('div');
        accionesManuales.className = 'task-actions manual-actions';

        function renderizarBotonesManuales() {
            const index = parseInt(plantaSelect.value, 10);
            const planta = plantas[index];
            accionesManuales.innerHTML = '';
            obtenerActividadesManualesPlanta(planta).forEach(({ tipo, texto }) => {
                const boton = document.createElement('button');
                boton.className = tipo === 'todo' || tipo === 'fertilizantes' ? 'task-btn task-btn-success' : 'task-btn';
                boton.type = 'button';
                boton.textContent = texto;
                boton.addEventListener('click', () => {
                    marcarAccionRealizada(index, tipo, fecha);
                });
                accionesManuales.appendChild(boton);
            });
        }

        plantaSelect.addEventListener('change', renderizarBotonesManuales);

        const controles = document.createElement('div');
        controles.className = 'manual-task-controls';
        controles.appendChild(plantaSelect);
        controles.appendChild(accionesManuales);
        registroManual.appendChild(controles);
        cuerpoModal.appendChild(registroManual);
        renderizarBotonesManuales();
    }

    modalDia.classList.remove('hidden');
}

// Cierra la ventana del calendario.
function cerrarModalDia() {
    modalDia.classList.add('hidden');
}

async function encolarFormularioPlanta(indice) {
    const plantaActual = indice === null ? null : plantas[indice];
    if (indice !== null && !plantaActual) throw new Error('No se encontró la planta a editar.');
    const datos = {
        nombre: document.getElementById('plant-name').value.trim(),
        nombrecientifico: document.getElementById('plant-scientific-name').value.trim(),
        ubicacion: document.getElementById('plant-location').value.trim(),
        notas: document.getElementById('plant-notes').value,
        nivelsol: obtenerNivelSolFormulario(),
        frecuenciariego: document.getElementById('watering-frequency').value,
        avisoriego: String(document.getElementById('plant-reminder-water').checked),
        avisoabono: String(document.getElementById('plant-reminder-fertilizer').checked),
        horaaviso: document.getElementById('plant-reminder-time').value || '09:00'
    };
    const fertilizerDry = casillaSinFertilizanteSeco.checked ? null : document.getElementById('fertilizing-frequency').value;
    const fertilizerLiquid = casillaSinFertilizanteLiquido.checked ? null : document.getElementById('liquid-fertilizing-frequency').value;
    datos.frecuenciafertilizante = fertilizerDry ?? 0;
    datos.frecuenciafertilizanteliquido = fertilizerLiquid ?? 0;
    if (plantaActual) {
        datos.fechaultimoriego = plantaActual.fechaultimoriego;
        const ahora = new Date().toISOString();
        datos.fechaultimafertilizacion = fertilizerDry === null ? '' : (plantaActual.fechaultimafertilizacion || ahora);
        datos.fechaultimafertilizacionliquida = fertilizerLiquid === null ? '' : (plantaActual.fechaultimafertilizacionliquida || ahora);
    } else {
        const ahora = new Date().toISOString();
        datos.fechaultimoriego = ahora;
        if (fertilizerDry !== null) datos.fechaultimafertilizacion = ahora;
        if (fertilizerLiquid !== null) datos.fechaultimafertilizacionliquida = ahora;
    }
    const file = inputArchivoImagen.files[0];
    const foto = file ? await comprimirFotoDiario(file) : null;
    const idLocal = plantaActual?.id || `local-${crypto.randomUUID()}`;
    guardarEnColaOffline({ tipo: 'planta-guardar', nueva: !plantaActual, idLocal, datos, foto, nombreArchivo: file?.name || 'planta.jpg', versionBase: plantaActual?.updated });
    if (plantaActual) normalizarPlanta(Object.assign(plantaActual, datos, foto ? { imagen: foto } : {}));
    else plantas.unshift(normalizarPlanta({ id: idLocal, ...datos, imagen: foto || IMAGEN_PREDETERMINADA, fechacreacion: new Date().toISOString() }));
    localStorage.setItem(claveLocal('suculenta-plantas-cache'), JSON.stringify(plantas));
}

// Registra la actividad como realizada en la fecha elegida.
async function marcarAccionRealizada(index, tipo, fecha) {

    const planta = plantas[index];
    if (!planta || !await confirmarAccionCuidado('Confirmar cuidado', '¿Registrar este cuidado ahora?')) return;

    const fechaISO = fecha.toISOString();
    const grupoDeshacer = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    const cambios = {};

    const tipos = Array.isArray(tipo) ? tipo : [tipo];

    const registrarRiego =
        tipos.includes('riego') ||
        tipos.includes('ambas') ||
        tipos.includes('todo');

    const registrarSeco =
        tipos.includes('fertilizacion') ||
        tipos.includes('ambas') ||
        tipos.includes('fertilizantes') ||
        tipos.includes('todo');

    const registrarLiquido =
        tipos.includes('fertilizacion_liquida') ||
        tipos.includes('fertilizantes') ||
        tipos.includes('todo');
    const eventos = [];

    if (registrarRiego) {
        const fechaAnterior = planta.fechaultimoriego || null;
        planta.fechaultimoriego = fechaISO;
        cambios.fechaultimoriego = fechaISO;
        eventos.push({ tipo: 'riego', campo: 'fechaultimoriego', fechaAnterior });
    }

    if (registrarSeco && usaFertilizanteSeco(planta)) {
        const fechaAnterior = planta.fechaultimafertilizacion || null;
        planta.fechaultimafertilizacion = fechaISO;
        cambios.fechaultimafertilizacion = fechaISO;
        eventos.push({ tipo: 'fertilizacion', campo: 'fechaultimafertilizacion', fechaAnterior });
    }

    if (registrarLiquido && usaFertilizanteLiquido(planta)) {
        const fechaAnterior = planta.fechaultimafertilizacionliquida || null;
        planta.fechaultimafertilizacionliquida = fechaISO;
        cambios.fechaultimafertilizacionliquida = fechaISO;
        eventos.push({ tipo: 'fertilizacion_liquida', campo: 'fechaultimafertilizacionliquida', fechaAnterior });
    }

    if (Object.keys(cambios).length === 0) return;

    try {

        const actualizado = await pb.collection("plantas").update(
            planta.id,
            cambios
        );
        planta.updated = actualizado.updated;
        for (const evento of eventos) {
            const nota = crearNotaDeshacerCuidado(grupoDeshacer, evento.tipo, evento.fechaAnterior);
            const registro = await pb.collection('cuidados').create({ user: usuarioActual.id, planta: planta.id, tipo: evento.tipo, fecha: fechaISO, nota });
            registrosCuidado.unshift(registro);
        }
        localStorage.setItem(claveLocal('suculenta-cuidados-cache'), JSON.stringify(registrosCuidado));

        renderizarVistasPrincipales();
        // Confirma el registro sin volver a abrir el panel completo del calendario.
        cerrarModalDia();
        mostrarAvisoCuidado('Cuidado registrado correctamente.');

    } catch (error) {

        console.error(error);
        if (modoLocalActivo || !navigator.onLine || error.status === 0 || error.name === 'TypeError') {
            eventos.forEach(evento => guardarEnColaOffline({
                tipo: 'cuidado',
                plantaId: planta.id,
                tipoCuidado: evento.tipo,
                fecha: fechaISO,
                nota: crearNotaDeshacerCuidado(grupoDeshacer, evento.tipo, evento.fechaAnterior),
                grupoDeshacer,
                cambios,
                versionBase: planta.updated
            }));
            mezclarCuidadosPendientes();
            localStorage.setItem(claveLocal('suculenta-cuidados-cache'), JSON.stringify(registrosCuidado));
            localStorage.setItem(claveLocal('suculenta-plantas-cache'), JSON.stringify(plantas));
            renderizarVistasPrincipales();
            cerrarModalDia();
            mostrarAvisoCuidado('Cuidado guardado en este dispositivo; se sincronizará cuando vuelva la conexión.');
            return;
        }
        alert("No se pudo registrar la acción.");

    }

}

async function manejarEnvioFormulario(e) {

    e.preventDefault();

    const nombre = document.getElementById("plant-name").value.trim();
    const nombreCientifico = document.getElementById("plant-scientific-name").value.trim();
    const notas = document.getElementById("plant-notes").value;
    const frecuenciaRiego = parseInt(document.getElementById("watering-frequency").value, 10);

    const nivelsol = obtenerNivelSolFormulario();

    const noFertiliza = casillaSinFertilizanteSeco.checked;
    const noFertilizaLiquido = casillaSinFertilizanteLiquido.checked;

    let frecuenciaFertilizante = null;
    let frecuenciaFertilizanteLiquido = null;

    if (!nombre) {
        alert("Ingresa el nombre de la planta.");
        return;
    }

    if (isNaN(frecuenciaRiego) || frecuenciaRiego < 1) {
        alert("La frecuencia de riego debe ser mayor que 0.");
        return;
    }

    if (!noFertiliza) {

        frecuenciaFertilizante = parseInt(
            document.getElementById("fertilizing-frequency").value,
            10
        );

        if (isNaN(frecuenciaFertilizante) || frecuenciaFertilizante < 1) {
            alert("Frecuencia de fertilizado inválida.");
            return;
        }

    }

    if (!noFertilizaLiquido) {

        frecuenciaFertilizanteLiquido = parseInt(
            document.getElementById("liquid-fertilizing-frequency").value,
            10
        );

        if (
            isNaN(frecuenciaFertilizanteLiquido) ||
            frecuenciaFertilizanteLiquido < 1
        ) {
            alert("Frecuencia de fertilizante líquido inválida.");
            return;
        }

    }

    try {

        const formData = new FormData();

        formData.append("nombre", nombre);
        formData.append("nombrecientifico", nombreCientifico);
        formData.append("ubicacion", document.getElementById('plant-location').value.trim());
        formData.append("avisoriego", String(document.getElementById('plant-reminder-water').checked));
        formData.append("avisoabono", String(document.getElementById('plant-reminder-fertilizer').checked));
        formData.append("horaaviso", document.getElementById('plant-reminder-time').value || '09:00');
        formData.append("notas", notas);
        formData.append("nivelsol", nivelsol);

        formData.append("frecuenciariego", frecuenciaRiego);

        // Se envía siempre: 0 indica "no usa fertilizante" y borra el valor anterior.
        formData.append("frecuenciafertilizante", frecuenciaFertilizante ?? 0);
        formData.append("frecuenciafertilizanteliquido", frecuenciaFertilizanteLiquido ?? 0);

        const archivo = inputArchivoImagen.files[0];

        if (archivo) {
            formData.append("imagen", archivo);
        }

        if (indiceEdicionActual !== null) {

            const planta = plantas[indiceEdicionActual];

            formData.append("fechaultimoriego", planta.fechaultimoriego);

            // Sin fertilizante se borra la fecha; al reactivarlo se cuenta desde hoy.
            formData.append(
                "fechaultimafertilizacion",
                frecuenciaFertilizante === null ? "" : (planta.fechaultimafertilizacion || new Date().toISOString())
            );
            formData.append(
                "fechaultimafertilizacionliquida",
                frecuenciaFertilizanteLiquido === null ? "" : (planta.fechaultimafertilizacionliquida || new Date().toISOString())
            );

            await pb.collection("plantas").update(
                planta.id,
                formData
            );

            alert("Planta actualizada.");

        } else {

            formData.append("user", usuarioActual.id);

            const ahora = new Date().toISOString();

            formData.append("fechaultimoriego", ahora);

            if (frecuenciaFertilizante !== null)
                formData.append(
                    "fechaultimafertilizacion",
                    ahora
                );

            if (frecuenciaFertilizanteLiquido !== null)
                formData.append(
                    "fechaultimafertilizacionliquida",
                    ahora
                );

            await pb.collection("plantas").create(
                formData
            );

            alert("Planta agregada.");

        }

        await cargarPlantas();

        limpiarFormulario();

        renderizarVistasPrincipales();

    }  catch (error) {

    console.error(error);
    if (modoLocalActivo || !navigator.onLine || error.status === 0 || error.name === 'TypeError') {
        try {
            await encolarFormularioPlanta(indiceEdicionActual);
            limpiarFormulario();
            renderizarVistasPrincipales();
            alert('Guardé el cambio en este dispositivo; se sincronizará cuando vuelva la conexión.');
            return;
        } catch (offlineError) { alert(offlineError.message || 'No se pudo guardar la planta sin conexión.'); return; }
    }
    alert(JSON.stringify(error.response, null, 2));
}

}


// Configura el diario, las mediciones ambientales, la identificación y los recordatorios.
function leerCacheLocal(clave) {
    try { return JSON.parse(localStorage.getItem(claveLocal(clave)) || '[]'); } catch { return []; }
}

function migrarColaPerfilLocal(usuario) {
    const idLocal = `local-${(localStorage.getItem(CLAVE_PERFIL_LOCAL) || 'Local').toLocaleLowerCase().replace(/[^a-z0-9_-]/g, '-')}`;
    const sufijos = ['suculenta-cola-offline', 'suculenta-plantas-cache', 'suculenta-cuidados-cache', 'suculenta-diario-cache', 'suculenta-ambiente-cache', 'suculenta-esquejes-cache', 'suculenta-salud-cache', 'suculenta-ids-sincronizados'];
    for (const sufijo of sufijos) {
        const origen = `${sufijo}:${idLocal}`, destino = `${sufijo}:${usuario.id}`;
        const anterior = localStorage.getItem(origen);
        if (!anterior) continue;
        if (sufijo === 'suculenta-cola-offline') localStorage.setItem(destino, JSON.stringify([...JSON.parse(anterior), ...JSON.parse(localStorage.getItem(destino) || '[]')]));
        else if (!localStorage.getItem(destino)) localStorage.setItem(destino, anterior);
        localStorage.removeItem(origen);
    }
}

function claveLocal(sufijo) {
    return `${sufijo}:${usuarioActual?.id || 'anonimo'}`;
}

function leerRegistrosLocales(sufijo) {
    try { return JSON.parse(localStorage.getItem(claveLocal(sufijo)) || '{}'); }
    catch (error) { return {}; }
}

function guardarRegistrosLocales(sufijo, datos) {
    localStorage.setItem(claveLocal(sufijo), JSON.stringify(datos));
}

function leerColaOffline() {
    try { return JSON.parse(localStorage.getItem(claveLocal('suculenta-cola-offline')) || '[]'); }
    catch (error) { return []; }
}

function guardarEnColaOffline(operacion) {
    const cola = leerColaOffline();
    const nuevaCola = [...cola, { ...operacion, queuedAt: new Date().toISOString() }];
    const serializada = JSON.stringify(nuevaCola);
    if (serializada.length > 1700000) throw new Error('La cola local está casi llena. Conéctate para sincronizar antes de guardar más fotos sin conexión.');
    localStorage.setItem(claveLocal('suculenta-cola-offline'), serializada);
    actualizarEstadoSincronizacion();
}

function archivoDesdeDataURL(dataURL, nombre) {
    const [cabecera, datos] = dataURL.split(',');
    const tipo = cabecera.match(/data:(.*?);base64/)?.[1] || 'image/jpeg';
    const binario = atob(datos);
    const bytes = new Uint8Array(binario.length);
    for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
    return new File([bytes], nombre || 'foto.jpg', { type: tipo });
}

function actualizarEstadoSincronizacion() {
    const pendientes = leerColaOffline().length;
    let aviso = document.getElementById('sync-status');
    if (!aviso) {
        aviso = document.createElement('p');
        aviso.id = 'sync-status';
        aviso.className = 'sync-status';
        document.querySelector('.plants-section .plant-tools')?.before(aviso);
    }
    if (aviso) aviso.textContent = pendientes ? `${pendientes} cambio${pendientes === 1 ? '' : 's'} pendiente${pendientes === 1 ? '' : 's'} de sincronizar${navigator.onLine ? '…' : ' · sin conexión'}` : (navigator.onLine ? 'Todo sincronizado' : 'Sin conexión · se muestran los datos guardados');
}

async function procesarColaOffline() {
    if (modoLocalActivo || !navigator.onLine || !usuarioActual) return;
    let cola = leerColaOffline();
    if (!cola.length) { actualizarEstadoSincronizacion(); return; }
    const idsLocales = JSON.parse(localStorage.getItem(claveLocal('suculenta-ids-sincronizados')) || '{}');
    const pendientes = [];
    const modificadosEnEstaCola = new Set();
    const comprobarConflicto = async (idLocal, idRemoto, versionBase) => {
        if (!versionBase || modificadosEnEstaCola.has(idLocal)) return true;
        const remoto = await pb.collection('plantas').getOne(idRemoto);
        if (!remoto.updated || remoto.updated === versionBase) return true;
        return window.confirmarEmergenteApp(`“${remoto.nombre}” cambió en otro dispositivo desde que guardaste sin conexión. Aceptar conserva esta versión; Cancelar descarta este cambio pendiente y carga la versión del servidor.`, 'Resolver conflicto');
    };
    for (let indice = 0; indice < cola.length; indice++) {
        const op = cola[indice];
        try {
            if (op.tipo === 'registro-crear') {
                const campos = { ...op.datos, user: usuarioActual.id, planta: idsLocales[op.datos.planta] || op.datos.planta };
                let creado;
                if (op.fotos?.length) {
                    const datos = new FormData();
                    Object.entries(campos).forEach(([campo, valor]) => datos.append(campo, String(valor)));
                    op.fotos.forEach((foto, i) => datos.append('fotos', archivoDesdeDataURL(foto, `esqueje-${Date.now()}-${i + 1}.jpg`)));
                    creado = await pb.collection(op.coleccion).create(datos);
                } else creado = await pb.collection(op.coleccion).create(campos);
                if (op.idLocal) idsLocales[op.idLocal] = creado.id;
            } else if (op.tipo === 'registro-eliminar') {
                const remoto = idsLocales[op.id] || op.id; if (!remoto.startsWith('local-')) await pb.collection(op.coleccion).delete(remoto); delete idsLocales[op.id];
            } else if (op.tipo === 'registro-actualizar') {
                const remoto = idsLocales[op.id] || op.id; if (!remoto.startsWith('local-')) await pb.collection(op.coleccion).update(remoto, op.cambios);
            } else if (op.tipo === 'registro-fotos') {
                const remoto = idsLocales[op.id] || op.id;
                if (!remoto.startsWith('local-')) {
                    const datos = new FormData();
                    (op.fotos || []).forEach((foto, i) => datos.append('fotos+', archivoDesdeDataURL(foto, `avance-esqueje-${Date.now()}-${i + 1}.jpg`)));
                    await pb.collection(op.coleccion).update(remoto, datos);
                }
            } else if (op.tipo === 'planta-guardar') {
                const fd = new FormData();
                Object.entries(op.datos).forEach(([k, v]) => fd.append(k, v));
                if (op.foto) fd.append('imagen', archivoDesdeDataURL(op.foto, op.nombreArchivo));
                let registro;
                if (op.nueva) {
                    fd.append('user', usuarioActual.id);
                    registro = await pb.collection('plantas').create(fd);
                    idsLocales[op.idLocal] = registro.id;
                    modificadosEnEstaCola.add(op.idLocal);
                } else {
                    const id = idsLocales[op.idLocal] || op.idLocal;
                    if (!await comprobarConflicto(op.idLocal, id, op.versionBase)) continue;
                    registro = await pb.collection('plantas').update(id, fd);
                    modificadosEnEstaCola.add(op.idLocal);
                }
            } else if (op.tipo === 'planta-eliminar') {
                const remoteId = idsLocales[op.idLocal] || op.idLocal;
                if (!await comprobarConflicto(op.idLocal, remoteId, op.versionBase)) continue;
                await pb.collection('plantas').delete(remoteId);
                delete idsLocales[op.idLocal];
            } else if (op.tipo === 'planta-notas') {
                const remoteId = idsLocales[op.idLocal] || op.idLocal;
                if (!await comprobarConflicto(op.idLocal, remoteId, op.versionBase)) continue;
                await pb.collection('plantas').update(remoteId, { notas: op.notas });
                modificadosEnEstaCola.add(op.idLocal);
            } else if (op.tipo === 'galeria-agregar') {
                const remoteId = idsLocales[op.idLocal] || op.idLocal;
                if (!await comprobarConflicto(op.idLocal, remoteId, op.versionBase)) continue;
                const remota = await pb.collection('plantas').getOne(remoteId);
                const fechasExistentes = normalizarFechasGaleria(remota.fotosgaleriafechas, normalizarFotosGaleria(remota.fotosgaleria).length);
                const fechasNuevas = op.fechas || (op.fotos || []).map(() => fechaAString(new Date()));
                const fd = new FormData();
                // Mantiene las fotos anteriores al sincronizar cargas de galería hechas sin conexión.
                (op.fotos || []).forEach((foto, i) => fd.append('fotosgaleria+', archivoDesdeDataURL(foto, `galeria-${i + 1}.jpg`)));
                fd.append('fotosgaleriafechas', JSON.stringify(fechasExistentes.concat(fechasNuevas)));
                await pb.collection('plantas').update(remoteId, fd);
                modificadosEnEstaCola.add(op.idLocal);
            } else if (op.tipo === 'galeria-eliminar') {
                const remoteId = idsLocales[op.idLocal] || op.idLocal;
                if (!await comprobarConflicto(op.idLocal, remoteId, op.versionBase)) continue;
                const fd = new FormData();
                const remota = await pb.collection('plantas').getOne(remoteId);
                const fotosRemotas = normalizarFotosGaleria(remota.fotosgaleria);
                const fechasRemotas = normalizarFechasGaleria(remota.fotosgaleriafechas, fotosRemotas.length);
                const indiceFoto = fotosRemotas.indexOf(op.nombreArchivo);
                const fechasNuevas = op.fechas || fechasRemotas.filter((_, indice) => indice !== indiceFoto);
                fd.append('fotosgaleria-', op.nombreArchivo);
                fd.append('fotosgaleriafechas', JSON.stringify(fechasNuevas));
                await pb.collection('plantas').update(remoteId, fd);
                modificadosEnEstaCola.add(op.idLocal);
            } else if (op.tipo === 'cuidado') {
                const plantaId = idsLocales[op.plantaId] || op.plantaId;
                if (!await comprobarConflicto(op.plantaId, plantaId, op.versionBase)) continue;
                await pb.collection('plantas').update(plantaId, op.cambios);
                modificadosEnEstaCola.add(op.plantaId);
                await pb.collection('cuidados').create({ user: usuarioActual.id, planta: plantaId, tipo: op.tipoCuidado, fecha: op.fecha, nota: op.nota || '' });
            } else if (op.tipo === 'diario-crear') {
                const plantaId = idsLocales[op.plantaId] || op.plantaId;
                const fd = new FormData();
                fd.append('user', usuarioActual.id);
                fd.append('planta', plantaId);
                fd.append('fecha', op.fecha);
                fd.append('texto', op.texto);
                if (op.foto) fd.append('foto', archivoDesdeDataURL(op.foto, op.nombreArchivo));
                await pb.collection('diario').create(fd);
            } else if (op.tipo === 'diario-eliminar') {
                await pb.collection('diario').delete(op.id);
            } else if (op.tipo === 'ambiente') {
                const registro = { user: usuarioActual.id, planta: idsLocales[op.plantaId] || op.plantaId, fecha: op.fecha };
                if (op.temperatura !== null && op.temperatura !== undefined) registro.temperatura = op.temperatura;
                if (op.humedad !== null && op.humedad !== undefined) registro.humedad = op.humedad;
                const registroGuardado = await pb.collection('mediciones_ambiente').create(registro);
                medicionesAmbiente.unshift(registroGuardado);
                localStorage.setItem(claveLocal('suculenta-ambiente-cache'), JSON.stringify(medicionesAmbiente));
            }
        } catch (error) {
            console.warn('La sincronización quedó pendiente.', error);
            pendientes.push(...cola.slice(indice));
            break;
        }
    }
    localStorage.setItem(claveLocal('suculenta-ids-sincronizados'), JSON.stringify(idsLocales));
    localStorage.setItem(claveLocal('suculenta-cola-offline'), JSON.stringify(pendientes));
    if (!pendientes.length) {
        await cargarPlantas();
        renderizarVistasPrincipales();
    }
    actualizarEstadoSincronizacion();
}

window.addEventListener('online', procesarColaOffline);
window.addEventListener('offline', actualizarEstadoSincronizacion);

function renderizarDiario() {
    const contenedor = document.getElementById('diary-content');
    if (!contenedor) return;
    if (!plantas.length) {
        contenedor.innerHTML = '<p class="empty-state">Agrega una planta para llevar su diario.</p>';
        return;
    }
    const ambiente = leerRegistrosLocales('suculenta-ambiente');
    contenedor.innerHTML = plantas.map((planta, index) => {
        const entradas = diarioNube.filter(entrada => entrada.planta === planta.id || entrada.plantaId === planta.id);
        const fotosDiario = entradas
            .filter(entrada => obtenerFotoDiarioURL(entrada))
            .sort((a, b) => new Date(a.fecha || a.date || 0) - new Date(b.fecha || b.date || 0));
        const medicion = ambiente[planta.id] || {};
        const cuidados = registrosCuidado.filter(registro => (registro.planta === planta.id || registro.plantaId === planta.id)).slice(0, 12);
        return `<article class="diary-plant-card">
            <h3 data-no-translate>${escaparHTML(planta.nombre)}</h3>
            <p class="plant-location">${planta.nombrecientifico ? `<span data-no-translate>${escaparHTML(planta.nombrecientifico)}</span>` : 'Especie sin identificar'} · 📍 ${planta.ubicacion ? `<span data-no-translate>${escaparHTML(planta.ubicacion)}</span>` : 'Ubicación sin indicar'} · ${escaparHTML(obtenerInfoSol(planta.nivelsol).label)}</p>
            <form class="environment-form" data-plant-index="${index}">
                <h4>Condiciones actuales</h4>
                <label>Temperatura (°C)<input name="temperature" type="number" step="0.1" min="-20" max="60" value="${escaparHTML(medicion.temperature ?? '')}" placeholder="Ej. 22"></label>
                <label>Humedad ambiental (%)<input name="humidity" type="number" step="1" min="0" max="100" value="${escaparHTML(medicion.humidity ?? '')}" placeholder="Ej. 45"></label>
                <button type="submit" class="secondary-btn">Guardar medición</button>
            </form>
            <p class="environment-advice">${generarConsejoAmbiente(planta, medicion)}</p>
            <div class="climate-alerts" aria-live="polite">${generarAlertasClimaticas(planta, medicion)}</div>
            <form class="diary-form" data-plant-index="${index}">
                <h4>Registrar crecimiento o cuidado</h4>
                <textarea name="entry" rows="3" maxlength="1200" required placeholder="Describe cambios, brotes, floración o cuidados..."></textarea>
                <label>Foto (opcional)<input name="photo" type="file" accept="image/*"></label>
                <button type="submit">Guardar entrada</button>
            </form>
            <h4>Historial de cuidados</h4>
            <div class="care-history">${cuidados.length ? cuidados.map(c => {
                const notaVisible = c.nota && !c.nota.startsWith(PREFIJO_METADATOS_DESHACER_CUIDADO) ? ` · <span data-no-translate>${escaparHTML(c.nota)}</span>` : '';
                return `<p><time>${escaparHTML(formatearFechaGuardada(c.fecha))}</time> · ${escaparHTML(obtenerTextoTipoActividad(c.tipo))}${c.pending ? ' · pendiente de sincronizar' : ''}${notaVisible}</p>`;
            }).join('') : '<p class="empty-state">Todavía no hay cuidados registrados.</p>'}</div>
            <div class="diary-entries">${entradas.length ? entradas.map((entrada, entryIndex) => `<article class="diary-entry">
                <time>${escaparHTML(formatearFechaGuardada(entrada.fecha || entrada.date))}</time>${entrada.pending ? '<small> · pendiente de sincronizar</small>' : ''}<p data-no-translate>${escaparHTML(entrada.texto ?? entrada.text ?? '')}</p>
                ${obtenerFotoDiarioURL(entrada) ? `<button class="diary-photo-button" type="button" data-record-id="${escaparHTML(entrada.id)}"><img src="${escaparHTML(obtenerFotoDiarioURL(entrada))}" alt="Foto del diario de ${escaparHTML(planta.nombre)}"></button>` : ''}
                <button class="diary-delete-button" type="button" data-record-id="${escaparHTML(entrada.id)}" data-plant-id="${escaparHTML(planta.id)}" data-entry-index="${entryIndex}">Eliminar entrada</button>
            </article>`).join('') : '<p class="empty-state">Todavía no hay entradas.</p>'}</div>
            ${fotosDiario.length >= 2 ? `<section class="photo-comparison" data-plant-index="${index}" aria-label="Comparar fotos de ${escaparHTML(planta.nombre)}">
                <h4>Comparar crecimiento</h4>
                <p>Elige dos fechas para ver cómo cambió tu planta.</p>
                <div class="photo-comparison-controls">
                    <label>Foto anterior<select name="photo-before">${fotosDiario.map((foto, fotoIndex) => `<option value="${escaparHTML(foto.id)}" ${fotoIndex === 0 ? 'selected' : ''}>${escaparHTML(formatearFechaGuardada(foto.fecha || foto.date))}</option>`).join('')}</select></label>
                    <label>Foto posterior<select name="photo-after">${fotosDiario.map((foto, fotoIndex) => `<option value="${escaparHTML(foto.id)}" ${fotoIndex === fotosDiario.length - 1 ? 'selected' : ''}>${escaparHTML(formatearFechaGuardada(foto.fecha || foto.date))}</option>`).join('')}</select></label>
                </div>
                <div class="photo-comparison-images">
                    ${fotosDiario.map((foto, fotoIndex) => `<figure data-photo-index="${fotoIndex}" class="${fotoIndex === 0 ? 'selected' : ''}"><img src="${escaparHTML(obtenerFotoDiarioURL(foto))}" alt="${escaparHTML(planta.nombre)} el ${escaparHTML(formatearFechaGuardada(foto.fecha || foto.date))}" loading="lazy"><figcaption>${escaparHTML(formatearFechaGuardada(foto.fecha || foto.date))}</figcaption></figure>`).join('')}
                </div>
            </section>` : ''}
        </article>`;
    }).join('');

    contenedor.querySelectorAll('.photo-comparison').forEach(comparison => {
        const plantIndex = Number(comparison.dataset.plantIndex);
        const plant = plantas[plantIndex];
        const photos = diarioNube
            .filter(entry => (entry.planta === plant?.id || entry.plantaId === plant?.id) && obtenerFotoDiarioURL(entry))
            .sort((a, b) => new Date(a.fecha || a.date || 0) - new Date(b.fecha || b.date || 0));
        const updateComparison = () => {
            const before = comparison.querySelector('[name="photo-before"]');
            const after = comparison.querySelector('[name="photo-after"]');
            const beforePhoto = photos.find(entry => String(entry.id) === before.value);
            const afterPhoto = photos.find(entry => String(entry.id) === after.value);
            comparison.querySelectorAll('figure').forEach((figure, photoIndex) => {
                const selected = String(photos[photoIndex]?.id) === before.value || String(photos[photoIndex]?.id) === after.value;
                figure.classList.toggle('selected', selected);
                figure.hidden = !selected;
            });
            const selectedPhotos = [beforePhoto, afterPhoto];
            comparison.querySelectorAll('figure').forEach(figure => {
                const photo = photos[Number(figure.dataset.photoIndex)];
                if (!selectedPhotos.includes(photo)) return;
                figure.querySelector('img').src = obtenerFotoDiarioURL(photo);
                figure.querySelector('figcaption').textContent = formatearFechaGuardada(photo.fecha || photo.date);
                figure.hidden = false;
            });
        };
        comparison.querySelectorAll('select').forEach(select => select.addEventListener('change', () => {
            const other = comparison.querySelector(select.name === 'photo-before' ? '[name="photo-after"]' : '[name="photo-before"]');
            if (select.value === other.value) other.value = photos.find(photo => String(photo.id) !== select.value)?.id || other.value;
            updateComparison();
        }));
        updateComparison();
    });

    contenedor.querySelectorAll('.environment-form').forEach(form => form.addEventListener('submit', async e => {
        e.preventDefault();
        const planta = plantas[Number(form.dataset.plantIndex)];
        const temperature = form.elements.temperature.value;
        const humidity = form.elements.humidity.value;
        const fecha = new Date().toISOString();
        const datos = leerRegistrosLocales('suculenta-ambiente');
        datos[planta.id] = { temperature: temperature === '' ? null : Number(temperature), humidity: humidity === '' ? null : Number(humidity), date: fechaAString(new Date()) };
        guardarRegistrosLocales('suculenta-ambiente', datos);
        const operacion = { tipo: 'ambiente', plantaId: planta.id, fecha, temperatura: temperature === '' ? null : Number(temperature), humedad: humidity === '' ? null : Number(humidity) };
        if (!modoLocalActivo && navigator.onLine) {
            try {
                const registro = { user: usuarioActual.id, planta: planta.id, fecha };
                if (operacion.temperatura !== null) registro.temperatura = operacion.temperatura;
                if (operacion.humedad !== null) registro.humedad = operacion.humedad;
                await pb.collection('mediciones_ambiente').create(registro);
            } catch (error) {
                if (modoLocalActivo || !navigator.onLine || error.status === 0 || error.name === 'TypeError') {
                    try { guardarEnColaOffline(operacion); }
                    catch (queueError) { alert(queueError.message); }
                }
                else alert('La medición quedó en este dispositivo, pero PocketBase no la aceptó. Revisa la colección mediciones_ambiente.');
            }
        } else {
            try { guardarEnColaOffline(operacion); }
            catch (queueError) { alert(queueError.message); }
        }
        renderizarDiario();
    }));
    contenedor.querySelectorAll('.diary-form').forEach(form => form.addEventListener('submit', async e => {
        e.preventDefault();
        const planta = plantas[Number(form.dataset.plantIndex)];
        const texto = form.elements.entry.value.trim();
        if (!texto) return;
        try {
            const file = form.elements.photo.files[0];
            const photo = file ? await comprimirFotoDiario(file) : null;
            const fecha = new Date().toISOString();
            if (!modoLocalActivo && navigator.onLine) {
                const fd = new FormData();
                fd.append('user', usuarioActual.id);
                fd.append('planta', planta.id);
                fd.append('fecha', fecha);
                fd.append('texto', texto);
                if (photo) fd.append('foto', archivoDesdeDataURL(photo, file.name || 'diario.jpg'));
                const registro = await pb.collection('diario').create(fd);
                diarioNube.unshift(registro);
            } else {
                const op = { tipo: 'diario-crear', plantaId: planta.id, fecha, texto, foto: photo, nombreArchivo: file?.name || 'diario.jpg' };
                guardarEnColaOffline(op);
                diarioNube.unshift({ id: `local-${Date.now()}`, planta: planta.id, fecha, texto, fotoData: photo, pending: true });
            }
            localStorage.setItem(claveLocal('suculenta-diario-cache'), JSON.stringify(diarioNube));
            renderizarDiario();
        } catch (error) {
            if (modoLocalActivo || !navigator.onLine || error.status === 0 || error.name === 'TypeError') {
                try {
                    const file = form.elements.photo.files[0];
                    const photo = file ? await comprimirFotoDiario(file) : null;
                    const entry = { tipo: 'diario-crear', plantaId: planta.id, fecha: new Date().toISOString(), texto, foto: photo, nombreArchivo: file?.name || 'diario.jpg' };
                    guardarEnColaOffline(entry);
                    diarioNube.unshift({ id: `local-${Date.now()}`, planta: planta.id, fecha: entry.fecha, texto, fotoData: photo, pending: true });
                    localStorage.setItem(claveLocal('suculenta-diario-cache'), JSON.stringify(diarioNube));
                    renderizarDiario();
                    return;
                } catch (offlineError) { alert(offlineError.message || 'No se pudo guardar la entrada sin conexión.'); return; }
            }
            alert('No se pudo guardar la entrada. Comprueba la conexión y el esquema de PocketBase.');
        }
    }));
    contenedor.querySelectorAll('.diary-delete-button').forEach(button => button.addEventListener('click', async () => {
        if (!await window.confirmarEmergenteApp('¿Eliminar esta entrada del diario?', 'Confirmar eliminación')) return;
        const id = button.dataset.recordId;
        const entrada = diarioNube.find(item => item.id === id);
        try {
            if (id.startsWith('legacy-')) {
                const datos = leerRegistrosLocales('suculenta-diario');
                datos[button.dataset.plantId]?.splice(Number(button.dataset.entryIndex), 1);
                guardarRegistrosLocales('suculenta-diario', datos);
            } else if (id.startsWith('local-')) {
                const cola = leerColaOffline().filter(op => !(op.tipo === 'diario-crear' && op.plantaId === button.dataset.plantId && op.fecha === entrada?.fecha));
                localStorage.setItem(claveLocal('suculenta-cola-offline'), JSON.stringify(cola));
            } else if (!modoLocalActivo && navigator.onLine) await pb.collection('diario').delete(id);
            else guardarEnColaOffline({ tipo: 'diario-eliminar', id });
            diarioNube = diarioNube.filter(item => item.id !== id);
            localStorage.setItem(claveLocal('suculenta-diario-cache'), JSON.stringify(diarioNube));
            actualizarEstadoSincronizacion();
            renderizarDiario();
        } catch (error) { alert('No se pudo eliminar la entrada.'); }
    }));
    contenedor.querySelectorAll('.diary-photo-button').forEach(button => button.addEventListener('click', () => {
        const entrada = diarioNube.find(item => item.id === button.dataset.recordId);
        const photo = obtenerFotoDiarioURL(entrada);
        if (!photo) return;
        document.getElementById('diary-photo-view').src = photo;
        document.getElementById('diary-photo-modal').classList.remove('hidden');
    }));
}

function obtenerFotoDiarioURL(entrada) {
    if (!entrada) return '';
    if (entrada.fotoData) return entrada.fotoData;
    if (entrada.foto) return pb.files.getURL(entrada, entrada.foto);
    return '';
}

function generarConsejoAmbiente(planta, medicion) {
    if (medicion.temperature === null || medicion.temperature === undefined || medicion.humidity === null || medicion.humidity === undefined) {
        return 'Registra temperatura y humedad para recibir una sugerencia general. Las condiciones ideales dependen de la especie.';
    }
    const consejos = [];
    if (medicion.temperature < 10) consejos.push('La temperatura es baja para muchas suculentas; considera protegerla del frío.');
    else if (medicion.temperature > 32) consejos.push('Hace mucho calor; evita el sol fuerte y revisa que haya buena ventilación.');
    else consejos.push('La temperatura está en un rango moderado para muchas suculentas.');
    if (medicion.humidity > 70) consejos.push('La humedad es alta: mejora la ventilación y evita mojar las hojas.');
    else if (medicion.humidity < 25) consejos.push('El ambiente está seco; evita compensarlo con riegos excesivos.');
    else consejos.push('La humedad ambiental está en un rango moderado.');
    consejos.push(`Preferencia de luz configurada: ${obtenerInfoSol(planta.nivelsol).label.toLowerCase()}.`);
    return `${consejos.join(' ')} Recomendación orientativa, no específica de especie.`;
}

function generarAlertasClimaticas(planta, medicion) {
    const temperatura = Number(medicion.temperature);
    const humedad = Number(medicion.humidity);
    const tieneTemperatura = medicion.temperature !== null && medicion.temperature !== undefined && medicion.temperature !== '' && Number.isFinite(temperatura);
    const tieneHumedad = medicion.humidity !== null && medicion.humidity !== undefined && medicion.humidity !== '' && Number.isFinite(humedad);
    if (!tieneTemperatura && !tieneHumedad) return '';

    const ubicacionExterior = /balc[oó]n|exterior|patio|terraza/i.test(planta.ubicacion || '');
    const alertas = [];
    if (tieneTemperatura && temperatura <= 5) {
        alertas.push({ nivel: 'critical', mensaje: `Riesgo de frío intenso (${temperatura} °C). ${ubicacionExterior ? 'Lleva la planta al interior o protégela del viento y las heladas.' : 'Aléjala de ventanas frías y corrientes de aire.'}` });
    } else if (tieneTemperatura && temperatura < 10) {
        alertas.push({ nivel: 'warning', mensaje: `Temperatura baja (${temperatura} °C). ${ubicacionExterior ? 'Considera resguardarla en un sitio cubierto.' : 'Evita las corrientes frías.'}` });
    }
    if (tieneTemperatura && temperatura >= 35) {
        alertas.push({ nivel: 'critical', mensaje: `Calor intenso (${temperatura} °C). Muévela de la exposición directa al sol y mejora la ventilación.` });
    } else if (tieneTemperatura && temperatura > 32) {
        alertas.push({ nivel: 'warning', mensaje: `Temperatura elevada (${temperatura} °C). Vigila quemaduras y evita el sol fuerte de la tarde.` });
    }
    if (tieneHumedad && humedad >= 80) {
        alertas.push({ nivel: 'warning', mensaje: `Humedad ambiental muy alta (${humedad} %). Mejora la circulación de aire y evita mojar las hojas.` });
    }

    if (!alertas.length) return '<p class="climate-alert climate-alert-ok">Sin alertas con la última medición. Las condiciones pueden variar entre mediciones.</p>';
    return alertas.map(alerta => `<p class="climate-alert climate-alert-${alerta.nivel}" role="status">${escaparHTML(alerta.mensaje)}</p>`).join('');
}

async function archivoComoDataURL(url, nombreArchivo = 'archivo') {
    const opciones = url.startsWith(POCKETBASE_URL)
        ? { headers: cabecerasAccesoTunel(), cache: 'no-store' }
        : { cache: 'no-store' };
    let respuesta;
    // Reintenta fallos transitorios para evitar que una foto deje incompleto todo el respaldo.
    for (let intento = 0; intento < 3; intento++) {
        try {
            respuesta = await fetch(url, opciones);
            if (respuesta.ok) break;
            if (respuesta.status < 500 || intento === 2) {
                throw new Error(`No se pudo incluir la foto "${nombreArchivo}" en el respaldo (HTTP ${respuesta.status}).`);
            }
        } catch (error) {
            if (intento === 2 || error.message.includes('No se pudo incluir')) throw error;
        }
        await new Promise(resolve => setTimeout(resolve, 350 * (intento + 1)));
    }
    const blob = await respuesta.blob();
    return await new Promise((resolve, reject) => {
        const lector = new FileReader();
        lector.onload = () => resolve(lector.result);
        lector.onerror = () => reject(new Error(`No se pudo leer la foto "${nombreArchivo}" para el respaldo.`));
        lector.readAsDataURL(blob);
    });
}

async function prepararRespaldo(incluirFotos) {
    if (!usuarioActual || !navigator.onLine) throw new Error('Conéctate a PocketBase para crear un respaldo completo.');
    await procesarColaOffline();
    if (leerColaOffline().length) throw new Error('Hay cambios pendientes. Espera a que se sincronicen antes de exportar.');
    await cargarRegistrosSincronizados();
    const registrosPlantas = await pb.collection('plantas').getFullList({ sort: 'created', filter: `user="${usuarioActual.id}"` });
    const [registrosEsquejes, registrosSaludBackup] = await Promise.all([
        pb.collection('esquejes').getFullList({ sort: 'created', filter: `user="${usuarioActual.id}"` }),
        pb.collection('incidentes_salud').getFullList({ sort: 'created', filter: `user="${usuarioActual.id}"` })
    ]);
    const adjuntarArchivos = async (registro, campos) => {
        const archivos = {};
        for (const campo of campos) {
            const nombres = Array.isArray(registro[campo]) ? registro[campo] : (registro[campo] ? [registro[campo]] : []);
            archivos[campo] = [];
            for (const nombre of nombres) archivos[campo].push({ nombre, data: await archivoComoDataURL(pb.files.getURL(registro, nombre), nombre) });
        }
        return archivos;
    };
    const plantasExportadas = [];
    for (const original of registrosPlantas) {
        const copia = { ...original };
        if (incluirFotos) copia.__archivos = await adjuntarArchivos(original, ['imagen', 'fotosgaleria']);
        else { delete copia.imagen; delete copia.fotosgaleria; }
        plantasExportadas.push(copia);
    }
    const diarioExportado = [];
    for (const registro of diarioNube) {
        const copia = { ...registro };
        if (incluirFotos) copia.__archivos = registro.fotoData
            ? { foto: [{ nombre: 'diario.jpg', data: registro.fotoData }] }
            : await adjuntarArchivos(registro, ['foto']);
        else delete copia.foto;
        delete copia.fotoData;
        diarioExportado.push(copia);
    }
    // Mantiene los metadatos de los registros, pero omite los binarios si el usuario desactiva las fotos.
    const respaldarRegistrosConFotos = async (registros, campoFoto) => {
        const resultado = [];
        for (const original of registros) {
            const copia = { ...original };
            if (incluirFotos) copia.__archivos = await adjuntarArchivos(original, [campoFoto]);
            else delete copia[campoFoto];
            resultado.push(copia);
        }
        return resultado;
    };
    const respaldo = {
        formato: 'suculenta-inmortal-respaldo', version: 1, generado: new Date().toISOString(),
        plantas: plantasExportadas, cuidados: registrosCuidado, mediciones: medicionesAmbiente,
        diario: diarioExportado, esquejes: await respaldarRegistrosConFotos(registrosEsquejes, 'fotos'),
        salud: await respaldarRegistrosConFotos(registrosSaludBackup, 'fotos'),
        ambiente: leerRegistrosLocales('suculenta-ambiente')
    };
    const blob = new Blob([JSON.stringify(respaldo)], { type: 'application/json' });
    if (blob.size > 40 * 1024 * 1024) throw new Error('El respaldo supera el límite de 40 MB. Excluye fotos o reduce su cantidad.');
    return blob;
}

async function estimarRespaldo() {
    const boton = document.getElementById('estimate-backup');
    const botonDescarga = document.getElementById('export-backup');
    const estado = document.getElementById('backup-estimate');
    const incluirFotos = document.getElementById('backup-include-photos').checked;
    const idioma = window.SuculentaI18n?.obtenerIdioma() || 'es';
    boton.disabled = true; botonDescarga.disabled = true; estado.textContent = ({ en: 'Calculating size…', fr: 'Calcul de la taille…', it: 'Calcolo delle dimensioni…', eo: 'Kalkulas grandecon…', ia: 'Calculante dimension…', es: 'Calculando tamaño…' })[idioma];
    try {
        respaldoPreparado = { blob: await prepararRespaldo(incluirFotos), incluirFotos };
        const tamano = (respaldoPreparado.blob.size / (1024 * 1024)).toFixed(2);
        estado.textContent = ({
            en: `Estimated backup size: ${tamano} MB${incluirFotos ? '' : ' (photos excluded)'}.`,
            fr: `Taille estimée de la sauvegarde : ${tamano} Mo${incluirFotos ? '' : ' (photos exclues)'}.`,
            it: `Dimensione stimata del backup: ${tamano} MB${incluirFotos ? '' : ' (foto escluse)'}.`,
            eo: `Taksita grando de la sekurkopio: ${tamano} MB${incluirFotos ? '' : ' (fotoj ekskluditaj)'}.`,
            ia: `Dimension estimate del copia de reserva: ${tamano} MB${incluirFotos ? '' : ' (photos excludite)'}.`,
            es: `Tamaño estimado del respaldo: ${tamano} MB${incluirFotos ? '' : ' (fotos excluidas)'}.`
        })[idioma];
        botonDescarga.disabled = false;
    } catch (error) { console.error(error); respaldoPreparado = null; estado.textContent = error.message || 'No se pudo calcular el tamaño del respaldo.'; }
    finally { boton.disabled = false; botonDescarga.disabled = false; }
}

function solicitarOpcionFotosRespaldo() {
    const dialogo = document.getElementById('backup-export-dialog');
    const formulario = document.getElementById('backup-export-form');
    formulario.querySelectorAll('input[name="backup-photo-choice"]').forEach(opcion => { opcion.checked = false; });
    document.getElementById('backup-export-close').onclick = () => dialogo.close('cancel');
    return new Promise(resolve => {
        dialogo.addEventListener('close', () => {
            const seleccion = formulario.querySelector('input[name="backup-photo-choice"]:checked')?.value;
            resolve(dialogo.returnValue === 'confirm' && seleccion ? seleccion === 'incluir' : null);
        }, { once: true });
        dialogo.showModal();
    });
}

async function exportarRespaldo() {
    const botonDescarga = document.getElementById('export-backup');
    if (botonDescarga.disabled) return;
    botonDescarga.disabled = true;
    try {
        const incluirFotos = await solicitarOpcionFotosRespaldo();
        if (incluirFotos === null) return;
        const casillaFotos = document.getElementById('backup-include-photos');
        const estado = document.getElementById('backup-estimate');
        const idioma = window.SuculentaI18n?.obtenerIdioma() || 'es';
        casillaFotos.checked = incluirFotos;
        if (!respaldoPreparado || respaldoPreparado.incluirFotos !== incluirFotos) {
            estado.textContent = ({ en: 'Preparing backup…', fr: 'Préparation de la sauvegarde…', it: 'Preparazione del backup…', eo: 'Preparante sekurkopion…', ia: 'Preparation del copia de reserva…', es: 'Preparando respaldo…' })[idioma];
            respaldoPreparado = { blob: await prepararRespaldo(incluirFotos), incluirFotos };
        }
        const nombreArchivo = `suculenta-inmortal-${fechaAString(new Date())}.json`;
        if (window.Capacitor?.getPlatform?.() === 'android') {
            const exportador = window.Capacitor.registerPlugin('BackupExport');
            const resultado = await exportador.saveJson({ filename: nombreArchivo, contents: await respaldoPreparado.blob.text() });
            if (resultado?.saved) await window.mostrarEmergenteApp('Respaldo guardado correctamente.');
            else await window.mostrarEmergenteApp('No se guardó el respaldo.');
        } else {
            const enlace = document.createElement('a');
            enlace.href = URL.createObjectURL(respaldoPreparado.blob);
            enlace.download = nombreArchivo;
            enlace.click();
            setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
            estado.textContent = ({ en: 'Backup downloaded.', fr: 'Sauvegarde téléchargée.', it: 'Backup scaricato.', eo: 'Sekurkopio elŝutita.', ia: 'Copia de reserva discargate.' })[idioma] || 'Respaldo descargado.';
        }
    } catch (error) {
        console.error(error);
        await window.mostrarEmergenteApp(error.message || 'No se pudo guardar el respaldo.');
    } finally { botonDescarga.disabled = false; }
}

async function importarRespaldo(archivo) {
    if (!archivo || !usuarioActual || !navigator.onLine) { alert('Para importar un respaldo necesitas iniciar sesión y tener conexión a PocketBase.'); return; }
    if (archivo.size > 40 * 1024 * 1024) { alert('El respaldo supera el límite de 40 MB.'); return; }
    if (!await window.confirmarEmergenteApp('Se agregarán copias de las plantas y registros de este respaldo a tu cuenta. Los datos existentes no se reemplazarán. ¿Continuar?', 'Importar respaldo')) return;
    try {
        const respaldo = JSON.parse(await archivo.text());
        if (respaldo.formato !== 'suculenta-inmortal-respaldo' || respaldo.version !== 1) throw new Error('El archivo no es un respaldo compatible de Suculenta Inmortal.');
        const mapa = {};
        const subirArchivos = (fd, archivos = {}) => Object.entries(archivos).forEach(([campo, lista]) => (lista || []).forEach(item => fd.append(campo, archivoDesdeDataURL(item.data, item.nombre))));
        for (const original of respaldo.plantas || []) {
            const fd = new FormData();
            for (const [key, value] of Object.entries(original)) if (!['id', 'collectionId', 'collectionName', 'created', 'updated', 'expand', 'user', '__archivos', 'imagen', 'fotosgaleria'].includes(key) && !Object.hasOwn(original.__archivos || {}, key) && value !== null && value !== undefined) fd.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
            fd.append('user', usuarioActual.id);
            subirArchivos(fd, original.__archivos);
            const nuevo = await pb.collection('plantas').create(fd);
            mapa[original.id] = nuevo.id;
        }
        for (const original of respaldo.diario || []) {
            const plantaId = mapa[original.planta] || original.planta;
            if (!mapa[original.planta] && !plantas.some(p => p.id === plantaId)) continue;
            const fd = new FormData();
            fd.append('user', usuarioActual.id); fd.append('planta', plantaId);
            fd.append('fecha', original.fecha || new Date().toISOString()); fd.append('texto', original.texto || '');
            subirArchivos(fd, original.__archivos);
            await pb.collection('diario').create(fd);
        }
        for (const [clave, coleccion] of [['esquejes', 'esquejes'], ['salud', 'incidentes_salud']]) {
            for (const original of respaldo[clave] || []) {
                const plantaId = mapa[original.planta] || original.planta;
                if (!mapa[original.planta] && !plantas.some(planta => planta.id === plantaId)) continue;
                const fd = new FormData();
                for (const [key, value] of Object.entries(original)) {
                    if (['id', 'collectionId', 'collectionName', 'created', 'updated', 'expand', 'user', 'planta', '__archivos', 'fotos'].includes(key) || value === null || value === undefined) continue;
                    fd.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
                }
                fd.append('user', usuarioActual.id); fd.append('planta', plantaId);
                subirArchivos(fd, original.__archivos);
                await pb.collection(coleccion).create(fd);
            }
        }
        for (const original of respaldo.cuidados || []) {
            const plantaId = mapa[original.planta] || original.planta;
            if (!mapa[original.planta] && !plantas.some(p => p.id === plantaId)) continue;
            await pb.collection('cuidados').create({ user: usuarioActual.id, planta: plantaId, tipo: original.tipo, fecha: original.fecha, nota: original.nota || '' });
        }
        for (const original of respaldo.mediciones || []) {
            const plantaId = mapa[original.planta] || original.planta;
            if (!mapa[original.planta] && !plantas.some(p => p.id === plantaId)) continue;
            const medicion = { user: usuarioActual.id, planta: plantaId, fecha: original.fecha };
            if (original.temperatura !== null && original.temperatura !== undefined) medicion.temperatura = original.temperatura;
            if (original.humedad !== null && original.humedad !== undefined) medicion.humedad = original.humedad;
            await pb.collection('mediciones_ambiente').create(medicion);
        }
        const ambienteLocal = leerRegistrosLocales('suculenta-ambiente');
        Object.entries(respaldo.ambiente || {}).forEach(([oldId, medicion]) => { ambienteLocal[mapa[oldId] || oldId] = medicion; });
        guardarRegistrosLocales('suculenta-ambiente', ambienteLocal);
        await cargarPlantas(); renderizarVistasPrincipales();
        alert('Respaldo importado correctamente.');
    } catch (error) { console.error(error); alert(`No se pudo importar el respaldo: ${error.message || 'error inesperado'}`); }
}

function comprimirFotoDiario(archivo, ladoMaximo = 1000, calidad = 0.72) {
    return new Promise((resolve, reject) => {
        const lector = new FileReader();
        lector.onerror = () => reject(new Error('No se pudo leer la foto.'));
        lector.onload = () => {
            const imagen = new Image();
            imagen.onerror = () => reject(new Error('Formato de foto no compatible.'));
            imagen.onload = () => {
                const escala = Math.min(1, ladoMaximo / Math.max(imagen.width, imagen.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(imagen.width * escala);
                canvas.height = Math.round(imagen.height * escala);
                canvas.getContext('2d').drawImage(imagen, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', calidad));
            };
            imagen.src = lector.result;
        };
        lector.readAsDataURL(archivo);
    });
}

async function identificarPlanta() {
    const clave = localStorage.getItem('suculenta-plantnet-key') || '';
    const selectorGaleria = document.getElementById('identify-gallery-photo');
    const opcionGaleria = selectorGaleria?.selectedOptions?.[0];
    const origenImagen = opcionGaleria?.value ? opcionGaleria.textContent.trim() : '';
    let imagen = document.getElementById('identify-image').files[0];
    const resultado = document.getElementById('identify-results');
    if (!clave) { resultado.textContent = 'Guarda primero tu clave API de Pl@ntNet.'; return; }
    const urlGaleria = obtenerURLFotoGaleriaIdentificacion(opcionGaleria?.value);
    if (!imagen && urlGaleria) {
        try {
            const url = urlGaleria;
            const blob = url.startsWith('data:') ? await (await fetch(url)).blob() : await descargarImagenPocketBase(url);
            const archivoGaleria = new File([blob], 'foto-galeria.jpg', { type: blob.type || 'image/jpeg' });
            imagen = archivoDesdeDataURL(await comprimirFotoDiario(archivoGaleria, 1400, 0.82), 'foto-galeria.jpg');
        } catch (error) {
            resultado.textContent = 'No se pudo cargar la foto guardada. Prueba a seleccionarla desde tu dispositivo.';
            return;
        }
    }
    if (!imagen) { resultado.textContent = 'Elige una foto JPG o PNG, o una de la galería.'; return; }
    const boton = document.getElementById('identify-button');
    resultado.textContent = 'Analizando foto…';
    boton.disabled = true;
    const datos = new FormData();
    datos.append('images', imagen);
    datos.append('organs', 'auto');
    const controlador = new AbortController();
    const timeout = window.setTimeout(() => controlador.abort(), 60000);
    try {
        // En Capacitor, fetch se reemplaza por HTTP nativo. Pl@ntNet requiere una
        // solicitud CORS con Origin; se usa el fetch original del WebView solo aquí.
        const fetchConCors = window.CapacitorWebFetch || window.fetch.bind(window);
        const idioma = window.SuculentaI18n?.obtenerIdioma() || 'es';
        const idiomaPlantNet = ['es', 'en', 'fr', 'it'].includes(idioma) ? idioma : 'en';
        const respuesta = await fetchConCors(`https://my-api.plantnet.org/v2/identify/all?api-key=${encodeURIComponent(clave)}&lang=${idiomaPlantNet}&nb-results=3`, { method: 'POST', body: datos, signal: controlador.signal });
        const textoRespuesta = await respuesta.text();
        let json;
        try { json = textoRespuesta ? JSON.parse(textoRespuesta) : {}; }
        catch { json = { message: textoRespuesta }; }
        if (!respuesta.ok) {
            const detalle = json.message || json.error || json.detail || '';
            if (respuesta.status === 401) throw new Error('Pl@ntNet no reconoce la clave API.');
            if (respuesta.status === 403) throw new Error(`Pl@ntNet denegó esta solicitud (403)${detalle ? `: ${detalle}` : '. Revisa que la clave siga activa y autorice https://localhost.'}`);
            if (respuesta.status === 429) throw new Error('Se alcanzó el límite diario de identificaciones.');
            throw new Error(`Pl@ntNet respondió con error (${respuesta.status})${detalle ? `: ${detalle}` : '.'}`);
        }
        const candidatos = (json.results || []).slice(0, 3);
        resultado.innerHTML = candidatos.length ? `<h3>Posibles resultados</h3><ol>${candidatos.map(item => `<li><strong>${escaparHTML(item.species?.scientificNameWithoutAuthor || item.species?.scientificName || 'Especie')}</strong> — ${Math.round((item.score || 0) * 100)}%${item.species?.family?.scientificName ? ` · ${escaparHTML(item.species.family.scientificName)}` : ''}</li>`).join('')}</ol><small>Servicio de identificación: Pl@ntNet.</small>` : 'No se encontraron coincidencias. Prueba con una foto clara de hojas o flores.';
        if (candidatos.length) {
            const historial = leerHistorialIdentificaciones();
            historial.unshift({ fecha: new Date().toISOString(), origen: origenImagen || 'Foto del dispositivo', especies: candidatos.map(item => ({ nombre: item.species?.scientificNameWithoutAuthor || item.species?.scientificName || 'Especie', score: Math.round((item.score || 0) * 100) })) });
            guardarHistorialIdentificaciones(historial.slice(0, 20));
            renderizarHistorialIdentificaciones();
        }
    } catch (error) {
        if (error.name === 'AbortError') resultado.textContent = 'Pl@ntNet tardó demasiado en responder. Prueba con otra foto o vuelve a intentarlo con mejor conexión.';
        else if (error.message.includes('Failed to fetch') || error.name === 'TypeError') resultado.textContent = 'No se pudo conectar con Pl@ntNet. Comprueba tu conexión y que la clave API esté activa.';
        else resultado.textContent = error.message;
    } finally {
        window.clearTimeout(timeout);
        boton.disabled = false;
    }
}

function leerHistorialIdentificaciones() {
    try { return JSON.parse(localStorage.getItem(claveLocal('suculenta-identificaciones')) || '[]'); }
    catch { return []; }
}

function guardarHistorialIdentificaciones(historial) {
    localStorage.setItem(claveLocal('suculenta-identificaciones'), JSON.stringify(historial));
}

function renderizarHistorialIdentificaciones() {
    const contenedor = document.getElementById('identify-history-list');
    if (!contenedor) return;
    const historial = leerHistorialIdentificaciones();
    if (!historial.length) {
        contenedor.innerHTML = '<p class="empty-state">Todavía no hay identificaciones guardadas.</p>';
        return;
    }
    const locale = document.documentElement.lang || 'es';
    contenedor.innerHTML = historial.map(item => {
        const fecha = new Date(item.fecha);
        const fechaTexto = Number.isFinite(fecha.getTime()) ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(fecha) : '';
        return `<article class="identify-history-entry"><div><time>${escaparHTML(fechaTexto)}</time><span data-no-translate>${escaparHTML(item.origen || 'Foto')}</span></div><ol>${(item.especies || []).map(especie => `<li><strong data-no-translate>${escaparHTML(especie.nombre)}</strong> · ${Number(especie.score) || 0}%</li>`).join('')}</ol></article>`;
    }).join('');
}

function actualizarVistaPreviaIdentificacion(url) {
    const contenedor = document.getElementById('identify-photo-preview');
    const imagen = document.getElementById('identify-photo-preview-image');
    if (!contenedor || !imagen) return;
    if (urlPreviaIdentificacion.startsWith('blob:')) URL.revokeObjectURL(urlPreviaIdentificacion);
    urlPreviaIdentificacion = url || '';
    contenedor.hidden = !url;
    imagen.src = url || '';
}

function tareasDeHoy() {
    const hoy = fechaAString(new Date());
    return plantas.flatMap(planta => {
        const tareas = [];
        const riego = calcularSiguienteFecha(planta.fechaultimoriego, planta.frecuenciariego);
        if (planta.avisoriego !== false && fechaAString(riego) <= hoy) tareas.push({ planta, tipo: 'riego', fecha: fechaAString(riego) });
        if (usaFertilizanteSeco(planta)) {
            const fecha = calcularSiguienteFecha(planta.fechaultimafertilizacion, planta.frecuenciafertilizante);
            if (planta.avisoabono !== false && fechaAString(fecha) <= hoy) tareas.push({ planta, tipo: 'fertilizado seco', fecha: fechaAString(fecha) });
        }
        if (usaFertilizanteLiquido(planta)) {
            const fecha = calcularSiguienteFecha(planta.fechaultimafertilizacionliquida, planta.frecuenciafertilizanteliquido);
            if (planta.avisoabono !== false && fechaAString(fecha) <= hoy) tareas.push({ planta, tipo: 'fertilizante líquido', fecha: fechaAString(fecha) });
        }
        return tareas;
    });
}

let revisionRecordatoriosEnCurso = false;

async function revisarRecordatorios() {
    if (revisionRecordatoriosEnCurso) return;
    revisionRecordatoriosEnCurso = true;
    try {
        await enviarRecordatoriosPendientes();
    } finally {
        revisionRecordatoriosEnCurso = false;
    }
}

async function enviarRecordatoriosPendientes() {
    if (esAndroidCapacitor()) return;
    if (localStorage.getItem(claveLocal('suculenta-recordatorios-activos')) !== 'true') return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted' || !plantas.length) return;
    let registro;
    try { registro = JSON.parse(localStorage.getItem(claveLocal('suculenta-recordatorios')) || '{}'); }
    catch (error) { registro = {}; }
    const horaActual = new Date().toTimeString().slice(0, 5);
    const tareasNuevas = tareasDeHoy().filter(tarea => {
        if (horaActual < (tarea.planta.horaaviso || '09:00')) return false;
        const id = `${tarea.planta.id}:${tarea.tipo}:${tarea.fecha}`;
        if (registro[id]) return false;
        registro[id] = true;
        return true;
    });
    if (!tareasNuevas.length) return;
    const traducir = texto => window.SuculentaI18n?.traducir(texto) || texto;
    const resumen = tareasNuevas.slice(0, 5).map(t => `${t.planta.nombre}: ${traducir(t.tipo)}`).join('\n');
    const texto = tareasNuevas.length > 5 ? `${resumen}\nY ${tareasNuevas.length - 5} más.` : resumen;
    try {
        // En el EXE no hay service worker registrado: esperar "ready" no terminaría nunca.
        if ('serviceWorker' in navigator && await navigator.serviceWorker.getRegistration()) {
            const sw = await navigator.serviceWorker.ready;
            await sw.showNotification(traducir('Cuidados pendientes'), { body: texto, icon: 'img/logo.png', tag: `cuidados-${fechaAString(new Date())}` });
        } else new Notification(traducir('Cuidados pendientes'), { body: texto });
        // Se marcan como avisadas solo si el aviso se mostró.
        localStorage.setItem(claveLocal('suculenta-recordatorios'), JSON.stringify(registro));
    } catch (error) { console.warn('No se pudo mostrar el recordatorio.', error); }
}

function esAndroidCapacitor() {
    return window.Capacitor?.isNativePlatform?.() === true && window.Capacitor?.getPlatform?.() === 'android';
}

// Detecta Electron para explicar que la app de Windows queda activa en la bandeja.
function esElectronEscritorio() {
    return /Electron/i.test(navigator.userAgent);
}

// Devuelve el estado correcto según el tipo de instalación.
function mensajeRecordatoriosEnSegundoPlano() {
    return esElectronEscritorio()
        ? 'Recordatorios activos mientras la app permanezca en la bandeja.'
        : 'Avisos de este navegador habilitados, incluso en segundo plano.';
}

function obtenerPluginNotificaciones() {
    return window.SuculentaLocalNotifications || null;
}

// Convierte la clave pública VAPID al formato que espera PushManager.
function decodificarClaveVapid(clave) {
    const relleno = '='.repeat((4 - clave.length % 4) % 4);
    const base64 = (clave + relleno).replace(/-/g, '+').replace(/_/g, '/');
    return Uint8Array.from(atob(base64), caracter => caracter.charCodeAt(0));
}

// Registra esta instalación en PocketBase para que GitHub Actions pueda enviar avisos push.
async function sincronizarSuscripcionPush() {
    if (location.protocol !== 'https:' || esAndroidCapacitor() || !usuarioActual || modoLocalActivo || !('PushManager' in window) || !('serviceWorker' in navigator)) return;
    const idUsuario = usuarioActual.id;
    const registro = await navigator.serviceWorker.ready;
    let suscripcion = await registro.pushManager.getSubscription();
    const idioma = window.SuculentaI18n?.obtenerIdioma() || 'es';
    const coleccion = pb.collection('notificaciones_push');
    const existentes = await coleccion.getFullList({ filter: `user = "${idUsuario}"` });

    if (localStorage.getItem(claveLocal('suculenta-recordatorios-activos')) !== 'true') {
        if (suscripcion) {
            await Promise.all(existentes.filter(item => item.endpoint === suscripcion.endpoint).map(item => coleccion.delete(item.id)));
            await suscripcion.unsubscribe();
        }
        return;
    }

    if (!suscripcion) {
        suscripcion = await registro.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: decodificarClaveVapid(CLAVE_PUBLICA_VAPID)
        });
    }

    const claves = suscripcion.toJSON().keys || {};
    const datos = {
        user: idUsuario,
        endpoint: suscripcion.endpoint,
        clave_publica: claves.p256dh || '',
        clave_auth: claves.auth || '',
        zona_horaria: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Montevideo',
        idioma,
        hora_general: localStorage.getItem(claveLocal('suculenta-hora-recordatorio')) || '09:00',
        avisos_enviados: existentes.find(item => item.endpoint === suscripcion.endpoint)?.avisos_enviados || '[]'
    };
    const existente = existentes.find(item => item.endpoint === suscripcion.endpoint);
    if (existente) return coleccion.update(existente.id, datos);
    return coleccion.create(datos);
}

function obtenerHoraRecordatorio() {
    const valor = localStorage.getItem(claveLocal('suculenta-hora-recordatorio')) || '09:00';
    const [hora, minuto] = valor.split(':').map(Number);
    return { hora: Number.isFinite(hora) ? hora : 9, minuto: Number.isFinite(minuto) ? minuto : 0 };
}

function construirNotificacionesCuidado() {
    const ahora = new Date();
    const limite = new Date(ahora);
    limite.setDate(limite.getDate() + 60);
    limite.setHours(23, 59, 59, 999);
    const hoy = fechaAString(ahora);
    const { hora, minuto } = obtenerHoraRecordatorio();
    const tareas = [];

    plantas.forEach(planta => {
        const [horaPlanta, minutoPlanta] = (planta.horaaviso || localStorage.getItem(claveLocal('suculenta-hora-recordatorio')) || '09:00').split(':').map(Number);
        const horaAviso = Number.isFinite(horaPlanta) ? horaPlanta : 9;
        const minutoAviso = Number.isFinite(minutoPlanta) ? minutoPlanta : 0;
        const cuidados = [
            { tipo: 'riego', fecha: planta.fechaultimoriego, frecuencia: planta.frecuenciariego, activo: planta.avisoriego !== false },
            { tipo: 'fertilizado seco', fecha: planta.fechaultimafertilizacion, frecuencia: planta.frecuenciafertilizante, activo: planta.avisoabono !== false },
            { tipo: 'fertilizante líquido', fecha: planta.fechaultimafertilizacionliquida, frecuencia: planta.frecuenciafertilizanteliquido, activo: planta.avisoabono !== false }
        ].filter(cuidado => cuidado.activo && cuidado.fecha && Number.isFinite(Number(cuidado.frecuencia)) && Number(cuidado.frecuencia) > 0);

        cuidados.forEach(cuidado => {
            let vencimiento = calcularSiguienteFecha(cuidado.fecha, Number(cuidado.frecuencia));
            let programoVencido = false;
            let intentos = 0;
            while (vencimiento <= limite && intentos < 100) {
                const fechaVencimiento = fechaAString(vencimiento);
                const programada = new Date(vencimiento);
                programada.setHours(horaAviso, minutoAviso, 0, 0);
                if (programada <= ahora) {
                    if (programoVencido) {
                        vencimiento = calcularSiguienteFecha(vencimiento, Number(cuidado.frecuencia));
                        intentos++;
                        continue;
                    }
                    programada.setTime(ahora.getTime() + 2 * 60 * 1000);
                    programoVencido = true;
                }
                if (programada > ahora && programada <= limite) {
                    tareas.push({
                        planta,
                        tipo: cuidado.tipo,
                        fecha: fechaVencimiento,
                        at: programada
                    });
                }
                vencimiento = calcularSiguienteFecha(vencimiento, Number(cuidado.frecuencia));
                intentos++;
            }
        });
    });

    tareas.sort((a, b) => a.at - b.at || a.planta.nombre.localeCompare(b.planta.nombre));
    const idsUsados = new Set();
    return tareas.slice(0, 450).map(tarea => {
        const clave = `${tarea.planta.id}:${tarea.tipo}:${tarea.fecha}`;
        let hash = 2166136261;
        for (let index = 0; index < clave.length; index++) {
            hash = Math.imul(hash ^ clave.charCodeAt(index), 16777619);
        }
        let id = (hash & 0x7fffffff) || 1;
        while (idsUsados.has(id)) id = id === 0x7fffffff ? 1 : id + 1;
        idsUsados.add(id);
        return {
            id,
            title: window.SuculentaI18n?.traducir('Cuidado de suculenta') || 'Cuidado de suculenta',
            body: `${tarea.planta.nombre}: ${{ en: 'due for', fr: 'soin prévu :', it: 'è ora di', eo: 'estas tempo por', ia: 'es tempore de', es: 'toca' }[window.SuculentaI18n?.obtenerIdioma() || 'es']} ${window.SuculentaI18n?.traducir(tarea.tipo) || tarea.tipo}.`,
            schedule: { at: tarea.at, allowWhileIdle: true },
            channelId: 'care-reminders',
            isExactNotification: false,
            extra: { plantId: tarea.planta.id, type: tarea.tipo, date: tarea.fecha }
        };
    });
}

function ejecutarEnColaRecordatoriosAndroid(tarea) {
    const resultado = colaRecordatoriosAndroid.then(tarea, tarea);
    colaRecordatoriosAndroid = resultado.catch(() => {});
    return resultado;
}

function sincronizarRecordatoriosAndroid() {
    if (!esAndroidCapacitor()) return Promise.resolve();
    return ejecutarEnColaRecordatoriosAndroid(sincronizarRecordatoriosAndroidAhora);
}

async function sincronizarRecordatoriosAndroidAhora() {
    if (!esAndroidCapacitor()) return;
    const plugin = obtenerPluginNotificaciones();
    if (!plugin) return;
    try {
        if (localStorage.getItem(claveLocal('suculenta-recordatorios-activos')) !== 'true') {
            await cancelarPendientesRecordatoriosAndroid();
            return;
        }
        if (!cargaPlantasExitosa) return;
        const pendientes = await plugin.getPending();
        if (pendientes.notifications.length) {
            await plugin.cancel({ notifications: pendientes.notifications.map(item => ({ id: item.id })) });
        }
        if (!plantas.length) return;
        const permiso = await plugin.checkPermissions();
        if (permiso.display !== 'granted') return;
        await plugin.createChannel({
            id: 'care-reminders',
            name: 'Cuidados de plantas',
            description: 'Avisos locales de riego y fertilización',
            importance: 3
        });
        const notificaciones = construirNotificacionesCuidado();
        if (notificaciones.length) await plugin.schedule({ notifications: notificaciones });
        const estado = document.getElementById('reminder-status');
        if (estado) estado.textContent = `Activos aunque cierres la app · ${notificaciones.length} avisos programados${notificaciones.length === 450 ? ' (límite de avisos alcanzado)' : ''} · hora aproximada.`;
    } catch (error) {
        console.warn('No se pudieron programar notificaciones Android.', error);
        const estado = document.getElementById('reminder-status');
        if (estado) estado.textContent = 'No se pudieron programar los avisos. Revisa los permisos de notificación.';
    }
}

async function actualizarEstadoRecordatorios() {
    const estado = document.getElementById('reminder-status');
    const boton = document.getElementById('enable-reminders');
    if (!estado) return;
    const activos = localStorage.getItem(claveLocal('suculenta-recordatorios-activos')) === 'true';
    if (boton) boton.textContent = activos ? 'Desactivar recordatorios' : 'Activar recordatorios';
    if (esElectronEscritorio() && activos && typeof Notification !== 'undefined') {
        estado.textContent = Notification.permission === 'granted'
            ? mensajeRecordatoriosEnSegundoPlano()
            : 'Permite las notificaciones para recibir avisos en la bandeja.';
        return;
    }
    if (esAndroidCapacitor()) {
        const plugin = obtenerPluginNotificaciones();
        if (!plugin) { estado.textContent = 'No se pudo inicializar el servicio de notificaciones Android.'; return; }
        try {
            const permiso = await plugin.checkPermissions();
            estado.textContent = permiso.display === 'granted'
                ? (activos ? 'Los avisos se programan también con la app cerrada.' : 'Notificaciones permitidas, aún desactivadas.')
                : 'Permite las notificaciones para recibir avisos Android.';
        } catch (error) { estado.textContent = 'No se pudo consultar el permiso de notificaciones.'; }
        return;
    }
    if (typeof Notification === 'undefined') return;
    estado.textContent = Notification.permission === 'granted' ? 'Recordatorios activos mientras la app esté abierta.' : Notification.permission === 'denied' ? 'Permiso bloqueado en el navegador.' : 'Recordatorios del navegador desactivados.';
}

function cancelarPendientesRecordatoriosAndroid() {
    const plugin = obtenerPluginNotificaciones();
    if (!plugin) return Promise.resolve();
    return plugin.getPending().then(pendientes => {
        if (pendientes.notifications.length) {
            return plugin.cancel({ notifications: pendientes.notifications.map(item => ({ id: item.id })) });
        }
    }).catch(error => {
        console.warn('No se pudieron cancelar los recordatorios Android.', error);
    });
}

function cancelarRecordatoriosAndroid() {
    if (!esAndroidCapacitor()) return Promise.resolve();
    return ejecutarEnColaRecordatoriosAndroid(cancelarPendientesRecordatoriosAndroid);
}

// Aplica el idioma guardado en la cuenta; las cuentas antiguas conservan la preferencia local.
function aplicarIdiomaPreferido(registro) {
    let pendiente = null;
    try { pendiente = JSON.parse(localStorage.getItem(CLAVE_IDIOMA_PENDIENTE_CUENTA) || 'null'); } catch { /* Descarta un valor local mal formado. */ }
    if (pendiente && pendiente.usuarioId !== registro?.id) {
        localStorage.removeItem(CLAVE_IDIOMA_PENDIENTE_CUENTA);
        pendiente = null;
    }
    const idioma = ['es', 'en', 'fr', 'it', 'eo', 'ia'].includes(pendiente?.idioma)
        ? pendiente.idioma
        : ['es', 'en', 'fr', 'it', 'eo', 'ia'].includes(registro?.idioma) ? registro.idioma : null;
    if (!idioma) return;
    window.SuculentaI18n?.establecerIdioma(idioma);
    if (pendiente?.idioma === idioma) sincronizarIdiomaPreferidoCuenta(registro.id, idioma);
}

// Inicialización: conecta los eventos, recupera la sesión y muestra la vista inicial.
async function restaurarSesionPocketBase() {
    if (localStorage.getItem(CLAVE_MODO_LOCAL) === 'true') {
        const nombre = localStorage.getItem(CLAVE_PERFIL_LOCAL) || 'Local';
        modoLocalActivo = true;
        usuarioActual = { id: `local-${nombre.toLocaleLowerCase().replace(/[^a-z0-9_-]/g, '-')}`, usuario: nombre };
        mostrarNombreUsuario(nombre, true);
        pantallaInicioSesion.classList.add('hidden');
        await cargarPlantas();
        renderizarVistasPrincipales();
        return;
    }
    if (!pb.authStore.isValid) {
        pb.authStore.clear();
        usuarioActual = null;
        textoUsuario.textContent = 'Usuario';
        pantallaInicioSesion.classList.remove('hidden');
        return;
    }

    try {
        const sesion = await pb.collection('users').authRefresh();
        usuarioActual = sesion.record;
        aplicarIdiomaPreferido(usuarioActual);
        migrarColaPerfilLocal(usuarioActual);
        mostrarNombreUsuario(usuarioActual.usuario);
        pantallaInicioSesion.classList.add('hidden');
        await cargarPlantas();
        await procesarColaOffline();
        renderizarVistasPrincipales();
    } catch (error) {
        console.warn('No se pudo restaurar la sesión de PocketBase.', error);
        usuarioActual = null;
        plantas = [];
        textoUsuario.textContent = 'Usuario';
        pantallaInicioSesion.classList.remove('hidden');

        const estado = error?.response?.status;
        if ([400, 401, 403].includes(estado)) {
            pb.authStore.clear();
            mostrarMensaje('login-message', 'La sesión guardada venció. Inicia sesión otra vez.', true);
        } else {
            mostrarMensaje('login-message', describirErrorPocketBase(error, 'restaurar la sesión'), true);
        }
    }
}

async function inicializar() {
    const fertilizingInput = document.getElementById('fertilizing-frequency');
    const liquidFertilizingInput = document.getElementById('liquid-fertilizing-frequency');
    casillaSinFertilizanteSeco.addEventListener('change', () => {
        sincronizarFertilizanteCheckbox(casillaSinFertilizanteSeco, fertilizingInput);
    });
    casillaSinFertilizanteLiquido.addEventListener('change', () => {
        sincronizarFertilizanteCheckbox(casillaSinFertilizanteLiquido, liquidFertilizingInput);
    });

    cargarConfiguracion();
    aplicarTema();
    aplicarFondosGuardados();
    iniciarNieve();

    const claveGuardada = localStorage.getItem('suculenta-plantnet-key');
    if (claveGuardada) document.getElementById('plantnet-api-key').value = claveGuardada;
    renderizarSelectorGaleriaIdentificar();
    renderizarHistorialIdentificaciones();
    document.querySelectorAll('[data-language-toggle]').forEach(boton => boton.addEventListener('click', () => {
        window.setTimeout(() => {
            renderizarHistorialIdentificaciones();
            renderizarEsquejes();
        }, 0);
    }));
    document.getElementById('identify-image').addEventListener('change', event => {
        const archivo = event.target.files?.[0];
        if (archivo) {
            document.getElementById('identify-gallery-photo').value = '';
            actualizarVistaPreviaIdentificacion(URL.createObjectURL(archivo));
        } else actualizarVistaPreviaIdentificacion('');
    });
    document.getElementById('identify-gallery-photo').addEventListener('change', event => {
        const url = obtenerURLFotoGaleriaIdentificacion(event.target.value);
        if (url) document.getElementById('identify-image').value = '';
        actualizarVistaPreviaIdentificacion(url);
    });
    document.getElementById('clear-identify-history').addEventListener('click', async () => {
        if (!leerHistorialIdentificaciones().length) return;
        if (!await window.confirmarEmergenteApp('¿Borrar el historial de identificaciones de este dispositivo?', 'Confirmar eliminación')) return;
        guardarHistorialIdentificaciones([]);
        renderizarHistorialIdentificaciones();
    });
    document.getElementById('gallery-lightbox-close').addEventListener('click', cerrarGaleriaLightbox);
    document.getElementById('gallery-lightbox-previous').addEventListener('click', () => moverGaleriaLightbox(-1));
    document.getElementById('gallery-lightbox-next').addEventListener('click', () => moverGaleriaLightbox(1));
    modalGaleria.addEventListener('click', event => { if (event.target === modalGaleria) cerrarGaleriaLightbox(); });
    window.addEventListener('keydown', event => {
        if (modalGaleria.classList.contains('hidden')) return;
        if (event.key === 'Escape') cerrarGaleriaLightbox();
        if (event.key === 'ArrowLeft') moverGaleriaLightbox(-1);
        if (event.key === 'ArrowRight') moverGaleriaLightbox(1);
    });
    modalGaleria.addEventListener('touchstart', event => { modalGaleria.dataset.touchX = String(event.touches[0]?.clientX || 0); }, { passive: true });
    modalGaleria.addEventListener('touchend', event => {
        const inicio = Number(modalGaleria.dataset.touchX || 0);
        const delta = (event.changedTouches[0]?.clientX || inicio) - inicio;
        if (Math.abs(delta) > 45) moverGaleriaLightbox(delta < 0 ? 1 : -1);
    }, { passive: true });
    window.addEventListener('keydown', event => {
        if (modalGaleria.classList.contains('hidden')) return;
        if (event.key === 'Escape') cerrarGaleriaLightbox();
        else if (event.key === 'ArrowRight') moverGaleriaLightbox(1);
        else if (event.key === 'ArrowLeft') moverGaleriaLightbox(-1);
    });
    document.getElementById('save-plantnet-key').addEventListener('click', () => {
        const clave = document.getElementById('plantnet-api-key').value.trim();
        if (clave) localStorage.setItem('suculenta-plantnet-key', clave);
        else localStorage.removeItem('suculenta-plantnet-key');
        document.getElementById('identify-results').textContent = clave ? 'Clave guardada en este navegador.' : 'Clave eliminada.';
    });
    document.getElementById('identify-button').addEventListener('click', identificarPlanta);
    const formularioEsqueje = document.getElementById('cutting-form');
    formularioEsqueje.elements.fecha_inicio.value = fechaAString(new Date());
    document.getElementById('cutting-filter').addEventListener('change', event => {
        filtroEsquejes = event.target.value;
        renderizarEsquejes();
    });
    formularioEsqueje.addEventListener('submit', async event => {
        event.preventDefault();
        if (!usuarioActual) return;
        const data = new FormData(formularioEsqueje);
        try {
            const payload = { user: usuarioActual.id, planta: data.get('planta'), nombre: String(data.get('nombre') || '').trim(), fecha_inicio: data.get('fecha_inicio'), etapa: data.get('etapa'), notas: String(data.get('notas') || '').trim() };
            if (data.get('fecha_revision')) payload.fecha_revision = data.get('fecha_revision');
            const archivosFoto = Array.from(formularioEsqueje.elements.fotos.files || []);
            if (archivosFoto.length > 10) throw new Error('Puedes adjuntar hasta 10 fotos por esqueje.');
            const fotos = await Promise.all(archivosFoto.map(archivo => comprimirFotoDiario(archivo, 720, 0.55)));
            let record;
            if (modoLocalActivo || !navigator.onLine) {
                record = { ...payload, id: `local-${crypto.randomUUID()}`, pending: true, fotosLocal: fotos };
                guardarEnColaOffline({ tipo: 'registro-crear', coleccion: 'esquejes', datos: payload, idLocal: record.id, fotos });
            } else if (fotos.length) {
                const datos = new FormData();
                Object.entries(payload).forEach(([campo, valor]) => datos.append(campo, String(valor)));
                fotos.forEach((foto, i) => datos.append('fotos', archivoDesdeDataURL(foto, `esqueje-${Date.now()}-${i + 1}.jpg`)));
                record = await pb.collection('esquejes').create(datos);
            } else record = await pb.collection('esquejes').create(payload);
            esquejes.unshift(record); guardarCacheCaracteristica('esquejes', esquejes); formularioEsqueje.reset(); formularioEsqueje.elements.fecha_inicio.value = fechaAString(new Date()); renderizarEsquejes();
        } catch (error) { console.error(error); alert(error.message || 'No se pudo guardar. Importa el esquema actualizado de PocketBase Mobile y revisa sus reglas.'); }
    });
    const formularioSalud = document.getElementById('health-form');
    formularioSalud.elements.fecha_detectado.value = fechaAString(new Date());
    document.getElementById('health-filter').addEventListener('change', event => { filtroSalud = event.target.value; renderizarSalud(); });
    formularioSalud.addEventListener('submit', async event => {
        event.preventDefault();
        if (!usuarioActual) return;
        const data = new FormData(formularioSalud);
        try {
            const payload = { user: usuarioActual.id, planta: data.get('planta'), tipo: data.get('tipo'), problema: String(data.get('problema') || '').trim(), fecha_detectado: data.get('fecha_detectado'), sintomas: String(data.get('sintomas') || '').trim(), tratamiento: String(data.get('tratamiento') || '').trim(), estado: data.get('estado') };
            if (data.get('fecha_seguimiento')) payload.fecha_seguimiento = data.get('fecha_seguimiento');
            const archivosFoto = Array.from(formularioSalud.elements.fotos.files || []);
            if (archivosFoto.length > 10) throw new Error('Puedes adjuntar hasta 10 fotos por registro.');
            const fotos = await Promise.all(archivosFoto.map(archivo => comprimirFotoDiario(archivo, 900, 0.7)));
            let record;
            if (modoLocalActivo || !navigator.onLine) { record = { ...payload, id: `local-${crypto.randomUUID()}`, pending: true, fotosLocal: fotos }; guardarEnColaOffline({ tipo: 'registro-crear', coleccion: 'incidentes_salud', datos: payload, idLocal: record.id, fotos }); }
            else if (fotos.length) { const datosRegistro = new FormData(); Object.entries(payload).forEach(([campo, valor]) => datosRegistro.append(campo, String(valor))); fotos.forEach((foto, indice) => datosRegistro.append('fotos', archivoDesdeDataURL(foto, `salud-${Date.now()}-${indice + 1}.jpg`))); record = await pb.collection('incidentes_salud').create(datosRegistro); }
            else record = await pb.collection('incidentes_salud').create(payload);
            registrosSalud.unshift(record); guardarCacheCaracteristica('salud', registrosSalud); formularioSalud.reset(); formularioSalud.elements.fecha_detectado.value = fechaAString(new Date()); renderizarSalud();
        } catch (error) { console.error(error); alert('No se pudo guardar. Importa la colección incidentes_salud desde el JSON de PocketBase Mobile y revisa sus reglas.'); }
    });
    document.querySelectorAll('.feature-records').forEach(lista => lista.addEventListener('click', async event => {
        const boton = event.target.closest('.feature-delete-btn');
        if (!boton || !await window.confirmarEmergenteApp('¿Eliminar este registro?', 'Confirmar eliminación')) return;
        const propiedad = boton.dataset.kind === 'cutting' ? 'esquejes' : 'incidentes_salud';
        const registros = boton.dataset.kind === 'cutting' ? esquejes : registrosSalud;
        try { if (modoLocalActivo || boton.dataset.id.startsWith('local-')) guardarEnColaOffline({ tipo: 'registro-eliminar', coleccion: propiedad, id: boton.dataset.id }); else await pb.collection(propiedad).delete(boton.dataset.id); const actualizados = registros.filter(item => item.id !== boton.dataset.id); if (propiedad === 'esquejes') esquejes = actualizados; else registrosSalud = actualizados; guardarCacheCaracteristica(propiedad === 'esquejes' ? 'esquejes' : 'salud', actualizados); if (propiedad === 'esquejes') renderizarEsquejes(); else renderizarSalud(); }
        catch (error) { alert('No se pudo eliminar el registro.'); }
    }));
    document.getElementById('enable-reminders').addEventListener('click', async () => {
        const claveActivos = claveLocal('suculenta-recordatorios-activos');
        if (localStorage.getItem(claveActivos) === 'true') {
            localStorage.setItem(claveActivos, 'false');
            await cancelarRecordatoriosAndroid();
            await sincronizarSuscripcionPush().catch(error => console.warn('No se pudo cancelar la suscripción push.', error));
            actualizarEstadoRecordatorios();
            return;
        }
        if (esAndroidCapacitor()) {
            const plugin = obtenerPluginNotificaciones();
            if (!plugin) return;
            const permiso = await plugin.requestPermissions();
            if (permiso.display === 'granted') {
                localStorage.setItem(claveActivos, 'true');
                actualizarEstadoRecordatorios();
                await sincronizarRecordatoriosAndroid();
            } else {
                document.getElementById('reminder-status').textContent = 'Permiso de notificaciones denegado en Android.';
            }
            return;
        }
        if (typeof Notification === 'undefined') {
            document.getElementById('reminder-status').textContent = 'Este navegador no admite notificaciones.';
            return;
        }
        const permiso = await Notification.requestPermission();
        if (permiso !== 'granted') { await actualizarEstadoRecordatorios(); return; }
        localStorage.setItem(claveActivos, 'true');
        await actualizarEstadoRecordatorios();
        try {
            await sincronizarSuscripcionPush();
            document.getElementById('reminder-status').textContent = mensajeRecordatoriosEnSegundoPlano();
        } catch (error) {
            console.warn('No se pudo activar el envío web en segundo plano.', error);
            document.getElementById('reminder-status').textContent = 'Avisos locales activos; no se pudo registrar la entrega en segundo plano. Revisa la colección de notificaciones push en PocketBase.';
        }
        revisarRecordatorios();
    });
    document.getElementById('save-reminder-time').addEventListener('click', async () => {
        const hora = document.getElementById('reminder-time').value || '09:00';
        localStorage.setItem(claveLocal('suculenta-hora-recordatorio'), hora);
        if (localStorage.getItem(claveLocal('suculenta-recordatorios-activos')) === 'true') {
            if (esAndroidCapacitor()) await sincronizarRecordatoriosAndroid();
            else {
                await sincronizarSuscripcionPush();
                revisarRecordatorios();
            }
        }
        document.getElementById('reminder-status').textContent = 'Hora de recordatorio guardada.';
    });
    const botonPruebaWebPush = document.getElementById('test-web-push');
    if (botonPruebaWebPush) {
        botonPruebaWebPush.hidden = location.protocol !== 'https:' || esAndroidCapacitor() || !('PushManager' in window);
        botonPruebaWebPush.addEventListener('click', async () => {
            const estado = document.getElementById('reminder-status');
            if (localStorage.getItem(claveLocal('suculenta-recordatorios-activos')) !== 'true') {
                estado.textContent = 'Activa los recordatorios antes de solicitar la prueba web.';
                return;
            }
            botonPruebaWebPush.disabled = true;
            try {
                if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
                    throw new Error('Permite las notificaciones de este sitio antes de probar el aviso web.');
                }
                // Muestra una prueba inmediata en el navegador además de encolar el push remoto.
                const registroSW = await navigator.serviceWorker.ready;
                const idiomaAviso = window.SuculentaI18n?.obtenerIdioma() || 'es';
                const tituloPrueba = { en: 'Test notification', fr: 'Notification de test', it: 'Notifica di prova', eo: 'Prova sciigo', ia: 'Notification de prova', es: 'Notificación de prueba' }[idiomaAviso];
                const cuerpoPrueba = { en: 'Browser notifications are working on this device.', fr: 'Les notifications du navigateur fonctionnent sur cet appareil.', it: 'Le notifiche del browser funzionano su questo dispositivo.', eo: 'Retumilaj sciigoj funkcias en ĉi tiu aparato.', ia: 'Le notificationes del navigator functiona sur iste apparato.', es: 'Las notificaciones del navegador funcionan en este dispositivo.' }[idiomaAviso];
                await registroSW.showNotification(tituloPrueba, {
                    body: cuerpoPrueba,
                    icon: './img/logo.png',
                    tag: `prueba-local-${Date.now()}`,
                    data: { url: './' }
                });
                const suscripcion = await sincronizarSuscripcionPush();
                if (!suscripcion) throw new Error('Se mostró el aviso local, pero inicia sesión en PocketBase para probar el envío push.');
                await pb.collection('notificaciones_push').update(suscripcion.id, {
                    user: usuarioActual.id,
                    solicitud_prueba: true
                });
                estado.textContent = 'Se mostró el aviso en este dispositivo y se solicitó una prueba push. Puede tardar unos minutos.';
                await window.mostrarEmergenteApp('Se mostró el aviso en este dispositivo y se solicitó una prueba push. Puede tardar unos minutos.');
            } catch (error) {
                console.warn('No se pudo solicitar el aviso web de prueba.', error);
                estado.textContent = error.message || 'No se pudo solicitar el aviso de prueba. Revisa PocketBase y los secretos de GitHub.';
                await window.mostrarEmergenteApp(error.message || 'No se pudo mostrar la notificación. Revisa el permiso de notificaciones del navegador.');
            } finally {
                botonPruebaWebPush.disabled = false;
            }
        });
    }
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
        navigator.serviceWorker.register('./sw.js').catch(error => console.warn('No se pudo registrar el service worker.', error));
    }
    document.querySelectorAll('[data-language-toggle]').forEach(boton => {
        boton.addEventListener('click', () => window.setTimeout(() => {
            sincronizarSuscripcionPush().catch(error => console.warn('No se pudo actualizar el idioma de las notificaciones.', error));
        }, 0));
    });
    document.getElementById('close-diary-photo-modal').addEventListener('click', () => document.getElementById('diary-photo-modal').classList.add('hidden'));
    document.getElementById('diary-photo-modal').addEventListener('click', e => {
        if (e.target.id === 'diary-photo-modal') e.currentTarget.classList.add('hidden');
    });
    actualizarEstadoRecordatorios();
    if (usuarioActual && localStorage.getItem(claveLocal('suculenta-recordatorios-activos')) === 'true') {
        sincronizarSuscripcionPush().then(() => {
            document.getElementById('reminder-status').textContent = mensajeRecordatoriosEnSegundoPlano();
        }).catch(error => console.warn('No se pudo actualizar la suscripción push.', error));
    }
    window.setInterval(revisarRecordatorios, 60 * 1000);
    document.addEventListener('visibilitychange', async () => {
        if (!document.hidden && usuarioActual) {
            await cargarPlantas();
            await procesarColaOffline();
            renderizarVistasPrincipales();
        }
    });

    // Eventos principales de formularios, pestañas, imágenes, tema y ventanas.
    formularioPlanta.addEventListener('submit', manejarEnvioFormulario);
    botonCancelarEdicion.addEventListener('click', limpiarFormulario);
    inputArchivoImagen.addEventListener('change', async () => {
        if (inputArchivoImagen.files[0]) {
            try {
                const base64 = await archivoABase64(inputArchivoImagen.files[0]);
                imagenVistaPrevia.src = base64;
                imagenVistaPrevia.classList.remove('broken-image');
                vistaPreviaImagen.style.display = 'block';
            } catch (error) {
                console.error(error);
                imagenVistaPrevia.src = IMAGEN_PREDETERMINADA;
                imagenVistaPrevia.classList.add('broken-image');
                vistaPreviaImagen.style.display = 'block';
            }
        } else {
            vistaPreviaImagen.style.display = 'none';
        }
    });
    imagenVistaPrevia.addEventListener('error', () => manejarErrorImagen(imagenVistaPrevia));
    interruptorTema.addEventListener('change', cambiarTema);
    selectorColor.addEventListener('input', (e) => cambiarColorPersonalizado(e.target.value));
    selectorFondo.addEventListener('change', async () => {
        const archivos = Array.from(selectorFondo.files || []);
        if (!archivos.length) return;
        if (archivos.length > 10 || archivos.some(file => !file.type.startsWith('image/') || file.size > 12 * 1024 * 1024)) {
            alert('Elige hasta 10 imágenes, de menos de 12 MB cada una.'); selectorFondo.value = ''; return;
        }
        try {
            await guardarFondos(archivos);
            iniciarRotacionFondos(archivos);
        } catch (error) {
            console.error(error); alert('No se pudieron guardar las fotos en este dispositivo.');
        }
        selectorFondo.value = '';
    });
    botonBorrarFondos.disabled = !configuracion.wallpaperCount;
    botonBorrarFondos.addEventListener('click', async () => {
        if (!configuracion.wallpaperCount) return;
        const confirmar = await window.confirmarEmergenteApp(
            '¿Quitar todas las fotos seleccionadas para el fondo de este dispositivo?',
            'Eliminar fotos del fondo'
        );
        if (!confirmar) return;
        try {
            await guardarFondos([]);
            iniciarRotacionFondos([]);
            document.body.style.removeProperty('--wallpaper-image');
            await window.mostrarEmergenteApp('Se quitaron las fotos del fondo.');
        } catch (error) {
            console.error(error);
            alert('No se pudieron eliminar las fotos del fondo.');
        }
    });
    botonCerrarModalDia.addEventListener('click', cerrarModalDia);
    modalDia.addEventListener('click', (e) => {
        if (e.target === modalDia) {
            cerrarModalDia();
        }
    });
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            cerrarModalDia();
        }
    });
    
    limpiarFormulario();
    cambiarPestana('control');
    document.getElementById('plant-search').addEventListener('input', renderizarPlantas);
    document.getElementById('plant-filter').addEventListener('change', renderizarPlantas);
    document.getElementById('plant-sort').addEventListener('change', renderizarPlantas);
    document.getElementById('estimate-backup').addEventListener('click', estimarRespaldo);
    document.getElementById('backup-include-photos').addEventListener('change', () => {
        respaldoPreparado = null;
        document.getElementById('backup-estimate').textContent = 'Vuelve a calcular el tamaño tras cambiar esta opción.';
    });
    document.getElementById('export-backup').addEventListener('click', exportarRespaldo);
    document.getElementById('import-backup').addEventListener('change', async event => {
        const archivo = event.target.files?.[0];
        event.target.value = '';
        await importarRespaldo(archivo);
    });
    actualizarEstadoSincronizacion();
    await restaurarSesionPocketBase();
}

document.addEventListener('DOMContentLoaded', () => {
    configurarNavegacionMovil();
    inicializar();
});
