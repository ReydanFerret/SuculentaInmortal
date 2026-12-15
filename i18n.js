// Traducciones de la interfaz y sincronización del idioma con el contenido dinámico.
(() => {
    const idiomaGuardado = 'suculenta-idioma';
    const traducciones = new Map(Object.entries({
        'Suculenta Inmortal': 'Immortal Succulent',
        'Gestiona tus plantas de forma inteligente': 'Manage your plants with ease',
        'Usuario': 'Username', 'Tu usuario': 'Your username', 'Contraseña': 'Password', 'Tu contraseña': 'Your password',
        'Iniciar sesión': 'Sign in', 'Crear cuenta': 'Create account',
        'Usar en local en este dispositivo': 'Use locally on this device',
        'Las cuentas se guardan en la nube. Si aún no tienes una cuenta en esta instancia, selecciona «Crear cuenta».': 'Accounts are stored in the cloud. If you do not have an account on this server yet, select “Create account”.',
        'Crear Cuenta': 'Create account', 'Empieza a gestionar tus plantas': 'Start managing your plants',
        'Confirmar contraseña': 'Confirm password',
        'Idioma de la cuenta': 'Account language',
        'Aviso': 'Notice', 'Confirmar acción': 'Confirm action',
        'Confirmar cuidado': 'Confirm care', 'Deshacer cuidado': 'Undo care',
        'Confirmar eliminación': 'Confirm deletion', 'Resolver conflicto': 'Resolve conflict',
        'Aceptar': 'Accept', 'Cancelar': 'Cancel', 'Cerrar': 'Close', 'Eliminar fotos del fondo': 'Remove background photos',
        '¿Quitar todas las fotos seleccionadas para el fondo de este dispositivo?': 'Remove all selected background photos from this device?',
        'Se quitaron las fotos del fondo.': 'Background photos were removed.',
        'Se mostró el aviso en este dispositivo y se solicitó una prueba push. Puede tardar unos minutos.': 'A notification was shown on this device and a push test was requested. It may take a few minutes.',
        'No se pudo mostrar la notificación. Revisa el permiso de notificaciones del navegador.': 'Could not show the notification. Check the browser notification permission.',
        'El respaldo supera el límite de 40 MB. Quita algunas fotos e inténtalo de nuevo.': 'The backup exceeds the 40 MB limit. Remove some photos and try again.',
        'Respaldos': 'Backups', 'Incluir fotos': 'Include photos',
        'Incluir fotos al calcular el tamaño': 'Include photos when estimating the size',
        'Al descargar, elige de nuevo si quieres incluirlas en el archivo.': 'When downloading, choose again whether to include them in the file.',
        'Preparar respaldo': 'Prepare backup', 'Elige si quieres incluir las fotos en el archivo.': 'Choose whether to include photos in the backup file.',
        'Fotos del respaldo': 'Backup photos', 'Excluir fotos': 'Exclude photos', 'Continuar': 'Continue',
        'Preparando respaldo…': 'Preparing backup…', 'Respaldo guardado correctamente.': 'Backup saved successfully.',
        'No se guardó el respaldo.': 'The backup was not saved.', 'No se pudo guardar el respaldo.': 'Could not save the backup.',
        'No se pudo guardar el respaldo en Android.': 'Could not save the backup on Android.',
        'Calcular tamaño': 'Estimate size', 'Descargar respaldo': 'Download backup',
        'Calcula el tamaño para preparar el respaldo.': 'Estimate the size to prepare the backup.',
        'Calculando tamaño…': 'Calculating size…', 'Vuelve a calcular el tamaño tras cambiar esta opción.': 'Recalculate the size after changing this option.',
        'Hasta 10 fotos por registro.': 'Up to 10 photos per record.', 'Fotos iniciales o de seguimiento (opcional)': 'Initial or follow-up photos (optional)',
        'Filtrar problemas': 'Filter issues', 'Todos los problemas': 'All issues', 'Seguimiento vencido': 'Follow-up overdue', 'Activos': 'Active',
        'No hay seguimientos vencidos.': 'No follow-ups are overdue.', 'No hay problemas que coincidan con este filtro.': 'No issues match this filter.',
        'Agregar fotos de evolución': 'Add progress photos', 'Fotos de evolución': 'Progress photos', 'Fecha no registrada': 'Date not recorded',
        'Foto anterior': 'Previous photo', 'Foto siguiente': 'Next photo',
        'Conéctate a PocketBase para crear un respaldo completo.': 'Connect to PocketBase to create a complete backup.',
        'El respaldo supera el límite de 40 MB. Excluye fotos o reduce su cantidad.': 'The backup exceeds the 40 MB limit. Exclude photos or reduce their number.',
        'Calcula el tamaño del respaldo después de cambiar la opción de fotos.': 'Estimate the backup size after changing the photo option.',
        'Actualización disponible': 'Update available',
        'Activa los recordatorios antes de solicitar la prueba web.': 'Enable reminders before requesting a web test.',
        'Permite las notificaciones de este sitio antes de probar el aviso web.': 'Allow notifications for this site before testing the web alert.',
        'Se mostró el aviso local, pero inicia sesión en PocketBase para probar el envío push.': 'The local notification was shown, but sign in to PocketBase to test push delivery.',
        'No se pudo solicitar el aviso de prueba. Revisa PocketBase y los secretos de GitHub.': 'Could not request the test notification. Check PocketBase and the GitHub secrets.',
        'Elige un usuario': 'Choose a username', 'Crea una contraseña': 'Create a password',
        'Repite la contraseña': 'Repeat your password', 'Volver a login': 'Back to sign in',
        'Abrir menú': 'Open menu', 'Panel de Control': 'Dashboard', 'Galería de Fotos': 'Photo gallery',
        'Diario y ambiente': 'Journal and environment', 'Esquejes': 'Cuttings',
        'Identificar planta': 'Identify a plant', 'Cerrar sesión': 'Sign out',
        'Modo': 'Mode', 'Color': 'Color', 'Fondo': 'Background', 'English': 'English', 'Español': 'Spanish',
        'Cambiar color principal': 'Change accent color', 'Elegir fotos para el fondo': 'Choose background photos',
        'Cambiar entre modo claro y oscuro': 'Switch between light and dark mode',
        'Cambiar modo claro u oscuro': 'Switch between light and dark mode',
        'Gestiona el cuidado de tus plantas con un estilo moderno y minimalista.': 'Manage your plants with a clean, modern interface.',
        'Activar recordatorios': 'Enable reminders', 'Desactivar recordatorios': 'Disable reminders',
        'Hora de aviso': 'Reminder time', 'Guardar hora': 'Save time',
        'Añadir nueva planta': 'Add a new plant', 'Nombre de la planta': 'Plant name',
        'Nombre cientifico': 'Scientific name', 'Nombre científico': 'Scientific name',
        'Ubicación': 'Location', 'Notas': 'Notes', 'Imagen de la planta': 'Plant photo',
        'Frecuencia de riego (días)': 'Watering frequency (days)', 'Necesidad de sol': 'Sunlight needs', 'Sol': 'Sun',
        'Riego': 'Watering', 'Abono': 'Fertilizer', 'Todo': 'All care',
        'Poco sol': 'Low light', 'Sol indirecto': 'Indirect sunlight', 'Sol directo': 'Direct sunlight',
        'Avisos para esta planta': 'Reminders for this plant', 'Avisar riego': 'Watering reminder',
        'Avisar fertilización': 'Fertilizing reminder', 'Sin fertilizante seco': 'No dry fertilizer',
        'Sin fertilizante líquido': 'No liquid fertilizer', 'Frecuencia de fertilizado seco (dias)': 'Dry fertilizer frequency (days)',
        'Frecuencia de fertilizado seco (días)': 'Dry fertilizer frequency (days)',
        'Frecuencia de fertilizante liquido (dias)': 'Liquid fertilizer frequency (days)',
        'Frecuencia de fertilizante líquido (días)': 'Liquid fertilizer frequency (days)',
        'Guardar planta': 'Save plant', 'Cancelar edición': 'Cancel editing',
        'Calendario de cuidados': 'Care calendar', 'Panel de plantas': 'My plants',
        'Mostrar en calendario': 'Show in calendar', 'Todos los cuidados': 'All care',
        'Cuidados para hoy': 'Care due today',
        'Riegos y fertilizaciones vencidos o programados para hoy.': 'Overdue care and watering or fertilizing scheduled for today.',
        'Riegos pendientes': 'Watering due', 'Fertilizaciones pendientes': 'Fertilizing due',
        'Plantas registradas': 'Plants tracked',
        'No hay cuidados vencidos ni programados para hoy.': 'No overdue care or tasks scheduled for today.',
        'Añade una planta para ver sus cuidados pendientes.': 'Add a plant to see care that is due.',
        'Fertilización seca': 'Dry fertilizing', 'Fertilización líquida': 'Liquid fertilizing',
        'Ordenar por nombre': 'Sort by name', 'Ordenar por próximo riego': 'Sort by next watering',
        'Ordenar por ubicación': 'Sort by location', 'Buscar por nombre, especie, ubicación o notas': 'Search by name, species, location, or notes',
        'No hay plantas que coincidan con la búsqueda o el filtro.': 'No plants match this search or filter.',
        'cuidados pendientes': 'care tasks due',
        'Todas las plantas': 'All plants', 'Con cuidados pendientes': 'With care due',
        'Riego pendiente': 'Watering due', 'Fertilización pendiente': 'Fertilizing due',
        'Exportar respaldo': 'Export backup', 'Importar respaldo': 'Import backup',
        'Disfruta de la belleza de tus suculentas.': 'Enjoy the beauty of your succulents.',
        'Registra el crecimiento, el ambiente y el historial de cuidados de tus suculentas.': 'Track your succulents’ growth, environment, and care history.',
        'Plagas y tratamientos': 'Pests and treatments',
        'Registra síntomas, tratamientos y evolución junto al diario y las condiciones ambientales.': 'Track symptoms, treatments, and progress alongside your journal and environmental conditions.',
        'Registrar problema': 'Log a problem', 'Planta': 'Plant', 'Tipo': 'Type',
        'Problema observado': 'Observed issue', 'Fecha detectado': 'Date detected',
        'Síntomas': 'Symptoms', 'Tratamiento aplicado': 'Treatment applied',
        'Próximo seguimiento': 'Next follow-up', 'Estado': 'Status', 'Activo': 'Active',
        'En observación': 'Under observation', 'Resuelto': 'Resolved', 'Guardar registro': 'Save record',
        'Obtén posibles especies a partir de una foto con Pl@ntNet.': 'Find possible species from a photo with Pl@ntNet.',
        'En la configuración de tu clave de': 'In your', 'activa “Expose my API key” y autoriza el origen': 'settings, enable “Expose my API key” and allow the origin',
        'en “Authorized domains”. Luego pega la clave aquí y guárdala en este dispositivo. La foto se envía a Pl@ntNet para analizarla.': 'under “Authorized domains”. Then paste the key here and save it on this device. The photo is sent to Pl@ntNet for analysis.',
        'Clave API de Pl@ntNet': 'Pl@ntNet API key', 'Pega tu clave API': 'Paste your API key',
        'Guardar clave en este navegador': 'Save key in this browser', 'Foto de la planta (JPG o PNG)': 'Plant photo (JPG or PNG)',
        'Identificar': 'Identify', 'La identificación es orientativa; confirma el resultado antes de cambiar los cuidados.': 'Identification is a suggestion; confirm the result before changing care.',
        'Seguimiento de esquejes': 'Cutting tracker',
        'Registra cuándo los preparaste y acompaña su enraizamiento hasta el trasplante.': 'Track when you prepare cuttings and follow their rooting through transplant.',
        'Identificaciones recientes': 'Recent identifications', 'Borrar historial': 'Clear history',
        'O elegir una foto guardada en la galería': 'Or choose a photo saved in the gallery',
        'Selecciona una foto de tus plantas': 'Select a photo from your plants',
        'Vista previa de la foto seleccionada': 'Selected photo preview',
        'Todavía no hay identificaciones guardadas.': 'No identifications saved yet.',
        'Foto del dispositivo': 'Device photo', 'El historial se guarda únicamente en este dispositivo.': 'History is stored on this device only.',
        'No hay revisiones vencidas.': 'No reviews are overdue.',
        'Tiempo de seguimiento': 'Time tracked', 'Programar revisión': 'Schedule a review',
        'Revisión pendiente': 'Review due', 'Filtrar esquejes': 'Filter cuttings',
        'Todos los esquejes': 'All cuttings', 'Requieren revisión': 'Review due',
        'Sin revisión programada': 'No review scheduled',
        'No hay esquejes que coincidan con este filtro.': 'No cuttings match this filter.',
        '¿Borrar el historial de identificaciones de este dispositivo?': 'Clear the identification history on this device?',
        'No se pudo cargar la foto guardada. Prueba a seleccionarla desde tu dispositivo.': 'Could not load the saved photo. Try selecting it from your device.',
        'Elige una foto JPG o PNG, o una de la galería.': 'Choose a JPG or PNG photo, or one from the gallery.',
        'Clave eliminada.': 'Key removed.', 'Clave guardada en este navegador.': 'Key saved in this browser.',
        'Registrar esqueje': 'Add a cutting', 'Planta madre': 'Parent plant',
        'Nombre o variedad': 'Name or variety', 'Fecha de inicio': 'Start date', 'Etapa': 'Stage',
        'Próxima revisión': 'Next check', 'Fotos iniciales o de avance (opcional)': 'Starting or progress photos (optional)',
        'Puedes añadir más fotos desde cada esqueje. Hasta 10 fotos por registro.': 'You can add more photos from each cutting. Up to 10 photos per record.',
        'Guardar esqueje': 'Save cutting', 'Nombre o variedad (opcional)': 'Name or variety (optional)',
        'Corte reciente': 'Fresh cutting', 'Cicatrizando': 'Callusing', 'Enraizando': 'Rooting',
        'Listo para trasplante': 'Ready to transplant', 'Trasplantado': 'Transplanted',
        'Sobrevivió al trasplante': 'Survived transplant', 'No prosperó': 'Did not survive',
        'Fotos de avance': 'Progress photos', 'Agregar fotos de avance': 'Add progress photos',
        'Todavía no hay fotos.': 'No photos yet.', 'Eliminar': 'Delete',
        'Deja constancia de síntomas, tratamientos aplicados y evolución de cada planta.': 'Track symptoms, treatments, and each plant’s progress.',
        'Nombre científico': 'Scientific name', 'Especie sin identificar': 'Unidentified species',
        'Ubicación sin indicar': 'Location not set', 'Siguiente riego': 'Next watering',
        'Frecuencia riego': 'Watering frequency', 'Siguiente fertilizado seco': 'Next dry fertilizing',
        'Frecuencia seco': 'Dry fertilizer frequency', 'Siguiente fertilizante liquido': 'Next liquid fertilizing',
        'Siguiente fertilizante líquido': 'Next liquid fertilizing', 'Frecuencia liquido': 'Liquid fertilizer frequency',
        'Frecuencia líquido': 'Liquid fertilizer frequency', 'Agregar fotos': 'Add photos',
        'Editar': 'Edit', 'Regué': 'Watered', 'Aboné': 'Fertilized', 'Fertilizante líquido': 'Liquid fertilizer',
        'Guardar cambios': 'Save changes', 'Pendiente': 'Due', 'Próximo': 'Upcoming', 'Atrasado': 'Overdue',
        'Lun': 'Mon', 'Mar': 'Tue', 'Mié': 'Wed', 'Jue': 'Thu', 'Vie': 'Fri', 'Sáb': 'Sat', 'Dom': 'Sun',
        'Enero': 'January', 'Febrero': 'February', 'Marzo': 'March', 'Abril': 'April', 'Mayo': 'May',
        'Junio': 'June', 'Julio': 'July', 'Agosto': 'August', 'Septiembre': 'September',
        'Octubre': 'October', 'Noviembre': 'November', 'Diciembre': 'December',
        'No hay plantas para mostrar en la galeria.': 'There are no plants to show in the gallery.',
        'No hay plantas para mostrar en la galería.': 'There are no plants to show in the gallery.',
        'No hay tareas programadas para este dia. Puedes registrar una actividad manualmente.': 'No tasks are scheduled for this day. You can log an activity manually.',
        'No hay tareas programadas para este día. Puedes registrar una actividad manualmente.': 'No tasks are scheduled for this day. You can log an activity manually.',
        'Detalle del día': 'Day details', 'Cerrar': 'Close', 'Foto del diario': 'Journal photo',
        'Registrar todos los cuidados': 'Log all care', 'Cuidado de suculenta': 'Succulent care',
        'Registrar riego': 'Log watering', 'Registrar watering': 'Log watering',
        'Registrar seco': 'Log dry fertilizer', 'Registrar liquido': 'Log liquid fertilizer',
        'Registrar líquido': 'Log liquid fertilizer', 'Registrar ambos fertilizantes': 'Log both fertilizers',
        'Registrar todo': 'Log all care', 'Registrar pendientes': 'Log due care',
        'Aun no hay plantas cargadas.': 'No plants have been added yet.',
        'Actividades para el': 'Activities for the',
        'Pl@ntNet respondió con error': 'Pl@ntNet returned an error',
        'Elige una planta para continuar.': 'Choose a plant to continue.',
        'Agrega una planta para registrar sus esquejes.': 'Add a plant before logging cuttings.',
        'Todavía no registraste esquejes.': 'You have not added any cuttings yet.',
        'Agrega una planta para registrar problemas de salud.': 'Add a plant before logging health issues.',
        'Todavía no hay problemas registrados.': 'No issues have been logged yet.',
        'Para importar un respaldo necesitas iniciar sesión y tener conexión a PocketBase.': 'Sign in and connect to PocketBase to import a backup.',
        'Respaldo importado correctamente.': 'Backup imported successfully.',
        'No se pudo importar el respaldo:': 'Could not import the backup:',
        'Se agregarán copias de las plantas y registros de este respaldo a tu cuenta. Los datos existentes no se reemplazarán. ¿Continuar?': 'Copies of the plants and records in this backup will be added to your account. Existing data will not be replaced. Continue?',
        'El archivo no es un respaldo compatible de Suculenta Inmortal.': 'This is not a compatible Suculenta Inmortal backup.',
        'Hay cambios pendientes. Espera a que se sincronicen antes de exportar.': 'Some changes are still pending. Wait for them to sync before exporting.',
        'Conéctate a PocketBase para crear un respaldo completo.': 'Connect to PocketBase to create a full backup.',
        'Todo sincronizado': 'Everything is synced', 'Sin conexión': 'Offline',
        'Usuario o contraseña incorrectos. Si tu cuenta estaba en otro servidor, crea una cuenta en este.': 'Incorrect username or password. If your account was on another server, create an account here.',
        'La sesión guardada venció. Inicia sesión otra vez.': 'Your saved session expired. Please sign in again.',
        'La clave API no reconoce': 'The API key was not recognized',
        'Se alcanzó el límite diario de identificaciones.': 'The daily identification limit has been reached.',
        'Analizando foto…': 'Analyzing photo…',
        'No se encontraron coincidencias. Prueba con una foto clara de hojas o flores.': 'No matches found. Try a clear photo of leaves or flowers.',
        'Posibles resultados': 'Possible matches', 'Especie': 'Species',
        'Servicio de identificación: Pl@ntNet.': 'Identification service: Pl@ntNet.',
        'Próximo riego estimado en': 'Next watering estimated in',
        'Todavía no registraste': 'You have not logged',
        '¿Eliminar este registro?': 'Delete this record?',
        '¿Eliminar esta foto de la galería?': 'Delete this photo from the gallery?',
        '¿Eliminar esta entrada del diario?': 'Delete this journal entry?',
        '¿Seguro que deseas eliminar': 'Are you sure you want to delete',
        'Planta eliminada': 'Plant deleted', 'Corte reciente': 'Fresh cutting',
        'Organiza tus plantas y lleva el control de sus riegos, fertilización, cuidados y salud.': 'Organize your plants and track watering, fertilizing, care, and health.',
        'Autor': 'Author'
    }));
    [
        ['Ej. Echeveria elegans', 'e.g. Echeveria elegans'],
        ['Ej. Ventana del living', 'e.g. Living room window'],
        ['Añade observaciones, cuidados especiales, fechas o recordatorios...', 'Add observations, special care, dates, or reminders...'],
        ['Vista previa', 'Preview'],
        ['Recordatorios del navegador desactivados', 'Browser reminders are disabled'],
        ['Recordatorios del navegador activados', 'Browser reminders are enabled'],
        ['Probar aviso web', 'Test web notification'],
        ['Activa los recordatorios antes de solicitar la prueba web.', 'Enable reminders before requesting a web notification test.'],
        ['Se solicitó un aviso de prueba; GitHub puede tardar unos minutos en enviarlo.', 'A test notification was requested; GitHub may take a few minutes to send it.'],
        ['No se pudo solicitar el aviso de prueba. Revisa PocketBase y los secretos de GitHub.', 'The test notification could not be requested. Check PocketBase and the GitHub secrets.'],
        ['Buscar por nombre, especie, ubicación o notas', 'Search by name, species, location, or notes'],
        ['Ordenar plantas', 'Sort plants'],
        ['No se pudo actualizar la fecha de revisión.', 'Could not update the review date.'],
        ['Buscar plantas', 'Search plants'], ['Filtrar plantas', 'Filter plants'],
        ['No usar fertilizante seco / no lo necesita', 'Do not use dry fertilizer / not needed'],
        ['No usar fertilizante liquido / no lo necesita', 'Do not use liquid fertilizer / not needed'],
        ['No usar fertilizante líquido / no lo necesita', 'Do not use liquid fertilizer / not needed'],
        ['Aún no has añadido plantas. Empieza agregando tu primera suculenta.', 'You have not added any plants yet. Start by adding your first succulent.'],
        ['Aun no has anadido plantas. Empieza agregando tu primera suculenta.', 'You have not added any plants yet. Start by adding your first succulent.'],
        ['Disfruta de la belleza de tus suculentas.', 'Enjoy the beauty of your succulents.'],
        ['Registra el crecimiento, el ambiente y el historial de cuidados de tus suculentas.', 'Track your succulents’ growth, environment, and care history.'],
        ['Condiciones actuales', 'Current conditions'], ['Temperatura (°C)', 'Temperature (°C)'],
        ['Humedad ambiental (%)', 'Ambient humidity (%)'], ['Guardar medición', 'Save reading'],
        ['Ej. 22', 'e.g. 22'], ['Ej. 45', 'e.g. 45'],
        ['Registrar crecimiento o cuidado', 'Log growth or care'],
        ['Describe cambios, brotes, floración o cuidados...', 'Describe changes, new growth, flowering, or care...'],
        ['Foto (opcional)', 'Photo (optional)'], ['Guardar entrada', 'Save entry'],
        ['Historial de cuidados', 'Care history'], ['Todavía no hay cuidados registrados.', 'No care has been logged yet.'],
        ['Eliminar entrada', 'Delete entry'], ['Todavía no hay entradas.', 'No entries yet.'],
        ['Comparar crecimiento', 'Compare growth'], ['Elige dos fechas para ver cómo cambió tu planta.', 'Choose two dates to see how your plant has changed.'],
        ['Foto anterior', 'Earlier photo'], ['Foto posterior', 'Later photo'],
        ['Registrar problema', 'Log an issue'], ['Otro', 'Other'], ['Deficiencia', 'Deficiency'],
        ['Enfermedad', 'Disease'], ['Plaga', 'Pest'], ['Ej. Cochinilla algodonosa', 'e.g. Mealybugs'],
        ['Producto, dosis o medida aplicada', 'Product, dosage, or action taken'],
        ['Registrar síntomas, tratamientos y evolución junto al diario y las condiciones ambientales.', 'Track symptoms, treatments, and progress alongside your journal and environmental conditions.'],
        ['Obtén posibles especies a partir de una foto con Pl@ntNet.', 'Find possible species from a photo with Pl@ntNet.'],
        ['En la configuración de tu clave de', 'In your API key settings for'],
        ['activa “Expose my API key” y autoriza el origen', 'enable “Expose my API key” and allow the origin'],
        ['en “Authorized domains”. Luego pega la clave aquí y guárdala en este dispositivo. La foto se envía a Pl@ntNet para analizarla.', 'under “Authorized domains”. Then paste the key here and save it on this device. The photo is sent to Pl@ntNet for analysis.'],
        ['La identificación es orientativa; confirma el resultado antes de cambiar los cuidados.', 'Identification is a suggestion; confirm the result before changing care.'],
        ['Registra cuándo los preparaste y acompaña su enraizamiento hasta el trasplante.', 'Track when you prepare cuttings and follow their rooting through transplant.'],
        ['Ej. Esqueje de la roseta lateral', 'e.g. Cutting from a side rosette'],
        ['Sustrato, humedad, cambios observados...', 'Soil mix, moisture, observed changes...'],
        ['Deja constancia de síntomas, tratamientos aplicados y evolución de cada planta.', 'Track symptoms, treatments, and each plant’s progress.'],
        ['Seguimiento', 'Follow-up'], ['Sin notas', 'No notes'], ['Tareas pendientes', 'Tasks due'],
        ['Agregar notas', 'Add notes'], ['Guardar notas', 'Save notes'], ['Cancelar', 'Cancel'],
        ['Hoy', 'Today'], ['Anterior', 'Previous'], ['Siguiente', 'Next'],
        ['Riego', 'Watering'], ['Fertilización', 'Fertilizing'], ['Fertilización líquida', 'Liquid fertilizing'],
        ['Fertilizante seco', 'Dry fertilizer'], ['Fertilizante líquido', 'Liquid fertilizer'],
        ['Guardar color', 'Save color'], ['Cargando…', 'Loading…'], ['Cargando...', 'Loading...'],
        ['No hay plantas para mostrar en la galería.', 'There are no plants to show in the gallery.'],
        ['No hay plantas para mostrar en la galeria.', 'There are no plants to show in the gallery.'],
        ['No hay fotos para mostrar en la galería.', 'There are no photos to show in the gallery.'],
        ['Aún no hay registros.', 'No records yet.'], ['Todavía no hay registros.', 'No records yet.'],
        ['Se guardó correctamente.', 'Saved successfully.'], ['Guardado correctamente.', 'Saved successfully.'],
        ['No se pudo guardar.', 'Could not save.'], ['No se pudo eliminar.', 'Could not delete.'],
        ['No se pudo conectar con PocketBase.', 'Could not connect to PocketBase.'],
        ['La conexión se restableció.', 'Connection restored.'], ['Sin conexión · se muestran los datos guardados', 'Offline · showing saved data'],
        ['Activar recordatorios del navegador', 'Enable browser reminders'],
        ['Recordatorio guardado en este dispositivo.', 'Reminder saved on this device.'],
        ['Hora de recordatorio guardada.', 'Reminder time saved.'],
        ['Permiso de notificaciones denegado.', 'Notification permission denied.'],
        ['Este navegador no admite notificaciones.', 'This browser does not support notifications.'],
        ['No se pudo conectar con Pl@ntNet. Comprueba tu conexión y que la clave API esté activa.', 'Could not connect to Pl@ntNet. Check your connection and make sure the API key is active.'],
        ['Pl@ntNet no reconoce la clave API.', 'Pl@ntNet did not recognize the API key.'],
        ['Elige hasta 10 imágenes, de menos de 12 MB cada una.', 'Choose up to 10 images, each smaller than 12 MB.'],
        ['Este esqueje admite hasta 10 fotos; ya tiene', 'This cutting allows up to 10 photos; it already has'],
        ['Puedes adjuntar hasta 10 fotos por esqueje.', 'You can attach up to 10 photos per cutting.'],
        ['No se pudieron guardar las fotos. Revisa la conexión y que PocketBase tenga el campo fotos en esquejes.', 'Could not save the photos. Check your connection and make sure the cutting collection has a photos field in PocketBase.'],
        ['Continuar', 'Continue'], ['¿Eliminar este registro?', 'Delete this record?'],
        ['Probando conexión con PocketBase…', 'Testing the PocketBase connection…'],
        ['Ingresa un usuario', 'Enter a username'], ['La contraseña debe tener al menos 8 caracteres', 'The password must be at least 8 characters long'],
        ['Las contraseñas no coinciden', 'The passwords do not match'], ['Completa todos los campos', 'Complete all fields'],
        ['Planta eliminada correctamente.', 'Plant deleted successfully.'],
        ['Eliminación pendiente; se sincronizará cuando vuelva la conexión.', 'Deletion pending; it will sync when the connection returns.'],
        ['No se pudo eliminar la planta.', 'Could not delete the plant.'],
        ['Fotos guardadas en este dispositivo; se subirán cuando vuelva la conexión.', 'Photos saved on this device; they will upload when the connection returns.'],
        ['Fotos agregadas correctamente.', 'Photos added successfully.'], ['No se pudo guardar el cambio sin conexión.', 'Could not save the change offline.'],
        ['No se pudo eliminar la foto.', 'Could not delete the photo.'],
        ['Añadir nueva planta', 'Add a new plant'], ['Editar planta', 'Edit plant'], ['Registrar pendientes', 'Log due tasks'],
        ['Nota guardada en este dispositivo; se sincronizará al volver la conexión.', 'Note saved on this device; it will sync when the connection returns.'],
        ['No se pudo guardar la nota.', 'Could not save the note.'],
        ['Cuidado guardado en este dispositivo; se sincronizará cuando vuelva la conexión.', 'Care saved on this device; it will sync when the connection returns.'],
        ['No se pudo registrar la acción.', 'Could not log the action.'],
        ['Ingresa el nombre de la planta.', 'Enter the plant name.'],
        ['La frecuencia de riego debe ser mayor que 0.', 'The watering frequency must be greater than 0.'],
        ['Frecuencia de fertilizado inválida.', 'Invalid dry fertilizer frequency.'],
        ['Frecuencia de fertilizante líquido inválida.', 'Invalid liquid fertilizer frequency.'],
        ['Planta actualizada.', 'Plant updated.'], ['Planta agregada.', 'Plant added.'],
        ['Guardé el cambio en este dispositivo; se sincronizará cuando vuelva la conexión.', 'Change saved on this device; it will sync when the connection returns.'],
        ['No se pudo guardar la planta sin conexión.', 'Could not save the plant offline.'],
        ['La medición quedó en este dispositivo, pero PocketBase no la aceptó. Revisa la colección mediciones_ambiente.', 'The reading was saved on this device, but PocketBase rejected it. Check the mediciones_ambiente collection.'],
        ['No se pudo guardar la entrada sin conexión.', 'Could not save the entry offline.'],
        ['No se pudo guardar la entrada. Comprueba la conexión y el esquema de PocketBase.', 'Could not save the entry. Check your connection and the PocketBase schema.'],
        ['No se pudo eliminar la entrada.', 'Could not delete the entry.'],
        ['El respaldo supera el límite de 40 MB.', 'The backup exceeds the 40 MB limit.'], ['No se pudo crear el respaldo.', 'Could not create the backup.'],
        ['error inesperado', 'unexpected error'], ['Guarda primero tu clave API de Pl@ntNet.', 'Save your Pl@ntNet API key first.'],
        ['Elige una foto JPG o PNG.', 'Choose a JPG or PNG photo.'],
        ['Pl@ntNet tardó demasiado en responder. Prueba con otra foto o vuelve a intentarlo con mejor conexión.', 'Pl@ntNet took too long to respond. Try another photo or try again with a better connection.'],
        ['No se pudieron programar los avisos. Revisa los permisos de notificación.', 'Could not schedule reminders. Check notification permissions.'],
        ['No se pudo inicializar el servicio de notificaciones Android.', 'Could not initialize Android notifications.'],
        ['No se pudo consultar el permiso de notificaciones.', 'Could not check notification permission.'],
        ['No se pudo guardar. Importa el esquema actualizado de PocketBase Mobile y revisa sus reglas.', 'Could not save. Import the updated PocketBase Mobile schema and check its rules.'],
        ['No se pudo guardar. Importa la colección incidentes_salud desde el JSON de PocketBase Mobile y revisa sus reglas.', 'Could not save. Import the incidentes_salud collection from the PocketBase Mobile JSON and check its rules.'],
        ['Permiso de notificaciones denegado en Android.', 'Notification permission denied on Android.'],
        ['No se pudieron guardar las fotos en este dispositivo.', 'Could not save photos on this device.'],
        ['Sin registro', 'No record'], ['Agrega una planta para llevar su diario.', 'Add a plant to start a journal.'],
        ['Cuenta creada correctamente.', 'Account created successfully.'],
        ['Los avisos se programan también con la app cerrada.', 'Reminders are scheduled even when the app is closed.'],
        ['Notificaciones permitidas, aún desactivadas.', 'Notifications are allowed but still disabled.'],
        ['Permite las notificaciones para recibir avisos Android.', 'Allow notifications to receive Android reminders.'],
        ['Recordatorios activos mientras la app esté abierta.', 'Reminders are active while the app is open.'],
        ['Avisos de este navegador habilitados, incluso en segundo plano.', 'Browser notifications enabled, including in the background.'],
        ['Recordatorios activos mientras la app permanezca en la bandeja.', 'Reminders stay active while the app remains in the system tray.'],
        ['Permite las notificaciones para recibir avisos en la bandeja.', 'Allow notifications to receive reminders in the system tray.'],
        ['No se pudieron activar avisos en segundo plano. Revisa la colección de notificaciones push en PocketBase.', 'Background notifications could not be enabled. Check the push notifications collection in PocketBase.'],
        ['Avisos locales activos; no se pudo registrar la entrega en segundo plano. Revisa la colección de notificaciones push en PocketBase.', 'Local reminders are active, but background delivery could not be registered. Check the push notifications collection in PocketBase.'],
        ['Permiso bloqueado en el navegador.', 'Permission is blocked in the browser.'],
        ['Activos aunque cierres la app', 'Active even when the app is closed'],
        ['avisos programados', 'reminders scheduled'], ['límite de avisos alcanzado', 'reminder limit reached'], ['hora aproximada', 'approximate time'],
        ['Cuidado de suculenta', 'Succulent care'], ['Cuidados pendientes', 'Care due'], ['solo este dispositivo', 'this device only'],
        ['Tipo:', 'Type:'], ['Programado para:', 'Scheduled for:'],
        ['Registrar actividad manual', 'Log a manual activity'],
        ['Elige una planta y marca solo las actividades que usa.', 'Choose a plant and select only the care activities it needs.'],
        ['Deshacer', 'Undo'], ['Deshacer cuidado', 'Undo care'],
        ['Deshacer el último cuidado de', 'Undo the latest care for'], ['registrado el', 'logged on'],
        ['Confirmar cuidado', 'Confirm care'], ['Confirmar', 'Confirm'],
        ['¿Registrar este cuidado ahora?', 'Log this care now?'],
        ['Cuidado registrado correctamente.', 'Care logged successfully.'],
        ['Cerrar aviso', 'Dismiss notice'],
        ['Mostrar contraseña', 'Show password'], ['Ocultar contraseña', 'Hide password'],
        ['Este cuidado ya está sincronizado y necesitas conexión para deshacerlo.', 'This care is already synced; connect to the internet to undo it.'],
        ['No se pudo deshacer el cuidado. Comprueba la conexión e inténtalo de nuevo.', 'Could not undo the care. Check your connection and try again.'],
        ['riego', 'watering'], ['fertilización', 'fertilizing'], ['fertilizacion', 'fertilizing'],
        ['fertilizado seco', 'dry fertilizing'], ['fertilizante líquido', 'liquid fertilizer'], ['fertilizacion_liquida', 'liquid fertilizing'],
        ['Añadir planta', 'Add plant'], ['Agregar una planta', 'Add a plant'], ['Abrir notas de', 'Open notes for'],
        ['Registra temperatura y humedad para recibir una sugerencia general. Las condiciones ideales dependen de la especie.', 'Log temperature and humidity to get a general suggestion. Ideal conditions vary by species.'],
        ['La temperatura es baja para muchas suculentas; considera protegerla del frío.', 'The temperature is low for many succulents; consider protecting it from the cold.'],
        ['Hace mucho calor; evita el sol fuerte y revisa que haya buena ventilación.', 'It is very hot; avoid strong sunlight and ensure good airflow.'],
        ['La temperatura está en un rango moderado para muchas suculentas.', 'The temperature is in a moderate range for many succulents.'],
        ['La humedad es alta: mejora la ventilación y evita mojar las hojas.', 'Humidity is high: improve airflow and avoid wetting the leaves.'],
        ['El ambiente está seco; evita compensarlo con riegos excesivos.', 'The air is dry; avoid compensating with excessive watering.'],
        ['La humedad ambiental está en un rango moderado.', 'Ambient humidity is in a moderate range.'],
        ['Preferencia de luz configurada:', 'Configured light preference:'],
        ['Recomendación orientativa, no específica de especie.', 'General guidance; not specific to a species.'],
        ['Riesgo de frío intenso', 'Severe cold risk'], ['Temperatura baja', 'Low temperature'],
        ['Considera resguardarla en un sitio cubierto.', 'Consider moving it to a sheltered location.'],
        ['Evita las corrientes frías.', 'Avoid cold drafts.'],
        ['Lleva la planta al interior o protégela del viento y las heladas.', 'Move the plant indoors or protect it from wind and frost.'],
        ['Aléjala de ventanas frías y corrientes de aire.', 'Move it away from cold windows and drafts.'],
        ['Calor intenso', 'Extreme heat'], ['Muévela de la exposición directa al sol y mejora la ventilación.', 'Move it out of direct sunlight and improve airflow.'],
        ['Temperatura elevada', 'High temperature'], ['Vigila quemaduras y evita el sol fuerte de la tarde.', 'Watch for sunburn and avoid strong afternoon sun.'],
        ['Humedad ambiental muy alta', 'Very high ambient humidity'],
        ['Mejora la circulación de aire y evita mojar las hojas.', 'Improve airflow and avoid wetting the leaves.'],
        ['Sin alertas con la última medición. Las condiciones pueden variar entre mediciones.', 'No alerts from the latest reading. Conditions may vary between readings.'],
        ['No se pudo incluir una foto en el respaldo.', 'Could not include a photo in the backup.'],
        ['plaga', 'pest'], ['enfermedad', 'disease'], ['deficiencia', 'deficiency'], ['otro', 'other']
    ].forEach(([es, en]) => traducciones.set(es, en));

    const traduccionesFr = new Map(Object.entries({
        'Suculenta Inmortal': 'Succulente immortelle', 'Gestiona tus plantas de forma inteligente': 'Gérez vos plantes intelligemment',
        'Usuario': 'Nom d’utilisateur', 'Tu usuario': 'Votre nom d’utilisateur', 'Contraseña': 'Mot de passe', 'Tu contraseña': 'Votre mot de passe',
        'Iniciar sesión': 'Se connecter', 'Crear cuenta': 'Créer un compte', 'Confirmar contraseña': 'Confirmer le mot de passe',
        'Idioma de la cuenta': 'Langue du compte', 'Español': 'Espagnol', 'English': 'Anglais', 'Francés': 'Français',
        'Usar en local en este dispositivo': 'Utiliser localement sur cet appareil',
        'Las cuentas se guardan en la nube. Si aún no tienes una cuenta en esta instancia, selecciona «Crear cuenta».': 'Les comptes sont enregistrés dans le cloud. Si vous n’avez pas encore de compte sur ce serveur, sélectionnez « Créer un compte ».',
        'Aviso': 'Information', 'Aceptar': 'Accepter', 'Cancelar': 'Annuler', 'Cerrar': 'Fermer', 'Confirmar': 'Confirmer',
        'Eliminar': 'Supprimer', 'Confirmar eliminación': 'Confirmer la suppression', 'Confirmar cuidado': 'Confirmer le soin',
        'Deshacer cuidado': 'Annuler le soin', 'Eliminar fotos del fondo': 'Supprimer les photos d’arrière-plan',
        '¿Quitar todas las fotos seleccionadas para el fondo de este dispositivo?': 'Supprimer toutes les photos sélectionnées comme arrière-plan de cet appareil ?',
        'Se quitaron las fotos del fondo.': 'Les photos d’arrière-plan ont été supprimées.',
        'Respaldos': 'Sauvegardes', 'Incluir fotos': 'Inclure les photos', 'Excluir fotos': 'Exclure les photos',
        'Incluir fotos al calcular el tamaño': 'Inclure les photos dans le calcul de taille',
        'Al descargar, elige de nuevo si quieres incluirlas en el archivo.': 'Lors du téléchargement, choisissez à nouveau si vous souhaitez inclure les photos.',
        'Preparar respaldo': 'Préparer la sauvegarde', 'Elige si quieres incluir las fotos en el archivo.': 'Choisissez si vous souhaitez inclure les photos dans le fichier.',
        'Fotos del respaldo': 'Photos de la sauvegarde', 'Continuar': 'Continuer', 'Calcular tamaño': 'Calculer la taille',
        'Descargar respaldo': 'Télécharger la sauvegarde', 'Importar respaldo': 'Importer une sauvegarde', 'Exportar respaldo': 'Exporter la sauvegarde',
        'Galería de Fotos': 'Galerie photo', 'Disfruta de la belleza de tus suculentas.': 'Profitez de la beauté de vos succulentes.',
        'Diario y ambiente': 'Journal et environnement', 'Plagas y tratamientos': 'Parasites et traitements',
        'Registrar problema': 'Signaler un problème', 'Planta': 'Plante', 'Tipo': 'Type', 'Problema observado': 'Problème observé',
        'Fecha detectado': 'Date de détection', 'Síntomas': 'Symptômes', 'Tratamiento aplicado': 'Traitement appliqué',
        'Próximo seguimiento': 'Prochain suivi', 'Estado': 'Statut', 'Activo': 'Actif', 'En observación': 'En observation',
        'Resuelto': 'Résolu', 'Guardar registro': 'Enregistrer le dossier', 'Identificar planta': 'Identifier une plante',
        'Obtén posibles especies a partir de una foto con Pl@ntNet.': 'Trouvez des espèces possibles à partir d’une photo avec Pl@ntNet.',
        'Clave API de Pl@ntNet': 'Clé API Pl@ntNet', 'Pega tu clave API': 'Collez votre clé API',
        'Guardar clave en este navegador': 'Enregistrer la clé dans ce navigateur', 'Foto de la planta (JPG o PNG)': 'Photo de la plante (JPG ou PNG)',
        'Identificar': 'Identifier', 'La identificación es orientativa; confirma el resultado antes de cambiar los cuidados.': 'L’identification est indicative ; vérifiez le résultat avant de modifier les soins.',
        'Seguimiento de esquejes': 'Suivi des boutures', 'Registrar esqueje': 'Ajouter une bouture',
        'Registra cuándo los preparaste y acompaña su enraizamiento hasta el trasplante.': 'Suivez leur préparation et leur enracinement jusqu’au repiquage.',
        'Panel de Control': 'Tableau de bord', 'Gestiona el cuidado de tus plantas con un estilo moderno y minimalista.': 'Gérez vos plantes avec une interface moderne et épurée.',
        'Activar recordatorios': 'Activer les rappels', 'Desactivar recordatorios': 'Désactiver les rappels', 'Hora de aviso': 'Heure du rappel',
        'Guardar hora': 'Enregistrer l’heure', 'Calendario de cuidados': 'Calendrier des soins', 'Añadir nueva planta': 'Ajouter une plante',
        'Nombre de la planta': 'Nom de la plante', 'Nombre científico': 'Nom scientifique', 'Ubicación': 'Emplacement', 'Notas': 'Notes',
        'Imagen de la planta': 'Photo de la plante', 'Frecuencia de riego (días)': 'Fréquence d’arrosage (jours)',
        'Necesidad de sol': 'Besoin en lumière', 'Sol directo': 'Soleil direct', 'Sol indirecto': 'Lumière indirecte', 'Poco sol': 'Peu de lumière',
        'Guardar planta': 'Enregistrer la plante', 'Panel de plantas': 'Mes plantes', 'Todas las plantas': 'Toutes les plantes',
        'Buscar por nombre, especie, ubicación o notas': 'Rechercher par nom, espèce, emplacement ou notes',
        'Cuidados para hoy': 'Soins à effectuer aujourd’hui',
        'Riegos y fertilizaciones vencidos o programados para hoy.': 'Arrosages et fertilisations en retard ou prévus aujourd’hui.',
        'Riegos pendientes': 'Arrosages à effectuer', 'Fertilizaciones pendientes': 'Fertilisations à effectuer', 'Plantas registradas': 'Plantes suivies',
        'No hay cuidados vencidos ni programados para hoy.': 'Aucun soin en retard ni prévu pour aujourd’hui.',
        'Añade una planta para ver sus cuidados pendientes.': 'Ajoutez une plante pour voir les soins à effectuer.',
        'Preparando respaldo…': 'Préparation de la sauvegarde…', 'Respaldo descargado.': 'Sauvegarde téléchargée.',
        'Respaldo guardado correctamente.': 'Sauvegarde enregistrée.', 'No se guardó el respaldo.': 'La sauvegarde n’a pas été enregistrée.',
        'No se pudo guardar el respaldo.': 'Impossible d’enregistrer la sauvegarde.', 'Calculando tamaño…': 'Calcul de la taille…',
        'Calcula el tamaño para preparar el respaldo.': 'Calculez la taille pour préparer la sauvegarde.',
        'Identificaciones recientes': 'Identifications récentes', 'Borrar historial': 'Effacer l’historique',
        'No hay identificaciones guardadas.': 'Aucune identification enregistrée.', 'Foto del dispositivo': 'Photo de l’appareil',
        'Selecciona una foto de tus plantas': 'Sélectionnez une photo de vos plantes', 'Vista previa de la foto seleccionada': 'Aperçu de la photo sélectionnée',
        'Todos los esquejes': 'Toutes les boutures', 'Requieren revisión': 'À vérifier', 'Sin revisión programada': 'Aucune vérification prévue',
        'No hay esquejes que coincidan con este filtro.': 'Aucune bouture ne correspond à ce filtre.',
        'No hay plantas que coincidan con la búsqueda o el filtro.': 'Aucune plante ne correspond à cette recherche ou à ce filtre.',
        'Actividades para el': 'Soins prévus le', 'Fecha no registrada': 'Date non renseignée',
        'Crear Cuenta': 'Créer un compte', 'Empieza a gestionar tus plantas': 'Commencez à gérer vos plantes',
        'Confirmar acción': 'Confirmer l’action', 'Resolver conflicto': 'Résoudre le conflit',
        'Se mostró el aviso en este dispositivo y se solicitó una prueba push. Puede tardar unos minutos.': 'Une notification a été affichée et un test push a été demandé. Cela peut prendre quelques minutes.',
        'No se pudo mostrar la notificación. Revisa el permiso de notificaciones del navegador.': 'Impossible d’afficher la notification. Vérifiez l’autorisation des notifications dans le navigateur.',
        'El respaldo supera el límite de 40 MB. Quita algunas fotos e inténtalo de nuevo.': 'La sauvegarde dépasse la limite de 40 Mo. Retirez des photos puis réessayez.',
        'El respaldo supera el límite de 40 MB. Excluye fotos o reduce su cantidad.': 'La sauvegarde dépasse la limite de 40 Mo. Excluez des photos ou réduisez leur nombre.',
        'No se pudo guardar el respaldo en Android.': 'Impossible d’enregistrer la sauvegarde sur Android.',
        'Conéctate a PocketBase para crear un respaldo completo.': 'Connectez-vous à PocketBase pour créer une sauvegarde complète.',
        'Se solicitó un aviso de prueba; GitHub puede tardar unos minutos en enviarlo.': 'Un test de notification a été demandé ; GitHub peut prendre quelques minutes pour l’envoyer.',
        'Activa los recordatorios antes de solicitar la prueba web.': 'Activez les rappels avant de demander un test web.',
        'Permite las notificaciones de este sitio antes de probar el aviso web.': 'Autorisez les notifications de ce site avant de tester l’alerte web.',
        'No se pudo solicitar el aviso de prueba. Revisa PocketBase y los secretos de GitHub.': 'Impossible de demander le test. Vérifiez PocketBase et les secrets GitHub.',
        'Cerrar sesión': 'Se déconnecter', 'Abrir menú': 'Ouvrir le menu', 'Modo': 'Mode', 'Color': 'Couleur', 'Fondo': 'Arrière-plan',
        'Cambiar color principal': 'Changer la couleur principale', 'Elegir fotos para el fondo': 'Choisir les photos d’arrière-plan',
        'Cambiar entre modo claro y oscuro': 'Basculer entre le thème clair et sombre', 'Cambiar modo claro u oscuro': 'Basculer entre le thème clair et sombre',
        'Avisos para esta planta': 'Rappels pour cette plante', 'Avisar riego': 'Rappel d’arrosage', 'Avisar fertilización': 'Rappel de fertilisation',
        'Sin fertilizante seco': 'Pas d’engrais sec', 'Sin fertilizante líquido': 'Pas d’engrais liquide',
        'Frecuencia de fertilizado seco (días)': 'Fréquence de fertilisation sèche (jours)', 'Frecuencia de fertilizante líquido (días)': 'Fréquence d’engrais liquide (jours)',
        'Cancelar edición': 'Annuler la modification', 'Mostrar en calendario': 'Afficher dans le calendrier', 'Todos los cuidados': 'Tous les soins',
        'Con cuidados pendientes': 'Avec des soins à effectuer', 'Riego pendiente': 'Arrosage à effectuer', 'Fertilización pendiente': 'Fertilisation à effectuer',
        'Registra el crecimiento, el ambiente y el historial de cuidados de tus suculentas.': 'Suivez la croissance, l’environnement et l’historique des soins de vos succulentes.',
        'Registrar problema': 'Signaler un problème', 'Guardar registro': 'Enregistrer le dossier', 'Seguimiento vencido': 'Suivi en retard',
        'Todos los problemas': 'Tous les problèmes', 'No hay problemas que coincidan con este filtro.': 'Aucun problème ne correspond à ce filtre.',
        'Agregar fotos de evolución': 'Ajouter des photos de suivi', 'Fotos de evolución': 'Photos de suivi',
        'Registra cuándo los preparaste y acompaña su enraizamiento hasta el trasplante.': 'Suivez leur préparation et leur enracinement jusqu’au repiquage.',
        'Nombre o variedad (opcional)': 'Nom ou variété (facultatif)', 'Fotos iniciales o de avance (opcional)': 'Photos initiales ou de suivi (facultatives)',
        'Puedes añadir más fotos desde cada esqueje. Hasta 10 fotos por registro.': 'Vous pouvez ajouter des photos à chaque bouture. Jusqu’à 10 photos par dossier.',
        'Corte reciente': 'Bouture récente', 'Cicatrizando': 'En cicatrisation', 'Enraizando': 'Enracinement',
        'Listo para trasplante': 'Prête à être repiquée', 'Sobrevivió al trasplante': 'A survécu au repiquage', 'No prosperó': 'N’a pas survécu',
        'Todavía no hay fotos.': 'Aucune photo pour le moment.', 'Deja constancia de síntomas, tratamientos aplicados y evolución de cada planta.': 'Consignez les symptômes, les traitements et l’évolution de chaque plante.',
        'Especie sin identificar': 'Espèce non identifiée', 'Ubicación sin indicar': 'Emplacement non indiqué',
        'Siguiente riego': 'Prochain arrosage', 'Frecuencia riego': 'Fréquence d’arrosage', 'Siguiente fertilizado seco': 'Prochaine fertilisation sèche',
        'Frecuencia seco': 'Fréquence de fertilisation sèche', 'Siguiente fertilizante líquido': 'Prochain engrais liquide', 'Frecuencia líquido': 'Fréquence d’engrais liquide',
        'Guardar cambios': 'Enregistrer les modifications', 'Pendiente': 'À faire', 'Próximo': 'À venir', 'Atrasado': 'En retard',
        'Lun': 'Lun', 'Mar': 'Mar', 'Mié': 'Mer', 'Jue': 'Jeu', 'Vie': 'Ven', 'Sáb': 'Sam', 'Dom': 'Dim',
        'Enero': 'Janvier', 'Febrero': 'Février', 'Marzo': 'Mars', 'Abril': 'Avril', 'Mayo': 'Mai', 'Junio': 'Juin', 'Julio': 'Juillet',
        'Agosto': 'Août', 'Septiembre': 'Septembre', 'Octubre': 'Octobre', 'Noviembre': 'Novembre', 'Diciembre': 'Décembre',
        'No hay plantas para mostrar en la galería.': 'Aucune plante à afficher dans la galerie.',
        'No hay tareas programadas para este día. Puedes registrar una actividad manualmente.': 'Aucune tâche prévue ce jour. Vous pouvez enregistrer une activité manuellement.',
        'Detalle del día': 'Détail du jour', 'Registrar todos los cuidados': 'Enregistrer tous les soins', 'Registrar riego': 'Enregistrer l’arrosage',
        'Registrar ambos fertilizantes': 'Enregistrer les deux fertilisations', 'Aun no hay plantas cargadas.': 'Aucune plante enregistrée pour le moment.',
        'Pl@ntNet respondió con error': 'Pl@ntNet a renvoyé une erreur', 'Elige una planta para continuar.': 'Choisissez une plante pour continuer.',
        'Agrega una planta para registrar sus esquejes.': 'Ajoutez une plante pour enregistrer ses boutures.', 'Todavía no registraste esquejes.': 'Vous n’avez pas encore enregistré de boutures.',
        'Agrega una planta para registrar problemas de salud.': 'Ajoutez une plante pour enregistrer un problème de santé.', 'Todavía no hay problemas registrados.': 'Aucun problème enregistré pour le moment.',
        'Para importar un respaldo necesitas iniciar sesión y tener conexión a PocketBase.': 'Connectez-vous et à PocketBase pour importer une sauvegarde.',
        'Respaldo importado correctamente.': 'Sauvegarde importée.', 'No se pudo importar el respaldo:': 'Impossible d’importer la sauvegarde :',
        'Todo sincronizado': 'Tout est synchronisé', 'Sin conexión': 'Hors ligne', 'La sesión guardada venció. Inicia sesión otra vez.': 'Votre session a expiré. Reconnectez-vous.',
        'La clave API no reconoce': 'La clé API n’a pas été reconnue', 'Se alcanzó el límite diario de identificaciones.': 'La limite quotidienne d’identifications est atteinte.',
        'Analizando foto…': 'Analyse de la photo…', 'No se encontraron coincidencias. Prueba con una foto clara de hojas o flores.': 'Aucun résultat. Essayez avec une photo nette de feuilles ou de fleurs.',
        'Posibles resultados': 'Résultats possibles', 'Especie': 'Espèce', 'Servicio de identificación: Pl@ntNet.': 'Service d’identification : Pl@ntNet.',
        '¿Eliminar este registro?': 'Supprimer ce dossier ?', '¿Eliminar esta foto de la galería?': 'Supprimer cette photo de la galerie ?',
        '¿Eliminar esta entrada del diario?': 'Supprimer cette entrée du journal ?', 'Planta eliminada': 'Plante supprimée', 'Autor': 'Auteur',
        'Autor': 'Auteur', 'Todo sincronizado': 'Tout est synchronisé', 'Registrar entrada': 'Enregistrer une entrée',
        'Temperatura baja': 'Température basse', 'Calor intenso': 'Forte chaleur', 'Temperatura elevada': 'Température élevée',
        'Riesgo de frío intenso': 'Risque de grand froid', 'Humedad ambiental muy alta': 'Humidité ambiante très élevée',
        'No se pudo incluir una foto en el respaldo.': 'Impossible d’inclure une photo dans la sauvegarde.',
        'Volver a login': 'Retour à la connexion', 'Elige un usuario': 'Choisissez un nom d’utilisateur', 'Crea una contraseña': 'Créez un mot de passe',
        'Repite la contraseña': 'Saisissez à nouveau le mot de passe', 'Ingresa un usuario': 'Saisissez un nom d’utilisateur',
        'La contraseña debe tener al menos 8 caracteres': 'Le mot de passe doit contenir au moins 8 caractères',
        'Las contraseñas no coinciden': 'Les mots de passe ne correspondent pas', 'Completa todos los campos': 'Remplissez tous les champs',
        'Usuario o contraseña incorrectos. Si tu cuenta estaba en otro servidor, crea una cuenta en este.': 'Nom d’utilisateur ou mot de passe incorrect. Si votre compte était sur un autre serveur, créez-en un sur celui-ci.',
        'Elige una foto para continuar.': 'Choisissez une photo pour continuer.', 'Clave guardada en este navegador.': 'Clé enregistrée dans ce navigateur.',
        'Clave eliminada.': 'Clé supprimée.', 'Guardar clave en este navegador': 'Enregistrer la clé dans ce navigateur',
        'Se solicitó un aviso de prueba; GitHub puede tardar unos minutos en enviarlo.': 'Un test de notification a été demandé ; GitHub peut prendre quelques minutes pour l’envoyer.',
        'Recordatorios del navegador desactivados': 'Rappels du navigateur désactivés', 'Recordatorios del navegador activados': 'Rappels du navigateur activés',
        'Activar recordatorios del navegador': 'Activer les rappels du navigateur', 'Permiso de notificaciones denegado.': 'Autorisation des notifications refusée.',
        'Este navegador no admite notificaciones.': 'Ce navigateur ne prend pas en charge les notifications.', 'Notificaciones permitidas, aún desactivadas.': 'Notifications autorisées, mais désactivées.',
        'Permite las notificaciones para recibir avisos Android.': 'Autorisez les notifications pour recevoir les rappels Android.',
        'Recordatorios activos mientras la app esté abierta.': 'Rappels actifs tant que l’application est ouverte.',
        'Avisos de este navegador habilitados, incluso en segundo plano.': 'Notifications du navigateur activées, même en arrière-plan.',
        'Recordatorios activos mientras la app permanezca en la bandeja.': 'Rappels actifs tant que l’application reste dans la zone de notification.',
        'Permite las notificaciones para recibir avisos en la bandeja.': 'Autorisez les notifications pour recevoir des rappels dans la zone de notification.',
        'No se pudieron activar avisos en segundo plano. Revisa la colección de notificaciones push en PocketBase.': 'Impossible d’activer les notifications en arrière-plan. Vérifiez la collection de notifications push dans PocketBase.',
        'Permiso bloqueado en el navegador.': 'Autorisation bloquée dans le navigateur.', 'Activos aunque cierres la app': 'Actifs même lorsque l’application est fermée',
        'avisos programados': 'rappels programmés', 'límite de avisos alcanzado': 'limite de rappels atteinte', 'hora aproximada': 'heure approximative',
        'Cuidado de suculenta': 'Soin des succulentes', 'Cuidados pendientes': 'Soins à effectuer', 'solo este dispositivo': 'cet appareil uniquement',
        'Programado para:': 'Prévu le :', 'Registrar actividad manual': 'Enregistrer une activité manuellement',
        'Elige una planta y marca solo las actividades que usa.': 'Choisissez une plante et cochez uniquement les soins nécessaires.',
        'Deshacer': 'Annuler', 'Deshacer el último cuidado de': 'Annuler le dernier soin de', 'registrado el': 'enregistré le',
        '¿Registrar este cuidado ahora?': 'Enregistrer ce soin maintenant ?', 'Cuidado registrado correctamente.': 'Soin enregistré.',
        'Cerrar aviso': 'Fermer la notification', 'Mostrar contraseña': 'Afficher le mot de passe', 'Ocultar contraseña': 'Masquer le mot de passe',
        'Este cuidado ya está sincronizado y necesitas conexión para deshacerlo.': 'Ce soin est déjà synchronisé ; une connexion est nécessaire pour l’annuler.',
        'No se pudo deshacer el cuidado. Comprueba la conexión e inténtalo de nuevo.': 'Impossible d’annuler le soin. Vérifiez la connexion et réessayez.',
        'Agregar notas': 'Ajouter des notes', 'Guardar notas': 'Enregistrer les notes', 'Sin notas': 'Aucune note', 'Tareas pendientes': 'Soins à effectuer',
        'Hoy': 'Aujourd’hui', 'Anterior': 'Précédent', 'Siguiente': 'Suivant', 'Guardar color': 'Enregistrer la couleur',
        'Cargando…': 'Chargement…', 'Cargando...': 'Chargement…', 'Aún no hay registros.': 'Aucun dossier pour le moment.',
        'Todavía no hay registros.': 'Aucun dossier pour le moment.', 'Se guardó correctamente.': 'Enregistré.', 'Guardado correctamente.': 'Enregistré.',
        'No se pudo guardar.': 'Impossible d’enregistrer.', 'No se pudo eliminar.': 'Impossible de supprimer.',
        'No se pudo conectar con PocketBase.': 'Impossible de se connecter à PocketBase.', 'La conexión se restableció.': 'La connexion est rétablie.',
        'Sin conexión · se muestran los datos guardados': 'Hors ligne · affichage des données enregistrées', 'Recordatorio guardado en este dispositivo.': 'Rappel enregistré sur cet appareil.',
        'Hora de recordatorio guardada.': 'Heure du rappel enregistrée.', 'No se pudo conectar con Pl@ntNet. Comprueba tu conexión y que la clave API esté activa.': 'Impossible de se connecter à Pl@ntNet. Vérifiez votre connexion et l’activation de la clé API.',
        'Pl@ntNet no reconoce la clave API.': 'Pl@ntNet ne reconnaît pas cette clé API.', 'Elige hasta 10 imágenes, de menos de 12 MB cada una.': 'Choisissez jusqu’à 10 images de moins de 12 Mo chacune.',
        'Puedes adjuntar hasta 10 fotos por esqueje.': 'Vous pouvez joindre jusqu’à 10 photos par bouture.', 'Fotos agregadas correctamente.': 'Photos ajoutées.',
        'No se pudo eliminar la foto.': 'Impossible de supprimer la photo.', 'Editar planta': 'Modifier la plante', 'Registrar pendientes': 'Enregistrer les soins à effectuer',
        'Ingresa el nombre de la planta.': 'Saisissez le nom de la plante.', 'La frecuencia de riego debe ser mayor que 0.': 'La fréquence d’arrosage doit être supérieure à 0.',
        'Frecuencia de fertilizado inválida.': 'Fréquence de fertilisation sèche invalide.', 'Frecuencia de fertilizante líquido inválida.': 'Fréquence d’engrais liquide invalide.',
        'Planta actualizada.': 'Plante mise à jour.', 'Planta agregada.': 'Plante ajoutée.', 'Agrega una planta para llevar su diario.': 'Ajoutez une plante pour commencer son journal.',
        'Cuenta creada correctamente.': 'Compte créé.', 'Registrar todo': 'Enregistrer tous les soins', 'Registrar pendientes': 'Enregistrer les soins à effectuer',
        'Temperatura (°C)': 'Température (°C)', 'Humedad ambiental (%)': 'Humidité ambiante (%)', 'Ej. 22': 'Ex. 22', 'Ej. 45': 'Ex. 45',
        'Registrar crecimiento o cuidado': 'Noter la croissance ou les soins', 'Describe cambios, brotes, floración o cuidados...': 'Décrivez les changements, nouvelles pousses, floraison ou soins…',
        'Foto (opcional)': 'Photo (facultative)', 'Todavía no hay cuidados registrados.': 'Aucun soin enregistré pour le moment.',
        'Todavía no hay entradas.': 'Aucune entrée pour le moment.', 'Comparar crecimiento': 'Comparer la croissance',
        'Elige dos fechas para ver cómo cambió tu planta.': 'Choisissez deux dates pour voir l’évolution de votre plante.',
        'Foto anterior': 'Photo précédente', 'Foto posterior': 'Photo suivante', 'Ej. Cochinilla algodonosa': 'Ex. cochenilles farineuses',
        'Producto, dosis o medida aplicada': 'Produit, dosage ou mesure appliquée', 'Ej. Esqueje de la roseta lateral': 'Ex. bouture d’une rosette latérale',
        'Sustrato, humedad, cambios observados...': 'Substrat, humidité, changements observés…', 'Fecha de inicio': 'Date de début',
        'Nombre o variedad': 'Nom ou variété', 'Foto del diario': 'Photo du journal', 'Planta eliminada correctamente.': 'Plante supprimée.',
        'No se pudo eliminar la planta.': 'Impossible de supprimer la plante.', 'Fotos agregadas correctamente.': 'Photos ajoutées.',
        'Fotos guardadas en este dispositivo; se subirán cuando vuelva la conexión.': 'Photos enregistrées sur cet appareil ; elles seront téléversées au retour de la connexion.',
        'Cuidado guardado en este dispositivo; se sincronizará cuando vuelva la conexión.': 'Soin enregistré sur cet appareil ; il sera synchronisé au retour de la connexion.',
        'La medición quedó en este dispositivo, pero PocketBase no la aceptó. Revisa la colección mediciones_ambiente.': 'La mesure est enregistrée sur cet appareil, mais PocketBase l’a refusée. Vérifiez la collection mediciones_ambiente.',
        'Notificación de prueba': 'Notification de test', 'Browser reminders are disabled.': 'Les rappels du navigateur sont désactivés.',
        'Agua': 'Arroser', 'Riego': 'Arrosage', 'Abono': 'Engrais', 'Fertilización seca': 'Fertilisation sèche',
        'Fertilización líquida': 'Engrais liquide', 'Guardar entrada': 'Enregistrer l’entrée', 'Historial de cuidados': 'Historique des soins',
        'Eliminar entrada': 'Supprimer l’entrée', 'Eliminar foto de la galería': 'Supprimer la photo de la galerie', 'Agregar fotos': 'Ajouter des photos',
        'Guardar medición': 'Enregistrer la mesure', 'Temperatura (°C)': 'Température (°C)', 'Humedad ambiental (%)': 'Humidité ambiante (%)',
        'Nombre o variedad': 'Nom ou variété', 'Fecha de inicio': 'Date de début', 'Etapa': 'Étape', 'Próxima revisión': 'Prochaine vérification',
        'Corte reciente': 'Bouture récente', 'Trasplantado': 'Repiquée', 'Guardar esqueje': 'Enregistrer la bouture',
        'Cambiar el idioma a español': 'Passer en espagnol', 'Translate the website to English': 'Passer en anglais'
    }));
    const frases = [...traducciones.entries()].sort((a, b) => b[0].length - a[0].length);
    const frasesFr = [...traduccionesFr.entries()].sort((a, b) => b[0].length - a[0].length);
    const textosOriginales = new WeakMap();
    const atributosOriginales = new WeakMap();
    let idioma = 'es';

    function traducirTexto(texto, destino = idioma) {
        const mapa = destino === 'fr' ? traduccionesFr : traducciones;
        const frasesIdioma = destino === 'fr' ? frasesFr : frases;
        let resultado = mapa.get(texto.trim());
        if (resultado) {
            const espacios = texto.match(/^\s*/)?.[0] || '';
            const final = texto.match(/\s*$/)?.[0] || '';
            return `${espacios}${resultado}${final}`;
        }
        resultado = texto;
        for (const [origen, traduccion] of frasesIdioma) {
            if (origen.length > 3 && resultado.includes(origen)) resultado = resultado.split(origen).join(traduccion);
        }
        if (destino === 'fr') return resultado;
        resultado = resultado.replace(/^Bienvenido,\s*/, 'Welcome, ')
            .replace(/(^| · )Foto (\d+)/g, '$1Photo $2')
            .replace(/^Guardar (.+) correctamente\.$/, 'Saved $1 successfully.')
            .replace(/^No se pudo guardar (.+)\.$/, 'Could not save $1.')
            .replace(/^(.+) · Inicio: /, '$1 · Started: ')
            .replace(/^Etapa: /, 'Stage: ')
            .replace(/^Próxima revisión: /, 'Next check: ')
            .replace(/^(\d+) d[ií]as?$/, (_coincidencia, cantidad) => `${cantidad} ${cantidad === '1' ? 'day' : 'days'}`)
            .replace(/^Actividades para el\s*/, 'Activities for the ')
            .replace(/^Fotos de avance \((\d+)\)$/, 'Progress photos ($1)')
            .replace(/^Fotos de avance$/, 'Progress photos')
            .replace(/^Registrar riego para /, 'Log watering for ')
            .replace(/^Registrar abonado para /, 'Log fertilizing for ')
            .replace(/^Registrar fertilizante líquido para /, 'Log liquid fertilizer for ')
            .replace(/^Ultimo riego: /, 'Last watered: ')
            .replace(/^Ultimo seco: /, 'Last dry fertilizing: ')
            .replace(/^Ultimo liquido: /, 'Last liquid fertilizing: ')
            .replace(/^(\d+) fotos? de galeria$/, '$1 gallery photo$1')
            .replace(/^(\d+) fotos? de galería$/, '$1 gallery photo$1');
        return resultado;
    }

    function actualizarTexto(nodo) {
        if (nodo.parentElement?.closest('[data-no-translate]')) return;
        const valorActual = nodo.nodeValue;
        const registro = textosOriginales.get(nodo);
        if (registro && valorActual === registro[idioma]) return;
        const original = registro && Object.values(registro).includes(valorActual) ? registro.es : valorActual;
        if (idioma !== 'es') {
            const traducido = traducirTexto(original, idioma);
            if (traducido !== original) {
                textosOriginales.set(nodo, { es: original, en: traducirTexto(original, 'en'), fr: traducirTexto(original, 'fr') });
                nodo.nodeValue = traducido;
            } else if (registro) {
                if (idioma === 'fr') nodo.nodeValue = original;
                textosOriginales.delete(nodo);
            }
        } else if (registro && Object.values(registro).includes(valorActual)) {
            nodo.nodeValue = registro.es;
            textosOriginales.delete(nodo);
        }
    }

    function actualizarAtributo(elemento, nombre) {
        const valorActual = elemento.getAttribute(nombre);
        if (valorActual === null) return;
        let registros = atributosOriginales.get(elemento);
        if (!registros) { registros = new Map(); atributosOriginales.set(elemento, registros); }
        const registro = registros.get(nombre);
        if (registro && valorActual === registro[idioma]) return;
        const original = registro && Object.values(registro).includes(valorActual) ? registro.es : valorActual;
        if (idioma !== 'es') {
            const traducido = traducirTexto(original, idioma);
            if (traducido !== original) {
                registros.set(nombre, { es: original, en: traducirTexto(original, 'en'), fr: traducirTexto(original, 'fr') });
                elemento.setAttribute(nombre, traducido);
            } else if (registro) {
                if (idioma === 'fr') elemento.setAttribute(nombre, original);
                registros.delete(nombre);
            }
        } else if (registro && Object.values(registro).includes(valorActual)) {
            elemento.setAttribute(nombre, registro.es);
            registros.delete(nombre);
        }
    }

    function traducirArbol(raiz) {
        const walker = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
            acceptNode: nodo => nodo.parentElement?.closest('[data-no-translate]')
                ? NodeFilter.FILTER_REJECT
                : NodeFilter.FILTER_ACCEPT
        });
        let nodo;
        while ((nodo = walker.nextNode())) actualizarTexto(nodo);
        if (raiz.nodeType === Node.ELEMENT_NODE) {
            for (const atributo of ['placeholder', 'title', 'aria-label', 'alt']) actualizarAtributo(raiz, atributo);
            raiz.querySelectorAll('*').forEach(elemento => {
                for (const atributo of ['placeholder', 'title', 'aria-label', 'alt']) actualizarAtributo(elemento, atributo);
            });
        }
    }

    function establecerIdioma(nuevoIdioma, guardarPreferencia = false) {
        idioma = ['es', 'en', 'fr'].includes(nuevoIdioma) ? nuevoIdioma : 'es';
        localStorage.setItem(idiomaGuardado, idioma);
        document.documentElement.lang = idioma;
        document.title = traducirTexto('Suculenta Inmortal', idioma);
        const banderas = { es: '🇺🇾', en: '🇺🇸', fr: '🇫🇷' };
        const nombres = { es: 'Español', en: 'English', fr: 'Français' };
        document.querySelectorAll('[data-language-flag]').forEach(bandera => {
            bandera.textContent = banderas[idioma];
        });
        document.querySelectorAll('[data-language-label]').forEach(etiqueta => {
            etiqueta.textContent = nombres[idioma];
        });
        document.querySelectorAll('[data-language-menu-toggle]').forEach(boton => {
            boton.setAttribute('aria-label', { es: 'Seleccionar idioma', en: 'Choose language', fr: 'Choisir la langue' }[idioma]);
            boton.title = { es: 'Seleccionar idioma', en: 'Choose language', fr: 'Choisir la langue' }[idioma];
        });
        document.querySelectorAll('[data-set-language]').forEach(boton => boton.setAttribute('aria-pressed', String(boton.dataset.setLanguage === idioma)));
        traducirArbol(document.body);
        if (guardarPreferencia) window.dispatchEvent(new CustomEvent('suculenta-idioma-cambiado', { detail: { idioma } }));
    }

    window.SuculentaI18n = {
        obtenerIdioma: () => idioma,
        traducir: texto => idioma === 'es' ? texto : traducirTexto(String(texto), idioma),
        establecerIdioma
    };

    const alertaOriginal = window.alert.bind(window);
    const confirmacionOriginal = window.confirm.bind(window);
    window.alert = mensaje => {
        const traducido = window.SuculentaI18n.traducir(mensaje);
        if (typeof window.mostrarEmergenteApp === 'function') return window.mostrarEmergenteApp(traducido);
        return alertaOriginal(traducido);
    };
    window.confirm = mensaje => confirmacionOriginal(window.SuculentaI18n.traducir(mensaje));

    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('[data-language-toggle]').forEach(boton => {
            boton.addEventListener('click', () => {
                establecerIdioma(boton.dataset.setLanguage, true);
                document.querySelectorAll('.language-menu').forEach(menu => { menu.hidden = true; });
                document.querySelectorAll('[data-language-menu-toggle]').forEach(toggle => toggle.setAttribute('aria-expanded', 'false'));
            });
        });
        document.querySelectorAll('[data-language-menu-toggle]').forEach(boton => {
            boton.addEventListener('click', () => {
                const menu = boton.nextElementSibling;
                const abrir = menu.hidden;
                document.querySelectorAll('.language-menu').forEach(item => { item.hidden = true; });
                document.querySelectorAll('[data-language-menu-toggle]').forEach(toggle => toggle.setAttribute('aria-expanded', 'false'));
                menu.hidden = !abrir;
                boton.setAttribute('aria-expanded', String(abrir));
            });
        });
        document.addEventListener('click', evento => {
            if (evento.target.closest('.language-picker')) return;
            document.querySelectorAll('.language-menu').forEach(menu => { menu.hidden = true; });
            document.querySelectorAll('[data-language-menu-toggle]').forEach(toggle => toggle.setAttribute('aria-expanded', 'false'));
        });
        document.addEventListener('keydown', evento => {
            if (evento.key !== 'Escape') return;
            document.querySelectorAll('.language-menu').forEach(menu => { menu.hidden = true; });
            document.querySelectorAll('[data-language-menu-toggle]').forEach(toggle => toggle.setAttribute('aria-expanded', 'false'));
        });
        establecerIdioma(localStorage.getItem(idiomaGuardado) || 'es');
        const observador = new MutationObserver(cambios => {
            for (const cambio of cambios) {
                if (cambio.type === 'characterData') actualizarTexto(cambio.target);
                else if (cambio.type === 'attributes') actualizarAtributo(cambio.target, cambio.attributeName);
                else cambio.addedNodes.forEach(nodo => {
                    if (nodo.nodeType === Node.TEXT_NODE) actualizarTexto(nodo);
                    else if (nodo.nodeType === Node.ELEMENT_NODE) traducirArbol(nodo);
                });
            }
        });
        observador.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label', 'alt'] });
    });
})();
