// =============================================================================
// TARJETAS DEL ANÁLISIS ANUAL
// -----------------------------------------------------------------------------
//   - SelectorAnio:            flechas ‹ › para cambiar de año.
//   - TarjetaAnioEnCifras:     ingresos, gastos, lo ahorrado y la tasa de ahorro.
//   - TarjetaMesAMes:          gráfico de ingresos y gastos de cada mes y una
//                              tabla; al tocar un mes se abre su resumen.
//   - TarjetaAhorroInversion:  objetivo de ahorro e inversión frente a lo
//                              ahorrado, beneficios de inversión cobrados y lo
//                              que se espera ganar en los próximos 12 meses.
// =============================================================================

// Componentes básicos de React Native.
import { Pressable, Text, View } from 'react-native';

// Componentes compartidos.
import { BarraProgreso } from '@/compartido/componentes/Barras';
import { GraficoLineas } from '@/compartido/componentes/GraficoLineas';
import { Icono } from '@/compartido/componentes/Icono';
import { FilaDato, Separador } from '@/compartido/componentes/Listas';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Nombre de un mes.
import { nombreMes } from '@/compartido/fechas';
// Formatos de porcentaje y cifras abreviadas.
import { formatearCompacto, formatearPorcentaje } from '@/compartido/formato';
// Tema visual.
import { crearEstilos, espacio, radio, tipografia, useTema } from '@/compartido/tema';
// Datos de la app (moneda).
import { useAlmacen } from '@/datos/almacen';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Tipo Cuenta.
import type { Cuenta } from '@/features/cuentas/tipos';
// Cálculos del año.
import { beneficioPrevisto, saldoAhorroEInversion, type ResumenAnual } from './calculos';

// Nombre del mes sin el año: '2026-11' → 'Noviembre'.
function soloMes(mes: string): string {
  // Quitamos el año del final.
  return nombreMes(mes).split(' ')[0];
}

// Abreviatura del mes: '2026-11' → 'nov'.
function mesCorto(mes: string): string {
  // Tres primeras letras en minúscula.
  return soloMes(mes).slice(0, 3).toLowerCase();
}

// -----------------------------------------------------------------------------
// SelectorAnio
// -----------------------------------------------------------------------------
// Propiedades: año elegido, años posibles y función para cambiarlo.
export function SelectorAnio({ anio, anios, onCambiar }: { anio: number; anios: number[]; onCambiar: (anio: number) => void }) {
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Primer y último año posibles.
  const primero = anios[0];
  const ultimo = anios[anios.length - 1];
  // Dibujamos la barra.
  return (
    <View style={estilos.selector}>
      {/* Año anterior (si lo hay). */}
      <Pressable
        onPress={() => onCambiar(anio - 1)} // Restamos un año.
        disabled={anio <= primero} // No hay datos antes.
        accessibilityLabel="Año anterior" // Lectura.
        hitSlop={12} // Zona táctil ampliada.
        style={[estilos.flecha, anio <= primero && estilos.desactivada]}
      >
        <Icono nombre="chevron-back" color={colores.primario} />
      </Pressable>
      {/* Año elegido; al tocarlo se vuelve al año actual. */}
      <Pressable onPress={() => onCambiar(ultimo)} style={estilos.centro} accessibilityLabel="Volver al año actual">
        {/* Año. */}
        <Text style={estilos.anio}>Año {anio}</Text>
        {/* Pista para volver, si no es el actual. */}
        {anio !== ultimo ? <Text style={estilos.volver}>Toca para volver a {ultimo}</Text> : null}
      </Pressable>
      {/* Año siguiente (si lo hay). */}
      <Pressable
        onPress={() => onCambiar(anio + 1)} // Sumamos un año.
        disabled={anio >= ultimo} // No se puede ir al futuro.
        accessibilityLabel="Año siguiente" // Lectura.
        hitSlop={12} // Zona táctil ampliada.
        style={[estilos.flecha, anio >= ultimo && estilos.desactivada]}
      >
        <Icono nombre="chevron-forward" color={colores.primario} />
      </Pressable>
    </View>
  );
}

// -----------------------------------------------------------------------------
// TarjetaAnioEnCifras
// -----------------------------------------------------------------------------
// Propiedades: el resumen del año.
export function TarjetaAnioEnCifras({ resumen }: { resumen: ResumenAnual }) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Meses con datos.
  const meses = resumen.mesesConDatos;
  // Texto de los meses que se cuentan ("de marzo a noviembre" o "noviembre").
  const periodo =
    meses.length === 1
      ? soloMes(meses[0].mes).toLowerCase()
      : `de ${soloMes(meses[0].mes).toLowerCase()} a ${soloMes(meses[meses.length - 1].mes).toLowerCase()}`;
  // ¿Sobró dinero?
  const sobra = resumen.ahorro >= 0;
  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo={`${resumen.anio} en cifras`} icono="stats-chart-outline">
      {/* Meses que se cuentan. */}
      <Text style={texto.secundario}>
        {meses.length === 1 ? 'Con los datos de ' : `Con los datos de ${meses.length} meses, `}
        {periodo}.
      </Text>
      {/* Ingresos. */}
      <FilaDato etiqueta="Ingresos" valor={dinero(resumen.ingresos)} color={colores.ingreso} />
      {/* Gastos fijos. */}
      <FilaDato etiqueta="Gastos fijos" valor={`−${dinero(resumen.gastosFijos)}`} color={colores.gasto} />
      {/* Gastos del día a día. */}
      <FilaDato etiqueta="Gastos del día a día" valor={`−${dinero(resumen.gastosDiaADia)}`} color={colores.gasto} />
      {/* Separador. */}
      <Separador />
      {/* Lo ahorrado (o lo que faltó). */}
      <FilaDato
        etiqueta={sobra ? 'Has ahorrado' : 'Te ha faltado'}
        valor={dinero(Math.abs(resumen.ahorro))}
        color={sobra ? colores.ingreso : colores.gasto}
        destacado
      />
      {/* Tasa de ahorro con su barra. */}
      {resumen.tasaAhorro !== null && sobra ? (
        <>
          <Text style={texto.secundario}>
            Has guardado el {formatearPorcentaje(resumen.tasaAhorro)} de lo que ganaste.
          </Text>
          <BarraProgreso proporcion={resumen.tasaAhorro} color={colores.ingreso} />
        </>
      ) : null}
      {/* Separador. */}
      <Separador />
      {/* Gasto medio al mes. */}
      <FilaDato etiqueta="Gasto medio al mes" valor={dinero(resumen.mediaGastoMensual)} />
      {/* Mes de más gasto (si hay más de un mes). */}
      {meses.length > 1 && resumen.mesMasGasto ? (
        <FilaDato etiqueta="Mes con más gasto" valor={`${soloMes(resumen.mesMasGasto.mes)} · ${dinero(resumen.mesMasGasto.gastos)}`} />
      ) : null}
      {/* Mes de más ahorro (si hay más de un mes y sobró algo). */}
      {meses.length > 1 && resumen.mesMasAhorro && resumen.mesMasAhorro.ahorro > 0 ? (
        <FilaDato etiqueta="Mes con más ahorro" valor={`${soloMes(resumen.mesMasAhorro.mes)} · ${dinero(resumen.mesMasAhorro.ahorro)}`} />
      ) : null}
      {/* Nota sobre los importes previstos. */}
      {resumen.hayPrevistos ? (
        <Text style={texto.secundario}>
          Igual que en el resumen de cada mes, los ingresos y gastos fijos que no marcaste como cobrados o pagados cuentan con su importe
          previsto.
        </Text>
      ) : null}
    </Tarjeta>
  );
}

// -----------------------------------------------------------------------------
// TarjetaMesAMes
// -----------------------------------------------------------------------------
// Propiedades: el resumen del año y qué hacer al tocar un mes.
export function TarjetaMesAMes({ resumen, onVerMes }: { resumen: ResumenAnual; onVerMes: (mes: string) => void }) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Moneda elegida (para las cifras abreviadas).
  const moneda = useAlmacen((estado) => estado.moneda);
  // Importe sin céntimos para que la tabla quepa: 2340,00 € → 2340 €.
  const redondo = (importe: number) => dinero(Math.round(importe)).replace(',00', '');
  // Meses del gráfico: desde el primero con datos hasta el último del año.
  const desde = resumen.meses.findIndex((m) => m.conDatos);
  const meses = desde >= 0 ? resumen.meses.slice(desde) : [];
  // ¿Se etiquetan todos los meses en el eje o uno sí y otro no?
  const saltar = meses.length > 6;
  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo="Mes a mes" icono="bar-chart-outline">
      {/* Gráfico (con dos meses o más). */}
      {meses.length >= 2 ? (
        <>
          {/* Leyenda de las líneas. */}
          <View style={estilos.leyenda}>
            <View style={[estilos.marca, { backgroundColor: colores.ingreso }]} />
            <Text style={texto.secundario}>Ingresos</Text>
            <View style={[estilos.marca, { backgroundColor: colores.gasto }]} />
            <Text style={texto.secundario}>Gastos</Text>
          </View>
          {/* Líneas de ingresos y gastos. */}
          <GraficoLineas
            series={[
              { nombre: 'Ingresos', valores: meses.map((m) => m.ingresos), color: colores.ingreso }, // Ingresos.
              { nombre: 'Gastos', valores: meses.map((m) => m.gastos), color: colores.gasto }, // Gastos.
            ]}
            etiquetasEje={meses.map((m, i) => (!saltar || i % 2 === 0 ? mesCorto(m.mes) : ''))}
            titulosPunto={meses.map((m) => nombreMes(m.mes))}
            formatearValor={dinero}
            formatearEje={(valor) => formatearCompacto(valor, moneda)}
            filasExtra={(indice) =>
              meses[indice].conDatos
                ? [{ etiqueta: meses[indice].ahorro >= 0 ? 'Ahorro' : 'Faltó', valor: dinero(Math.abs(meses[indice].ahorro)) }]
                : [{ etiqueta: 'Sin datos', valor: 'no cuenta' }]
            }
          />
        </>
      ) : null}
      {/* Cabecera de la tabla. */}
      <View style={estilos.filaTabla}>
        <Text style={[estilos.celdaMes, estilos.cabecera]}>Mes</Text>
        <Text style={[estilos.celda, estilos.cabecera]}>Ingresos</Text>
        <Text style={[estilos.celda, estilos.cabecera]}>Gastos</Text>
        <Text style={[estilos.celda, estilos.cabecera]}>Ahorro</Text>
      </View>
      {/* Una fila por mes con datos (el más reciente arriba). */}
      {[...resumen.mesesConDatos].reverse().map((m) => (
        <Pressable
          key={m.mes} // Clave única.
          onPress={() => onVerMes(m.mes)} // Abre el resumen de ese mes.
          accessibilityRole="button" // Es un botón.
          accessibilityLabel={`${nombreMes(m.mes)}: ingresos ${dinero(m.ingresos)}, gastos ${dinero(m.gastos)}. Ver el mes`} // Lectura.
          style={({ pressed }) => [estilos.filaTabla, estilos.filaPulsable, pressed && estilos.pulsada]}
        >
          {/* Mes. */}
          <Text style={[estilos.celdaMes, estilos.textoMes]} numberOfLines={1}>
            {soloMes(m.mes).slice(0, 3)}
          </Text>
          {/* Ingresos. */}
          <Text style={[estilos.celda, { color: colores.ingreso }]} numberOfLines={1}>
            {redondo(m.ingresos)}
          </Text>
          {/* Gastos. */}
          <Text style={[estilos.celda, { color: colores.gasto }]} numberOfLines={1}>
            {redondo(m.gastos)}
          </Text>
          {/* Ahorro (rojo si faltó). */}
          <Text style={[estilos.celda, estilos.negrita, { color: m.ahorro >= 0 ? colores.ingreso : colores.gasto }]} numberOfLines={1}>
            {m.ahorro < 0 ? '−' : ''}
            {redondo(Math.abs(m.ahorro))}
          </Text>
        </Pressable>
      ))}
      {/* Pista de uso. */}
      <Text style={[texto.secundario, estilos.pista]}>Toca un mes para ver su resumen completo.</Text>
    </Tarjeta>
  );
}

// -----------------------------------------------------------------------------
// TarjetaAhorroInversion
// -----------------------------------------------------------------------------
// Propiedades: el resumen del año, las cuentas y si es el año actual.
export function TarjetaAhorroInversion({ resumen, cuentas, esAnioActual }: { resumen: ResumenAnual; cuentas: Cuenta[]; esAnioActual: boolean }) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Lo ahorrado (sin bajar de 0).
  const ahorrado = Math.max(0, resumen.ahorro);
  // Parte del objetivo cumplida.
  const proporcion = resumen.objetivoAhorro > 0 ? ahorrado / resumen.objetivoAhorro : 0;
  // ¿Se ha cumplido el objetivo?
  const cumplido = resumen.objetivoAhorro > 0 && ahorrado >= resumen.objetivoAhorro;
  // Previsión de las cuentas para los próximos 12 meses.
  const prevision = beneficioPrevisto(cuentas);
  // Dinero de hoy en cuentas de ahorro e inversión.
  const saldo = saldoAhorroEInversion(cuentas);
  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo="Ahorro e inversión" icono="trending-up">
      {/* Objetivo del reparto frente a lo ahorrado. */}
      {resumen.objetivoAhorro > 0 ? (
        <>
          <FilaDato etiqueta="Tu objetivo (ahorro + inversión)" valor={dinero(resumen.objetivoAhorro)} />
          <FilaDato etiqueta="Lo que te ha sobrado" valor={dinero(ahorrado)} color={cumplido ? colores.ingreso : colores.aviso} />
          <BarraProgreso proporcion={Math.min(1, proporcion)} color={cumplido ? colores.ingreso : colores.aviso} />
          {/* Mensaje según se haya cumplido o no. */}
          <View style={[estilos.aviso, { backgroundColor: cumplido ? colores.ingresoSuave : colores.avisoSuave }]}>
            <Icono nombre={cumplido ? 'checkmark-circle' : 'alert-circle-outline'} tamano={18} color={cumplido ? colores.ingreso : colores.aviso} />
            <Text style={[texto.normal, estilos.textoAviso]}>
              {cumplido
                ? `Has cumplido tu objetivo y te han sobrado ${dinero(ahorrado - resumen.objetivoAhorro)} más.`
                : `Has llegado al ${formatearPorcentaje(proporcion)} de tu objetivo: faltan ${dinero(resumen.objetivoAhorro - ahorrado)}.`}
            </Text>
          </View>
          <Separador />
        </>
      ) : null}
      {/* Beneficios de inversión cobrados en el año. */}
      <FilaDato
        etiqueta="Beneficios de inversión cobrados"
        valor={resumen.rendimientos > 0 ? `+${dinero(resumen.rendimientos)}` : dinero(0)}
        color={resumen.rendimientos > 0 ? colores.ingreso : undefined}
      />
      <Text style={texto.secundario}>
        Intereses y dividendos apuntados en {resumen.anio} (los intereses de las cuentas remuneradas se suman solos).
      </Text>
      {/* Situación de hoy y previsión (solo en el año actual). */}
      {esAnioActual && (saldo > 0 || prevision.numeroCuentas > 0) ? (
        <>
          <Separador />
          {/* Dinero en ahorro e inversión hoy. */}
          {saldo > 0 ? <FilaDato etiqueta="Hoy en ahorro e inversión" valor={dinero(saldo)} /> : null}
          {/* Lo que se espera ganar en 12 meses. */}
          {prevision.numeroCuentas > 0 ? (
            <>
              <FilaDato
                etiqueta={prevision.impuestos > 0 ? 'Previsto en 12 meses (tras IRPF)' : 'Previsto en 12 meses'}
                valor={`+${dinero(prevision.neto)}`}
                color={colores.ingreso}
              />
              <Text style={texto.secundario}>
                Lo que se espera que ganen tus {prevision.numeroCuentas === 1 ? 'cuenta' : `${prevision.numeroCuentas} cuentas`} con
                intereses o rentabilidad, según la previsión de cada una. Es una estimación.
              </Text>
            </>
          ) : null}
        </>
      ) : null}
    </Tarjeta>
  );
}

// Estilos de las tarjetas (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Barra del selector de año.
  selector: {
    flexDirection: 'row', // Elementos en fila.
    alignItems: 'center', // Centrados.
    backgroundColor: c.tarjeta, // Fondo de tarjeta.
    borderRadius: radio.l, // Esquinas redondeadas.
    borderWidth: 1, // Borde fino.
    borderColor: c.borde, // Color del borde.
    paddingVertical: espacio.s, // Relleno vertical.
  },
  // Flechas del selector.
  flecha: { paddingHorizontal: espacio.l, paddingVertical: espacio.s },
  // Flecha sin más años.
  desactivada: { opacity: 0.3 },
  // Centro del selector.
  centro: { flex: 1, alignItems: 'center' },
  // Año.
  anio: { fontSize: tipografia.subtitulo, fontWeight: '700', color: c.texto },
  // Pista para volver al año actual.
  volver: { fontSize: 11, color: c.primario },
  // Leyenda del gráfico.
  leyenda: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  // Marca de color de la leyenda.
  marca: { width: 12, height: 3, borderRadius: 2 },
  // Fila de la tabla.
  filaTabla: { flexDirection: 'row', alignItems: 'center', gap: espacio.xs, paddingHorizontal: espacio.xs },
  // Fila pulsable con algo de relleno.
  filaPulsable: { paddingVertical: espacio.s, borderRadius: radio.s, backgroundColor: c.tarjetaSuave },
  // Fila mientras se pulsa.
  pulsada: { opacity: 0.6 },
  // Columna del mes.
  celdaMes: { width: 40, fontSize: tipografia.pequeno, color: c.texto },
  // Texto del mes.
  textoMes: { fontWeight: '700' },
  // Columnas de importes.
  celda: { flex: 1, textAlign: 'right', fontSize: tipografia.pequeno, color: c.texto },
  // Cabecera de la tabla.
  cabecera: { color: c.textoSecundario, fontSize: tipografia.diminuto, fontWeight: '700', textTransform: 'uppercase' },
  // Texto en negrita.
  negrita: { fontWeight: '700' },
  // Pista bajo la tabla.
  pista: { fontSize: tipografia.pequeno },
  // Caja de aviso del objetivo.
  aviso: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, padding: espacio.m, borderRadius: radio.m },
  // Texto del aviso.
  textoAviso: { flex: 1 },
}));
