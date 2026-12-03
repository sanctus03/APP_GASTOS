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
//   - No se pone en la página hasta que toca cruzar: así no añade trabajo al
//     abrir una pantalla o cambiar de pestaña, que es cuando más se nota.
//   - Al terminar, el destello se quita de la página (no deja capas ni se
//     repite al volver a una pestaña congelada).
//   - En el móvil y con "Reducir movimiento" (del móvil o de Ajustes) no se
//     dibuja nada.
// =============================================================================

// useEffect programa la entrada y el final; useState recuerda en qué fase está.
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
  retraso?: number; // Milisegundos de espera antes de cruzar (para que la pieza ya esté a la vista y la pantalla, quieta).
}

// Componente Destello: se pone como último hijo de una pieza con "position: relative" (lo normal).
export function Destello({ esquinas, retraso = 420 }: Props) {
  // ¿Hay que reducir el movimiento?
  const reducido = useMovimientoReducido();
  // Fase: esperando su turno, cruzando o ya terminado (solo se dibuja mientras cruza).
  const [fase, setFase] = useState<'esperando' | 'cruzando' | 'terminado'>('esperando');
  // Al aparecer, programamos la entrada (tras el retraso) y el final (cuando la franja ya ha salido por la derecha).
  useEffect(() => {
    // Sin animación (móvil o movimiento reducido), o si ya cruzó, no hay nada que programar.
    if (Platform.OS !== 'web' || reducido || fase === 'terminado') return;
    // Siguiente fase y cuándo llega: entrar tras el retraso; salir al acabar el cruce.
    const temporizador = setTimeout(
      () => setFase(fase === 'esperando' ? 'cruzando' : 'terminado'), // Pasamos a la siguiente fase.
      fase === 'esperando' ? retraso : DURACION + 60, // Cuándo.
    );
    // Si la pieza desaparece antes, cancelamos el temporizador.
    return () => clearTimeout(temporizador);
  }, [reducido, retraso, fase]);
  // Solo se dibuja mientras cruza, en la web y sin movimiento reducido.
  if (Platform.OS !== 'web' || reducido || fase !== 'cruzando') return null;
  // Marco con la forma de la pieza (recorta la franja) y la franja que cruza.
  return (
    <View pointerEvents="none" style={[estilos.marco, { borderRadius: esquinas }]}>
      {/* Franja de luz inclinada que cruza. */}
      <View style={estilos.franja} />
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
    animationFillMode: 'both', // Fuera de la pieza antes de empezar y al acabar.
  } as ViewStyle,
});
