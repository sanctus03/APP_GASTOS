// =============================================================================
// FONDO CON AURA (MANCHAS DE LUZ DETRÁS DEL CRISTAL)
// -----------------------------------------------------------------------------
// El cristal solo "parece cristal" si detrás hay algo de color que se
// transparenta. Este fondo pinta cuatro manchas de luz muy difusas (verde de la
// marca, azul, morado y ámbar) en las esquinas de la pantalla y, desde la
// 1.6.6, una quinta muy suave en el centro (da más vida al cristal).
//   - En la web NO se usa este componente: el aura se pinta una sola vez en el
//     fondo de la página (src/app/_layout.tsx), que es lo más barato posible.
//   - En el móvil se dibuja con SVG detrás de cada pantalla.
// Es estático (no se mueve): no gasta nada mientras usas la app.
// =============================================================================

// Platform distingue la web; StyleSheet da el estilo "ocupa todo"; View es una caja.
import { Platform, StyleSheet, View } from 'react-native';
// Piezas de dibujo vectorial para los degradados redondos.
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

// Tema visual.
import { useTema, type Colores } from '../tema';

// Separa un color "rgba(r, g, b, a)" en color sin transparencia y transparencia (SVG los quiere por separado).
function partirColor(rgba: string): { color: string; opacidad: number } {
  // Números de dentro del paréntesis.
  const numeros = rgba.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
  // Color sin transparencia y su transparencia.
  return { color: `rgb(${numeros[0]}, ${numeros[1]}, ${numeros[2]})`, opacidad: numeros[3] ?? 1 };
}

// Las cinco manchas: color (de la paleta), centro (en %) y radio (en %).
function manchas(c: Colores) {
  // Lista de manchas.
  return [
    { id: 'aura1', ...partirColor(c.aura1), cx: '0%', cy: '0%', r: '70%' }, // Arriba a la izquierda.
    { id: 'aura2', ...partirColor(c.aura2), cx: '100%', cy: '18%', r: '60%' }, // Arriba a la derecha.
    { id: 'aura3', ...partirColor(c.aura3), cx: '100%', cy: '88%', r: '65%' }, // Abajo a la derecha.
    { id: 'aura4', ...partirColor(c.aura4), cx: '0%', cy: '100%', r: '60%' }, // Abajo a la izquierda.
    { id: 'aura5', ...partirColor(c.aura2), cx: '35%', cy: '55%', r: '45%' }, // Centro, muy difusa (igual que en la web desde la 1.6.6).
  ];
}

// Componente del fondo (solo dibuja en el móvil y con cristal).
export function FondoAura() {
  // Colores del modo actual y si hay cristal.
  const { colores, cristal } = useTema();
  // En la web lo pinta la página; con transparencia sólida no hay aura.
  if (Platform.OS === 'web' || !cristal) return null;
  // Dibujo a pantalla completa, por detrás de todo y sin recibir toques.
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Lienzo vectorial que ocupa todo. */}
      <Svg width="100%" height="100%">
        {/* Definición de los degradados redondos. */}
        <Defs>
          {manchas(colores).map((m) => (
            // Degradado del color de la mancha a transparente.
            <RadialGradient key={m.id} id={m.id} cx={m.cx} cy={m.cy} r={m.r} gradientUnits="objectBoundingBox">
              {/* Centro: color con su transparencia. */}
              <Stop offset="0" stopColor={m.color} stopOpacity={m.opacidad} />
              {/* Borde: transparente. */}
              <Stop offset="0.7" stopColor={m.color} stopOpacity={0} />
            </RadialGradient>
          ))}
        </Defs>
        {/* Un rectángulo por mancha, pintado con su degradado. */}
        {manchas(colores).map((m) => (
          <Rect key={m.id} x="0" y="0" width="100%" height="100%" fill={`url(#${m.id})`} />
        ))}
      </Svg>
    </View>
  );
}
