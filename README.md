# Cuentas Claras · App de control de gastos

Aplicación para **iOS y Android** (y también navegador web) para controlar tus gastos mes a mes.

Con ella puedes:

- **Ver todo tu dinero de un vistazo** en la página de Inicio: el total entre todas tus cuentas, tus cuentas en una fila que se desliza (ordenadas de más a menos dinero), un gráfico con cómo se reparte y tu **capacidad de gasto, ahorro e inversión** del mes.
- **Registrar tus cuentas bancarias** (corriente, ahorro, inversión, efectivo...), con 36 colores para elegir (doce colores en tonos claros, medios y oscuros).
- **Cuentas remuneradas con TAE**: la app suma los intereses al saldo el día en que los paga tu banco: cada día (como Revolut), cada mes, cada 3 o 6 meses o una vez al año.
- **Importar el extracto del banco en PDF**: eliges el PDF y sus gastos e ingresos se añaden solos a la cuenta del extracto, cada uno en su mes y con su categoría, y el saldo de la cuenta se pone al día. No repite lo que ya tenías apuntado, no cuenta como gasto los traspasos a tus otras cuentas y reconoce la cuenta por su IBAN. El PDF se lee en el móvil (solo en la web app).
- **Previsión a 3, 6 y 12 meses** de tus cuentas de inversión y remuneradas, con un **gráfico interactivo de puntos y líneas**: toca o arrastra el dedo y verás el valor de cada mes, como en las apps de bolsa.
- **IRPF**: actívalo en una cuenta y la previsión descuenta el impuesto sobre lo ganado (tramos del ahorro), con el detalle de lo que pagarías.
- **Copia de seguridad**: guarda todos tus datos en un archivo y recupéralos cuando quieras.
- **Configurar tu sueldo y otros ingresos mensuales**, y también tus **gastos fijos** (alquiler, luz, gimnasio...).
- **Apuntar tus gastos e ingresos del día a día**, mes a mes, por categorías, con un **gráfico de quesitos** que muestra en qué se va tu dinero (toca un quesito para ver solo esos gastos) y un **calendario** que muestra qué días del mes entró y salió dinero.
- **Análisis anual**: en Resumen, la vista **Año** muestra los ingresos, gastos y lo ahorrado del año, un gráfico mes a mes, tu objetivo de ahorro e inversión, los beneficios de tus inversiones y en qué se fue el dinero.
- **Ver tu capacidad de gasto estimada**: cuánto te queda para gastar este mes, cuánto puedes gastar al día y a qué ritmo vas.
- **Personalizar tu reparto** de gasto, ahorro e inversión (por ejemplo 70 / 20 / 10) en porcentaje **o en euros**, con plantillas rápidas y **secciones propias** (por ejemplo, «Viajes» dentro del ahorro).
- **Modo claro, oscuro o automático**, desde la página de Configuración (pestaña *Ajustes*).

Todos los datos se guardan **solo en tu móvil**. La app no se conecta a ningún banco ni envía datos a ningún servidor.

<p align="center">
  <img src="docs/capturas/inicio.png" width="200" alt="Inicio" />
  <img src="docs/capturas/cuenta.png" width="200" alt="Cuenta remunerada con previsión" />
  <img src="docs/capturas/resumen.png" width="200" alt="Resumen" />
  <img src="docs/capturas/movimientos.png" width="200" alt="Movimientos" />
  <img src="docs/capturas/plan.png" width="200" alt="Plan mensual" />
  <img src="docs/capturas/configuracion.png" width="200" alt="Configuración" />
  <img src="docs/capturas/inicio-oscuro.png" width="200" alt="Inicio en modo oscuro" />
</p>

## Versiones

La versión se ve abajo del todo en **Ajustes**. Se guarda en `app.json` (`"version": "1.4.0"`, que la app muestra como **1.4**). Solo sube cuando llega un paquete grande de cambios; los arreglos pequeños mantienen la versión.

| Versión | Qué trajo |
| --- | --- |
| 1.4 | Calendario de gastos, importar extractos en PDF, análisis anual, IBAN y 36 colores en las cuentas, frecuencia de abono de los intereses, bloque «Dinero total» más pequeño y número de versión en Ajustes. Arreglo posterior: en el iPhone (app de la pantalla de inicio) la barra de pestañas ya no queda cortada por las esquinas ni por la barra de inicio. |
| 1.3 | Modo oscuro, IRPF, gráficos interactivos, reparto por secciones y página de Configuración. |
| 1.2 | Web app para instalar en el iPhone, página de Inicio, cuentas remuneradas (TAE), previsión y copia de seguridad. |
| 1.0 – 1.1 | Primera versión: cuentas, movimientos, plan mensual, reparto y capacidad de gasto. |

El próximo paquete grande de cambios será la **1.5**.

---

## Instalarla en el iPhone (gratis, sin App Store ni ordenador)

La app está publicada como **web app** en <https://sanctus03.github.io/APP_GASTOS/>.

1. Abre esa dirección en **Safari** en el iPhone.
2. Pulsa **Compartir** (el cuadrado con la flecha hacia arriba) → **Añadir a pantalla de inicio** → **Añadir**.
3. Abre la app siempre desde el icono **Cuentas Claras**: se ve a pantalla completa, funciona sin conexión y tus datos se quedan en el iPhone.

Cada vez que se actualiza la rama `main`, GitHub la vuelve a publicar sola. Más detalles en [`web-app/README.md`](web-app/README.md).

> Haz de vez en cuando una **copia de seguridad** (Ajustes → Copia de seguridad) y guárdala en Archivos o iCloud Drive.

## 1. Cómo probar la app en tu móvil (sin instalar nada raro)

1. Instala **Node.js** (versión 20 o superior) en tu ordenador: <https://nodejs.org>
2. Instala la app **Expo Go** en tu móvil (App Store o Google Play).
3. En una terminal, dentro de esta carpeta, ejecuta:

   ```bash
   npm install      # descarga las librerías (solo la primera vez)
   npm start        # arranca la app en modo desarrollo
   ```

4. Aparecerá un **código QR**. Escanéalo con la cámara (iPhone) o con Expo Go (Android) y la app se abrirá en tu móvil.

> Consejo: en la pantalla de inicio pulsa **"Probar con datos de ejemplo"** para ver la app llena de datos.

Otras órdenes útiles:

| Orden | Qué hace |
| --- | --- |
| `npm run web` | Abre la app en el navegador del ordenador. |
| `npm run web:exportar` | Genera la web app en la carpeta `dist/` (lo mismo que publica GitHub). |
| `npm test` | Ejecuta las pruebas automáticas de los cálculos. |
| `npm run typecheck` | Revisa que no haya errores de tipos en el código. |

## 2. Cómo publicarla en App Store y Google Play

La app está hecha con **Expo**, que permite compilarla en la nube sin tener un Mac ni Android Studio:

```bash
npx eas-cli@latest login            # inicia sesión con tu cuenta de Expo (gratuita)
npx eas-cli@latest build --platform android   # genera el archivo para Google Play
npx eas-cli@latest build --platform ios       # genera el archivo para App Store (requiere cuenta de Apple Developer)
```

Los identificadores de la app (`com.sanctus03.cuentasclaras`) están en `app.json` y puedes cambiarlos antes de publicar.

---

## 3. Cómo funciona el cálculo de la capacidad de gasto

Para cada mes la app hace estos pasos (el código está en [`src/features/resumen/capacidad.ts`](src/features/resumen/capacidad.ts)):

1. **Ingresos** = ingresos mensuales (sueldo...) + ingresos extra que hayas apuntado.
2. **Gastos fijos** = alquiler, luz, suscripciones...
3. **Base del reparto**: puedes elegir en la pestaña *Ajustes* (página de Configuración) si los porcentajes se aplican sobre
   - **todos tus ingresos** (opción por defecto), o
   - **lo que queda tras pagar los gastos fijos**.
4. **Objetivos**: base × tus porcentajes → cuánto deberías gastar, ahorrar e invertir. Las secciones propias que crees suman a su grupo (gasto, ahorro o inversión).
5. **Capacidad para el día a día**:
   - con base "todos mis ingresos": parte de gasto − gastos fijos;
   - con base "tras gastos fijos": toda la parte de gasto.
6. **Te queda para gastar** = capacidad − lo que ya has gastado este mes.
7. En el mes en curso, además: **cuánto puedes gastar al día** hasta fin de mes y, a partir del día 7, **a qué ritmo vas**.

Ejemplo: sueldo de 2.000 €, alquiler de 600 € y reparto 70 / 20 / 10 sobre todos los ingresos:

| Concepto | Cálculo | Resultado |
| --- | --- | --- |
| Parte de gasto | 2.000 × 70 % | 1.400 € |
| Ahorro | 2.000 × 20 % | 400 € |
| Inversión | 2.000 × 10 % | 200 € |
| Para el día a día | 1.400 − 600 de alquiler | **800 €** |

### Previsto y real

Los ingresos mensuales y gastos fijos cuentan con su **importe previsto** hasta que los marcas como *cobrado* o *pagado* en la pestaña **Plan**. Al marcarlos, la app apunta el movimiento real (que puedes editar si el importe fue distinto) y **actualiza el saldo de la cuenta**.

---

## 4. Cómo está organizado el código

Todo el código está en la carpeta `src/`, **ordenado por funcionalidades**. Cada archivo empieza con un bloque que explica para qué sirve y **cada línea lleva un comentario en español** explicando lo que hace. Cada carpeta de funcionalidad tiene además su propio `README.md`.

```
src/
├── app/                  → Rutas (pantallas) de la app. Solo enlazan con las funcionalidades.
│   ├── _layout.tsx       → Navegación principal (pestañas + ventanas de formularios).
│   ├── (pestanas)/       → Las 5 pestañas de la barra inferior.
│   ├── cuenta/[id].tsx   → Pantalla de una cuenta (saldo, previsión y movimientos).
│   ├── editar-cuenta/[id].tsx → Formulario de cuenta.
│   ├── importar-extracto.tsx → Importar el extracto del banco en PDF.
│   ├── movimiento/[id].tsx → Formulario de gasto o ingreso.
│   └── recurrente/[id].tsx → Formulario de ingreso mensual o gasto fijo.
│
├── features/             → FUNCIONALIDADES (una carpeta por cada una)
│   ├── inicio/           → Página principal: dinero total, fila de cuentas, gráfico y capacidad del mes.
│   ├── cuentas/          → Cuentas bancarias, saldos, intereses (TAE) y pantalla de cada cuenta.
│   ├── prevision/        → Previsión a 3, 6 y 12 meses con gráfico interactivo.
│   ├── impuestos/        → IRPF del ahorro: tramos y cálculo del impuesto sobre lo ganado.
│   ├── copia-seguridad/  → Guardar y recuperar todos los datos en un archivo.
│   ├── movimientos/      → Gastos e ingresos del día a día, categorías, gráfico de quesitos y calendario.
│   ├── extractos/        → Importar el extracto del banco en PDF (lectura, duplicados, saldo).
│   ├── plan-mensual/     → Sueldo y otros ingresos mensuales, gastos fijos.
│   ├── reparto/          → Reparto en secciones (gasto, ahorro, inversión y las tuyas), en % o en €.
│   ├── resumen/          → Cálculo de la capacidad de gasto del mes.
│   ├── anual/            → Análisis del año: totales, mes a mes, ahorro e inversión.
│   └── configuracion/    → Página de Configuración: apariencia, reparto, moneda y datos.
│
├── datos/                → Dónde y cómo se guardan los datos en el móvil.
│   ├── almacen.ts        → Estado global de la app y sus acciones.
│   ├── migraciones.ts    → Adapta los datos guardados con versiones anteriores.
│   ├── datosEjemplo.ts   → Datos de prueba.
│   └── useMoneda.ts      → Formato de dinero con la moneda elegida.
│
└── compartido/           → Piezas reutilizables por todas las funcionalidades.
    ├── componentes/      → Botones, tarjetas, campos, selectores y gráficos (líneas, quesitos, anillo).
    ├── tema.ts           → Colores (paletas clara y oscura), tamaños y espacios.
    ├── fechas.ts         → Utilidades de fechas y meses.
    ├── formato.ts        → Formato de dinero y lectura de importes.
    └── utilidades.ts     → Ids, confirmaciones y otras ayudas.

web-app/                  → Lo necesario para instalarla en el iPhone como web app (iconos, service worker...).
.github/workflows/        → Publicación automática en GitHub Pages.
```

Dentro de cada funcionalidad se repite la misma estructura:

| Archivo | Contenido |
| --- | --- |
| `tipos.ts` | Qué datos se guardan (la "forma" de la información). |
| `calculos.ts` | Cálculos puros, sin pantallas. Fáciles de probar. |
| `calculos.test.ts` | Pruebas automáticas de esos cálculos. |
| `Pantalla*.tsx` | La pantalla que ve el usuario. |
| `Formulario*.tsx` | El formulario para crear o editar. |
| `README.md` | Explicación de la funcionalidad. |

## 5. Tecnologías

- [Expo](https://expo.dev) SDK 58 + React Native + TypeScript: una sola base de código para iOS, Android y web.
- [Expo Router](https://docs.expo.dev/router/introduction/): navegación por archivos.
- [Zustand](https://zustand.docs.pmnd.rs) + AsyncStorage: estado de la app guardado en el dispositivo.
- [Jest](https://jestjs.io): pruebas automáticas.
