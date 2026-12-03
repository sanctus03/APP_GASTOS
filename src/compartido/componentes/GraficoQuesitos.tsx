// =============================================================================
// GRÁFICO DE QUESITOS (TARTA) EN 3D
// -----------------------------------------------------------------------------
// Dibuja un anillo dividido en "quesitos" de colores, cada uno del tamaño
// proporcional a su valor. El centro queda hueco para poner un texto (por
// ejemplo, el total).
//
// Desde la 1.6.6 la tarta está SIEMPRE en 3D, como una pieza de cristal de
// colores vista en perspectiva:
//   - inclinada hacia atrás y con grosor (se ven sus paredes),
//   - con la luz llegando desde arriba a la izquierda: un brillo sobre la cara
//     de arriba, las paredes más oscuras en los lados (parecen curvas) y un
//     reflejo fino en el borde de atrás,
//   - con un filo de luz en el canto de cada quesito (aspecto de cristal) y,
//     desde la 1.6.7, los bordes de cada cara redondeados como una burbuja,
//   - y una sombra suave debajo.
// Al tocar un quesito, la tarta se inclina un poco más con una animación: ese
// quesito se levanta y se separa del resto, y los demás se apagan un poco. Al
// tocarlo otra vez (o fuera de la tarta), vuelve a su postura.
//
// Los cálculos de la perspectiva están en geometria3d.ts. Con "Reducir
// movimiento" (del móvil o de Ajustes → Efectos) el cambio es inmediato.
// =============================================================================

// Hooks y tipos de React.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
// Componentes básicos de React Native.
import { View, type GestureResponderEvent } from 'react-native';
// Piezas de dibujo vectorial.
import Svg, { ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

// Tema visual.
import { crearEstilos, useTema } from '../tema';
// ¿Hay que reducir el movimiento? (preferencia de la app + ajuste del móvil).
import { movimientoReducidoAhora } from '../efectos/efectos';
// Cálculos de la perspectiva.
import {
  caraCorte,
  caraCorteVisible,
  caraSuperior,
  desplazamiento,
  medidasTarta,
  pared,
  proyectar,
  puntoEnTarta,
  sombrear,
  suavizar,
  TARTA,
  tramosParedExterior,
  tramosParedInterior,
  type Vista3D,
} from './geometria3d';

// Un quesito del gráfico.
export interface Quesito {
  id: string; // Identificador (para saber cuál se ha tocado).
  valor: number; // Tamaño relativo (los valores 0 o negativos no se dibujan).
  color: string; // Color del quesito.
}

// Propiedades del gráfico.
interface Props {
  quesitos: Quesito[]; // Trozos a dibujar.
  seleccionado?: string | null; // Id del quesito seleccionado (o null).
  onSeleccionar?: (id: string | null) => void; // Se ejecuta al tocar un quesito (null = ninguno).
  tamano?: number; // Ancho en píxeles (200 por defecto); el alto sale de la perspectiva.
  proporcionHueco?: number; // Tamaño del hueco respecto al radio (0,62 por defecto).
  children?: ReactNode; // Contenido del centro.
}

// Separación entre quesitos, en grados.
const HUECO_GRADOS = 1.6;
// Duración de la animación (milisegundos).
const DURACION = 380;

// Hook: un número que va de su valor actual a "objetivo" con una animación suave (0 = reposo, 1 = quesito elegido).
function useProgreso(objetivo: number): number {
  // Valor que se dibuja.
  const [valor, setValor] = useState(objetivo);
  // Valor actual, para que cada animación empiece desde donde se quedó la anterior.
  const actual = useRef(objetivo);
  // Cada vez que cambia el objetivo, animamos hacia él.
  useEffect(() => {
    // Punto de partida.
    const desde = actual.current;
    // Si ya estamos ahí, nada que hacer.
    if (desde === objetivo) return;
    // Momento en que empieza.
    const inicio = Date.now();
    // Duración (0 si hay que reducir el movimiento).
    const duracion = movimientoReducidoAhora() ? 0 : DURACION;
    // Número del fotograma pedido (para cancelarlo).
    let fotograma = 0;
    // Un paso de la animación.
    const paso = () => {
      // Parte del recorrido hecha (de 0 a 1).
      const t = duracion === 0 ? 1 : Math.min(1, (Date.now() - inicio) / duracion);
      // Valor intermedio con la curva suave.
      const nuevo = desde + (objetivo - desde) * suavizar(t);
      // Lo guardamos y lo dibujamos.
      actual.current = nuevo;
      setValor(nuevo);
      // Si no hemos llegado, pedimos otro fotograma.
      if (t < 1) fotograma = requestAnimationFrame(paso);
    };
    // Primer fotograma.
    fotograma = requestAnimationFrame(paso);
    // Si cambia el objetivo a mitad o desaparece el gráfico, paramos esta animación.
    return () => cancelAnimationFrame(fotograma);
  }, [objetivo]);
  // Valor actual.
  return valor;
}

// Componente GraficoQuesitos.
export function GraficoQuesitos({ quesitos, seleccionado = null, onSeleccionar, tamano = 200, proporcionHueco = 0.62, children }: Props) {
  // Colores del modo actual y si es oscuro (los brillos son más suaves en oscuro).
  const { colores, oscuro } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Nombre único para los degradados de este gráfico (sin los signos que añade React, que no valen en SVG).
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  // Último quesito elegido: se recuerda mientras la tarta vuelve a su postura (para bajarlo con suavidad).
  const [ultimo, setUltimo] = useState(seleccionado);
  // Si se elige uno nuevo, lo recordamos (patrón de React para "estado derivado de las propiedades").
  if (seleccionado !== null && seleccionado !== ultimo) setUltimo(seleccionado);
  // Progreso de la animación: 1 con un quesito elegido, 0 sin ninguno (reposo, ya en 3D).
  const p = useProgreso(seleccionado !== null ? 1 : 0);
  // Quesito que está (o estaba) levantado.
  const elevado = seleccionado ?? (p > 0 ? ultimo : null);

  // Medidas: radio de fuera, grosor, alto del dibujo y centro de la base.
  const { exterior, grosor, alto, cy } = medidasTarta(tamano);
  // Centro horizontal.
  const cx = tamano / 2;
  // Radio interior (el hueco del centro).
  const interior = exterior * proporcionHueco;
  // Valores que cambian al elegir un quesito.
  const elevacion = TARTA.elevacion * p; // Altura del quesito elegido.
  const separacion = TARTA.separacion * p; // Separación del quesito elegido.
  // Vista: inclinada en reposo y un poco más con un quesito elegido.
  const vista: Vista3D = { cx, cy, k: TARTA.kReposo - (TARTA.kReposo - TARTA.kElegido) * p };
  // Altura de la cara de arriba (la del grosor).
  const arriba = grosor;

  // Solo los quesitos con valor positivo.
  const validos = quesitos.filter((q) => q.valor > 0);
  // Sin datos: un anillo gris de cristal (apagado y sin poder tocarlo).
  const vacio = validos.length === 0;
  // Lo que se dibuja: los quesitos o, si no hay, un anillo entero gris.
  const dibujados = vacio ? [{ id: 'vacio', valor: 1, color: colores.textoSecundario }] : validos;
  // Suma total.
  const total = dibujados.reduce((suma, q) => suma + q.valor, 0);
  // Separación entre quesitos (solo si hay más de uno).
  const hueco = dibujados.length > 1 ? HUECO_GRADOS : 0;

  // Ángulos de inicio y fin de cada quesito (y hasta dónde se dibuja, restando el hueco).
  const trozos = dibujados.map((q, indice) => {
    // Suma de los quesitos anteriores a este.
    const anteriores = dibujados.slice(0, indice).reduce((suma, otro) => suma + otro.valor, 0);
    // Ángulo donde empieza.
    const desde = (anteriores / total) * 360;
    // Ángulo donde termina (lo anterior más su propio valor).
    const hasta = ((anteriores + q.valor) / total) * 360;
    // Un círculo completo no se puede dibujar con un solo arco: lo dejamos en 359,99°.
    const fin = hasta - desde >= 360 ? desde + 359.99 : Math.max(desde + 0.5, hasta - hueco);
    // Devolvemos el quesito con sus ángulos.
    return { ...q, desde, hasta, fin, medio: (desde + hasta) / 2 };
  });
  // El quesito levantado y los demás.
  const levantado = trozos.find((q) => q.id === elevado) ?? null;
  const resto = trozos.filter((q) => q !== levantado);
  // Opacidad de los demás cuando hay uno elegido (se apagan poco a poco).
  const opacidadResto = levantado ? 1 - 0.5 * p : 1;
  // Vista del quesito levantado: separado hacia fuera en su dirección.
  const mover = levantado ? desplazamiento(vista, levantado.medio, separacion) : { x: 0, y: 0 };
  const vistaLevantado: Vista3D = { ...vista, cx: vista.cx + mover.x, cy: vista.cy + mover.y };
  // Cuánto se mete en el hueco el quesito levantado si está delante (sube más de lo que se separa hacia nosotros).
  const delante = levantado ? Math.max(0, -Math.cos((levantado.medio * Math.PI) / 180)) : 0; // 1 justo delante, 0 a los lados o detrás.
  const intrusion = Math.max(0, elevacion - mover.y) * delante; // Píxeles que tapa del hueco por abajo (sube "elevacion" y baja lo que se acerca).

  // Luz de la cara de arriba: centro del brillo arriba a la izquierda de la tarta.
  const luzX = cx - exterior * 0.45;
  const luzY = cy - arriba - exterior * vista.k * 0.75;
  // Intensidades de los brillos (más suaves en modo oscuro).
  const brilloCara = oscuro ? 0.26 : 0.42; // Brillo de la cara de arriba.
  const filo = oscuro ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.6)'; // Filo de luz del canto.
  const reflejo = oscuro ? 'rgba(255, 255, 255, 0.35)' : 'rgba(255, 255, 255, 0.85)'; // Reflejo del borde de atrás.
  // Reflejo fino en el borde de atrás de la cara de arriba (de 300° a 50°, pasando por arriba).
  const inicioReflejo = proyectar(vista, exterior - 1.5, 300, arriba);
  const finReflejo = proyectar(vista, exterior - 1.5, 410, arriba);
  // Trazo del reflejo: un arco de la elipse.
  const trazoReflejo = `M ${inicioReflejo.x} ${inicioReflejo.y} A ${exterior - 1.5} ${(exterior - 1.5) * vista.k} 0 0 1 ${finReflejo.x} ${finReflejo.y}`;

  // Dibuja las paredes (de fuera y del hueco) de un quesito, con su cara de arriba a la altura "tope".
  function paredes(q: (typeof trozos)[number], v: Vista3D, tope: number) {
    // Lista de trazos.
    return [
      // Pared del hueco (la de atrás), más oscura porque está "dentro".
      ...tramosParedInterior(q.desde, q.fin).map(([a, b]) => (
        <Path key={`i${a}`} d={pared(v, interior, a, b, tope, grosor)} fill={sombrear(q.color, 0.45)} />
      )),
      // Pared de fuera (la de delante): su color algo oscurecido y, encima, la luz de cilindro.
      ...tramosParedExterior(q.desde, q.fin).flatMap(([a, b]) => [
        <Path key={`e${a}`} d={pared(v, exterior, a, b, tope, grosor)} fill={sombrear(q.color, 0.22)} />,
        <Path key={`el${a}`} d={pared(v, exterior, a, b, tope, grosor)} fill={`url(#pared${id})`} />,
      ]),
    ];
  }

  // Cara de arriba de un quesito: su color, el brillo de la luz y el filo del canto.
  function cara(q: (typeof trozos)[number], v: Vista3D, tope: number, aclarar = 0) {
    // Trazo de la cara.
    const d = caraSuperior(v, exterior, interior, q.desde, q.fin, tope);
    // Número del quesito (para dar un nombre único a su recorte).
    const indice = trozos.indexOf(q);
    // Color y, encima, la luz con el filo.
    return (
      <G key={`c${q.id}`}>
        {/* Color del quesito (un poco más claro si está levantado). */}
        <Path d={d} fill={aclarar ? sombrear(q.color, -aclarar) : q.color} />
        {/* Brillo de la luz y filo de cristal en el canto. */}
        <Path d={d} fill={`url(#luz${id})`} stroke={filo} strokeWidth={0.8} strokeLinejoin="round" />
        {/* Bordes redondeados (1.6.7): una franja por dentro de todos los bordes, clara en los de atrás y
            oscura en los de delante, recortada a la cara; así cada quesito parece una burbuja de cristal. */}
        <ClipPath id={`recorte${id}${indice}`}>
          <Path d={d} />
        </ClipPath>
        <G clipPath={`url(#recorte${id}${indice})`}>
          {/* Cinco franjas de distinto ancho, una encima de otra: juntas se ven más fuertes en el borde y se funden hacia dentro (curva suave). */}
          {[14, 10, 7, 4, 2].map((ancho) => (
            <Path key={`b${ancho}`} d={d} fill="none" stroke={`url(#bisel${id})`} strokeOpacity={0.3} strokeWidth={ancho} strokeLinejoin="round" />
          ))}
        </G>
      </G>
    );
  }

  // Al tocar: averiguamos qué quesito hay bajo el dedo deshaciendo la perspectiva.
  function alTocar(evento: GestureResponderEvent) {
    // Si no se puede seleccionar (o no hay datos), no hacemos nada.
    if (!onSeleccionar || vacio) return;
    // Posición del dedo dentro del gráfico.
    const { locationX: x, locationY: y } = evento.nativeEvent;
    // ¿Ha tocado el quesito levantado? (está desplazado y más alto que el resto).
    if (levantado) {
      // Ángulo y distancia respecto a su cara de arriba.
      const sobre = puntoEnTarta(vistaLevantado, x, y, arriba + elevacion);
      // Si cae dentro de su trozo de anillo, se deselecciona.
      if (sobre.distancia >= interior && sobre.distancia <= exterior && sobre.grados >= levantado.desde && sobre.grados < levantado.hasta) {
        return onSeleccionar(null);
      }
    }
    // Ángulo y distancia respecto a la cara de arriba del resto.
    const { grados, distancia } = puntoEnTarta(vista, x, y, arriba);
    // Si toca el hueco del centro o fuera de la tarta (contando su pared), quitamos la selección.
    if (distancia < interior * 0.9 || distancia > exterior + TARTA.separacion + grosor) return onSeleccionar(null);
    // Quesito que contiene ese ángulo.
    const tocado = trozos.find((q) => grados >= q.desde && grados < q.hasta);
    // Si se toca el ya seleccionado, se deselecciona; si no, se selecciona el nuevo.
    onSeleccionar(!tocado || tocado.id === seleccionado ? null : tocado.id);
  }

  // Radio medio y ancho del anillo (para la sombra).
  const radioMedio = (exterior + interior) / 2;
  const anchoAnillo = exterior - interior;

  // Dibujamos el gráfico.
  return (
    <View style={{ width: tamano, height: alto }}>
      {/* Lienzo SVG. */}
      <Svg width={tamano} height={alto}>
        {/* Degradados de la luz. */}
        <Defs>
          {/* Luz de la cara de arriba: brillo arriba a la izquierda que se apaga hacia abajo a la derecha. */}
          <RadialGradient id={`luz${id}`} cx={luzX} cy={luzY} r={exterior * 1.7} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={brilloCara} />
            <Stop offset="0.42" stopColor="#FFFFFF" stopOpacity={0} />
            <Stop offset="1" stopColor="#000000" stopOpacity={0.16} />
          </RadialGradient>
          {/* Bordes redondeados de las caras de arriba: claro arriba (la curva mira a la luz) y oscuro abajo (se curva hacia la pared). */}
          <LinearGradient id={`bisel${id}`} x1={0} y1={cy - arriba - exterior * vista.k - elevacion} x2={0} y2={cy - arriba + exterior * vista.k + 4} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={oscuro ? 0.3 : 0.55} />
            <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={oscuro ? 0.08 : 0.16} />
            <Stop offset="1" stopColor="#000000" stopOpacity={oscuro ? 0.3 : 0.2} />
          </LinearGradient>
          {/* Luz de la pared de fuera: oscura en los lados (se curva) y con un brillo vertical a la izquierda. */}
          <LinearGradient id={`pared${id}`} x1={cx - exterior} y1={0} x2={cx + exterior} y2={0} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#000000" stopOpacity={0.4} />
            <Stop offset="0.2" stopColor="#000000" stopOpacity={0.08} />
            <Stop offset="0.38" stopColor="#FFFFFF" stopOpacity={oscuro ? 0.1 : 0.22} />
            <Stop offset="0.6" stopColor="#000000" stopOpacity={0.04} />
            <Stop offset="1" stopColor="#000000" stopOpacity={0.42} />
          </LinearGradient>
        </Defs>
        {/* Sombra suave bajo la tarta: dos elipses con borde ancho (una amplia y otra más pegada), sin tapar el hueco. */}
        {[
          { y: 9, ancho: 1.25, opacidad: 0.06 }, // Amplia y difusa.
          { y: 4, ancho: 0.95, opacidad: 0.1 }, // Pegada.
        ].map((s) => (
          <Ellipse
            key={`s${s.y}`}
            cx={cx} // Centro horizontal.
            cy={cy + s.y} // Un poco por debajo de la base.
            rx={radioMedio} // Radio medio del anillo.
            ry={radioMedio * vista.k} // Aplastado como la tarta.
            stroke="#000000" // Sombra negra...
            strokeOpacity={vacio ? s.opacidad / 2 : s.opacidad} // ...muy suave.
            strokeWidth={anchoAnillo * s.ancho} // Ancho del anillo.
            fill="none" // Sin relleno: el hueco queda limpio.
          />
        ))}
        {/* El resto de quesitos: primero todas las paredes y después las caras de arriba (así nada tapa lo que no debe). */}
        <G opacity={vacio ? 0.28 : opacidadResto}>
          {resto.map((q) => (
            <G key={`p${q.id}`}>{paredes(q, vista, arriba)}</G>
          ))}
          {resto.map((q) => cara(q, vista, arriba))}
          {/* Reflejo fino en el borde de atrás (la luz pegando en el canto); se apaga al levantar un quesito. */}
          <Path d={trazoReflejo} stroke={reflejo} strokeOpacity={1 - p} strokeWidth={1.4} strokeLinecap="round" fill="none" />
        </G>
        {/* El quesito levantado, el último para que quede por encima de todo. */}
        {levantado ? (
          <G>
            {/* Paredes. */}
            {paredes(levantado, vistaLevantado, arriba + elevacion)}
            {/* Cara de corte del principio (si mira hacia nosotros). */}
            {caraCorteVisible(levantado.desde, true) ? (
              <Path d={caraCorte(vistaLevantado, exterior, interior, levantado.desde, arriba + elevacion, grosor)} fill={sombrear(levantado.color, 0.34)} />
            ) : null}
            {/* Cara de corte del final (si mira hacia nosotros). */}
            {caraCorteVisible(levantado.fin, false) ? (
              <Path d={caraCorte(vistaLevantado, exterior, interior, levantado.fin, arriba + elevacion, grosor)} fill={sombrear(levantado.color, 0.34)} />
            ) : null}
            {/* Cara de arriba, un poco más clara para que "brille". */}
            {cara(levantado, vistaLevantado, arriba + elevacion, 0.1 * p)}
          </G>
        ) : null}
      </Svg>
      {/* Contenido del centro (no recibe toques), en la parte del hueco que se ve (la pared de atrás tapa su parte de arriba). */}
      <View pointerEvents="none" style={[estilos.centro, { transform: [{ translateY: cy - arriba / 2 - intrusion / 2 - alto / 2 }] }]}>
        {children}
      </View>
      {/* Capa transparente para los toques. */}
      <View style={estilos.capa} onStartShouldSetResponder={() => !!onSeleccionar && !vacio} onResponderRelease={alTocar} />
    </View>
  );
}

// Estilos del componente.
const useEstilos = crearEstilos(() => ({
  // Capa que ocupa todo el cuadro y centra su contenido.
  centro: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  // Capa transparente para los toques.
  capa: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
}));
