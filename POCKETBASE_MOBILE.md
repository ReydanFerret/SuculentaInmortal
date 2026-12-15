# Preparar PocketBase Mobile para las nuevas funciones

La app usa el servidor PocketBase Mobile indicado en `script.js`. Para activar historial, diario sincronizado, mediciones ambientales y campos por planta, agrega estos campos y colecciones desde el panel `/_/`. No importes este documento como si fuera un schema JSON: son pasos para el editor de colecciones de PocketBase.

**No ejecutes SQL `CREATE TABLE` directamente contra PocketBase.** PocketBase crea las tablas y mantiene sus reglas y metadatos cuando guardas colecciones. La migración oficial [1794400000_suculenta_features.js](pb_migrations/1794400000_suculenta_features.js) automatiza los cambios si puedes copiarla al directorio `pb_migrations` de la instancia y aplicar migraciones con el ejecutable PocketBase (`migrate up`, o reiniciando una instancia con migraciones automáticas). Si PocketBase Mobile no ofrece acceso a ese directorio ni a `migrate up`, usa las instrucciones de este documento en el panel. Haz una copia de seguridad antes de modificar el esquema.

La migración [1794600000_suculenta_gallery_health_photos.js](pb_migrations/1794600000_suculenta_gallery_health_photos.js) agrega fechas para las fotos de galería y hasta 10 fotos a cada registro de salud. Si no puedes aplicar migraciones, vuelve a importar el JSON actualizado con `deleteMissing: false`.

## Importación desde PocketBase Mobile

El archivo [pocketbase_mobile_import.json](pocketbase_mobile_import.json) está preparado con el esquema exportado de esta instancia: conserva `plantas` y sus campos existentes, agrega los campos de cuidados y crea `cuidados`, `diario`, `mediciones_ambiente`, `esquejes` e `incidentes_salud` con relaciones a los IDs correctos.

1. Haz primero una copia de seguridad del esquema desde el panel.
2. Abre **Import collections**, selecciona el JSON y revisa la vista previa: debe modificar `plantas` y crear las colecciones nuevas, incluidas `esquejes` e `incidentes_salud`.
3. Deja desactivada **Delete missing collections/fields** (`deleteMissing: false`) y confirma la importación.
4. Verifica que `plantas` tenga el Create rule `@request.auth.id != "" && user = @request.auth.id`; así se evita crear plantas asignadas a otra cuenta.

La importación incluye la colección privada `notificaciones_push`, que almacena una suscripción por navegador, las claves necesarias para entregar avisos y una marca para solicitar una notificación de prueba. Sus reglas limitan todas las operaciones al propietario. No cambies esas reglas a acceso público. Si la colección ya existe, vuelve a importar el archivo con `deleteMissing: false`.

## Avisos web con la app cerrada

El workflow `.github/workflows/recordatorios-web.yml` se ejecuta desde la rama predeterminada cada cinco minutos y también se puede iniciar manualmente. El repositorio público usa los runners estándar de GitHub Actions sin costo; la programación puede demorarse en períodos de alta carga. La web debe servirse por HTTPS y cada navegador debe permitir notificaciones.

En **Settings → Secrets and variables → Actions**, agrega estos secretos del repositorio:

| Secreto | Valor |
| --- | --- |
| `POCKETBASE_SUPERUSER_EMAIL` | Correo de un superusuario de PocketBase dedicado a este workflow |
| `POCKETBASE_SUPERUSER_PASSWORD` | Contraseña de ese superusuario |
| `VAPID_PRIVATE_KEY` | Campo `privateKey` del archivo local `.push-keys.local.json` |

El workflow consulta las plantas y suscripciones con privilegios de superusuario; crea una cuenta de superusuario dedicada y guarda sus credenciales solo como secretos de GitHub. El archivo `.push-keys.local.json` está excluido de Git y no debe compartirse ni subirse al repositorio. La clave pública VAPID ya está integrada en la web y en el workflow.

Las ejecuciones programadas pueden retrasarse; no son una garantía de entrega al minuto exacto. Para probar el envío después de agregar la colección y los secretos, inicia sesión en la web, activa los recordatorios, pulsa **Probar aviso web** y ejecuta **Enviar recordatorios web** manualmente desde **Actions**. La prueba no depende de que una planta tenga un cuidado vencido. En iPhone y iPad, agrega la web a la pantalla de inicio para activar push; Safari admite push para web apps instaladas desde iOS/iPadOS 16.4. [Documentación de Apple](https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers).

La regla de creación de `plantas` exportada anteriormente solo comprobaba que hubiera una sesión autenticada; el JSON la endurece para comprobar también la relación `user`. La importación de PocketBase acepta configuraciones parciales; con `deleteMissing` activo puede borrar colecciones o campos omitidos. [Referencia oficial de importación](https://pocketbase.io/docs/api-collections/).

## Idioma preferido de cada cuenta

La app permite elegir español, inglés, francés, italiano, esperanto o interlingua al crear una cuenta y guarda la preferencia en el campo opcional `idioma` de la colección de autenticación `users`. La migración [1794500000_suculenta_account_language.js](pb_migrations/1794500000_suculenta_account_language.js) crea el campo; [1794700000_suculenta_french_language.js](pb_migrations/1794700000_suculenta_french_language.js) añadió francés; [1794800000_suculenta_account_language_update_rule.js](pb_migrations/1794800000_suculenta_account_language_update_rule.js) permite que cada usuario actualice su propio perfil; y [1794900000_suculenta_six_languages.js](pb_migrations/1794900000_suculenta_six_languages.js) permite los seis códigos. Los cambios de idioma posteriores también se guardan en este campo.

Si puedes ejecutar migraciones en tu instancia, instala y aplica las cuatro migraciones de idioma en orden. Si PocketBase Cloud no ofrece acceso al directorio de migraciones, abre `/_/`, edita la colección **users** (Authentication), deja `idioma` como campo **Text** opcional, con máximo de 2 caracteres y patrón `^(es|en|fr|it|eo|ia)$`, y configura la regla de actualización como `@request.auth.id != "" && id = @request.auth.id`. Esto permite a cada usuario editar su propio perfil para guardar la preferencia. No cambies las demás reglas de acceso.

Las secciones de esquejes y diario requieren `esquejes` e `incidentes_salud`. El JSON incluye ambas colecciones con reglas que limitan lectura y cambios al usuario autenticado y verifican que la planta relacionada también le pertenezca. Si ya tienes estas colecciones, vuelve a importar el JSON actualizado con `deleteMissing: false` para incorporar las fotos y la nueva etapa de los esquejes.

### `esquejes`

Incluye relaciones `user` y `planta`, nombre opcional, fecha de inicio, etapa (`corte`, `cicatrizando`, `enraizando`, `listo_trasplante`, `trasplantado`, `sobrevivio_trasplante`, `fallido`), fecha opcional de revisión, notas y hasta 10 fotos de progreso. El campo `fotos` admite archivos JPG, PNG y WebP de hasta 10 MB cada uno.

### `incidentes_salud`

Incluye relaciones `user` y `planta`, tipo (`plaga`, `enfermedad`, `deficiencia`, `otro`), problema, fecha detectada, síntomas, tratamiento, fecha opcional de seguimiento, estado (`activo`, `observacion`, `resuelto`) y hasta 10 fotos iniciales o de evolución (JPG, PNG o WebP; máximo 10 MB por archivo).

## Campos nuevos en `plantas`

Agrega los siguientes campos a la colección existente:

| Nombre | Tipo | Requerido | Uso |
| --- | --- | --- | --- |
| `ubicacion` | Text | No | Lugar de la planta, por ejemplo ventana o patio |
| `avisoriego` | Bool | No | Activar o desactivar los avisos de riego |
| `avisoabono` | Bool | No | Activar o desactivar los avisos de fertilización |
| `horaaviso` | Text | No | Hora local `HH:mm`, por ejemplo `09:00`; si queda vacío en una planta antigua, la app mantiene avisos activos y usa 09:00 |
| `fotosgaleriafechas` | JSON | No | Fechas ISO (`YYYY-MM-DD`) asociadas por posición a `fotosgaleria` |

También ajusta el **Create rule** existente de `plantas` para que un usuario solo pueda asignar plantas a su propia cuenta:

```text
@request.auth.id != "" && user = @request.auth.id
```

Las reglas list/view/update/delete existentes, que comprueban el propietario, se conservan.

## Colección `cuidados`

Tipo: **Base**. Crea estos campos:

| Nombre | Tipo | Configuración |
| --- | --- | --- |
| `user` | Relation | Colección `users`, una relación, requerido |
| `planta` | Relation | Colección `plantas`, una relación, requerido, activar cascade delete |
| `tipo` | Select | Una selección: `riego`, `fertilizacion`, `fertilizacion_liquida`; requerido |
| `fecha` | Date | Requerido |
| `nota` | Text | Opcional |

Reglas recomendadas:

```text
List rule:   @request.auth.id != "" && user = @request.auth.id
View rule:   @request.auth.id != "" && user = @request.auth.id
Create rule: @request.auth.id != "" && user = @request.auth.id && planta.user = @request.auth.id
Update rule: @request.auth.id != "" && user = @request.auth.id
Delete rule: @request.auth.id != "" && user = @request.auth.id
```

## Colección `diario`

Tipo: **Base**. Crea estos campos:

| Nombre | Tipo | Configuración |
| --- | --- | --- |
| `user` | Relation | Colección `users`, una relación, requerido |
| `planta` | Relation | Colección `plantas`, una relación, requerido, activar cascade delete |
| `fecha` | Date | Requerido |
| `texto` | Text | Requerido |
| `foto` | File | Opcional, selección máxima 1, imágenes |

Usa `user = @request.auth.id` para list/view/delete, `@request.auth.id != "" && user = @request.auth.id && planta.user = @request.auth.id` para create, y `@request.auth.id != "" && user = @request.auth.id && planta.user = @request.auth.id` para update. Así se verifica que tanto el registro como su planta sean del usuario.

## Colección `mediciones_ambiente`

Tipo: **Base**. Crea estos campos:

| Nombre | Tipo | Configuración |
| --- | --- | --- |
| `user` | Relation | Colección `users`, una relación, requerido |
| `planta` | Relation | Colección `plantas`, una relación, requerido, activar cascade delete |
| `fecha` | Date | Requerido |
| `temperatura` | Number | Opcional |
| `humedad` | Number | Opcional |

Aplica las mismas reglas de acceso que `diario`: list/view/delete por propietario y create/update con comprobación de que el usuario y la planta relacionados pertenecen a la sesión.

## Después de guardar el esquema

1. Inicia sesión en Suculenta Inmortal con la cuenta habitual.
2. Registra un riego, una entrada de diario y una medición ambiental; comprueba que aparecen en las colecciones `cuidados`, `diario` y `mediciones_ambiente`.
3. Si quieres usar la app sin conexión, vuelve a abrirla una vez con conexión para descargar los datos. Los cambios pendientes se guardan en el dispositivo y se sincronizan cuando vuelve la conexión.

El respaldo JSON calcula el tamaño antes de descargar y permite incluir o excluir fotos. Incluye plantas, galería, diario, cuidados, mediciones, esquejes, plagas y tratamientos. La importación agrega copias a la cuenta actual; no borra ni reemplaza los registros que ya existen. Para proteger los datos, importa respaldos solo de confianza.
