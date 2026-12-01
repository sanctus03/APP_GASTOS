# Cuentas Claras · App de control de gastos

Aplicación para **iOS y Android** (y también navegador web) para controlar tus gastos mes a mes.

Con ella puedes:

- **Ver todo tu dinero de un vistazo** en la página de Inicio: el total entre todas tus cuentas, un gráfico con cómo se reparte y una ficha por cuenta con su saldo.
- **Registrar tus cuentas bancarias** (corriente, ahorro, inversión, efectivo...).
- **Configurar tu sueldo y otros ingresos mensuales**, y también tus **gastos fijos** (alquiler, luz, gimnasio...).
- **Apuntar tus gastos e ingresos del día a día**, mes a mes, por categorías.
- **Ver tu capacidad de gasto estimada**: cuánto te queda para gastar este mes, cuánto puedes gastar al día y a qué ritmo vas.
- **Personalizar tus porcentajes de gasto, ahorro e inversión** (por ejemplo 70 / 20 / 10) desde la propia app.

Todos los datos se guardan **solo en tu móvil**. La app no se conecta a ningún banco ni envía datos a ningún servidor.

<p align="center">
  <img src="docs/capturas/inicio.png" width="200" alt="Inicio" />
  <img src="docs/capturas/resumen.png" width="200" alt="Resumen" />
  <img src="docs/capturas/movimientos.png" width="200" alt="Movimientos" />
  <img src="docs/capturas/plan.png" width="200" alt="Plan mensual" />
  <img src="docs/capturas/reparto.png" width="200" alt="Reparto" />
</p>

---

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
3. **Base del reparto**: puedes elegir en la pestaña *Reparto* si los porcentajes se aplican sobre
   - **todos tus ingresos** (opción por defecto), o
   - **lo que queda tras pagar los gastos fijos**.
4. **Objetivos**: base × tus porcentajes → cuánto deberías gastar, ahorrar e invertir.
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
│   ├── cuenta/[id].tsx   → Formulario de cuenta.
│   ├── movimiento/[id].tsx → Formulario de gasto o ingreso.
│   ├── recurrente/[id].tsx → Formulario de ingreso mensual o gasto fijo.
│   └── ajustes.tsx       → Ajustes.
│
├── features/             → FUNCIONALIDADES (una carpeta por cada una)
│   ├── inicio/           → Página principal: dinero total, gráfico y fichas de cada cuenta.
│   ├── cuentas/          → Cuentas bancarias y saldos (formulario y cálculos).
│   ├── movimientos/      → Gastos e ingresos del día a día, categorías.
│   ├── plan-mensual/     → Sueldo y otros ingresos mensuales, gastos fijos.
│   ├── reparto/          → Porcentajes de gasto, ahorro e inversión.
│   ├── resumen/          → Cálculo de la capacidad de gasto y pantalla principal.
│   └── ajustes/          → Moneda, datos de ejemplo, borrar datos.
│
├── datos/                → Dónde y cómo se guardan los datos en el móvil.
│   ├── almacen.ts        → Estado global de la app y sus acciones.
│   ├── datosEjemplo.ts   → Datos de prueba.
│   └── useMoneda.ts      → Formato de dinero con la moneda elegida.
│
└── compartido/           → Piezas reutilizables por todas las funcionalidades.
    ├── componentes/      → Botones, tarjetas, campos de texto, selectores...
    ├── tema.ts           → Colores, tamaños y espacios.
    ├── fechas.ts         → Utilidades de fechas y meses.
    ├── formato.ts        → Formato de dinero y lectura de importes.
    └── utilidades.ts     → Ids, confirmaciones y otras ayudas.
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
