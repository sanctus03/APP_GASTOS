// =============================================================================
// APARECER (ANIMACIÓN DE ENTRADA CON PROFUNDIDAD)
// -----------------------------------------------------------------------------
// Envuelve un bloque para que, al aparecer, suba un poco desde abajo mientras
// se endereza en 3D (como una lámina de cristal que se levanta) y se hace
// visible. La pantalla (Pantalla.tsx) lo pone a cada bloque con un pequeño
// retraso entre uno y otro, para que entren en cascada.
//
// Rendimiento:
//   - En la web es una animación CSS: la hace el navegador en la tarjeta
//     gráfica, sin usar JavaScript mientras dura (no compite con el resto).
//   - En el móvil usa Animated con el "driver nativo" (tampoco usa JavaScript
//     mientras dura).
//   - Al terminar, el bloque queda sin ninguna transformación (no deja capas
//     extra que consuman memoria) y, en la web, se le quita la animación: así
//     no se repite al volver a una pestaña congelada (que se saca de la página
//     y, al volver, el navegador reiniciaría la animación).
// Con "Reducir movimiento" (del móvil o de Ajustes) no se anima nada.
// =============================================================================

// ReactNode es "algo que se dibuja"; useEffect arranca la animación; useState guarda el valor animado.
import { useEffect, useState, type ReactNode } from 'react';
// Animated anima en el móvil; Easing da la curva; Platform distingue la web; StyleSheet crea estilos; View es una caja.
import { Animated, Easing, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

// Saber si hay que reducir el movimiento.
import { useMovimientoReducido } from './efectos';

// Duración de la entrada en milisegundos.
const DURACION = 520;
// Curva de la animación: arranca rápido y frena suave al final (sensación natural).
const CURVA_CSS = 'cubic-bezier(0.22, 1, 0.36, 1)';

// Propiedades.
interface Props {
  children: ReactNode; // Lo que aparece.
  retraso?: number; // Milisegundos de espera antes de empezar (para la cascada).
  estilo?: StyleProp<ViewStyle>; // Estilos extra de la caja.
}

// Componente Aparecer.
export function Aparecer({ children, retraso = 0, estilo }: Props) {
  // ¿Hay que reducir el movimiento?
  const reducido = useMovimientoReducido();
  // ¿Ya terminó la entrada? (entonces es una caja normal).
  const [terminada, setTerminada] = useState(false);
  // Al montar, apuntamos cuándo termina la entrada (retraso + duración + un margen). Solo importa en la web.
  useEffect(() => {
    // En el móvil la animación nativa ya acaba quieta: no hace falta.
    if (Platform.OS !== 'web') return;
    // Temporizador de fin.
    const temporizador = setTimeout(() => setTerminada(true), retraso + DURACION + 80);
    // Si el bloque desaparece antes, lo cancelamos.
    return () => clearTimeout(temporizador);
  }, [retraso]);
  // Sin movimiento: una caja normal.
  if (reducido) return <View style={estilo}>{children}</View>;
  // En la web: animación CSS mientras dura (el retraso va en línea; el resto en la clase
  // precompilada) y, al terminar, la misma caja sin animación (mismo tipo: no se rehace nada dentro).
  if (Platform.OS === 'web') {
    // Caja con o sin la animación.
    return <View style={[terminada ? null : estilosWeb.aparecer, !terminada && retraso > 0 ? ({ animationDelay: `${retraso}ms` } as ViewStyle) : null, estilo]}>{children}</View>;
  }
  // En el móvil: animación nativa.
  return (
    <AparecerNativo retraso={retraso} estilo={estilo}>
      {children}
    </AparecerNativo>
  );
}

// Versión del móvil con Animated (driver nativo).
function AparecerNativo({ children, retraso = 0, estilo }: Props) {
  // Progreso de la animación: 0 = escondido, 1 = en su sitio.
  const [progreso] = useState(() => new Animated.Value(0));
  // Al montar, animamos de 0 a 1.
  useEffect(() => {
    // Animación con su curva y retraso.
    const animacion = Animated.timing(progreso, {
      toValue: 1, // Hasta el final.
      duration: DURACION, // Duración.
      delay: retraso, // Espera para la cascada.
      easing: Easing.bezier(0.22, 1, 0.36, 1), // Misma curva que en la web.
      useNativeDriver: true, // La hace el móvil sin pasar por JavaScript.
    });
    // Arranca.
    animacion.start();
    // Si el bloque desaparece antes de acabar, la paramos.
    return () => animacion.stop();
  }, [progreso, retraso]);
  // Estilos animados: transparencia, subida, inclinación 3D y tamaño.
  const animado = {
    opacity: progreso, // De invisible a visible.
    transform: [
      { perspective: 900 }, // Profundidad para que el giro se vea en 3D.
      { translateY: progreso.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }, // Sube 18 px.
      { rotateX: progreso.interpolate({ inputRange: [0, 1], outputRange: ['10deg', '0deg'] }) }, // Se endereza.
      { scale: progreso.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }, // Crece un poco.
    ],
  };
  // Caja animada.
  return <Animated.View style={[estilo, animado]}>{children}</Animated.View>;
}

// Estilos de la web. "animationKeyframes" es propio de React Native Web (crea la animación CSS);
// "as ViewStyle" solo calma al comprobador de tipos, que no lo conoce.
const estilosWeb = StyleSheet.create({
  // Entrada: de abajo, inclinada y transparente a su sitio.
  aparecer: {
    animationKeyframes: [
      {
        // Punto de partida: 18 px más abajo, inclinada 10 grados hacia atrás, algo más pequeña e invisible.
        '0%': { opacity: 0, transform: 'perspective(900px) translateY(18px) rotateX(10deg) scale(0.97)' },
        // Final: en su sitio (sin transformación).
        '100%': { opacity: 1, transform: 'none' },
      },
    ],
    animationDuration: `${DURACION}ms`, // Duración.
    animationTimingFunction: CURVA_CSS, // Curva.
    animationFillMode: 'backwards', // Durante el retraso ya está escondida; al acabar no deja nada aplicado.
    transformOrigin: '50% 0%', // Gira desde el borde de arriba.
  } as ViewStyle,
});
