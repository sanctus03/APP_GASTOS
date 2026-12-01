// =============================================================================
// PANTALLA "MOVIMIENTOS"
// -----------------------------------------------------------------------------
// Lista de todos los gastos e ingresos del mes elegido, agrupados por día.
// Arriba se ven los totales del mes y dos formas de verlos (se elige arriba):
//   - Categorías: gráfico de quesitos con el reparto de los gastos. Tocar un
//     quesito filtra la lista para ver solo los gastos de esa categoría.
//   - Calendario: cada día con lo que entró y salió. Tocar un día filtra la
//     lista para ver solo ese día.
// Debajo, unos filtros (todos / gastos / ingresos) y la lista. El botón "+"
// apunta un gasto nuevo y "Importar extracto" carga el PDF del banco.
// =============================================================================

// Navegación entre pantallas.
import { router } from 'expo-router';
// useMemo evita repetir cálculos si los datos no cambian; useState guarda el filtro.
import { useMemo, useState } from 'react';
// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
import { BotonFlotante, EstadoVacio, FilaLista } from '@/compartido/componentes/Listas';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { SelectorMes } from '@/compartido/componentes/SelectorMes';
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Fechas legibles.
import { fechaLegible } from '@/compartido/fechas';
// Tema visual.
import { crearEstilos, espacio, radio, tipografia, useTema } from '@/compartido/tema';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Cálculos de movimientos.
import { agruparPorDia, movimientosDelMes, quesitosPorCategoria, sumarImportes } from './calculos';
// Calendario del mes.
import { CalendarioMes } from './CalendarioMes';
// Categorías.
import { buscarCategoria } from './categorias';
// Tarjeta del gráfico de quesitos.
import { aspectoQuesito, TarjetaGastosCategoria } from './TarjetaGastosCategoria';
// Tipos.
import type { Movimiento, TipoMovimiento } from './tipos';

// Filtros posibles de la lista.
type Filtro = 'todos' | TipoMovimiento;
// Formas de ver el mes: por categorías (quesitos) o por días (calendario).
type Vista = 'categorias' | 'calendario';

// Abre el formulario para apuntar un movimiento nuevo del tipo indicado.
function nuevoMovimiento(tipo: TipoMovimiento) {
  // Navegamos a /movimiento/nuevo pasando el tipo.
  router.push({ pathname: '/movimiento/[id]', params: { id: 'nuevo', tipo } });
}

// Componente de la pantalla.
export default function PantallaMovimientos() {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Mes que se está viendo.
  const mes = useAlmacen((estado) => estado.mesSeleccionado);
  // Todos los movimientos guardados.
  const movimientos = useAlmacen((estado) => estado.movimientos);
  // Cuentas, para mostrar en qué cuenta se hizo cada movimiento.
  const cuentas = useAlmacen((estado) => estado.cuentas);
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Filtro elegido (empieza mostrando todos).
  const [filtro, setFiltro] = useState<Filtro>('todos');
  // Quesito (categoría) elegido en el gráfico; null = ninguno.
  const [categoria, setCategoria] = useState<string | null>(null);
  // Forma de ver el mes (empieza por categorías).
  const [vista, setVista] = useState<Vista>('categorias');
  // Día elegido en el calendario; null = ninguno.
  const [dia, setDia] = useState<string | null>(null);

  // Movimientos del mes (solo se recalcula si cambian los movimientos o el mes).
  const delMes = useMemo(() => movimientosDelMes(movimientos, mes), [movimientos, mes]);
  // Gastos del mes.
  const gastosMes = useMemo(() => delMes.filter((m) => m.tipo === 'gasto'), [delMes]);
  // Quesitos del gráfico (gastos por categoría).
  const quesitos = useMemo(() => quesitosPorCategoria(gastosMes), [gastosMes]);
  // Quesito elegido (solo en la vista de categorías); si ya no existe (por ejemplo, al cambiar de mes) se ignora.
  const quesitoElegido = vista === 'categorias' ? (quesitos.find((q) => q.id === categoria) ?? null) : null;
  // Día elegido (solo en la vista de calendario y si es de este mes).
  const diaElegido = vista === 'calendario' && dia !== null && dia.startsWith(mes) ? dia : null;
  // Movimientos según el filtro de tipo.
  const porTipo = filtro === 'todos' ? delMes : delMes.filter((m) => m.tipo === filtro);
  // Aplicamos el filtro: la categoría o el día elegidos mandan; si no, el filtro de tipo.
  const filtrados = quesitoElegido
    ? gastosMes.filter((m) => quesitoElegido.categoriaIds.includes(m.categoriaId)) // Solo esa categoría.
    : diaElegido
      ? porTipo.filter((m) => m.fecha === diaElegido) // Solo ese día.
      : porTipo; // Según el tipo.
  // Agrupamos por día para la lista.
  const grupos = agruparPorDia(filtrados);
  // Total de ingresos del mes.
  const totalIngresos = sumarImportes(delMes.filter((m) => m.tipo === 'ingreso'));
  // Total de gastos del mes.
  const totalGastos = sumarImportes(gastosMes);

  // Al elegir un quesito: lo guardamos y la lista pasa a mostrar gastos.
  function elegirCategoria(id: string | null) {
    // Guardamos el quesito elegido (o null).
    setCategoria(id);
    // Si se ha elegido uno, el filtro de tipo pasa a "Gastos" para que cuadre.
    if (id) setFiltro('gasto');
  }

  // Al cambiar el filtro de tipo: se quita la categoría elegida.
  function cambiarFiltro(nuevo: Filtro) {
    // Guardamos el filtro.
    setFiltro(nuevo);
    // Y quitamos la categoría para ver todo lo de ese tipo.
    setCategoria(null);
  }

  // Quita la categoría y el día elegidos (botón "Ver todos").
  function verTodo() {
    // Sin categoría.
    setCategoria(null);
    // Sin día.
    setDia(null);
    // Todos los tipos.
    setFiltro('todos');
  }

  // Construye el subtítulo de un movimiento: categoría, si es fijo y la cuenta.
  function subtitulo(movimiento: Movimiento): string {
    // Datos de la categoría.
    const categoria = buscarCategoria(movimiento.categoriaId);
    // Nombre de la cuenta (si tiene).
    const cuenta = cuentas.find((c) => c.id === movimiento.cuentaId)?.nombre;
    // Etiqueta para los cobros y pagos que vienen del plan mensual.
    const origen = movimiento.recurrenteId ? (movimiento.tipo === 'ingreso' ? 'Ingreso mensual' : 'Gasto fijo') : null;
    // Si la nota ocupa el título, mostramos la categoría aquí.
    const nombreCategoria = movimiento.nota ? categoria.nombre : null;
    // Unimos las partes que existan con " · ".
    return [nombreCategoria, origen, cuenta].filter(Boolean).join(' · ');
  }

  // Dibujamos la pantalla.
  return (
    // Pantalla con botón flotante para apuntar un gasto.
    <Pantalla flotante={<BotonFlotante etiqueta="Apuntar gasto" onPress={() => nuevoMovimiento('gasto')} />}>
      {/* Selector de mes. */}
      <SelectorMes />
      {/* Fila con los totales de ingresos y gastos. */}
      <View style={estilos.totales}>
        {/* Total de ingresos. */}
        <Tarjeta estilo={estilos.total}>
          {/* Icono y etiqueta. */}
          <View style={estilos.etiquetaTotal}>
            <View style={[estilos.circulo, { backgroundColor: colores.ingresoSuave }]}>
              <Icono nombre="arrow-down" tamano={14} color={colores.ingreso} />
            </View>
            <Text style={texto.secundario}>Ingresos</Text>
          </View>
          {/* Cifra. */}
          <Text style={[estilos.cifra, { color: colores.ingreso }]} numberOfLines={1}>
            {dinero(totalIngresos)}
          </Text>
        </Tarjeta>
        {/* Total de gastos. */}
        <Tarjeta estilo={estilos.total}>
          {/* Icono y etiqueta. */}
          <View style={estilos.etiquetaTotal}>
            <View style={[estilos.circulo, { backgroundColor: colores.gastoSuave }]}>
              <Icono nombre="arrow-up" tamano={14} color={colores.gasto} />
            </View>
            <Text style={texto.secundario}>Gastos</Text>
          </View>
          {/* Cifra. */}
          <Text style={[estilos.cifra, { color: colores.gasto }]} numberOfLines={1}>
            {dinero(totalGastos)}
          </Text>
        </Tarjeta>
      </View>
      {/* Gráfico de quesitos (solo si hay gastos este mes). */}
      {/* Elegir cómo ver el mes: por categorías o en un calendario. */}
      <SelectorOpciones<Vista>
        opciones={[
          { valor: 'categorias', etiqueta: 'Por categorías', icono: 'pie-chart-outline' }, // Quesitos.
          { valor: 'calendario', etiqueta: 'Calendario', icono: 'calendar-outline' }, // Días.
        ]}
        valor={vista}
        onCambiar={setVista}
      />
      {/* Vista por categorías: gráfico de quesitos (solo si hay gastos este mes). */}
      {vista === 'categorias' && quesitos.length > 0 ? (
        <TarjetaGastosCategoria quesitos={quesitos} total={totalGastos} seleccionado={quesitoElegido?.id ?? null} onSeleccionar={elegirCategoria} />
      ) : null}
      {/* Vista de calendario. */}
      {vista === 'calendario' ? <CalendarioMes mes={mes} movimientos={delMes} seleccionado={diaElegido} onSeleccionar={setDia} /> : null}
      {/* Filtros y botón para apuntar un ingreso extra. */}
      <View style={estilos.filtros}>
        {/* Selector del filtro. */}
        <SelectorOpciones<Filtro>
          opciones={[
            { valor: 'todos', etiqueta: 'Todos' }, // Sin filtrar.
            { valor: 'gasto', etiqueta: 'Gastos' }, // Solo gastos.
            { valor: 'ingreso', etiqueta: 'Ingresos' }, // Solo ingresos.
          ]}
          valor={filtro}
          onCambiar={cambiarFiltro}
        />
      </View>
      {/* Acciones: apuntar un ingreso suelto o importar el extracto del banco. */}
      <View style={estilos.acciones}>
        <Boton titulo="Ingreso extra" icono="add-circle-outline" variante="texto" compacto onPress={() => nuevoMovimiento('ingreso')} />
        <Boton titulo="Importar extracto" icono="document-attach-outline" variante="texto" compacto onPress={() => router.push('/importar-extracto')} />
      </View>

      {/* Aviso de que la lista está filtrada por una categoría, con botón para quitarlo. */}
      {quesitoElegido ? (
        <View style={estilos.aviso}>
          {/* Icono de la categoría. */}
          <Icono nombre={aspectoQuesito(quesitoElegido.id, colores).icono} tamano={16} color={colores.primario} />
          {/* Qué se está viendo. */}
          <Text style={[texto.normal, estilos.avisoTexto]} numberOfLines={1}>
            Solo {aspectoQuesito(quesitoElegido.id, colores).nombre.toLowerCase()} ·{' '}
            {filtrados.length === 1 ? '1 gasto' : `${filtrados.length} gastos`}
          </Text>
          {/* Botón para volver a ver todo. */}
          <Boton titulo="Ver todos" variante="texto" compacto onPress={verTodo} />
        </View>
      ) : null}
      {/* Aviso de que la lista está filtrada por un día del calendario. */}
      {diaElegido ? (
        <View style={estilos.aviso}>
          {/* Icono de calendario. */}
          <Icono nombre="calendar-outline" tamano={16} color={colores.primario} />
          {/* Qué día se está viendo. */}
          <Text style={[texto.normal, estilos.avisoTexto]} numberOfLines={1}>
            Solo el {fechaLegible(diaElegido).toLowerCase()} · {filtrados.length === 1 ? '1 movimiento' : `${filtrados.length} movimientos`}
          </Text>
          {/* Botón para volver a ver todo el mes. */}
          <Boton titulo="Ver todos" variante="texto" compacto onPress={verTodo} />
        </View>
      ) : null}

      {/* Si no hay movimientos, mensaje vacío; si los hay, una tarjeta por día. */}
      {grupos.length === 0 ? (
        // Tarjeta del mensaje vacío.
        <Tarjeta>
          <EstadoVacio
            icono="receipt-outline"
            titulo="Sin movimientos"
            mensaje="Pulsa el botón + para apuntar un gasto. El cobro del sueldo y el pago de los gastos fijos se marcan desde la pestaña Plan."
          />
        </Tarjeta>
      ) : (
        // Recorremos los días.
        grupos.map((grupo) => (
          // Tarjeta del día con su balance a la derecha.
          <Tarjeta
            key={grupo.fecha} // Clave única: la fecha.
            titulo={fechaLegible(grupo.fecha)} // "Martes, 1 de diciembre".
            derecha={<Text style={texto.secundario}>{dinero(grupo.balance)}</Text>} // Balance del día.
          >
            {/* Una fila por movimiento. */}
            {grupo.movimientos.map((movimiento) => {
              // Datos de la categoría del movimiento.
              const categoria = buscarCategoria(movimiento.categoriaId);
              // ¿Es un gasto?
              const esGasto = movimiento.tipo === 'gasto';
              // Devolvemos la fila.
              return (
                <FilaLista
                  key={movimiento.id} // Clave única.
                  icono={categoria.icono} // Icono de la categoría.
                  colorIcono={categoria.color} // Color de la categoría.
                  titulo={movimiento.nota || categoria.nombre} // La nota o, si no hay, la categoría.
                  subtitulo={subtitulo(movimiento)} // Detalles.
                  valor={`${esGasto ? '−' : '+'}${dinero(movimiento.importe)}`} // Importe con signo.
                  colorValor={esGasto ? colores.gasto : colores.ingreso} // Rojo o verde.
                  onPress={() => router.push({ pathname: '/movimiento/[id]', params: { id: movimiento.id } })} // Editar.
                />
              );
            })}
          </Tarjeta>
        ))
      )}
    </Pantalla>
  );
}

// Estilos de la pantalla (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Fila de totales.
  totales: { flexDirection: 'row', gap: espacio.m },
  // Cada total ocupa la mitad.
  total: { flex: 1, gap: espacio.s },
  // Icono y etiqueta de cada total.
  etiquetaTotal: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  // Circulito del icono.
  circulo: { width: 24, height: 24, borderRadius: radio.total, alignItems: 'center', justifyContent: 'center' },
  // Cifra de los totales.
  cifra: { fontSize: tipografia.titulo, fontWeight: '800', letterSpacing: -0.3 },
  // Aviso de filtro por categoría.
  aviso: {
    flexDirection: 'row', // En fila.
    alignItems: 'center', // Centrado en vertical.
    gap: espacio.s, // Separación.
    backgroundColor: c.primarioSuave, // Fondo suave del color principal.
    borderRadius: radio.m, // Esquinas redondeadas.
    paddingLeft: espacio.m, // Relleno a la izquierda.
    paddingVertical: espacio.xs, // Relleno vertical.
  },
  // Texto del aviso: ocupa el espacio libre.
  avisoTexto: { flex: 1, fontWeight: '600' },
  // Fila de filtros.
  filtros: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: espacio.s },
  // Fila de acciones (ingreso extra e importar extracto).
  acciones: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: espacio.s, marginTop: -espacio.s },
}));
