# Autónoma Match – Servicio Cultural · Autoservicio (versión del área)

Pantalla de autoservicio para **tablet** (también funciona en el tótem) y panel del personal.
Los datos se guardan en una **hoja de Google del área**. No hace falta TI: todo lo instala y lo cambia el personal.

## Instalación actual (diciembre 2026) — ya está todo listo
- **Pantalla:** https://isabelb1134.github.io/autoservicio-servicio-cultural/ · **Panel:** …/panel.html
- **Hoja del área:** «Autónoma Match - Servicio Cultural · Datos del autoservicio», en el Drive de centrocultural@autonoma.pe (carpeta «Autoservicio Autónoma Match - Servicio Cultural»).
- **Calendario:** «Servicio Cultural – Talleres y ensayos», en la cuenta centrocultural@autonoma.pe, con el Gantt 2027 cargado (157 actividades; horarios por confirmar).
- **Conexión:** ya viene puesta en `comun.js`, así que cualquier tablet o computadora se conecta sola. El PIN del panel está en la pestaña **Configuración** de la hoja.
- Los pasos 1 a 3 de abajo solo hacen falta si algún día se instala de nuevo desde cero.

| Archivo | Qué es |
|---|---|
| `index.html` | Pantalla para los estudiantes |
| `panel.html` | Panel del personal (se abre agregando `panel.html` a la dirección) |
| `comun.js` | Código común y contenido de respaldo |
| `guia.js` | Pasos e imágenes de la guía para reservar en el Campus Virtual |
| `guia-reserva.html` | La misma guía para el celular (la abre el QR) |
| `para-el-drive/Autonoma_Match_Servicio_Cultural_HOJA.xlsx` | La hoja del área, lista con todas sus pestañas. **Va al Drive del área, no a GitHub** |
| `para-el-drive/Code.gs` | Servidor. **No se sube a GitHub**: se pega en la hoja del área |
| `plantilla_integrantes.csv` | Formato de la lista de integrantes (con datos ficticios) |

## 1. Publicar la página (una vez)
1. En github.com: **+ → New repository**, nombre sugerido `autoservicio-servicio-cultural`, **Public** → *Create repository*.
2. **uploading an existing file** → arrastra todo **menos** la carpeta `para-el-drive` → *Commit changes*.
3. **Settings → Pages** → Branch `main` y `/(root)` → *Save*. En 1–2 minutos aparece la dirección, por ejemplo `https://usuario.github.io/autoservicio-servicio-cultural/`.

Hasta que conectes la hoja, la pantalla muestra «SIN CONECTAR» y guarda en el navegador. El PIN de instalación del panel es `739154`.

## 2. Preparar la hoja del área (una vez, con la cuenta del área)
1. Sube `Autonoma_Match_Servicio_Cultural_HOJA.xlsx` al Drive del área, ábrelo con **Hojas de cálculo de Google** y usa **Archivo → Guardar como Hojas de cálculo de Google** (tiene que ser una Hoja de Google, no un .xlsx).
2. En esa hoja: **Extensiones → Apps Script**. Borra lo que aparezca, pega todo `Code.gs` y guarda (icono de disquete).
3. Vuelve a la hoja y **recárgala**. Aparece el menú **Servicio Cultural**.
4. **Servicio Cultural → 1. Preparar la hoja**. Acepta los permisos (Google avisará que la app no está verificada: *Configuración avanzada → Ir a…*; es tu propio script).
5. En la pestaña **Configuración**, escribe el PIN del panel (6 dígitos) en `PANEL_PIN` y, si quieres talleres, el ID del calendario en `CALENDAR_ID`.
6. En Apps Script: **Implementar → Nueva implementación → ⚙ Aplicación web** · Ejecutar como: **Yo** · Acceso: **Cualquier persona** → *Implementar*.
7. En la hoja: **Servicio Cultural → 2. Ver dirección de conexión** y cópiala.

> Si la cuenta institucional **no** deja elegir «Cualquier persona», esta versión (página en GitHub) no podrá conectarse: Google pide iniciar sesión y bloquea la conexión desde otra página. En ese caso hay que usar la opción A: servir la página desde el propio Apps Script del área (ver el manual).

## 3. Conectar cada dispositivo (una vez por dispositivo)
1. En la tablet (o tótem), abre `…/autoservicio-servicio-cultural/panel.html`.
2. Entra con el PIN de instalación `739154` → pestaña **Conexión** → pega la dirección → **Probar y guardar**.
3. Desde ahí el panel pide el PIN de la hoja. Vuelve a `…/autoservicio-servicio-cultural/` para dejar la pantalla lista.
4. Repite en la computadora del personal si quieres ver el panel desde ahí.

## Lo que el personal cambia en la hoja (sin tocar código)
- **Enlaces**: canal de WhatsApp, encuestas y registro de ingreso. Columnas `tipo` (canal, encuesta o registro), `titulo`, `texto`, `url`. Los QR se generan solos.
- **Integrantes**: quién puede firmar asistencia a ensayos (`tipo_doc, doc, nombre, elenco_id, rol, activo`). `elenco_id`: marinera, folklore o moderna. Para quitar el acceso: `activo` = NO.
- **Configuración**: PIN y calendario. También se cambia el PIN con *Servicio Cultural → Cambiar el PIN del panel*.
- **Espacios / Elencos** (opcional): textos de la pantalla. Ya vienen llenos; si se vacían, se usan los de `comun.js`.
- **Google Calendar del área**: talleres (título del taller), experiencias (título que empieza con «Experiencia:») y **ensayos de los elencos** (título que empieza con «Ensayo:», p. ej. «Ensayo: Elenco de Marinera»). En la descripción, una por línea: `Sala: …`, `Profesor: …`, `Tipo: Taller / Experiencia / Ensayo`, `Elenco: Marinera / Folklore / Moderna`. Los ensayos se ven en la pantalla (Elencos) y en el panel (pestaña Ensayos, con cuántos firmaron).

## Programar talleres, experiencias, ensayos y eventos desde la hoja
1. En la pestaña **Programación**, agrega una fila por sesión: `fecha` (AAAA-MM-DD), `inicio` y `fin` (HH:MM; si se dejan vacías, el evento queda «Horario por confirmar»), `tipo` (taller, experiencia, ensayo o evento), `titulo`, `sala`, `elenco` (solo ensayos: marinera, folklore o moderna) y `descripcion`.
2. Menú **Servicio Cultural → Pasar la programación al calendario**. Solo pasa las filas nuevas (las que no tienen `id_evento`), así que se puede usar las veces que haga falta sin duplicar nada.
3. Para cambiar una actividad que ya pasó (hora, sala o cancelación), edítala directamente en Google Calendar: la pantalla toma los cambios sola.
- En la pantalla se ven los talleres y experiencias; los eventos aparecen en «Esta semana» de la bienvenida y los ensayos en Elencos.

## Si cambias `Code.gs`
Apps Script → **Implementar → Administrar implementaciones → ✏ Editar → Versión: nueva versión → Implementar**. La dirección no cambia.

## Instalar en la tablet o el tótem
- Tablet: abre la dirección en Chrome → menú ⋮ → **Agregar a la pantalla principal**. Activa *Fijar pantalla* (Android) o *Acceso guiado* (iPad) para que no se salga de la app.
- Tótem con Windows: `chrome.exe --kiosk --noerrdialogs --disable-pinch --overscroll-history-navigation=0 https://usuario.github.io/autoservicio-servicio-cultural/`
- Desactiva la suspensión de pantalla.

## Seguridad
- La hoja guarda DNI y firmas: compártela solo con el personal del área.
- Nunca subas a GitHub listas con DNI reales.
