# Suculenta Inmortal

Aplicación web adaptable para organizar el cuidado de suculentas. También se puede ejecutar como aplicación Android con Capacitor o como aplicación de escritorio para Windows con Electron.

## Qué puedes hacer

- Registrar plantas con nombre, especie, ubicación, notas, foto, frecuencia de riego y fertilización y necesidad de luz.
- Consultar el calendario de riego y fertilización, registrar cuidados realizados y ver el historial de cada planta.
- Buscar y filtrar plantas, ver la galería y generar etiquetas QR para abrir la ficha de una planta.
- Llevar un diario de crecimiento con texto y fotos. Cuando hay dos o más fotos, elegir dos fechas y compararlas lado a lado.
- Registrar temperatura y humedad por planta. El diario muestra avisos orientativos de frío, calor y humedad elevada según la última medición y la ubicación registrada. No consulta pronósticos meteorológicos ni sensores automáticamente.
- Registrar y seguir esquejes, plagas, enfermedades y tratamientos.
- Identificar plantas con Pl@ntNet usando una clave API propia.
- Configurar tema y color de la interfaz, y ajustar recordatorios de cuidado.
- Exportar e importar respaldos de plantas, fotos, diario, cuidados y mediciones.
- Continuar con datos locales sin conexión y sincronizar los cambios pendientes cuando se recupere la conexión.

## Requisitos

- Node.js 22 o posterior y npm.
- Para Android: Android Studio y Android SDK.
- Para compilar Windows desde Windows: las dependencias del proyecto de Electron.
- Una instancia de PocketBase para cuentas y sincronización en la nube. También puedes usar la app en modo local.

## Desarrollo web

```sh
npm ci
npm run build:web
```

El comando prepara `www/` con los archivos web y sus dependencias. Sirve esa carpeta desde un servidor web. Para publicar la versión web, configura el servidor PocketBase y las claves de servicios que quieras usar. Algunas capacidades del navegador, como notificaciones y service worker, requieren HTTPS; las notificaciones del navegador funcionan mientras la app está abierta.

## Android

```sh
npm ci
npm run android:sync
npm run android:open
```

Abre el proyecto en Android Studio y compila desde allí. Los recordatorios Android se programan como notificaciones locales cuando están habilitados y se conceden los permisos del sistema.

## Windows

Para iniciar la aplicación durante el desarrollo:

```sh
npm ci
npm run windows:dev
```

Para generar el instalador y la versión portable:

```sh
npm run windows:dist
```

Los instaladores se guardan en `release/windows/`.

## PocketBase y servicios externos

La app usa PocketBase para autenticar cuentas y sincronizar plantas, diario, cuidados, mediciones, esquejes y registros de salud. En la pantalla de acceso se puede configurar la dirección del servidor; también existe un modo local sin cuenta.

Consulta [POCKETBASE_MOBILE.md](POCKETBASE_MOBILE.md) para preparar el esquema y las reglas de acceso de las colecciones.

La identificación de plantas requiere una clave de [Pl@ntNet](https://my.plantnet.org/), que se guarda en el dispositivo. La foto seleccionada se envía a ese servicio para su análisis.

## Compilaciones automáticas

Los workflows de GitHub Actions compilan la APK de Android y los instaladores de Windows. La APK se firma si están configurados los secretos de firma; de lo contrario, se genera una APK de depuración. Los artefactos se descargan desde la ejecución correspondiente de Actions.

## Tecnologías

Interfaz en HTML, CSS y JavaScript; PocketBase para autenticación y sincronización; Capacitor para Android y Electron para Windows.
