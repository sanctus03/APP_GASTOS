// =============================================================================
// TARJETA "CAPACIDAD DE GASTO"
// -----------------------------------------------------------------------------
// La tarjeta más importante del resumen: cuánto dinero te queda para gastar en
// el día a día este mes, cuánto puedes gastar al día y a qué ritmo vas.
// =============================================================================

// Componentes básicos de React Native.
import { StyleSheet, Text, View } from 'react-native';

// Componentes compartidos.
import { BarraProgreso } from '@/compartido/componentes/Barras';
import { Icono, type NombreIcono } from '@/compartido/componentes/Icono';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Formato de porcentajes.
import { formatearPorcentaje } from '@/compartido/formato';
// Tema visual.
import { colores, espacio, estilosTexto, radio, tipografia } from '@/compartido/tema';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Tipos del cálculo.
import type { EstadoMes, ResumenMes } from './capacidad';

// Aspecto de cada estado: texto de la etiqueta, color e icono.
const ASPECTO: Record<EstadoMes, { texto: string; color: string; fondo: string; icono: NombreIcono }> = {
  'sin-ingresos': { texto: 'Sin datos', color: colores.textoSecundario, fondo: colores.fondo, icono: 'help-circle' }, // Sin ingresos.
  bien: { texto: 'Vas bien', color: colores.ingreso, fondo: colores.primarioSuave, icono: 'happy-outline' }, // Bien.
  justo: { texto: 'Vas justo', color: colores.aviso, fondo: colores.avisoSuave, icono: 'warning-outline' }, // Justo.
  excedido: { texto: 'Te has pasado', color: colores.gasto, fondo: colores.gastoSuave, icono: 'alert-circle-outline' }, // Excedido.
};

// Propiedades de la tarjeta.
interface Props {
  resumen: ResumenMes; // Resultado del cálculo del mes.
  media: number | null; // Gasto variable medio de meses anteriores (o null).
}

// Componente TarjetaCapacidad.
export function TarjetaCapacidad({ resumen, media }: Props) {
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Aspecto según el estado del mes.
  const aspecto = ASPECTO[resumen.estado];
  // ¿Queda dinero (o justo cero)?
  const quedaDinero = resumen.disponible >= 0;
  // ¿El mes ya ha terminado?
  const mesPasado = !resumen.esMesActual && resumen.diasRestantes === 0;

  // Dibujamos la tarjeta.
  return (
    // Tarjeta con título y etiqueta de estado a la derecha.
    <Tarjeta
      titulo="Capacidad de gasto"
      derecha={
        // Etiqueta de color con icono y texto del estado.
        <View style={[estilos.etiqueta, { backgroundColor: aspecto.fondo }]}>
          <Icono nombre={aspecto.icono} tamano={14} color={aspecto.color} />
          <Text style={[estilos.textoEtiqueta, { color: aspecto.color }]}>{aspecto.texto}</Text>
        </View>
      }
    >
      {/* Texto pequeño encima de la cifra. */}
      <Text style={estilosTexto.secundario}>
        {mesPasado ? (quedaDinero ? 'Te sobró del día a día' : 'Te pasaste en') : quedaDinero ? 'Te queda para gastar' : 'Te has pasado en'}
      </Text>
      {/* Cifra grande: lo disponible (en positivo), coloreada según el estado. */}
      <Text style={[estilosTexto.cifra, { color: quedaDinero ? colores.texto : colores.gasto }]}>
        {dinero(Math.abs(resumen.disponible))}
      </Text>
      {/* De cuánto era la capacidad total. */}
      <Text style={estilosTexto.secundario}>
        de {dinero(resumen.capacidadGastoVariable)} para gastos del día a día este mes
      </Text>
      {/* Barra con la parte ya gastada. */}
      <BarraProgreso proporcion={resumen.proporcionConsumida} color={aspecto.color === colores.textoSecundario ? colores.primario : aspecto.color} />
      {/* Fila con lo gastado y el porcentaje. */}
      <View style={estilos.fila}>
        {/* Gastado. */}
        <Text style={estilosTexto.secundario}>Gastado: {dinero(resumen.gastosVariables)}</Text>
        {/* Porcentaje consumido. */}
        <Text style={estilosTexto.secundario}>{formatearPorcentaje(resumen.proporcionConsumida)}</Text>
      </View>

      {/* Consejo diario: solo si quedan días y dinero. */}
      {resumen.disponiblePorDia !== null && resumen.disponible > 0 ? (
        <Consejo icono="calendar-outline">
          Puedes gastar unos <Text style={estilos.negrita}>{dinero(resumen.disponiblePorDia)} al día</Text> durante los{' '}
          {resumen.diasRestantes} días que quedan.
        </Consejo>
      ) : null}
      {/* Proyección: solo en el mes actual y si ya hay gasto. */}
      {resumen.proyeccionGastoVariable !== null && resumen.gastosVariables > 0 ? (
        <Consejo icono="speedometer-outline">
          A este ritmo terminarás el mes gastando unos{' '}
          <Text style={estilos.negrita}>{dinero(resumen.proyeccionGastoVariable)}</Text>
          {resumen.capacidadGastoVariable > 0
            ? ` (${formatearPorcentaje(resumen.proyeccionGastoVariable / resumen.capacidadGastoVariable)} de tu capacidad).`
            : '.'}
        </Consejo>
      ) : null}
      {/* Media de meses anteriores, si existe. */}
      {media !== null ? (
        <Consejo icono="stats-chart-outline">
          En los meses anteriores gastaste de media {dinero(media)} en el día a día.
        </Consejo>
      ) : null}
      {/* Aviso si los gastos fijos superan la parte de gasto del reparto. */}
      {resumen.fijosSuperanPresupuesto ? (
        <Consejo icono="alert-circle-outline" color={colores.gasto}>
          Tus gastos fijos ({dinero(resumen.gastosFijos)}) superan la parte de gasto de tu reparto (
          {dinero(resumen.objetivoGasto)}). Sube el porcentaje de gasto o revisa tus gastos fijos.
        </Consejo>
      ) : null}
    </Tarjeta>
  );
}

// Pequeño componente para cada consejo: icono + texto.
function Consejo({ icono, color = colores.textoSecundario, children }: { icono: NombreIcono; color?: string; children: React.ReactNode }) {
  // Devolvemos la fila del consejo.
  return (
    <View style={estilos.consejo}>
      {/* Icono. */}
      <Icono nombre={icono} tamano={18} color={color} />
      {/* Texto del consejo. */}
      <Text style={[estilosTexto.normal, estilos.flexible, color !== colores.textoSecundario && { color }]}>{children}</Text>
    </View>
  );
}

// Estilos de la tarjeta.
const estilos = StyleSheet.create({
  // Etiqueta de estado tipo "píldora".
  etiqueta: {
    flexDirection: 'row', // Icono y texto en fila.
    alignItems: 'center', // Centrados.
    gap: espacio.xs, // Separación.
    paddingHorizontal: espacio.s, // Relleno lateral.
    paddingVertical: 3, // Relleno vertical.
    borderRadius: radio.total, // Forma de píldora.
  },
  // Texto de la etiqueta.
  textoEtiqueta: { fontSize: tipografia.pequeno, fontWeight: '700' },
  // Fila con extremos separados.
  fila: { flexDirection: 'row', justifyContent: 'space-between' },
  // Fila de consejo.
  consejo: { flexDirection: 'row', gap: espacio.s, alignItems: 'flex-start' },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
  // Texto en negrita.
  negrita: { fontWeight: '700' },
});
