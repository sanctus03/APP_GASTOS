// =============================================================================
// GRÁFICO DE QUESITOS (TARTA) CON EFECTO 3D
// -----------------------------------------------------------------------------
// Dibuja un anillo dividido en "quesitos" de colores, cada uno del tamaño
// proporcional a su valor. El centro queda hueco para poner un texto (por
// ejemplo, el total).
//
// Al tocar un quesito, la tarta se inclina hacia atrás con una animación y se
// ve en 3D: aparece su grosor, el quesito elegido se levanta y se separa del
// resto, y los demás se apagan un poco. Al tocarlo otra vez (o fuera de la
// tarta), vuelve a quedar plana.
//
// Los cálculos de la perspectiva están en geometria3d.ts. Si el móvil tiene
// activado "Reducir movimiento", el cambio es inmediato, sin animación.
// =============================================================================

// Hooks y tipos de React.
import { useEffect, useRef, useState, type ReactNode } from 'react';
// Componentes básicos de React Native y la preferencia de "Reducir movimiento".
import { AccessibilityInfo, View, type GestureResponderEvent } from 'react-native';
// Piezas de dibujo vectorial.
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

// Tema visual.
import { crearEstilos, useTema } from '../tema';
// Cálculos de la perspectiva.
import {
  caraCorte,
  caraCorteVisible,
  caraSuperior,
  desplazamiento,
  pared,
  puntoEnTarta,
  sombrear,
  suavizar,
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
  tamano?: number; // Ancho y alto en píxeles (200 por defecto).
  proporcionHueco?: number; // Tamaño del hueco respecto al radio (0,58 por defecto).
  children?: ReactNode; // Contenido del centro.
}

// Separación entre quesitos, en grados.
const HUECO_GRADOS = 1.6;
// Cuánto se separa el quesito elegido hacia fuera (píxeles).
const SEPARACION = 9;
// Aplastamiento vertical con la tarta inclinada (1 = plana; cuanto menos, más inclinada).
const K_INCLINADA = 0.62;
// Grosor de la tarta en 3D (píxeles).
const GROSOR = 12;
// Cuánto sube el quesito elegido (píxeles).
const ELEVACION = 14;
// Duración de la animación (milisegundos).
const DURACION = 380;

// ¿Tiene el móvil activado "Reducir movimiento"? Se consulta una vez y se escucha si cambia.
let reducirMovimiento = false;
// Consulta inicial (si falla, animamos con normalidad).
AccessibilityInfo.isReduceMotionEnabled()
  .then((valor) => (reducirMovimiento = valor))
  .catch(() => undefined);
// Cambios posteriores.
AccessibilityInfo.addEventListener('reduceMotionChanged', (valor) => (reducirMovimiento = valor));

// Hook: un número que va de su valor actual a "objetivo" con una animación suave (0 = plano, 1 = 3D).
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
    const duracion = reducirMovimiento ? 0 : DURACION;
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
export function GraficoQuesitos({ quesitos, seleccionado = null, onSeleccionar, tamano = 200, proporcionHueco = 0.58, children }: Props) {
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Último quesito elegido: se recuerda mientras la tarta vuelve a quedar plana (para bajarlo con suavidad).
  const [ultimo, setUltimo] = useState(seleccionado);
  // Si se elige uno nuevo, lo recordamos (patrón de React para "estado derivado de las propiedades").
  if (seleccionado !== null && seleccionado !== ultimo) setUltimo(seleccionado);
  // Progreso de la animación: 1 con un quesito elegido (3D), 0 sin ninguno (plano).
  const p = useProgreso(seleccionado !== null ? 1 : 0);
  // Quesito que está (o estaba) levantado.
  const elevado = seleccionado ?? (p > 0 ? ultimo : null);

  // Centro del gráfico.
  const centro = tamano / 2;
  // Radio exterior (dejamos sitio para que el quesito elegido se separe).
  const exterior = centro - SEPARACION - 2;
  // Radio interior (el hueco del centro).
  const interior = exterior * proporcionHueco;
  // Valores de la perspectiva según el progreso.
  const grosor = GROSOR * p; // Grosor visible.
  const elevacion = ELEVACION * p; // Altura del quesito elegido.
  const separacion = SEPARACION * p; // Separación del quesito elegido.
  // Vista: centrada en el cuadro (la base baja la mitad del grosor para que todo quede centrado).
  const vista: Vista3D = { cx: centro, cy: centro + grosor / 2, k: 1 - (1 - K_INCLINADA) * p };

  // Solo los quesitos con valor positivo.
  const validos = quesitos.filter((q) => q.valor > 0);
  // Suma total.
  const total = validos.reduce((suma, q) => suma + q.valor, 0);
  // Separación entre quesitos (solo si hay más de uno).
  const hueco = validos.length > 1 ? HUECO_GRADOS : 0;

  // Ángulos de inicio y fin de cada quesito (y hasta dónde se dibuja, restando el hueco).
  const trozos = validos.map((q, indice) => {
    // Suma de los quesitos anteriores a este.
    const anteriores = validos.slice(0, indice).reduce((suma, otro) => suma + otro.valor, 0);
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

  // Dibuja las paredes (de fuera y del hueco) de un quesito, con su cara de arriba a la altura "arriba".
  function paredes(q: (typeof trozos)[number], v: Vista3D, arriba: number) {
    // Lista de trazos.
    return [
      // Pared del hueco (la de atrás), más oscura porque está "dentro".
      ...tramosParedInterior(q.desde, q.fin).map(([a, b]) => (
        <Path key={`i${a}`} d={pared(v, interior, a, b, arriba, grosor)} fill={sombrear(q.color, 0.42)} />
      )),
      // Pared de fuera (la de delante).
      ...tramosParedExterior(q.desde, q.fin).map(([a, b]) => (
        <Path key={`e${a}`} d={pared(v, exterior, a, b, arriba, grosor)} fill={sombrear(q.color, 0.26)} />
      )),
    ];
  }

  // Al tocar: averiguamos qué quesito hay bajo el dedo deshaciendo la perspectiva.
  function alTocar(evento: GestureResponderEvent) {
    // Si no se puede seleccionar, no hacemos nada.
    if (!onSeleccionar) return;
    // Posición del dedo dentro del gráfico.
    const { locationX: x, locationY: y } = evento.nativeEvent;
    // ¿Ha tocado el quesito levantado? (está desplazado y más alto que el resto).
    if (levantado) {
      // Ángulo y distancia respecto a su cara de arriba.
      const sobre = puntoEnTarta(vistaLevantado, x, y, grosor + elevacion);
      // Si cae dentro de su trozo de anillo, se deselecciona.
      if (sobre.distancia >= interior && sobre.distancia <= exterior && sobre.grados >= levantado.desde && sobre.grados < levantado.hasta) {
        return onSeleccionar(null);
      }
    }
    // Ángulo y distancia respecto a la cara de arriba del resto.
    const { grados, distancia } = puntoEnTarta(vista, x, y, grosor);
    // Si toca el hueco del centro o fuera de la tarta, quitamos la selección.
    if (distancia < interior * 0.9 || distancia > exterior + SEPARACION) return onSeleccionar(null);
    // Quesito que contiene ese ángulo.
    const tocado = trozos.find((q) => grados >= q.desde && grados < q.hasta);
    // Si se toca el ya seleccionado, se deselecciona; si no, se selecciona el nuevo.
    onSeleccionar(!tocado || tocado.id === seleccionado ? null : tocado.id);
  }

  // Dibujamos el gráfico.
  return (
    <View style={{ width: tamano, height: tamano }}>
      {/* Lienzo SVG. */}
      <Svg width={tamano} height={tamano}>
        {/* Sombra suave bajo el anillo (solo en 3D): una elipse con borde ancho, sin tapar el hueco del centro. */}
        {p > 0.02 && trozos.length > 0 ? (
          <Ellipse
            cx={centro} // Centro horizontal.
            cy={vista.cy + 6 * p} // Un poco por debajo de la base.
            rx={(exterior + interior) / 2} // Radio medio del anillo.
            ry={((exterior + interior) / 2) * vista.k} // Aplastado como la tarta.
            stroke="#000000" // Sombra negra...
            strokeOpacity={0.13 * p} // ...muy suave.
            strokeWidth={(exterior - interior) * (0.6 + 0.4 * vista.k)} // Ancho del anillo (algo menos al inclinarse).
            fill="none" // Sin relleno: el hueco queda limpio.
          />
        ) : null}
        {/* Anillo de fondo (se ve si no hay datos). */}
        {trozos.length === 0 ? (
          <Circle cx={centro} cy={centro} r={(exterior + interior) / 2} stroke={colores.borde} strokeWidth={exterior - interior} fill="none" />
        ) : null}
        {/* El resto de quesitos: primero todas las paredes y después las caras de arriba (así nada tapa lo que no debe). */}
        <G opacity={opacidadResto}>
          {grosor > 0.3 ? resto.map((q) => <G key={`p${q.id}`}>{paredes(q, vista, grosor)}</G>) : null}
          {resto.map((q) => (
            <Path key={q.id} d={caraSuperior(vista, exterior, interior, q.desde, q.fin, grosor)} fill={q.color} />
          ))}
        </G>
        {/* El quesito levantado, el último para que quede por encima de todo. */}
        {levantado ? (
          <G>
            {/* Paredes y caras de corte (solo con grosor). */}
            {grosor > 0.3 ? (
              <>
                {paredes(levantado, vistaLevantado, grosor + elevacion)}
                {/* Cara de corte del principio (si mira hacia nosotros). */}
                {caraCorteVisible(levantado.desde, true) ? (
                  <Path d={caraCorte(vistaLevantado, exterior, interior, levantado.desde, grosor + elevacion, grosor)} fill={sombrear(levantado.color, 0.34)} />
                ) : null}
                {/* Cara de corte del final (si mira hacia nosotros). */}
                {caraCorteVisible(levantado.fin, false) ? (
                  <Path d={caraCorte(vistaLevantado, exterior, interior, levantado.fin, grosor + elevacion, grosor)} fill={sombrear(levantado.color, 0.34)} />
                ) : null}
              </>
            ) : null}
            {/* Cara de arriba, un poco más clara para que "brille". */}
            <Path
              d={caraSuperior(vistaLevantado, exterior, interior, levantado.desde, levantado.fin, grosor + elevacion)}
              fill={sombrear(levantado.color, -0.1 * p)}
            />
          </G>
        ) : null}
      </Svg>
      {/* Contenido del centro (no recibe toques), subido con la tarta para que quede en el hueco. */}
      <View pointerEvents="none" style={[estilos.centro, { transform: [{ translateY: -grosor / 2 }] }]}>
        {children}
      </View>
      {/* Capa transparente para los toques. */}
      <View style={estilos.capa} onStartShouldSetResponder={() => !!onSeleccionar} onResponderRelease={alTocar} />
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
