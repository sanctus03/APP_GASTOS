// =============================================================================
// TARJETA "PREVISIÓN" (EN LA PANTALLA DE UNA CUENTA)
// -----------------------------------------------------------------------------
// Muestra cuánto podría tener una cuenta de inversión o remunerada:
//   1. Tres filas destacadas: dentro de 3, 6 y 12 meses.
//   2. Un gráfico de barras con lo que crece la cuenta respecto a hoy en cada
//      uno de los próximos 12 meses, separando lo aportado y lo ganado.
//   3. Con qué datos se ha calculado (rentabilidad y aportación).
// =============================================================================

// Componentes básicos de React Native.
import { StyleSheet, Text, View } from 'react-native';

// Componentes compartidos.
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Utilidades de fechas.
import { mesActual, nombreMes, sumarMeses } from '@/compartido/fechas';
// Formato de importes.
import { importeATexto } from '@/compartido/formato';
// Tema visual.
import { colores, espacio, estilosTexto, radio } from '@/compartido/tema';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Saber si una cuenta es remunerada.
import { esRemunerada } from '@/features/cuentas/intereses';
// Tipo Cuenta.
import type { Cuenta } from '@/features/cuentas/tipos';
// Cálculos de la previsión.
import { PLAZOS_DESTACADOS, previsionDeCuenta, rentabilidadAnual, type PuntoPrevision } from './calculos';

// Alto máximo de las barras del gráfico, en píxeles.
const ALTO_GRAFICO = 120;

// Componente de la tarjeta.
export function TarjetaPrevision({ cuenta }: { cuenta: Cuenta }) {
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Rentabilidad anual que se usa (TAE o rentabilidad esperada).
  const rentabilidad = rentabilidadAnual(cuenta);
  // Aportación mensual (0 si no hay).
  const aportacion = cuenta.aportacionMensual ?? 0;
  // ¿Es remunerada? (cambia el texto: "intereses" o "rentabilidad").
  const remunerada = esRemunerada(cuenta);

  // Si no hay ni rentabilidad ni aportación, no hay nada que prever: lo explicamos.
  if (rentabilidad === 0 && aportacion === 0) {
    // Tarjeta con la explicación.
    return (
      <Tarjeta titulo="Previsión">
        {/* Mensaje. */}
        <Text style={estilosTexto.secundario}>
          Toca «Editar» y añade la rentabilidad anual que esperas (y, si quieres, lo que aportas cada mes) para ver cuánto
          podría valer esta inversión dentro de 3, 6 y 12 meses.
        </Text>
      </Tarjeta>
    );
  }

  // Previsión de los próximos 12 meses (13 puntos: hoy y cada mes).
  const puntos = previsionDeCuenta(cuenta, 12);
  // Mes actual, para poner nombre a cada barra.
  const mes = mesActual();
  // Crecimiento más alto respecto a hoy (la barra más alta ocupa todo el alto del gráfico).
  const maximo = Math.max(...puntos.map((punto) => punto.aportado + Math.max(0, punto.rendimiento)), 0.01);
  // Palabra para lo ganado.
  const palabraGanancia = remunerada ? 'intereses' : 'rentabilidad';

  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo="Previsión">
      {/* Filas de 3, 6 y 12 meses. */}
      {PLAZOS_DESTACADOS.map((plazo) => (
        <FilaPlazo key={plazo} punto={puntos[plazo]} saldoHoy={puntos[0].saldo} mesFinal={sumarMeses(mes, plazo)} palabraGanancia={palabraGanancia} />
      ))}

      {/* Título del gráfico. */}
      <Text style={[estilosTexto.secundario, estilos.tituloGrafico]}>Cuánto crece respecto a hoy, mes a mes</Text>
      {/* Gráfico de barras de los próximos 12 meses. */}
      <View style={estilos.grafico}>
        {/* Una columna por mes (del 1 al 12). */}
        {puntos.slice(1).map((punto) => {
          // Parte de la barra que corresponde a lo ganado (solo si es positivo).
          const ganado = Math.max(0, punto.rendimiento);
          // Parte que corresponde a lo aportado.
          const aportado = punto.aportado;
          // ¿Es uno de los plazos destacados? (3, 6 o 12).
          const destacado = PLAZOS_DESTACADOS.includes(punto.meses);
          // Dibujamos la columna.
          return (
            <View key={punto.meses} style={estilos.columna}>
              {/* Barra apilada: abajo lo aportado y arriba lo ganado. */}
              <View style={[estilos.barra, { height: ((aportado + ganado) / maximo) * ALTO_GRAFICO }]}>
                {/* Rentabilidad o intereses (arriba). */}
                <View style={{ flex: ganado, backgroundColor: colores.ingreso }} />
                {/* Aportaciones (abajo). */}
                <View style={{ flex: aportado, backgroundColor: colores.ahorro }} />
              </View>
              {/* Nombre corto del mes; en negrita si es un plazo destacado. */}
              <Text style={[estilos.etiquetaMes, destacado && estilos.etiquetaDestacada]}>
                {nombreMes(sumarMeses(mes, punto.meses)).slice(0, 3).toLowerCase()}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Leyenda del gráfico. */}
      <View style={estilos.leyenda}>
        {/* Aportaciones (solo si hay). */}
        {aportacion > 0 ? <Leyenda color={colores.ahorro} texto="Aportaciones" /> : null}
        {/* Rentabilidad o intereses. */}
        <Leyenda color={colores.ingreso} texto={remunerada ? 'Intereses' : 'Rentabilidad'} />
      </View>

      {/* Con qué datos se ha calculado. */}
      <Text style={estilosTexto.secundario}>
        {remunerada
          ? `Calculado con una TAE del ${importeATexto(rentabilidad)} % (intereses diarios)`
          : `Calculado con una rentabilidad del ${importeATexto(rentabilidad)} % al año`}
        {aportacion > 0 ? ` y una aportación de ${dinero(aportacion)} al mes` : ''}.{' '}
        {remunerada
          ? 'Es una estimación: tu banco puede cambiar la TAE.'
          : 'Es una estimación: la rentabilidad de una inversión no está garantizada y puede ser negativa.'}
      </Text>
    </Tarjeta>
  );
}

// Fila de un plazo: "Dentro de 3 meses (marzo 2027) ......... 10.123,45 €  +123,45 €".
function FilaPlazo({
  punto, // Situación estimada en ese plazo.
  saldoHoy, // Saldo de hoy, para calcular la diferencia.
  mesFinal, // Mes al que se llega ('AAAA-MM').
  palabraGanancia, // "intereses" o "rentabilidad".
}: {
  punto: PuntoPrevision;
  saldoHoy: number;
  mesFinal: string;
  palabraGanancia: string;
}) {
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Diferencia con el saldo de hoy.
  const diferencia = punto.saldo - saldoHoy;
  // Dibujamos la fila.
  return (
    <View style={estilos.fila}>
      {/* Lado izquierdo: plazo y mes. */}
      <View style={estilos.flexible}>
        {/* Plazo. */}
        <Text style={estilosTexto.subtitulo}>Dentro de {punto.meses} meses</Text>
        {/* Mes al que se llega y lo ganado. */}
        <Text style={estilosTexto.secundario}>
          {nombreMes(mesFinal)} · {dinero(punto.rendimiento)} de {palabraGanancia}
        </Text>
      </View>
      {/* Lado derecho: saldo estimado y diferencia. */}
      <View style={estilos.derecha}>
        {/* Saldo estimado. */}
        <Text style={estilos.saldo}>{dinero(punto.saldo)}</Text>
        {/* Diferencia con hoy, en verde si sube y en rojo si baja. */}
        <Text style={[estilos.diferencia, { color: diferencia >= 0 ? colores.ingreso : colores.gasto }]}>
          {diferencia >= 0 ? '+' : '−'}
          {dinero(Math.abs(diferencia))}
        </Text>
      </View>
    </View>
  );
}

// Elemento de la leyenda: un cuadradito de color y un texto.
function Leyenda({ color, texto }: { color: string; texto: string }) {
  // Dibujamos el elemento.
  return (
    <View style={estilos.elementoLeyenda}>
      {/* Cuadradito de color. */}
      <View style={[estilos.cuadrado, { backgroundColor: color }]} />
      {/* Texto. */}
      <Text style={estilosTexto.secundario}>{texto}</Text>
    </View>
  );
}

// Estilos de la tarjeta.
const estilos = StyleSheet.create({
  // Fila de un plazo.
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, paddingVertical: espacio.xs },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1, gap: 2 },
  // Columna derecha alineada a la derecha.
  derecha: { alignItems: 'flex-end', gap: 2 },
  // Saldo estimado en negrita.
  saldo: { fontSize: 17, fontWeight: '800', color: colores.texto },
  // Diferencia con hoy.
  diferencia: { fontSize: 13, fontWeight: '700' },
  // Título del gráfico, con algo de separación arriba.
  tituloGrafico: { marginTop: espacio.s },
  // Gráfico: columnas en fila, alineadas abajo.
  grafico: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: ALTO_GRAFICO + 22 },
  // Cada columna ocupa lo mismo.
  columna: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  // Barra apilada con esquinas superiores redondeadas.
  barra: { width: '100%', borderTopLeftRadius: radio.s - 4, borderTopRightRadius: radio.s - 4, overflow: 'hidden', minHeight: 2 },
  // Nombre del mes bajo la barra.
  etiquetaMes: { fontSize: 10, color: colores.textoSecundario },
  // Nombre del mes destacado.
  etiquetaDestacada: { color: colores.texto, fontWeight: '700' },
  // Leyenda en fila.
  leyenda: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.m },
  // Elemento de la leyenda.
  elementoLeyenda: { flexDirection: 'row', alignItems: 'center', gap: espacio.xs },
  // Cuadradito de color de la leyenda.
  cuadrado: { width: 10, height: 10, borderRadius: 2 },
});
