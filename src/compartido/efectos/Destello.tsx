// =============================================================================
// DESTELLO DE CRISTAL (1.6.8)
// -----------------------------------------------------------------------------
// Una franja de luz que cruza una pieza de cristal UNA vez al aparecer, de
// izquierda a derecha, como el reflejo que recorre un cristal al moverlo. Da
// vida a las tarjetas sin distraer: pasa una vez y desaparece.
//
// Rendimiento:
//   - Solo en la web: es una animación CSS de "transform" que hace la tarjeta
//     gráfica, sin JavaScript mientras dura.
//   - Al terminar, el destello se quita de la página (no deja capas ni se
//     repite al volver a una pestaña congelada).
//   - En el móvil y con "Reducir movimiento" (del móvil o de Ajustes) no se
//     dibuja nada.
// =============================================================================

// useEffect programa el final; useState recuerda si ya terminó.
import { useEffect, useState } from 'react';
// Platform distingue la web; StyleSheet crea estilos; View es una caja.
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

// Saber si hay que reducir el movimiento.
import { useMovimientoReducido } from './efectos';

// Duración del cruce en milisegundos.
const DURACION = 1100;

// Propiedades.
interface Props {
  esquinas: number; // Radio de las esquinas de la pieza (el destello no se sale de ella).
  retraso?: number; // Milisegundos de espera antes de cruzar (para que la pieza ya esté a la vista).
}

// Componente Destello: se pone como último hijo de una pieza con "position: relative" (lo normal).
export function Destello({ esquinas, retraso = 420 }: Props) {
  // ¿Hay que reducir el movimiento?
  const reducido = useMovimientoReducido();
  // ¿Ya cruzó? (entonces no se dibuja nada).
  const [terminado, setTerminado] = useState(false);
  // Al aparecer, programamos su final (cuando la franja ya ha salido por la derecha).
  useEffect(() => {
    // Sin animación (móvil o movimiento reducido) no hay nada que programar.
    if (Platform.OS !== 'web' || reducido) return;
    // Quitamos el destello al acabar.
    const temporizador = setTimeout(() => setTerminado(true), retraso + DURACION + 60);
    // Si la pieza desaparece antes, cancelamos el temporizador.
    return () => clearTimeout(temporizador);
  }, [reducido, retraso]);
  // Nada que dibujar fuera de la web, con movimiento reducido o al terminar.
  if (Platform.OS !== 'web' || reducido || terminado) return null;
  // Marco con la forma de la pieza (recorta la franja) y la franja que cruza.
  return (
    <View pointerEvents="none" style={[estilos.marco, { borderRadius: esquinas }]}>
      {/* Franja de luz inclinada que cruza con su retraso. */}
      <View style={[estilos.franja, { animationDelay: `${retraso}ms` } as ViewStyle]} />
    </View>
  );
}

// Estilos. "animationKeyframes" es propio de React Native Web (crea la animación CSS);
// "as ViewStyle" solo calma al comprobador de tipos, que no lo conoce.
const estilos = StyleSheet.create({
  // Ocupa toda la pieza y recorta lo que se salga.
  marco: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' },
  // Franja de luz: estrecha, inclinada y con los bordes difuminados.
  franja: {
    position: 'absolute', // Encima del contenido.
    top: 0, // Toda la altura...
    bottom: 0, // ...de la pieza.
    left: 0, // Empieza a la izquierda...
    width: '40%', // ...con el 40 % del ancho.
    backgroundImage: 'linear-gradient(105deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.38) 50%, rgba(255, 255, 255, 0) 100%)', // Luz con bordes suaves.
    animationKeyframes: [
      {
        // Fuera por la izquierda...
        '0%': { transform: 'translateX(-110%)' },
        // ...y fuera por la derecha.
        '100%': { transform: 'translateX(260%)' },
      },
    ],
    animationDuration: `${DURACION}ms`, // Duración.
    animationTimingFunction: 'cubic-bezier(0.45, 0, 0.2, 1)', // Arranca y frena con suavidad.
    animationFillMode: 'both', // Escondida durante el retraso y al acabar.
  } as ViewStyle,
});
