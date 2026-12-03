# Registro de versiones

Todas las versiones de **Auren Finance**, de la más nueva a la más antigua. Cada una tiene además su propia página en [Releases](https://github.com/sanctus03/Auren_Finance/releases), con su etiqueta (`v1.0`, `v1.2`… `v1.6.7`) y un enlace para **comparar con la anterior** y ver todos los cambios del código.

La versión que tienes instalada se ve en **Ajustes** (arriba, en la tarjeta con el logo, y abajo del todo).

> **Cómo se añade una versión nueva**: se sube `version` en `app.json` y `package.json`, se añade su apartado al principio de este archivo (con el mismo formato) y a la tabla «Versiones» del README, y se rehacen las capturas de `docs/capturas`. Al fusionar en `main`, GitHub crea **solo** la etiqueta `vX.Y` en ese commit y su *Release* con estas mismas notas (ver [`.github/workflows/versiones.yml`](.github/workflows/versiones.yml)). Las versiones antiguas llevan su commit en un comentario invisible (`<!-- commit: … -->`).

---

## 1.6.7 · Cristal de burbuja

*3 de diciembre de 2026* · [Cambios respecto a la 1.6.6](https://github.com/sanctus03/Auren_Finance/compare/v1.6.6...v1.6.7)

Solo cambia el aspecto: el cristal pasa de lámina con canto plano a **burbuja de cristal con los bordes redondeados**.

### Burbujas de cristal

- **Sin cantos planos**: tarjetas, cajas de dentro, pastillas, botones, fichas de cuentas, días del calendario y el dinero total tienen ahora los bordes curvos, como una burbuja o una gota de cristal.
- **Halo en los bordes**: el borde curvo del cristal brilla más que el centro (como el borde de una burbuja), con un brillo fino siguiendo la curva de arriba, la curva de abajo algo más oscura y la luz que atraviesa el cristal concentrada en el borde de abajo.
- **Reflejo de burbuja**: una cúpula de luz arriba que se funde sin cortes, en las tarjetas, las teclas y los botones de gel.
- **Esquinas más redondas** en toda la app (tarjetas, campos, cajas y botones).
- **Sombras suaves**: por fuera solo quedan sombras difuminadas, sin escalones, así que cada pieza parece flotar.
- Campos y barras siguen **hundidos**, ahora como un cuenco de bordes redondeados.

### Quesitos y anillo

- Cada quesito tiene los **bordes de su cara redondeados**: claros en los bordes de atrás (miran a la luz) y más oscuros en los de delante (se curvan hacia la pared).

### Fluidez y seguridad

- Todo sigue hecho con sombras y degradados, sin imágenes ni desenfoque extra en las tarjetas: va igual de fluido que la 1.6.6.
- Los datos, el cifrado, el bloqueo y las copias de seguridad no cambian, ni sus nombres internos. Sin conexiones nuevas.

---

## 1.6.6 · Cristal en 3D

<!-- commit: 32f4b9f971e4f59e266411d25f9e6d6d2a186cf7 -->

*3 de diciembre de 2026* · [Cambios respecto a la 1.6.5](https://github.com/sanctus03/Auren_Finance/compare/v1.6.5...v1.6.6)

Solo cambia el aspecto: todos los cajetines, gráficos y quesitos pasan a verse en 3D, manteniendo (y mejorando) el cristal de iOS.

### Cajetines en 3D, sin perder el cristal

- **Tarjetas de cristal grueso**: cada tarjeta es una lámina con grosor. Su canto asoma por debajo, el borde de arriba brilla, la luz atraviesa por el borde de abajo y una sombra la despega del fondo. Siguen siendo translúcidas: se ve la luz de colores de detrás.
- **Cajas de dentro en relieve**: ingresos y gastos, avisos, plantillas del reparto, días del calendario, tablas y opciones son pequeñas láminas levantadas.
- **Hundido en el cristal**: campos de texto, buscador, carriles de las barras, casillas y el panel del gráfico de líneas están metidos hacia dentro, con sombra arriba y un labio de luz abajo.
- **Iconos en lentes de cristal**: esferas tintadas con reflejo de canica, en las tarjetas, las listas, el menú «+» y los accesos rápidos.
- **Botones como teclas**: el principal es de gel con su grosor de color y se hunde al pulsar; los secundarios y las pastillas (filtros, opciones, «Vas bien», periodo) son teclas de cristal en relieve.
- **Dinero total y cabecera de cada cuenta**: un bloque de color grueso con canto de dos tonos.
- **Las tarjetas que se pueden tocar se inclinan hacia el dedo** (como el dinero total), con un brillo en el punto tocado.

### Gráficos y quesitos en 3D

- **Quesitos siempre en 3D**: una tarta inclinada con grosor, paredes sombreadas como un cilindro, luz arriba a la izquierda, brillo en el borde y sombra en el suelo. Al tocar un quesito, se levanta y la tarta se inclina un poco más para verlo mejor. El texto del centro queda dentro del hueco.
- **Anillo de las cuentas** con el mismo grosor y la misma luz.
- **Gráfico de líneas como cintas**: cada línea tiene grosor, brillo arriba y sombra, y sus puntos son esferas.
- **Barras de progreso y del reparto** como tubos de gel dentro de un surco hundido.

### Cristal de iOS mejorado

- Reflejo más vivo: velo de luz arriba, brillo en la esquina y luz que atraviesa por el borde de abajo.
- Desenfoque más saturado y luminoso en la barra de pestañas, la cabecera y las hojas que suben desde abajo; la cabecera tiene ahora su reflejo y su sombra.
- Burbuja de la barra de pestañas como una lente de cristal, y una quinta mancha de luz, muy suave, en el centro del fondo.
- Igual de cuidado en **modo oscuro** y con superficies **«Sólidas»** (mismo relieve, sin transparencias).

### Fluidez

- Todo el relieve está hecho con sombras y degradados, sin imágenes ni desenfoque extra en las tarjetas.
- Medido en un móvil lento simulado (procesador 4 veces más lento), frente a la 1.6.5: cambiar de pestaña tarda lo mismo (~0,2 s, dentro del margen de medida), el desplazamiento sigue a **60 fotogramas por segundo** sin tirones y la memoria no sube.
- Con animaciones «Mínimas» (o *Reducir movimiento*), los quesitos se levantan sin animación.

### Seguridad

- Solo cambia el aspecto: los datos, el cifrado, el bloqueo y las copias de seguridad no cambian, ni sus nombres internos. Sin conexiones nuevas.

---

## 1.6.5 · Cristal y orden

<!-- commit: f476a0d1899faf325af7149230e37019231571fe -->

*3 de diciembre de 2026* · [Cambios respecto a la 1.6](https://github.com/sanctus03/Auren_Finance/compare/v1.6...v1.6.5)

### Aspecto de cristal (como iOS)

- **Fondo con luz**: manchas de color muy difusas detrás de todo (verde, azul, morado y ámbar) que se transparentan a través del cristal.
- **Tarjetas de cristal** translúcidas, con canto luminoso, reflejo diagonal y sombra suave, en claro y en oscuro.
- **Barra de pestañas flotante** de cristal esmerilado, con una burbuja que se desliza hasta la pestaña elegida.
- **Cabecera de cristal** con el título grande, que se vuelve esmerilada al desplazar.
- **Botones de gel** (con brillo arriba y hundimiento al pulsar), barras de progreso de gel, campos hundidos en el cristal, calendario de baldosas de cristal y pantalla de bloqueo con teclado de cristal.
- **Hojas que suben desde abajo** de cristal esmerilado, con el fondo desenfocado.

### Animaciones y 3D

- **Dinero total en 3D**: el bloque se inclina siguiendo el dedo (o el ratón) y un brillo recorre el cristal.
- **Entrada en cascada**: al abrir una pantalla, sus tarjetas se levantan una tras otra.
- **Cambio de pestaña** con un deslizamiento corto; las tarjetas pulsables se hunden un poco al tocarlas.
- Nuevo ajuste **Efectos** (*Ajustes → Apariencia*): animaciones «Como el móvil», «Todas» o «Mínimas», y superficies de «Cristal» o «Sólidas» (más contraste y menos trabajo para móviles antiguos). Respeta *Reducir movimiento* del iPhone o Android.

### Reorganización para que sea más fácil de usar

- **Inicio**: dinero total → evolución → **accesos rápidos** (Gasto, Ingreso, Extracto, Más) → tu capacidad del mes → tus cuentas → baldosas **Inversión y mercados** y **Asistente**.
- **Un solo botón «+»** (en Movimientos y Plan, y «Más» en Inicio) con el menú **«¿Qué quieres apuntar?»**: gasto, ingreso, gasto fijo, ingreso mensual, extracto del banco o cuenta. Sustituye a los enlaces sueltos «Ingreso extra» e «Importar extracto».
- **Movimientos**: los totales del periodo arriba, después el calendario y un **buscador** nuevo (por nota, categoría, cuenta o importe) junto a los filtros.
- **Plan**: arriba **«Tu mes fijo»** con lo que queda libre tras los gastos fijos y barras de **cobrados** y **pagados** («faltan N €»).
- **Ajustes**: arriba la **versión** y el **estado de la seguridad** (datos cifrados, con o sin código, Face ID); después **Tu dinero**, **Apariencia**, **Seguridad y privacidad** y **Datos**.
- Textos más cortos y claros, traducidos al inglés; el asistente conoce los sitios nuevos (botón «+», buscador, efectos).

### Fluidez

- Las **pestañas ocultas se congelan de verdad** (en la 1.6 se pedía, pero la versión actual del navegador de pestañas lo ignoraba): al apuntar o importar solo se redibuja la pestaña que ves.
- Las demás pestañas se **preparan en los ratos libres** tras abrir la app, así que el primer toque en cada una es casi instantáneo. Cada pestaña recuerda dónde te habías quedado al desplazar.
- El desenfoque (lo más costoso) solo se usa en lo que flota (barra, cabecera y hojas); las tarjetas no lo necesitan.
- Medido en un móvil lento simulado (procesador 4 veces más lento): cambiar de pestaña pasa de **~520 ms a ~230 ms**, abrir la app de **1,22 s a 1,12 s**, la memoria de **37 MB a 26 MB** y el desplazamiento sigue a **60 fotogramas por segundo**, sin tirones.

### Seguridad

- Sin conexiones nuevas: la política de seguridad de contenido de la web app no cambia.
- El cifrado de los datos, el bloqueo y las copias de seguridad no cambian (ni sus nombres internos, para que nadie pierda sus datos).
- Las preferencias de **Efectos** se guardan aparte y no contienen datos personales. El buscador no guarda historial ni usa el corrector del navegador.

---

## 1.6 · Seguridad y fluidez

<!-- commit: 997fb17722fac9259c33731f5169a590c8500fa9 -->

*2 de diciembre de 2026* · [Cambios respecto a la 1.5](https://github.com/sanctus03/Auren_Finance/compare/v1.5...v1.6)

### Seguridad

- **Datos cifrados** en el móvil (AES-256) con una llave del dispositivo que no se puede exportar.
- **Bloqueo** con código de 6 cifras, contraseña o **Face ID** / huella; bloqueo automático al salir y cortina que tapa los saldos en el selector de apps. Espera creciente tras 5 códigos incorrectos.
- **Copias de seguridad cifradas** con contraseña.
- Protección de la web app: política de seguridad de contenido (CSP) y protección contra ventanas incrustadas.
- Protección del repositorio: CodeQL, Dependabot y regla para la rama principal.
- Diseño de seguridad para futuras cuentas en un servidor (cifrado de extremo a extremo) y **prueba de intrusión** con sus arreglos (incluidas copias de seguridad manipuladas).

### Fluidez, idioma y diseño

- Movimientos que se cargan por tandas y menos trabajo en las pestañas ocultas.
- Idioma **español o inglés**.
- **Gráficos de quesitos en 3D** con animación al tocar.
- Nueva pantalla de **Inversión y mercados** (IBEX 35, bolsas del mundo, divisas, oro, petróleo y criptomonedas).
- Ajustes con el desplegable **Configuración de cuentas**; categorías propias solo en Movimientos.

### Añadidos posteriores

- La app pasa a llamarse **Auren Finance** y el repositorio, *Auren_Finance* (la web app se muda de dirección).
- **Asistente** de dudas sin internet en Inicio, con tus datos y calculadoras; **Face ID** salta solo al abrir la app.
- El asistente aprende la **renta** (tramos del IRPF, cómo declarar, modelos e impuestos de lo invertido) y calcula el IRPF de tu sueldo.
- Plantilla personalizada: lo que queda sin asignar también en euros.

---

## 1.5 · Ruedas, periodos y diseño renovado

<!-- commit: eb81a6751a00468d6856f9becfd2b118ee815386 -->

*2 de diciembre de 2026* · [Cambios respecto a la 1.4](https://github.com/sanctus03/Auren_Finance/compare/v1.4...v1.5)

- **Ruedas tipo iPhone** para elegir mes, rango de meses y fechas.
- **Resumen y Movimientos de cualquier periodo**: balance, gastos por categoría y apartado de ahorro e inversión en Resumen.
- Movimientos con el **calendario** y el historial debajo.
- **Inicio** con el logo centrado, evolución del dinero total, cuentas en un bloque y barra de capacidad que cambia de color.
- **IBAN completo** al tocarlo.
- **Ajustes por apartados** con plantillas desplegables.
- **Categorías propias** con galería de iconos.
- Logo nuevo y nombre «Auric finance» al guardar la web en la pantalla de inicio.

---

## 1.4 · Calendario, extractos y análisis

<!-- commit: c339686d4796244028ad69e4c5eeaa327145856a -->

*1 de diciembre de 2026* · [Cambios respecto a la 1.3](https://github.com/sanctus03/Auren_Finance/compare/v1.3...v1.4)

- **Calendario de gastos**.
- **Importar extractos del banco en PDF**.
- **Análisis anual**.
- Cuentas con **IBAN** y **36 colores**; frecuencia de abono de los intereses.
- Bloque «Dinero total» más pequeño y **número de versión** en Ajustes.
- Arreglo: en el iPhone (app de la pantalla de inicio) la barra de pestañas ya no queda cortada por las esquinas ni por la barra de inicio.

---

## 1.3 · Modo oscuro, IRPF y gráficos

<!-- commit: c88eb8cf4ea80f0174cb385f7fd76c68617bad42 -->

*1 de diciembre de 2026* · [Cambios respecto a la 1.2](https://github.com/sanctus03/Auren_Finance/compare/v1.2...v1.3)

- **Modo oscuro** (y diseño claro renovado).
- **IRPF** del ahorro en la previsión de las cuentas.
- **Gráficos interactivos**.
- **Reparto por secciones** (gasto, ahorro, inversión y las tuyas).
- Página de **Configuración**.

---

## 1.2 · Web app e Inicio

<!-- commit: a643b2577051fb1588178c3339f6ae2ca5eb2c27 -->

*1 de diciembre de 2026* · [Cambios respecto a la 1.0](https://github.com/sanctus03/Auren_Finance/compare/v1.0...v1.2)

- **Web app** para instalar en el iPhone desde Safari (pantalla completa y sin conexión).
- Página de **Inicio** con el dinero total y una ficha por cuenta.
- **Cuentas remuneradas** con TAE y pantalla de cada cuenta con su **previsión**.
- **Copia de seguridad**: guardar y recuperar todos los datos.

---

## 1.0 – 1.1 · Primera versión

<!-- commit: 63e9a1c690e315987c633effb68158c53b6cc4b5 -->

*1 de diciembre de 2026* · [Código de esta versión](https://github.com/sanctus03/Auren_Finance/tree/v1.0)

Con el nombre «Cuentas Claras» (las versiones 1.0 y 1.1 comparten código):

- **Cuentas** bancarias con su saldo.
- **Movimientos**: gastos e ingresos con categorías.
- **Plan mensual**: sueldo, ingresos mensuales y gastos fijos.
- **Reparto** personalizable de gasto, ahorro e inversión.
- **Capacidad de gasto** del mes y pantalla de resumen.
- Ajustes, datos guardados en el dispositivo y datos de ejemplo.
- App para iOS, Android y web hecha con Expo y TypeScript, con pruebas automáticas.
