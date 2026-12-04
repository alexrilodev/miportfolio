/**
 * Formulario de contacto del portfolio
 * https://alexrilodev.github.io/miportfolio/
 *
 * Recibe los mensajes del formulario de la web y los reenvía por email
 * desde la cuenta de Google que publica este script.
 *
 * Instrucciones de instalación: apps-script/README.md
 */

const CONFIG = {
  // Dirección que recibe los mensajes
  DESTINATARIO: 'alexricartlopez.job@gmail.com',

  // Asunto del email (se añade el nombre de quien escribe)
  ASUNTO: 'Nuevo mensaje desde el portfolio',

  // Longitudes máximas aceptadas
  MAX_NOMBRE: 100,
  MAX_EMAIL: 200,
  MAX_MENSAJE: 5000,

  // Protección básica frente a abusos: mensajes aceptados por hora en total
  MAX_ENVIOS_POR_HORA: 20,
};


/**
 * Punto de entrada del formulario (petición POST desde la web).
 * Responde siempre con JSON: { ok: true } o { ok: false, error: "<código>" }.
 */
function doPost(e) {
  try {
    const datos = (e && e.parameter) || {};
    const nombre = limpiar(datos.nombre, CONFIG.MAX_NOMBRE);
    const email = limpiar(datos.email, CONFIG.MAX_EMAIL);
    const mensaje = limpiar(datos.mensaje, CONFIG.MAX_MENSAJE, true);
    const idioma = datos.idioma === 'en' ? 'en' : 'es';

    if (!nombre || !email || !mensaje) return responder(false, 'missing_fields');
    if (!esEmailValido(email)) return responder(false, 'invalid_email');
    if (!dentroDelLimite()) return responder(false, 'rate_limited');
    if (MailApp.getRemainingDailyQuota() < 1) return responder(false, 'quota_exceeded');

    MailApp.sendEmail({
      to: CONFIG.DESTINATARIO,
      replyTo: email,
      name: 'Portfolio · ' + nombre,
      subject: CONFIG.ASUNTO + ': ' + nombre,
      body: [
        'Nombre: ' + nombre,
        'Email: ' + email,
        'Idioma de la web: ' + idioma,
        'Fecha: ' + Utilities.formatDate(new Date(), 'Europe/Madrid', 'dd/MM/yyyy HH:mm'),
        '',
        'Mensaje:',
        mensaje,
        '',
        '—',
        'Responde a este email para contestar directamente a ' + nombre + '.',
      ].join('\n'),
    });

    return responder(true);
  } catch (err) {
    console.error(err);
    return responder(false, 'server_error');
  }
}


/**
 * Al abrir la URL en el navegador: confirma que el servicio está activo.
 */
function doGet() {
  return responder(true);
}


/**
 * Prueba manual desde el editor (botón "Ejecutar").
 * Sirve también para conceder los permisos la primera vez.
 * Envía un email de prueba a CONFIG.DESTINATARIO.
 */
function probarEnvio() {
  const resultado = doPost({
    parameter: {
      nombre: 'Prueba desde el editor',
      email: CONFIG.DESTINATARIO,
      mensaje: 'Si recibes este email, el formulario del portfolio está bien configurado.',
      idioma: 'es',
    },
  });
  console.log(resultado.getContent());
}


// ---------- Utilidades ----------

function limpiar(valor, maximo, multilinea) {
  let texto = String(valor || '');
  // Quitar caracteres de control (se mantienen los saltos de línea en el mensaje)
  texto = multilinea
    ? texto.replace(/[\u0000-\u0009\u000B\u000C\u000E-\u001F\u007F]/g, '')
    : texto.replace(/[\u0000-\u001F\u007F]/g, ' ');
  return texto.trim().slice(0, maximo);
}

function esEmailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function dentroDelLimite() {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const cache = CacheService.getScriptCache();
    const clave = 'envios_' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');
    const enviados = Number(cache.get(clave) || 0);
    if (enviados >= CONFIG.MAX_ENVIOS_POR_HORA) return false;
    cache.put(clave, String(enviados + 1), 3600);
    return true;
  } finally {
    lock.releaseLock();
  }
}

function responder(ok, error) {
  const cuerpo = ok ? { ok: true } : { ok: false, error: error };
  return ContentService
    .createTextOutput(JSON.stringify(cuerpo))
    .setMimeType(ContentService.MimeType.JSON);
}
