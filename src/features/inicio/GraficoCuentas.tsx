// =============================================================================
// GRÁFICO "CÓMO SE REPARTE TU DINERO"
// -----------------------------------------------------------------------------
// Tarjeta con un gráfico de anillo: cada trozo es una cuenta, con su color y un
// tamaño según el dinero que tiene. Al lado, una leyenda con el nombre de cada
// cuenta y su porcentaje del total.
// =============================================================================

// Componentes básicos de React Native.
import { StyleSheet, Text, View } from 'react-native';

// Componentes compartidos.
import { GraficoAnillo } from '@/compartido/componentes/GraficoAnillo';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Formato de porcentajes.
import { formatearPorcentaje } from '@/compartido/formato';
// Tema visual.
import { colores, espacio, estilosTexto } from '@/compartido/tema';
// Tipo de cada trozo del reparto.
import type { PorcionCuenta } from './calculos';

// Propiedades: las cuentas con su parte del total (ya ordenadas de más a menos).
interface Props {
  porciones: PorcionCuenta[]; // Cuentas y su proporción.
}

// Componente GraficoCuentas.
export function GraficoCuentas({ porciones }: Props) {
  // Solo mostramos en la leyenda las cuentas que tienen dinero (las de 0 % no aportan nada).
  const conDinero = porciones.filter((porcion) => porcion.proporcion > 0);
  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo="Cómo se reparte tu dinero">
      {/* Fila con el gráfico y la leyenda (si no caben, la leyenda baja). */}
      <View style={estilos.fila}>
        {/* Gráfico de anillo: un trozo por cuenta con su color. */}
        <GraficoAnillo segmentos={conDinero.map((porcion) => ({ valor: porcion.proporcion, color: porcion.cuenta.color }))}>
          {/* En el centro: número de cuentas con dinero. */}
          <Text style={estilos.numero}>{conDinero.length}</Text>
          {/* Texto debajo del número. */}
          <Text style={estilosTexto.secundario}>{conDinero.length === 1 ? 'cuenta' : 'cuentas'}</Text>
        </GraficoAnillo>

        {/* Leyenda. */}
        <View style={estilos.leyenda}>
          {/* Una fila por cuenta con dinero. */}
          {conDinero.map((porcion) => (
            // Fila: punto de color, nombre y porcentaje.
            <View key={porcion.cuenta.id} style={estilos.filaLeyenda}>
              {/* Punto con el color de la cuenta. */}
              <View style={[estilos.punto, { backgroundColor: porcion.cuenta.color }]} />
              {/* Nombre de la cuenta (cortado con "..." si es muy largo). */}
              <Text style={[estilosTexto.normal, estilos.flexible]} numberOfLines={1}>
                {porcion.cuenta.nombre}
              </Text>
              {/* Porcentaje del total. */}
              <Text style={estilos.porcentaje}>{formatearPorcentaje(porcion.proporcion)}</Text>
            </View>
          ))}
        </View>
      </View>
    </Tarjeta>
  );
}

// Estilos del componente.
const estilos = StyleSheet.create({
  // Fila centrada que salta de línea si no hay sitio.
  fila: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: espacio.xl },
  // Número grande del centro del anillo.
  numero: { fontSize: 28, fontWeight: '800', color: colores.texto },
  // Columna de la leyenda: ocupa el sitio que sobra, con un ancho mínimo.
  leyenda: { flex: 1, minWidth: 150, gap: espacio.s },
  // Fila de la leyenda.
  filaLeyenda: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  // Punto de color redondo.
  punto: { width: 12, height: 12, borderRadius: 6 },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
  // Porcentaje en negrita, alineado a la derecha.
  porcentaje: { fontSize: 15, fontWeight: '700', color: colores.texto, minWidth: 44, textAlign: 'right' },
});
