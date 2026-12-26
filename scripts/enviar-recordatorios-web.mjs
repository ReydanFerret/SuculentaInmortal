// Busca los cuidados vencidos en PocketBase y envía avisos Web Push desde GitHub Actions.
import webpush from 'web-push';

const URL_POCKETBASE = process.env.POCKETBASE_URL;
const EMAIL_ADMIN = process.env.POCKETBASE_SUPERUSER_EMAIL;
const CLAVE_ADMIN = process.env.POCKETBASE_SUPERUSER_PASSWORD;
const CLAVE_PUBLICA_VAPID = process.env.VAPID_PUBLIC_KEY;
const CLAVE_PRIVADA_VAPID = process.env.VAPID_PRIVATE_KEY;
const CONTACTO_VAPID = process.env.VAPID_SUBJECT || 'https://github.com/ReydanFerret/SuculentaInmortal';

const configuracionIncompleta = Object.entries({ URL_POCKETBASE, EMAIL_ADMIN, CLAVE_ADMIN, CLAVE_PUBLICA_VAPID, CLAVE_PRIVADA_VAPID })
    .filter(([, valor]) => !valor)
    .map(([nombre]) => nombre);
if (configuracionIncompleta.length) {
    console.log('Recordatorios web pendientes de configuración. Agrega en GitHub los secretos: POCKETBASE_SUPERUSER_EMAIL, POCKETBASE_SUPERUSER_PASSWORD y VAPID_PRIVATE_KEY.');
    process.exit(0);
}

webpush.setVapidDetails(CONTACTO_VAPID, CLAVE_PUBLICA_VAPID, CLAVE_PRIVADA_VAPID);

// Llama a la API REST de PocketBase y adjunta el token de administrador cuando existe.
async function solicitudPocketBase(ruta, opciones = {}, token = '') {
    const respuesta = await fetch(`${URL_POCKETBASE}${ruta}`, {
        ...opciones,
        headers: {
            ...(opciones.body ? { 'Content-Type': 'application/json' } : {}),
            ...(token ? { Authorization: token } : {}),
            ...opciones.headers
        }
    });
    const contenido = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) throw new Error(`PocketBase respondió ${respuesta.status} en ${ruta}.`);
    return contenido;
}

// Recupera todos los registros de una colección sin exceder el tamaño de una página.
async function listarColeccion(nombre, token) {
    const registros = [];
    let pagina = 1;
    let paginas = 1;
    do {
        const resultado = await solicitudPocketBase(`/api/collections/${nombre}/records?page=${pagina}&perPage=500`, {}, token);
        registros.push(...(resultado.items || []));
        paginas = resultado.totalPages || 1;
        pagina++;
    } while (pagina <= paginas);
    return registros;
}

// Obtiene la fecha y la hora actuales en la zona horaria del dispositivo suscrito.
function fechaYHoraLocales(zonaHoraria) {
    const partes = new Intl.DateTimeFormat('en-GB', {
        timeZone: zonaHoraria,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date());
    const valor = tipo => partes.find(parte => parte.type === tipo)?.value || '00';
    return {
        fecha: `${valor('year')}-${valor('month')}-${valor('day')}`,
        minutos: Number(valor('hour')) * 60 + Number(valor('minute'))
    };
}

// Suma días a una fecha civil sin depender de la zona horaria del runner.
function sumarDias(fecha, dias) {
    const [anio, mes, dia] = String(fecha).slice(0, 10).split('-').map(Number);
    if (![anio, mes, dia].every(Number.isFinite)) return '';
    const resultado = new Date(Date.UTC(anio, mes - 1, dia + dias));
    return resultado.toISOString().slice(0, 10);
}

// Reúne los riegos y fertilizaciones pendientes para una planta y devuelve claves idempotentes.
function obtenerCuidadosVencidos(planta, hoy) {
    const cuidados = [
        { tipo: 'riego', fecha: planta.fechaultimoriego, frecuencia: planta.frecuenciariego, activo: planta.avisoriego },
        { tipo: 'fertilizado seco', fecha: planta.fechaultimafertilizacion, frecuencia: planta.frecuenciafertilizante, activo: planta.avisoabono },
        { tipo: 'fertilizante líquido', fecha: planta.fechaultimafertilizacionliquida, frecuencia: planta.frecuenciafertilizanteliquido, activo: planta.avisoabono }
    ];
    const tareas = [];

    for (const cuidado of cuidados) {
        if (cuidado.activo === false || cuidado.activo === 'false' || !cuidado.fecha) continue;
        const frecuencia = Number(cuidado.frecuencia);
        if (!Number.isFinite(frecuencia) || frecuencia <= 0) continue;
        const vencimiento = sumarDias(cuidado.fecha, frecuencia);
        if (vencimiento && vencimiento <= hoy) {
            tareas.push({
                clave: `${planta.id}:${cuidado.tipo}:${vencimiento}`,
                tipo: cuidado.tipo,
                fecha: vencimiento,
                nombre: planta.nombre || 'Planta'
            });
        }
    }
    return tareas;
}

// Textos de las notificaciones en los seis idiomas de la app.
const TEXTOS = {
    es: {"pruebaTitulo": "Notificación de prueba", "pruebaCuerpo": "Los avisos web están llegando a este dispositivo.", "titulo": "Recordatorios de cuidado", "riego": "riego", "fertilizado seco": "fertilización seca", "fertilizante líquido": "fertilizante líquido", "mas": "Y {n} más."},
    en: {"pruebaTitulo": "Test notification", "pruebaCuerpo": "Web push notifications are reaching this device.", "titulo": "Plant care reminders", "riego": "watering", "fertilizado seco": "dry fertilizing", "fertilizante líquido": "liquid fertilizing", "mas": "And {n} more."},
    fr: {"pruebaTitulo": "Notification de test", "pruebaCuerpo": "Les notifications web arrivent sur cet appareil.", "titulo": "Rappels de soins", "riego": "arrosage", "fertilizado seco": "fertilisation sèche", "fertilizante líquido": "engrais liquide", "mas": "Et {n} de plus."},
    it: {"pruebaTitulo": "Notifica di prova", "pruebaCuerpo": "Le notifiche web arrivano su questo dispositivo.", "titulo": "Promemoria di cura", "riego": "annaffiatura", "fertilizado seco": "concimazione secca", "fertilizante líquido": "concimazione liquida", "mas": "E altri {n}."},
    eo: {"pruebaTitulo": "Testa sciigo", "pruebaCuerpo": "La retaj sciigoj alvenas al ĉi tiu aparato.", "titulo": "Memorigiloj pri prizorgo", "riego": "akvumado", "fertilizado seco": "seka sterkado", "fertilizante líquido": "likva sterkado", "mas": "Kaj {n} pliaj."},
    ia: {"pruebaTitulo": "Notification de prova", "pruebaCuerpo": "Le avisos web arriva a iste apparato.", "titulo": "Avisos de cura", "riego": "irrigation", "fertilizado seco": "fertilisation sic", "fertilizante líquido": "fertilisation liquide", "mas": "E {n} plus."}
};

// Autentica el proceso automatizado con PocketBase y carga plantas y suscripciones.
const sesionAdmin = await solicitudPocketBase('/api/collections/_superusers/auth-with-password', {
    method: 'POST',
    body: JSON.stringify({ identity: EMAIL_ADMIN, password: CLAVE_ADMIN })
});
const tokenAdmin = sesionAdmin.token;
const [plantas, suscripciones] = await Promise.all([
    listarColeccion('plantas', tokenAdmin),
    listarColeccion('notificaciones_push', tokenAdmin)
]);

let totalEnviadas = 0;
let totalFallidas = 0;

for (const suscripcion of suscripciones) {
    const zonaHoraria = suscripcion.zona_horaria || 'America/Montevideo';
    let fechaHora;
    try {
        fechaHora = fechaYHoraLocales(zonaHoraria);
    } catch {
        fechaHora = fechaYHoraLocales('America/Montevideo');
    }

    // Atiende primero las pruebas solicitadas desde la interfaz, sin depender de plantas vencidas.
    if (suscripcion.solicitud_prueba === true || suscripcion.solicitud_prueba === 'true') {
        const textos = TEXTOS[suscripcion.idioma] || TEXTOS.es;
        try {
            await webpush.sendNotification({
                endpoint: suscripcion.endpoint,
                keys: { p256dh: suscripcion.clave_publica, auth: suscripcion.clave_auth }
            }, JSON.stringify({
                title: textos.pruebaTitulo,
                body: textos.pruebaCuerpo,
                tag: `prueba-${fechaHora.fecha}`,
                url: './'
            }), { TTL: 3600 });
            await solicitudPocketBase(`/api/collections/notificaciones_push/records/${suscripcion.id}`, {
                method: 'PATCH',
                body: JSON.stringify({ solicitud_prueba: false })
            }, tokenAdmin);
            totalEnviadas++;
        } catch (error) {
            if ([404, 410].includes(error.statusCode)) {
                await solicitudPocketBase(`/api/collections/notificaciones_push/records/${suscripcion.id}`, { method: 'DELETE' }, tokenAdmin);
            } else {
                totalFallidas++;
                console.warn(`No se pudo entregar la prueba a la suscripción ${suscripcion.id}.`);
            }
        }
        continue;
    }

    const plantasUsuario = plantas.filter(planta => planta.user === suscripcion.user);
    const clavesEnviadas = new Set(JSON.parse(suscripcion.avisos_enviados || '[]'));
    const tareas = plantasUsuario.flatMap(planta => {
        const vencidas = obtenerCuidadosVencidos(planta, fechaHora.fecha);
        const horaPlanta = String(planta.horaaviso || '09:00');
        const [hora = '09', minuto = '00'] = horaPlanta.split(':');
        if (fechaHora.minutos < Number(hora) * 60 + Number(minuto)) return [];
        return vencidas.filter(tarea => !clavesEnviadas.has(tarea.clave));
    });
    if (!tareas.length) continue;

    const textos = TEXTOS[suscripcion.idioma] || TEXTOS.es;
    const lineas = tareas.slice(0, 5).map(tarea => `${tarea.nombre}: ${textos[tarea.tipo]}`);
    if (tareas.length > 5) lineas.push(textos.mas.replace('{n}', tareas.length - 5));
    const mensaje = JSON.stringify({
        title: textos.titulo,
        body: lineas.join('\n'),
        tag: `cuidados-${fechaHora.fecha}`,
        url: './'
    });

    try {
        await webpush.sendNotification({
            endpoint: suscripcion.endpoint,
            keys: { p256dh: suscripcion.clave_publica, auth: suscripcion.clave_auth }
        }, mensaje, { TTL: 86400 });
        for (const tarea of tareas) clavesEnviadas.add(tarea.clave);
        const historial = [...clavesEnviadas].slice(-1000);
        await solicitudPocketBase(`/api/collections/notificaciones_push/records/${suscripcion.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ avisos_enviados: JSON.stringify(historial) })
        }, tokenAdmin);
        totalEnviadas++;
    } catch (error) {
        if ([404, 410].includes(error.statusCode)) {
            await solicitudPocketBase(`/api/collections/notificaciones_push/records/${suscripcion.id}`, { method: 'DELETE' }, tokenAdmin);
        } else {
            totalFallidas++;
            console.warn(`No se pudo entregar un aviso a la suscripción ${suscripcion.id}.`);
        }
    }
}

console.log(`Proceso terminado: ${totalEnviadas} suscripciones notificadas; ${totalFallidas} con error.`);
