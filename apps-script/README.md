# Formulario de contacto con Google Apps Script

El formulario de la web envía los mensajes a un pequeño script de Google (`Code.gs`)
que los reenvía por email desde tu propia cuenta de Gmail. No hay intermediarios.

- **Destinatario:** `CONFIG.DESTINATARIO` en `Code.gs`.
- **Límites:** 20 mensajes por hora (configurable) y la cuota diaria de Gmail
  (100 destinatarios/día en cuentas personales).
- **Responder:** cada email llega con "Responder a" apuntando a quien escribió,
  así que basta con darle a Responder.

## Instalación (una sola vez)

1. Entra en <https://script.google.com> con la cuenta de Google desde la que quieres
   enviar los emails y pulsa **Nuevo proyecto**.
2. Cambia el nombre del proyecto (arriba a la izquierda) a `Portfolio - Formulario de contacto`.
3. Borra el contenido de `Código.gs` y pega el de [`Code.gs`](Code.gs). Guarda (Ctrl+S).
4. **Concede permisos y prueba:** en la barra superior elige la función `probarEnvio`
   y pulsa **Ejecutar**. Google pedirá permiso para enviar emails en tu nombre:
   - Pulsa **Revisar permisos** y elige tu cuenta.
   - Si aparece "Google no ha verificado esta aplicación", pulsa **Configuración avanzada**
     y después **Ir a Portfolio - Formulario de contacto (no seguro)**. Es normal: el script
     es tuyo y solo lo usas tú.
   - Pulsa **Permitir**. Deberías recibir un email de prueba en `DESTINATARIO`.
5. **Publica:** pulsa **Implementar → Nueva implementación**.
   - En el engranaje de "Seleccionar tipo", elige **Aplicación web**.
   - Descripción: `v1`.
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier usuario**.
   - Pulsa **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).
6. Pon esa URL en `CONTACT_ENDPOINT` dentro de `script.js`.

## Cambios posteriores en el script

Si editas `Code.gs`, vuelve a publicarlo sin cambiar la URL:
**Implementar → Gestionar implementaciones →** lápiz de la implementación activa →
Versión: **Nueva versión → Implementar**.

## Comprobar que está activo

Abrir la URL `/exec` en el navegador debe mostrar `{"ok":true}`.
