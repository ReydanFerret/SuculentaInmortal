# Suculenta Inmortal

[English version](README.en.md)

Aplicación web adaptable para organizar el cuidado de suculentas. También se puede ejecutar como aplicación Android con Capacitor o como aplicación de escritorio para Windows con Electron.

## Manual de usuario

[Abrir o descargar el manual en PDF](output/pdf/Manual_de_usuario_Suculenta_Inmortal.pdf). Incluye un índice por idioma y capturas de las funciones web en español e inglés, con confirmaciones, recordatorios, respaldo y galería.

## Qué puedes hacer

- Registrar plantas con nombre, especie, ubicación, notas, foto, frecuencia de riego y fertilización y necesidad de luz.
- Consultar el calendario de riego y fertilización, registrar cuidados realizados y deshacer el último grupo de cuidados de una planta si hubo un error. La app confirma cada registro sin abrir el calendario; deshacer un cuidado sincronizado requiere conexión.
- Buscar por nombre, especie, ubicación o notas (sin importar las tildes), filtrar y ordenar plantas; consultar su galería con fechas y vista ampliada navegable.
- Llevar un diario de crecimiento con texto y fotos. Cuando hay dos o más fotos, elegir dos fechas y compararlas lado a lado.
- Registrar temperatura y humedad por planta. El diario muestra avisos orientativos de frío, calor y humedad elevada según la última medición y la ubicación registrada. No consulta pronósticos meteorológicos ni sensores automáticamente.
- Seguir esquejes con hasta 10 fotos de progreso, consultar el tiempo desde el inicio, resaltar revisiones vencidas, filtrar esquejes y cambiar su próxima fecha de revisión. Registrar si sobrevivieron al trasplante.
- Anotar plagas, enfermedades y tratamientos; adjuntar fotos de evolución, filtrar problemas y ver seguimientos vencidos.
- Identificar plantas con Pl@ntNet usando una clave API propia, seleccionar una foto de la galería y consultar las 20 identificaciones recientes guardadas en el dispositivo.
- Configurar recordatorios de riego y fertilización, con hora general o por planta. Android usa notificaciones locales; la web puede recibir push con la pestaña cerrada y Windows permanece en la bandeja mientras avisa.
- Probar el envío de notificaciones web con el botón «Probar aviso web»; los recordatorios normales solo se envían si hay algún cuidado vencido.
- Cambiar entre tema claro y oscuro, elegir el color principal y cargar hasta 10 fotos para alternarlas como fondo. Las fotos de fondo se guardan en el dispositivo y no se sincronizan con PocketBase.
- Cambiar el idioma de la interfaz entre español, inglés, francés, italiano, esperanto e interlingua; la preferencia se guarda en la cuenta y en el dispositivo.
- Disfrutar de una animación de copos de nieve en diciembre; se oculta cuando el sistema solicita movimiento reducido.
- Calcular el tamaño y exportar/importar respaldos JSON de plantas, fotos, diario, cuidados, mediciones, esquejes y salud. Cada exportación pregunta si incluir las fotos; Android permite elegir dónde guardar el archivo. Requiere iniciar sesión y conexión con PocketBase. La importación agrega copias sin reemplazar datos existentes y el límite es 40 MB.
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

El comando prepara `www/` con los archivos web y sus dependencias. Sirve esa carpeta desde un servidor web. Las notificaciones push requieren HTTPS, permiso del navegador, sesión en PocketBase, la colección `notificaciones_push` y los secretos de GitHub Actions descritos en [POCKETBASE_MOBILE.md](POCKETBASE_MOBILE.md). El workflow público revisa los avisos cada cinco minutos; GitHub puede retrasar una ejecución. El tema, el color y las fotos de fondo se conservan en el almacenamiento local de cada navegador o instalación.

La web pública se publica en [GitHub Pages](https://reydanferret.github.io/SuculentaInmortal/) automáticamente al subir cambios web a la rama `pocketbase`. El workflow también se puede ejecutar manualmente desde la pestaña **Actions** de GitHub.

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

Los instaladores se guardan en `release/windows/`. Al cerrar la ventana, la app queda en la bandeja del sistema para mantener los recordatorios; el menú de la bandeja permite salir por completo. Si sales o apagas Windows, la app debe volver a abrirse para continuar avisando.

## PocketBase y servicios externos

La app usa [esta instancia de PocketBase](https://kewfzeqnb8obr0b.ba7w.pocketbasecloud.com) para autenticar cuentas y sincronizar plantas, diario, cuidados, mediciones, esquejes y registros de salud. Al crear la cuenta se puede guardar el idioma preferido (español, inglés, francés, italiano, esperanto o interlingua), y los cambios posteriores también se guardan en el perfil. Esto requiere el campo opcional `idioma` en la colección de autenticación `users`; consulta [POCKETBASE_MOBILE.md](POCKETBASE_MOBILE.md). La dirección está fijada en la aplicación; las direcciones guardadas por versiones anteriores se actualizan automáticamente. Si tenías una cuenta en otro servidor, crea una cuenta en esta instancia. También existe un modo local sin cuenta.

Consulta [POCKETBASE_MOBILE.md](POCKETBASE_MOBILE.md) para preparar el esquema y las reglas de acceso de las colecciones.

Para enviar avisos web con la app cerrada, importa también la colección `notificaciones_push` desde `pocketbase_mobile_import.json` con `deleteMissing` desactivado. En GitHub, agrega los secretos `POCKETBASE_SUPERUSER_EMAIL`, `POCKETBASE_SUPERUSER_PASSWORD` y `VAPID_PRIVATE_KEY` siguiendo [POCKETBASE_MOBILE.md](POCKETBASE_MOBILE.md). El botón «Probar aviso web» permite comprobar el push sin preparar una planta vencida. El repositorio público ejecuta el workflow gratuito `Enviar recordatorios web` cada cinco minutos; las ejecuciones programadas pueden demorarse. Android no depende de GitHub Actions y programa avisos locales en el dispositivo.

La identificación de plantas requiere una clave de [Pl@ntNet](https://my.plantnet.org/), que se guarda en el dispositivo. La foto seleccionada se envía a ese servicio para su análisis.

## Compilaciones automáticas

Los workflows de GitHub Actions generan instaladores de Windows y APK de prueba en cada rama; quedan disponibles como artefactos de la ejecución (Windows por 30 días y Android por 14 días). Las APK se nombran `SuculentaVer.<versión>.apk`; las APK de depuración llevan el sufijo `-debug`. Si faltan los secretos de firma, la APK de prueba es de depuración y no sirve para actualizar una instalación firmada.

Para publicar una versión, incrementa `version` en `package.json` y sube el cambio a la rama `pocketbase`. El workflow crea automáticamente un tag `vX.Y.Z` y comienza la publicación. También se puede volver a ejecutar manualmente «Publish app updates» y proporcionar un tag que coincida con la versión, por ejemplo `v1.2.0`. La publicación genera una release de GitHub con el instalador NSIS, la versión portable y la APK firmada.

La APK de publicación requiere que estén configurados los secretos estables `ANDROID_SIGNING_KEY_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` y `ANDROID_KEY_PASSWORD`. Deben conservarse entre versiones para que Android acepte la actualización. La primera vez que uses el actualizador tendrás que instalar manualmente una APK firmada. Luego la app comprobará si hay versiones nuevas al abrirse y al volver a primer plano, y reintentará cada 30 minutos. Al aceptar, descargará la APK y abrirá el instalador de Android, que pide confirmar cada instalación.

En Windows, la actualización automática funciona con la app instalada desde el instalador NSIS; comprueba al abrirse, al volver a la ventana y cada 15 minutos, descarga la nueva versión y permite reiniciar para actualizar. La versión portable continúa siendo manual.

## Tecnologías

Interfaz en HTML, CSS y JavaScript; PocketBase para autenticación y sincronización; Capacitor para Android y Electron para Windows.
