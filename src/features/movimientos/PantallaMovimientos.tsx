// =============================================================================
// PANTALLA "MOVIMIENTOS"
// -----------------------------------------------------------------------------
// De arriba abajo:
//   1. El periodo que se ve (un mes o varios), elegido con la rueda del iPhone.
//   2. El calendario del mes: cada día con lo que entró y salió. Tocar un día
//      filtra la lista para ver solo ese día. Si el periodo tiene varios meses,
//      se elige cuál de ellos enseña el calendario.
//   3. Los totales de ingresos y gastos del periodo.
//   4. Filtros (todos / gastos / ingresos), "Ingreso extra" e "Importar extracto".
//   5. El historial del periodo, agrupado por día.
//   6. Al final, el desplegable "Tus categorías" para crear y editar
//      categorías propias de gasto o de ingreso.
// El botón "+" apunta un gasto nuevo.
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
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Fechas legibles.
import { fechaLegible, mesEnFrase } from '@/compartido/fechas';
// Tema visual.
import { crearEstilos, espacio, radio, tipografia, useTema } from '@/compartido/tema';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Desplegable de las categorías propias.
import { TarjetaCategorias } from '@/features/categorias/TarjetaCategorias';
// Periodo elegido (un mes o varios) y su selector con ruedas.
import { mesesDelPeriodo, movimientosDelPeriodo, periodoActual } from '@/features/periodo/periodo';
import { SelectorPeriodo } from '@/features/periodo/SelectorPeriodo';
// Cálculos de movimientos.
import { agruparPorDia, movimientosDelMes, sumarImportes } from './calculos';
// Calendario del mes.
import { CalendarioMes } from './CalendarioMes';
// Categorías.
import { buscarCategoria } from './categorias';
// Tipos.
import type { Movimiento, TipoMovimiento } from './tipos';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Filtros posibles de la lista.
type Filtro = 'todos' | TipoMovimiento;

// Abre el formulario para apuntar un movimiento nuevo del tipo indicado.
function nuevoMovimiento(tipo: TipoMovimiento) {
  // Navegamos a /movimiento/nuevo pasando el tipo.
  router.push({ pathname: '/movimiento/[id]', params: { id: 'nuevo', tipo } });
}

// Días de movimientos que se dibujan en cada tanda de la lista.
const DIAS_POR_TANDA = 31;

// Componente de la pantalla.
export default function PantallaMovimientos() {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Mes elegido arriba.
  const mes = useAlmacen((estado) => estado.mesSeleccionado);
  // Rango elegido arriba (o null si es un solo mes).
  const rango = useAlmacen((estado) => estado.rango);
  // Todos los movimientos guardados.
  const movimientos = useAlmacen((estado) => estado.movimientos);
  // Cuentas, para mostrar en qué cuenta se hizo cada movimiento.
  const cuentas = useAlmacen((estado) => estado.cuentas);
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Filtro elegido (empieza mostrando todos).
  const [filtro, setFiltro] = useState<Filtro>('todos');
  // Día elegido en el calendario; null = ninguno.
  const [dia, setDia] = useState<string | null>(null);
  // Mes que enseña el calendario cuando el periodo tiene varios meses (null = el último).
  const [mesCalendario, setMesCalendario] = useState<string | null>(null);

  // Periodo que se ve (un mes o varios).
  const periodo = useMemo(() => periodoActual(mes, rango), [mes, rango]);
  // Meses del periodo.
  const meses = useMemo(() => mesesDelPeriodo(periodo), [periodo]);
  // Mes del calendario: el elegido si está dentro del periodo; si no, el último mes del periodo.
  const mesVisible = mesCalendario && meses.includes(mesCalendario) ? mesCalendario : periodo.hasta;
  // Movimientos del periodo (solo se recalcula si cambian los movimientos o el periodo).
  const delPeriodo = useMemo(() => movimientosDelPeriodo(movimientos, periodo), [movimientos, periodo]);
  // Movimientos del mes que enseña el calendario.
  const delMesCalendario = useMemo(() => movimientosDelMes(delPeriodo, mesVisible), [delPeriodo, mesVisible]);
  // Día elegido (solo si es del mes que enseña el calendario).
  const diaElegido = dia !== null && dia.startsWith(mesVisible) ? dia : null;
  // Movimientos según el filtro de tipo.
  const porTipo = filtro === 'todos' ? delPeriodo : delPeriodo.filter((m) => m.tipo === filtro);
  // Si hay un día elegido, solo ese día; si no, todo el periodo.
  const filtrados = diaElegido ? porTipo.filter((m) => m.fecha === diaElegido) : porTipo;
  // Agrupamos por día para la lista.
  const grupos = agruparPorDia(filtrados);
  // Nombre de cada cuenta por su id (buscar en un mapa es instantáneo, aunque haya cientos de movimientos).
  const nombresCuenta = useMemo(() => new Map(cuentas.map((c) => [c.id, c.nombre])), [cuentas]);
  // Cuántos días de la lista se dibujan. Para que la pantalla vaya fluida aunque haya cientos de
  // movimientos (por ejemplo, tras importar extractos), se dibujan por tandas: "Mostrar más" añade otra.
  // Si cambia el periodo, el filtro o el día, se vuelve a empezar por la primera tanda.
  const claveLista = `${periodo.desde}|${periodo.hasta}|${filtro}|${diaElegido ?? ''}`;
  // Tanda guardada (con la clave de la lista a la que pertenece).
  const [tanda, setTanda] = useState({ clave: claveLista, dias: DIAS_POR_TANDA });
  // Días visibles: los guardados si son de esta misma lista; si no, la primera tanda.
  const diasVisibles = tanda.clave === claveLista ? tanda.dias : DIAS_POR_TANDA;
  // Días que se dibujan ahora.
  const gruposVisibles = grupos.slice(0, diasVisibles);
  // Total de ingresos del periodo.
  const totalIngresos = sumarImportes(delPeriodo.filter((m) => m.tipo === 'ingreso'));
  // Total de gastos del periodo.
  const totalGastos = sumarImportes(delPeriodo.filter((m) => m.tipo === 'gasto'));

  // Quita el día elegido y el filtro (botón "Ver todos").
  function verTodo() {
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
    const cuenta = movimiento.cuentaId ? nombresCuenta.get(movimiento.cuentaId) : undefined;
    // Etiqueta para los cobros y pagos que vienen del plan mensual.
    const origen = movimiento.recurrenteId ? (movimiento.tipo === 'ingreso' ? t('Ingreso mensual') : t('Gasto fijo')) : null;
    // Si la nota ocupa el título, mostramos la categoría aquí.
    const nombreCategoria = movimiento.nota ? categoria.nombre : null;
    // Unimos las partes que existan con " · ".
    return [nombreCategoria, origen, cuenta].filter(Boolean).join(' · ');
  }

  // Dibujamos la pantalla.
  return (
    // Pantalla con botón flotante para apuntar un gasto.
    <Pantalla flotante={<BotonFlotante etiqueta={t('Apuntar gasto')} onPress={() => nuevoMovimiento('gasto')} />}>
      {/* Periodo que se ve (justo encima del calendario). */}
      <SelectorPeriodo />
      {/* Calendario del mes (con píldoras si el periodo tiene varios meses). */}
      <CalendarioMes
        mes={mesVisible} // Mes que se ve.
        movimientos={delMesCalendario} // Sus movimientos.
        seleccionado={diaElegido} // Día elegido.
        onSeleccionar={setDia} // Elegir o quitar un día.
        mesesElegibles={meses} // Meses del periodo.
        onCambiarMes={(m) => {
          // Enseñamos ese mes...
          setMesCalendario(m);
          // ...y quitamos el día elegido.
          setDia(null);
        }}
      />
      {/* Fila con los totales de ingresos y gastos del periodo. */}
      <View style={estilos.totales}>
        {/* Total de ingresos. */}
        <Tarjeta estilo={estilos.total}>
          {/* Icono y etiqueta. */}
          <View style={estilos.etiquetaTotal}>
            <View style={[estilos.circulo, { backgroundColor: colores.ingresoSuave }]}>
              <Icono nombre="arrow-down" tamano={14} color={colores.ingreso} />
            </View>
            <Text style={texto.secundario}>{t('Ingresos')}</Text>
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
            <Text style={texto.secundario}>{t('Gastos')}</Text>
          </View>
          {/* Cifra. */}
          <Text style={[estilos.cifra, { color: colores.gasto }]} numberOfLines={1}>
            {dinero(totalGastos)}
          </Text>
        </Tarjeta>
      </View>
      {/* Filtros y botón para apuntar un ingreso extra. */}
      <View style={estilos.filtros}>
        {/* Selector del filtro. */}
        <SelectorOpciones<Filtro>
          opciones={[
            { valor: 'todos', etiqueta: t('Todos') }, // Sin filtrar.
            { valor: 'gasto', etiqueta: t('Gastos') }, // Solo gastos.
            { valor: 'ingreso', etiqueta: t('Ingresos') }, // Solo ingresos.
          ]}
          valor={filtro}
          onCambiar={setFiltro}
        />
      </View>
      {/* Acciones: apuntar un ingreso suelto o importar el extracto del banco. */}
      <View style={estilos.acciones}>
        <Boton titulo={t('Ingreso extra')} icono="add-circle-outline" variante="texto" compacto onPress={() => nuevoMovimiento('ingreso')} />
        <Boton titulo={t('Importar extracto')} icono="document-attach-outline" variante="texto" compacto onPress={() => router.push('/importar-extracto')} />
      </View>

      {/* Aviso de que la lista está filtrada por un día del calendario. */}
      {diaElegido ? (
        <View style={estilos.aviso}>
          {/* Icono de calendario. */}
          <Icono nombre="calendar-outline" tamano={16} color={colores.primario} />
          {/* Qué día se está viendo. */}
          <Text style={[texto.normal, estilos.avisoTexto]} numberOfLines={1}>
            {t('Solo el')}{' '}{mesEnFrase(fechaLegible(diaElegido))} · {filtrados.length === 1 ? t('1 movimiento') : t('{0} movimientos', filtrados.length)}
          </Text>
          {/* Botón para volver a ver todo el periodo. */}
          <Boton titulo={t('Ver todos')} variante="texto" compacto onPress={verTodo} />
        </View>
      ) : null}

      {/* Si no hay movimientos, mensaje vacío; si los hay, una tarjeta por día. */}
      {grupos.length === 0 ? (
        // Tarjeta del mensaje vacío.
        <Tarjeta>
          <EstadoVacio
            icono="receipt-outline"
            titulo={t('Sin movimientos')}
            mensaje={t('No hay movimientos en este periodo. Pulsa el botón + para apuntar un gasto. El cobro del sueldo y el pago de los gastos fijos se marcan desde la pestaña Plan.')}
          />
        </Tarjeta>
      ) : (
        // Recorremos los días de las tandas visibles.
        gruposVisibles.map((grupo) => (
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

      {/* Si quedan días sin dibujar, botón para ver la siguiente tanda. */}
      {grupos.length > diasVisibles ? (
        <Boton
          titulo={t('Mostrar más ({0} días)', grupos.length - diasVisibles)}
          icono="chevron-down"
          variante="secundario"
          onPress={() => setTanda({ clave: claveLista, dias: diasVisibles + DIAS_POR_TANDA })}
        />
      ) : null}

      {/* Categorías propias (crear, editar y borrar). */}
      <TarjetaCategorias />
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
  // Aviso de filtro por día.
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
