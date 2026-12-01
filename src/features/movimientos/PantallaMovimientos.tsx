// =============================================================================
// PANTALLA "MOVIMIENTOS"
// -----------------------------------------------------------------------------
// Lista de todos los gastos e ingresos del mes elegido, agrupados por día.
// Arriba se ven los totales del mes y unos filtros (todos / gastos / ingresos).
// El botón "+" apunta un gasto nuevo.
// =============================================================================

// Navegación entre pantallas.
import { router } from 'expo-router';
// useMemo evita repetir cálculos si los datos no cambian; useState guarda el filtro.
import { useMemo, useState } from 'react';
// Componentes básicos de React Native.
import { StyleSheet, Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { BotonFlotante, EstadoVacio, FilaLista } from '@/compartido/componentes/Listas';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { SelectorMes } from '@/compartido/componentes/SelectorMes';
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Fechas legibles.
import { fechaLegible } from '@/compartido/fechas';
// Tema visual.
import { colores, espacio, estilosTexto, tipografia } from '@/compartido/tema';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Cálculos de movimientos.
import { agruparPorDia, movimientosDelMes, sumarImportes } from './calculos';
// Categorías.
import { buscarCategoria } from './categorias';
// Tipos.
import type { Movimiento, TipoMovimiento } from './tipos';

// Filtros posibles de la lista.
type Filtro = 'todos' | TipoMovimiento;

// Abre el formulario para apuntar un movimiento nuevo del tipo indicado.
function nuevoMovimiento(tipo: TipoMovimiento) {
  // Navegamos a /movimiento/nuevo pasando el tipo.
  router.push({ pathname: '/movimiento/[id]', params: { id: 'nuevo', tipo } });
}

// Componente de la pantalla.
export default function PantallaMovimientos() {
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

  // Movimientos del mes (solo se recalcula si cambian los movimientos o el mes).
  const delMes = useMemo(() => movimientosDelMes(movimientos, mes), [movimientos, mes]);
  // Aplicamos el filtro.
  const filtrados = filtro === 'todos' ? delMes : delMes.filter((m) => m.tipo === filtro);
  // Agrupamos por día para la lista.
  const grupos = agruparPorDia(filtrados);
  // Total de ingresos del mes.
  const totalIngresos = sumarImportes(delMes.filter((m) => m.tipo === 'ingreso'));
  // Total de gastos del mes.
  const totalGastos = sumarImportes(delMes.filter((m) => m.tipo === 'gasto'));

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
          <Text style={estilosTexto.secundario}>Ingresos</Text>
          <Text style={[estilos.cifra, { color: colores.ingreso }]}>{dinero(totalIngresos)}</Text>
        </Tarjeta>
        {/* Total de gastos. */}
        <Tarjeta estilo={estilos.total}>
          <Text style={estilosTexto.secundario}>Gastos</Text>
          <Text style={[estilos.cifra, { color: colores.gasto }]}>{dinero(totalGastos)}</Text>
        </Tarjeta>
      </View>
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
          onCambiar={setFiltro}
        />
        {/* Botón para apuntar un ingreso suelto. */}
        <Boton titulo="Ingreso extra" icono="add-circle-outline" variante="texto" compacto onPress={() => nuevoMovimiento('ingreso')} />
      </View>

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
            derecha={<Text style={estilosTexto.secundario}>{dinero(grupo.balance)}</Text>} // Balance del día.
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

// Estilos de la pantalla.
const estilos = StyleSheet.create({
  // Fila de totales.
  totales: { flexDirection: 'row', gap: espacio.m },
  // Cada total ocupa la mitad.
  total: { flex: 1, gap: espacio.xs },
  // Cifra de los totales.
  cifra: { fontSize: tipografia.subtitulo, fontWeight: '800' },
  // Fila de filtros y botón.
  filtros: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: espacio.s },
});
