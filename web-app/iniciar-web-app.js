// =============================================================================
// ARRANQUE DE LA WEB APP (SE CARGA ANTES QUE LA APP)
// -----------------------------------------------------------------------------
// Este pequeño programa se copia tal cual a la web publicada. Está en un
// archivo aparte (y no dentro de index.html) para que la política de seguridad
// (CSP) pueda prohibir cualquier código escrito dentro de la página: así, si
// alguien consiguiera colar un <script> en la página, el navegador no lo
// ejecutaría.
//
// Hace tres cosas:
//   1. Impide que otra web meta esta app dentro de un marco (iframe) para
//      engañarte con botones invisibles encima ("clickjacking"): si detecta que
//      está dentro de un marco, no se muestra.
//   2. Instala el service worker (sw.js) para que la app abra rápido y funcione
//      sin conexión.
//   3. Pide al navegador que no borre los datos guardados para liberar espacio.
// =============================================================================

// 1. Si la página está dentro de un marco de otra web, la ocultamos por completo.
if (window.top !== window.self) {
  // Ocultamos todo el documento (no se puede pulsar lo que no se ve).
  document.documentElement.style.display = 'none';
}

// 2. Si el navegador admite service workers...
if ('serviceWorker' in navigator) {
  // Carpeta de la app, sacada de la dirección de este mismo archivo (por ejemplo "/Auren_Finance/").
  var carpeta = new URL('./', document.currentScript.src).pathname;
  // ...cuando la página termine de cargar, instalamos sw.js (si falla, la app sigue funcionando).
  window.addEventListener('load', function () {
    // Registro del service worker para toda la carpeta de la app.
    navigator.serviceWorker.register(carpeta + 'sw.js', { scope: carpeta }).catch(function () {});
  });
}

// 3. Pedimos que los datos guardados se consideren "persistentes" (el navegador no los borrará para liberar espacio).
if (navigator.storage && navigator.storage.persist) {
  // Si el navegador dice que no, no pasa nada.
  navigator.storage.persist().catch(function () {});
}
