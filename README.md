# Suculenta Inmortal

**Español** · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Esperanto](README.eo.md) · [Interlingua](README.ia.md)

Aplicación para organizar el cuidado de tus suculentas. Disponible en web, Android y Windows.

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
- Configurar recordatorios de riego y fertilización, con una hora propia para cada planta. Android usa notificaciones locales; la web puede recibir push con la pestaña cerrada y Windows permanece en la bandeja mientras avisa.
- Probar el envío de notificaciones web con el botón «Probar aviso web»; los recordatorios normales solo se envían si hay algún cuidado vencido.
- Cambiar entre tema claro y oscuro, elegir el color principal y cargar hasta 10 fotos para alternarlas como fondo. Las fotos de fondo se guardan en el dispositivo.
- Cambiar el idioma de la interfaz entre español, inglés, francés, italiano, esperanto e interlingua; la preferencia se guarda en la cuenta y en el dispositivo.
- Disfrutar de una animación de copos de nieve en diciembre; se oculta cuando el sistema solicita movimiento reducido.
- Calcular el tamaño y exportar/importar respaldos JSON de plantas, fotos, diario, cuidados, mediciones, esquejes y salud. Cada exportación pregunta si incluir las fotos; Android permite elegir dónde guardar el archivo. Requiere una cuenta y conexión a internet. La importación agrega copias sin reemplazar datos existentes y el límite es 40 MB.
- Continuar con datos locales sin conexión y sincronizar los cambios pendientes cuando se recupere la conexión.

## Empezar

Abre la [versión web](https://suculentainmortal.vercel.app) o descarga la última versión para Android o Windows desde [Versiones](https://github.com/ReydanFerret/SuculentaInmortal/releases/latest). Crea una cuenta para sincronizar tus plantas y cuidados entre dispositivos, o elige el modo local para guardar los datos en ese dispositivo.

La app está disponible en español, inglés, francés, italiano, esperanto e interlingua. Cambia el idioma desde el menú; si usas una cuenta, la app recordará tu elección.

Activa los recordatorios y permite las notificaciones del navegador o del sistema cuando te lo solicite. La app de Windows puede seguir avisando desde la bandeja del sistema mientras permanezca abierta.

La identificación de plantas requiere una clave personal de [Pl@ntNet](https://my.plantnet.org/). La foto que elijas se envía a ese servicio para analizarla.

Para conservar o trasladar tus datos, usa **Exportar respaldo** y **Importar respaldo** en el panel de plantas. Al exportar puedes elegir si incluyes las fotos.
