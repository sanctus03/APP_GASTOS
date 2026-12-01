// =============================================================================
// GRÁFICO DE QUESITOS (TARTA)
// -----------------------------------------------------------------------------
// Dibuja un círculo dividido en "quesitos" de colores, cada uno del tamaño
// proporcional a su valor. El centro queda hueco para poner un texto (por
// ejemplo, el total). Al tocar un quesito se selecciona: se separa un poco del
// resto y los demás se apagan. Tocarlo otra vez lo deselecciona.
//
// Cómo se dibuja cada quesito: es un trozo de anillo entre dos ángulos. Con
// senos y cosenos calculamos los puntos de sus bordes y los unimos con arcos.
// =============================================================================

// ReactNode es el tipo de "cualquier cosa que se puede dibujar".
import type { ReactNode } from 'react';
// Componentes básicos de React Native.
import { View, type GestureResponderEvent } from 'react-native';
// Piezas de dibujo vectorial.
import Svg, { Circle, G, Path } from 'react-native-svg';

// Tema visual.
import { crearEstilos, useTema } from '../tema';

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
  children?: ReactNode; // Contenido del centro.
}

// Separación entre quesitos, en grados.
const HUECO_GRADOS = 1.6;
// Cuánto se separa el quesito seleccionado (en píxeles).
const DESPLAZAMIENTO = 7;

// Punto de un círculo a partir del centro, el radio y el ángulo (0° = arriba, sentido del reloj).
function punto(centro: number, radioPunto: number, grados: number) {
  // Pasamos a radianes y restamos 90° para que 0° sea arriba.
  const angulo = ((grados - 90) * Math.PI) / 180;
  // Coordenadas x e y.
  return { x: centro + radioPunto * Math.cos(angulo), y: centro + radioPunto * Math.sin(angulo) };
}

// Trazo SVG de un trozo de anillo entre dos ángulos.
function trazoQuesito(centro: number, exterior: number, interior: number, desde: number, hasta: number): string {
  // ¿El arco es mayor de media vuelta? (SVG necesita saberlo para dibujarlo bien).
  const grande = hasta - desde > 180 ? 1 : 0;
  // Esquinas del trozo.
  const a = punto(centro, exterior, desde); // Borde exterior, inicio.
  const b = punto(centro, exterior, hasta); // Borde exterior, final.
  const c = punto(centro, interior, hasta); // Borde interior, final.
  const d = punto(centro, interior, desde); // Borde interior, inicio.
  // Movemos al inicio, arco exterior, línea al interior, arco interior de vuelta y cerramos.
  return `M ${a.x} ${a.y} A ${exterior} ${exterior} 0 ${grande} 1 ${b.x} ${b.y} L ${c.x} ${c.y} A ${interior} ${interior} 0 ${grande} 0 ${d.x} ${d.y} Z`;
}

// Componente GraficoQuesitos.
export function GraficoQuesitos({ quesitos, seleccionado = null, onSeleccionar, tamano = 200, children }: Props) {
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Centro del gráfico.
  const centro = tamano / 2;
  // Radio exterior (dejamos sitio para que el quesito seleccionado se separe).
  const exterior = centro - DESPLAZAMIENTO - 1;
  // Radio interior (el hueco del centro).
  const interior = exterior * 0.58;
  // Solo los quesitos con valor positivo.
  const validos = quesitos.filter((q) => q.valor > 0);
  // Suma total.
  const total = validos.reduce((suma, q) => suma + q.valor, 0);
  // Separación entre quesitos (solo si hay más de uno).
  const hueco = validos.length > 1 ? HUECO_GRADOS : 0;

  // Ángulos de inicio y fin de cada quesito.
  const trozos = validos.map((q, indice) => {
    // Suma de los quesitos anteriores a este.
    const anteriores = validos.slice(0, indice).reduce((suma, otro) => suma + otro.valor, 0);
    // Ángulo donde empieza.
    const desde = (anteriores / total) * 360;
    // Ángulo donde termina (lo anterior más su propio valor).
    const hasta = ((anteriores + q.valor) / total) * 360;
    // Devolvemos el quesito con sus ángulos.
    return { ...q, desde, hasta };
  });

  // Al tocar: averiguamos qué quesito hay bajo el dedo a partir del ángulo y la distancia al centro.
  function alTocar(evento: GestureResponderEvent) {
    // Si no se puede seleccionar, no hacemos nada.
    if (!onSeleccionar) return;
    // Posición del dedo respecto al centro.
    const dx = evento.nativeEvent.locationX - centro;
    const dy = evento.nativeEvent.locationY - centro;
    // Distancia al centro.
    const distancia = Math.hypot(dx, dy);
    // Si toca el hueco del centro o fuera del círculo, quitamos la selección.
    if (distancia < interior * 0.9 || distancia > exterior + DESPLAZAMIENTO) return onSeleccionar(null);
    // Ángulo del dedo (0° arriba, sentido del reloj).
    const grados = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;
    // Quesito que contiene ese ángulo.
    const tocado = trozos.find((t) => grados >= t.desde && grados < t.hasta);
    // Si se toca el ya seleccionado, se deselecciona; si no, se selecciona el nuevo.
    onSeleccionar(!tocado || tocado.id === seleccionado ? null : tocado.id);
  }

  // Dibujamos el gráfico.
  return (
    <View style={{ width: tamano, height: tamano }}>
      {/* Lienzo SVG. */}
      <Svg width={tamano} height={tamano}>
        {/* Anillo de fondo (se ve si no hay datos). */}
        {trozos.length === 0 ? (
          <Circle cx={centro} cy={centro} r={(exterior + interior) / 2} stroke={colores.borde} strokeWidth={exterior - interior} fill="none" />
        ) : null}
        {/* Un quesito por trozo. */}
        {trozos.map((t) => {
          // ¿Es el seleccionado?
          const activo = t.id === seleccionado;
          // Ángulo central del quesito (hacia donde se separa).
          const medio = punto(0, DESPLAZAMIENTO, (t.desde + t.hasta) / 2);
          // Un círculo completo no se puede dibujar con un solo arco: lo dejamos en 359,99°.
          const hasta = t.hasta - t.desde >= 360 ? t.desde + 359.99 : t.hasta - hueco;
          // Dibujamos el quesito (desplazado si está seleccionado; más transparente si hay otro seleccionado).
          return (
            <G key={t.id} transform={activo ? `translate(${medio.x} ${medio.y})` : undefined}>
              <Path
                d={trazoQuesito(centro, exterior, interior, t.desde, Math.max(t.desde + 0.5, hasta))}
                fill={t.color}
                opacity={seleccionado && !activo ? 0.3 : 1}
              />
            </G>
          );
        })}
      </Svg>
      {/* Contenido del centro (no recibe toques). */}
      <View pointerEvents="none" style={estilos.centro}>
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
