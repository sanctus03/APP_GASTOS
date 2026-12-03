// =============================================================================
// INCLINACIÓN 3D AL TOCAR
// -----------------------------------------------------------------------------
// Hace que una tarjeta se incline hacia donde la tocas, como una lámina de
// cristal que se hunde bajo el dedo, con un brillo que aparece en ese punto.
// Al soltar vuelve a su sitio. Se usa en el bloque del "Dinero total" y, desde
// la 1.6.6, en todas las tarjetas que se pueden tocar (con menos inclinación).
//
// Devuelve:
//   - ref: hay que ponerla en la tarjeta (para medir dónde está).
//   - alPulsar / alSoltar: para onPressIn y onPressOut del Pressable.
//   - transformacion: la inclinación a aplicar en "transform".
//   - brillo: posición del brillo (en %) o null si no se está tocando.
// En la web, el giro se suaviza con una transición CSS (sin JavaScript). Con
// "Reducir movimiento" no se inclina (solo se hunde un poco).
// =============================================================================

// useRef guarda la referencia a la tarjeta; useState guarda la inclinación actual.
import { useRef, useState } from 'react';
// Tipos de React Native para el evento de toque y la vista medible.
import type { GestureResponderEvent, HostInstance } from 'react-native';

// ¿Hay que reducir el movimiento?
import { useMovimientoReducido } from './efectos';

// Inclinación máxima por defecto en grados (en cada eje).
const GRADOS = 7;

// Estado de la inclinación: x e y van de -1 a 1 (centro = 0); null = sin tocar.
type Inclinacion = { x: number; y: number } | null;

// Hook de inclinación. "grados" es la inclinación máxima (7 en el dinero total; menos en las tarjetas normales).
export function useInclinacion3D(grados: number = GRADOS) {
  // Referencia a la tarjeta.
  const ref = useRef<HostInstance>(null);
  // Inclinación actual.
  const [inclinacion, setInclinacion] = useState<Inclinacion>(null);
  // ¿Sin animaciones?
  const reducido = useMovimientoReducido();

  // Al tocar: medimos la tarjeta y calculamos hacia dónde inclinarla.
  function alPulsar(evento: GestureResponderEvent) {
    // Posición del dedo en la pantalla.
    const { pageX, pageY } = evento.nativeEvent;
    // Medimos la tarjeta en la pantalla (posición y tamaño).
    ref.current?.measure((_x, _y, ancho, alto, izquierda, arriba) => {
      // Si no se pudo medir, no hacemos nada.
      if (!ancho || !alto) return;
      // Punto tocado entre -1 y 1 en cada eje (0 = centro).
      const x = Math.max(-1, Math.min(1, ((pageX - izquierda) / ancho) * 2 - 1));
      // Lo mismo en vertical.
      const y = Math.max(-1, Math.min(1, ((pageY - arriba) / alto) * 2 - 1));
      // Guardamos la inclinación.
      setInclinacion({ x, y });
    });
  }

  // Al soltar: vuelve a su sitio.
  function alSoltar() {
    // Sin inclinación.
    setInclinacion(null);
  }

  // Transformación: perspectiva, giro hacia el dedo y un pequeño hundimiento.
  const transformacion =
    inclinacion && !reducido
      ? [
          { perspective: 900 }, // Profundidad.
          { rotateX: `${(-inclinacion.y * grados).toFixed(2)}deg` }, // Tocar abajo inclina el borde de abajo hacia dentro.
          { rotateY: `${(inclinacion.x * grados).toFixed(2)}deg` }, // Tocar a la derecha inclina el borde derecho hacia dentro.
          { scale: 0.985 }, // Se hunde un poco.
        ]
      : inclinacion
        ? [{ scale: 0.985 }] // Con movimiento reducido: solo se hunde.
        : [{ perspective: 900 }, { rotateX: '0deg' }, { rotateY: '0deg' }, { scale: 1 }]; // En reposo.

  // Posición del brillo en porcentaje (para un degradado redondo) o null.
  const brillo = inclinacion ? { x: Math.round((inclinacion.x + 1) * 50), y: Math.round((inclinacion.y + 1) * 50) } : null;

  // Devolvemos lo necesario.
  return { ref, alPulsar, alSoltar, transformacion, brillo };
}
