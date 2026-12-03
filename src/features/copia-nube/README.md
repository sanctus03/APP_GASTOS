# Copia en la nube (en preparación)

> Estado: **piezas base preparadas**, todavía sin pantalla. La app aún no las usa. Falta la «App key» de Dropbox y unirlo a la tarjeta de **Ajustes → Copia de seguridad** y a la contraseña de la copia.

La idea: conectas tu Dropbox una vez y, a partir de ahí, la app sube sola una **copia cifrada** unos segundos después de cada cambio. Dropbox solo guarda un archivo que no puede leer.

## Por qué Dropbox

Es la única de las grandes nubes que deja a una web app **sin servidor** seguir conectada sin volver a pedirte la sesión:

- **Dropbox**: inicio de sesión con PKCE (sin secretos en el código) y un token de renovación que no caduca y se renueva sin el secreto de la app.
- **Google Drive**: sin servidor, el acceso dura poco y renovarlo exige tocar un botón.
- **OneDrive**: sin servidor, la sesión caduca cada 24 horas.
- **iCloud**: exige la cuenta de desarrollador de Apple (99 $/año) y su inicio de sesión web da problemas.

## Seguridad

- Lo que se sube ya va **cifrado** con la contraseña de la copia (el mismo formato que la copia manual, ver `../copia-seguridad/README.md`).
- Permiso **«App folder»**: la app solo ve su carpeta `Aplicaciones/Auren Finance`, nunca el resto de tu Dropbox.
- Permisos mínimos: ver la lista de archivos, leerlos y escribirlos.
- **Ningún secreto en el código**: la «App key» es pública por diseño y el inicio de sesión se protege con PKCE.
- La política de seguridad (CSP) solo se abrirá a `api.dropboxapi.com` y `content.dropboxapi.com`.

## Cuándo se sube

Safari no deja que una web app trabaje en segundo plano en el iPhone, así que la copia se sube mientras la app está abierta, que es justo cuando cambian tus datos:

- 5 segundos después del **último** cambio (tres gastos seguidos = una sola subida).
- Nunca dos subidas a la vez.
- Si falla (sin conexión), no se reintenta en bucle: se vuelve a intentar con el siguiente cambio o al volver a abrir la app.

Se guarda **una copia por día** y solo las **7 más recientes**.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `pkce.ts` | Crea el verificador, el reto y el estado al azar del inicio de sesión seguro (PKCE). |
| `dropbox.ts` | Habla con Dropbox: dirección de inicio de sesión, canje del código, renovación del acceso, subir, bajar, listar, borrar y desconectar. Clasifica los fallos (sesión, red, espacio). |
| `copiasDiarias.ts` | Nombre del archivo de cada día, la copia más reciente y las que sobran. |
| `programador.ts` | Decide cuándo subir: espera tras el último cambio, nunca dos a la vez, sin bucles al fallar. |
| `copia-nube.test.ts` | Pruebas automáticas con un Dropbox falso (no se conecta a internet). |
