// =============================================================================
// GRÁFICO DE ANILLO
// -----------------------------------------------------------------------------
// Dibuja un anillo (un "donut") dividido en trozos de colores, cada uno del
// tamaño proporcional a su valor. En el hueco del centro se puede poner
// cualquier contenido (por ejemplo, un texto).
//
// Cómo funciona: cada trozo es un círculo dibujado solo con borde (stroke).
// Con strokeDasharray indicamos qué longitud del borde se pinta, y con
// strokeDashoffset desde dónde empieza, para que los trozos queden seguidos.
// =============================================================================

// ReactNode es el tipo de "cualquier cosa que se puede dibujar".
import type { ReactNode } from 'react';
// Componentes básicos de React Native.
import { StyleSheet, View } from 'react-native';
// Svg y Circle dibujan gráficos vectoriales (funcionan en iOS, Android y web).
import Svg, { Circle } from 'react-native-svg';

// Colores del tema.
import { useTema } from '../tema';

// Un trozo del anillo.
export interface SegmentoAnillo {
  valor: number; // Tamaño relativo del trozo (los negativos o cero se ignoran).
  color: string; // Color del trozo.
}

// Propiedades del gráfico.
interface Props {
  segmentos: SegmentoAnillo[]; // Trozos que se dibujan.
  tamano?: number; // Ancho y alto del gráfico en píxeles (160 por defecto).
  grosor?: number; // Grosor del anillo en píxeles (22 por defecto).
  children?: ReactNode; // Contenido opcional del centro.
}

// Separación (en píxeles de borde) entre un trozo y el siguiente.
const HUECO = 3;

// Componente GraficoAnillo.
export function GraficoAnillo({ segmentos, tamano = 160, grosor = 22, children }: Props) {
  // Colores del modo actual.
  const { colores } = useTema();
  // El centro del gráfico (mitad del tamaño).
  const centro = tamano / 2;
  // Radio del círculo: restamos medio grosor para que el borde no se salga del cuadro.
  const radioCirculo = (tamano - grosor) / 2;
  // Longitud total del borde del círculo (2 · π · radio).
  const circunferencia = 2 * Math.PI * radioCirculo;
  // Solo dibujamos los trozos con valor positivo.
  const validos = segmentos.filter((segmento) => segmento.valor > 0);
  // Suma de todos los valores, para calcular qué parte del anillo ocupa cada trozo.
  const total = validos.reduce((acumulado, segmento) => acumulado + segmento.valor, 0);
  // Si hay más de un trozo dejamos un pequeño hueco entre ellos; si solo hay uno, no.
  const hueco = validos.length > 1 ? HUECO : 0;

  // Calculamos para cada trozo su longitud y dónde empieza.
  const trozos = validos.map((segmento, indice) => {
    // Lo que llevan ocupado los trozos anteriores.
    const anteriores = validos.slice(0, indice).reduce((acumulado, s) => acumulado + s.valor, 0);
    // Devolvemos los datos de dibujo del trozo.
    return {
      color: segmento.color, // Color.
      largo: Math.max(0, (segmento.valor / total) * circunferencia - hueco), // Longitud pintada (menos el hueco).
      inicio: (anteriores / total) * circunferencia, // Posición donde empieza.
    };
  });

  // Dibujamos el gráfico.
  return (
    // Caja cuadrada del tamaño indicado.
    <View style={{ width: tamano, height: tamano }}>
      {/* Lienzo SVG. */}
      <Svg width={tamano} height={tamano}>
        {/* Anillo gris de fondo (se ve si no hay datos). */}
        <Circle cx={centro} cy={centro} r={radioCirculo} stroke={colores.borde} strokeWidth={grosor} fill="none" />
        {/* Un círculo por trozo; giramos -90° para que el primero empiece arriba (las 12 en punto). */}
        {trozos.map((trozo, indice) => (
          <Circle
            key={indice} // Clave única.
            cx={centro} // Centro horizontal.
            cy={centro} // Centro vertical.
            r={radioCirculo} // Radio.
            stroke={trozo.color} // Color del borde.
            strokeWidth={grosor} // Grosor del borde.
            fill="none" // Sin relleno: solo el anillo.
            strokeDasharray={`${trozo.largo} ${circunferencia}`} // Pintamos "largo" y dejamos el resto vacío.
            strokeDashoffset={-trozo.inicio} // Empezamos donde acabó el trozo anterior.
            transform={`rotate(-90 ${centro} ${centro})`} // Empezar arriba en vez de a la derecha.
          />
        ))}
      </Svg>
      {/* Contenido del centro, encima del gráfico y centrado. */}
      <View style={estilos.centro}>{children}</View>
    </View>
  );
}

// Estilos del componente.
const estilos = StyleSheet.create({
  // Capa que ocupa todo el cuadro y centra su contenido.
  centro: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
