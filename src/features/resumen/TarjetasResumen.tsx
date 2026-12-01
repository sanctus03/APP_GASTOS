// =============================================================================
// TARJETAS SECUNDARIAS DEL RESUMEN
// -----------------------------------------------------------------------------
//   - TarjetaBalance:    ingresos, gastos y lo que sobra en el mes.
//   - TarjetaReparto:    objetivos de cada sección del reparto y si se cumplen.
//   - TarjetaCategorias: en qué categorías se va el dinero del día a día.
//   - TarjetaPatrimonio: el dinero total en las cuentas.
// =============================================================================

// Navegación.
import { router } from 'expo-router';
// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { BarraProgreso, BarraSegmentada } from '@/compartido/componentes/Barras';
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
import { FilaDato, Separador } from '@/compartido/componentes/Listas';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Formato de porcentajes.
import { formatearPorcentaje, porcentajeATexto } from '@/compartido/formato';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Categorías.
import { buscarCategoria } from '@/features/movimientos/categorias';
// Color de cada sección del reparto.
import { colorSeccion } from '@/features/reparto/aspecto';
// Tipos.
import type { Reparto } from '@/features/reparto/tipos';
import type { ResumenMes } from './capacidad';

// -----------------------------------------------------------------------------
// TarjetaBalance
// -----------------------------------------------------------------------------
// Propiedades: el resumen del mes y si hay importes previstos (aún no marcados).
export function TarjetaBalance({ resumen, hayPrevistos }: { resumen: ResumenMes; hayPrevistos: boolean }) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo="Ingresos y gastos del mes" icono="swap-vertical-outline">
      {/* Ingresos mensuales. */}
      <FilaDato etiqueta="Ingresos mensuales" valor={dinero(resumen.ingresosMensuales)} color={colores.ingreso} />
      {/* Ingresos extra, solo si hay. */}
      {resumen.ingresosExtra > 0 ? (
        <FilaDato etiqueta="Ingresos extra" valor={dinero(resumen.ingresosExtra)} color={colores.ingreso} />
      ) : null}
      {/* Gastos fijos. */}
      <FilaDato etiqueta="Gastos fijos" valor={`−${dinero(resumen.gastosFijos)}`} color={colores.gasto} />
      {/* Gastos del día a día. */}
      <FilaDato etiqueta="Gastos del día a día" valor={`−${dinero(resumen.gastosVariables)}`} color={colores.gasto} />
      {/* Separador. */}
      <Separador />
      {/* Balance: lo que sobra o falta. */}
      <FilaDato
        etiqueta={resumen.balance >= 0 ? 'Te sobra' : 'Te falta'}
        valor={dinero(Math.abs(resumen.balance))}
        color={resumen.balance >= 0 ? colores.ingreso : colores.gasto}
        destacado
      />
      {/* Nota si se están usando importes previstos. */}
      {hayPrevistos ? (
        <Text style={texto.secundario}>
          Incluye importes previstos de ingresos o gastos fijos que aún no has marcado como cobrados o pagados.
        </Text>
      ) : null}
    </Tarjeta>
  );
}

// -----------------------------------------------------------------------------
// TarjetaReparto
// -----------------------------------------------------------------------------
// Propiedades: el resumen del mes y los porcentajes del reparto.
export function TarjetaReparto({ resumen, reparto }: { resumen: ResumenMes; reparto: Reparto }) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Objetivo total de ahorro + inversión (incluye las secciones propias de esos grupos).
  const objetivo = resumen.objetivoAhorro + resumen.objetivoInversion;
  // ¿Lo que sobra en el mes cubre el objetivo?
  const cubre = resumen.balance >= objetivo;
  // Dibujamos la tarjeta.
  return (
    <Tarjeta
      titulo="Tu reparto"
      icono="options-outline"
      // Enlace para cambiar los porcentajes en Configuración.
      derecha={<Boton titulo="Cambiar" variante="texto" compacto onPress={() => router.navigate('/configuracion')} />}
    >
      {/* Barra con todas las secciones. */}
      <BarraSegmentada segmentos={reparto.map((s) => ({ valor: s.porcentaje, color: colorSeccion(s, colores) }))} />
      {/* Una fila por sección con su objetivo en dinero. */}
      {reparto.map((s) => (
        <FilaDato
          key={s.id} // Clave única.
          punto={colorSeccion(s, colores)} // Puntito de color.
          etiqueta={`${s.nombre} · ${porcentajeATexto(s.porcentaje)}`} // Nombre y porcentaje.
          valor={dinero(resumen.objetivosPorSeccion.find((o) => o.id === s.id)?.importe ?? 0)} // Dinero.
        />
      ))}
      {/* Mensaje sobre si se cumple el objetivo de ahorro + inversión. */}
      {objetivo > 0 ? (
        <View style={estilos.mensaje}>
          {/* Icono verde (cumple) o naranja (no cumple). */}
          <Icono
            nombre={cubre ? 'checkmark-circle-outline' : 'alert-circle-outline'}
            color={cubre ? colores.ingreso : colores.aviso}
            tamano={18}
          />
          {/* Texto del mensaje. */}
          <Text style={[texto.normal, estilos.flexible]}>
            {cubre
              ? `Lo que te sobra este mes cubre tu objetivo de ahorro e inversión (${dinero(objetivo)}). Recuerda moverlo a tus cuentas de ahorro e inversión.`
              : `Para cumplir tu objetivo de ahorro e inversión (${dinero(objetivo)}) te faltan ${dinero(objetivo - Math.max(0, resumen.balance))}.`}
          </Text>
        </View>
      ) : null}
    </Tarjeta>
  );
}

// -----------------------------------------------------------------------------
// TarjetaCategorias
// -----------------------------------------------------------------------------
// Propiedades: el resumen del mes.
export function TarjetaCategorias({ resumen }: { resumen: ResumenMes }) {
  // Textos del modo actual.
  const { texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Si no hay gastos del día a día, no mostramos la tarjeta.
  if (resumen.gastosPorCategoria.length === 0) return null;
  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo="¿En qué gastas en el día a día?" icono="pricetags-outline">
      {/* Una fila por categoría (máximo 6, las de más gasto). */}
      {resumen.gastosPorCategoria.slice(0, 6).map((grupo) => {
        // Datos de la categoría.
        const categoria = buscarCategoria(grupo.categoriaId);
        // Devolvemos la fila.
        return (
          <View key={grupo.categoriaId} style={estilos.categoria}>
            {/* Cabecera: icono, nombre, importe y porcentaje. */}
            <View style={estilos.filaCategoria}>
              <Icono nombre={categoria.icono} color={categoria.color} tamano={18} />
              <Text style={[texto.normal, estilos.flexible]}>{categoria.nombre}</Text>
              <Text style={texto.normal}>{dinero(grupo.total)}</Text>
              <Text style={[texto.secundario, estilos.porcentaje]}>{formatearPorcentaje(grupo.proporcion)}</Text>
            </View>
            {/* Barra proporcional con el color de la categoría. */}
            <BarraProgreso proporcion={grupo.proporcion} color={categoria.color} alto={6} />
          </View>
        );
      })}
    </Tarjeta>
  );
}

// -----------------------------------------------------------------------------
// TarjetaPatrimonio
// -----------------------------------------------------------------------------
// Propiedades: el saldo total y el número de cuentas.
export function TarjetaPatrimonio({ total, numeroCuentas }: { total: number; numeroCuentas: number }) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Dibujamos la tarjeta.
  return (
    <Tarjeta
      titulo="Tu dinero"
      icono="wallet-outline"
      // Enlace a la página de Inicio, donde están las cuentas.
      derecha={<Boton titulo="Ver cuentas" variante="texto" compacto onPress={() => router.navigate('/')} />}
    >
      {/* Total. */}
      <Text style={[estilos.total, total < 0 && { color: colores.gasto }]}>{dinero(total)}</Text>
      {/* Número de cuentas. */}
      <Text style={texto.secundario}>
        {numeroCuentas === 1 ? 'En 1 cuenta' : `Repartido en ${numeroCuentas} cuentas`}
      </Text>
    </Tarjeta>
  );
}

// Estilos de las tarjetas (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Fila de mensaje con icono.
  mensaje: { flexDirection: 'row', gap: espacio.s, alignItems: 'flex-start' },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
  // Bloque de cada categoría.
  categoria: { gap: espacio.xs },
  // Fila de cabecera de categoría.
  filaCategoria: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  // Porcentaje con ancho fijo para que queden alineados.
  porcentaje: { width: 44, textAlign: 'right' },
  // Total grande.
  total: { fontSize: 26, fontWeight: '800', color: c.texto },
}));
