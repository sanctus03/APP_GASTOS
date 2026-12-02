// =============================================================================
// PANTALLA "PLAN MENSUAL" (INGRESOS MENSUALES Y GASTOS FIJOS)
// -----------------------------------------------------------------------------
// Aquí el usuario configura lo que se repite cada mes:
//   - Ingresos mensuales: sueldo, pensión, alquiler cobrado...
//   - Gastos fijos: alquiler o hipoteca, luz, internet, gimnasio...
// En cada mes puede marcar cada uno como "cobrado" o "pagado". Al marcarlo se
// apunta el movimiento real y se actualiza el saldo de su cuenta.
// =============================================================================

// Navegación.
import { router } from 'expo-router';
// Componentes básicos de React Native.
import { Pressable, Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
import { FilaDato, FilaLista } from '@/compartido/componentes/Listas';
import { Pantalla } from '@/compartido/componentes/Pantalla';
// Selector del mes con las ruedas estilo iPhone.
import { SelectorPeriodo } from '@/features/periodo/SelectorPeriodo';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { crearEstilos, espacio, radio, tipografia, useTema } from '@/compartido/tema';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Categorías (para el icono de cada fila).
import { buscarCategoria } from '@/features/movimientos/categorias';
// Cálculos de movimientos.
import { sumarImportes } from '@/features/movimientos/calculos';
// Tipos de movimiento.
import type { TipoMovimiento } from '@/features/movimientos/tipos';
// Cálculos del plan mensual.
import { movimientosDeRecurrente, totalRecurrentesDelMes } from './calculos';
// Tipos del plan mensual.
import type { Recurrente } from './tipos';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Abre el formulario de un ingreso mensual o gasto fijo ('nuevo' o su id).
function abrirRecurrente(id: string, tipo: TipoMovimiento) {
  // Navegamos a /recurrente/[id] con el tipo.
  router.push({ pathname: '/recurrente/[id]', params: { id, tipo } });
}

// Componente de la pantalla.
export default function PantallaPlanMensual() {
  // Colores y textos del modo actual (claro u oscuro).
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Datos del almacén.
  const mes = useAlmacen((estado) => estado.mesSeleccionado); // Mes que se está viendo.
  const recurrentes = useAlmacen((estado) => estado.recurrentes); // Ingresos y gastos fijos.
  const movimientos = useAlmacen((estado) => estado.movimientos); // Movimientos.
  const cuentas = useAlmacen((estado) => estado.cuentas); // Cuentas.
  const marcarRecurrente = useAlmacen((estado) => estado.marcarRecurrente); // Acción de marcar.
  // Función para mostrar importes.
  const dinero = useMoneda();

  // Ingresos mensuales ordenados por día del mes.
  const ingresos = recurrentes.filter((r) => r.tipo === 'ingreso').sort((a, b) => a.diaDelMes - b.diaDelMes);
  // Gastos fijos ordenados por día del mes.
  const fijos = recurrentes.filter((r) => r.tipo === 'gasto').sort((a, b) => a.diaDelMes - b.diaDelMes);
  // Total de ingresos mensuales de este mes (reales + previstos).
  const totalIngresos = totalRecurrentesDelMes(recurrentes, movimientos, mes, 'ingreso');
  // Total de gastos fijos de este mes (reales + previstos).
  const totalFijos = totalRecurrentesDelMes(recurrentes, movimientos, mes, 'gasto');

  // Dibuja la fila de un ingreso mensual o gasto fijo, con su casilla de "cobrado/pagado".
  function fila(recurrente: Recurrente) {
    // Movimientos reales de este recurrente en el mes.
    const reales = movimientosDeRecurrente(movimientos, recurrente.id, mes);
    // Está marcado si tiene algún movimiento real.
    const marcado = reales.length > 0;
    // Importe a mostrar: el real si está marcado, el previsto si no.
    const importe = marcado ? sumarImportes(reales) : recurrente.importe;
    // Categoría para el icono.
    const categoria = buscarCategoria(recurrente.categoriaId);
    // Nombre de la cuenta asociada, si la hay.
    const cuenta = cuentas.find((c) => c.id === recurrente.cuentaId)?.nombre;
    // Texto del estado: "Cobrado"/"Pagado" o "Previsto".
    const estado = marcado ? (recurrente.tipo === 'ingreso' ? t('Cobrado') : t('Pagado')) : t('Previsto');
    // Devolvemos la fila.
    return (
      <FilaLista
        key={recurrente.id} // Clave única.
        icono={categoria.icono} // Icono de la categoría.
        colorIcono={categoria.color} // Color de la categoría.
        titulo={recurrente.nombre} // Nombre.
        subtitulo={[t('Día {0}', recurrente.diaDelMes), estado, cuenta].filter(Boolean).join(' · ')} // Detalles.
        valor={dinero(importe)} // Importe.
        colorValor={recurrente.tipo === 'ingreso' ? colores.ingreso : colores.gasto} // Verde o rojo.
        onPress={() => abrirRecurrente(recurrente.id, recurrente.tipo)} // Editar.
        extra={
          // Casilla para marcar/desmarcar como cobrado o pagado.
          <Pressable
            onPress={() => marcarRecurrente(recurrente.id, mes, !marcado)} // Cambia el estado.
            hitSlop={8} // Zona táctil ampliada.
            accessibilityRole="checkbox" // Es una casilla.
            accessibilityState={{ checked: marcado }} // Marcada o no.
            accessibilityLabel={t('Marcar {0} como {1}', recurrente.nombre, recurrente.tipo === 'ingreso' ? t('cobrado') : t('pagado'))}
            style={[estilos.casilla, marcado && estilos.casillaMarcada]} // Estilo.
          >
            {/* Icono de marca si está marcado. */}
            {marcado ? <Icono nombre="checkmark" tamano={18} color={colores.blanco} /> : null}
          </Pressable>
        }
      />
    );
  }

  // Dibujamos la pantalla.
  return (
    <Pantalla>
      {/* Selector de mes. */}
      <SelectorPeriodo soloMes />
      {/* Explicación breve. */}
      <Text style={texto.secundario}>
        {t('Configura lo que se repite cada mes. Marca la casilla cuando lo cobres o lo pagues: se apuntará como movimiento y se actualizará el saldo de la cuenta. Mientras no lo marques, se usa el importe previsto.')}</Text>

      {/* Tarjeta de ingresos mensuales. */}
      <Tarjeta titulo={t('Ingresos mensuales')} derecha={<Text style={[estilos.total, { color: colores.ingreso }]}>{dinero(totalIngresos)}</Text>}>
        {/* Lista o mensaje si está vacía. */}
        {ingresos.length > 0 ? (
          ingresos.map(fila)
        ) : (
          <Text style={texto.secundario}>{t('Añade tu sueldo y cualquier otro ingreso que recibas cada mes.')}</Text>
        )}
        {/* Botón para añadir. */}
        <Boton titulo={t('Añadir ingreso mensual')} icono="add" variante="secundario" onPress={() => abrirRecurrente('nuevo', 'ingreso')} />
      </Tarjeta>

      {/* Tarjeta de gastos fijos. */}
      <Tarjeta titulo={t('Gastos fijos')} derecha={<Text style={[estilos.total, { color: colores.gasto }]}>{dinero(totalFijos)}</Text>}>
        {/* Lista o mensaje si está vacía. */}
        {fijos.length > 0 ? (
          fijos.map(fila)
        ) : (
          <Text style={texto.secundario}>
            {t('Añade lo que pagas todos los meses: alquiler o hipoteca, luz, agua, internet, seguros, suscripciones...')}</Text>
        )}
        {/* Botón para añadir. */}
        <Boton titulo={t('Añadir gasto fijo')} icono="add" variante="secundario" onPress={() => abrirRecurrente('nuevo', 'gasto')} />
      </Tarjeta>

      {/* Tarjeta de resumen: lo que queda libre tras los fijos. */}
      <Tarjeta titulo={t('Lo que te queda cada mes')}>
        {/* Ingresos. */}
        <FilaDato etiqueta={t('Ingresos mensuales')} valor={dinero(totalIngresos)} color={colores.ingreso} />
        {/* Fijos. */}
        <FilaDato etiqueta={t('Gastos fijos')} valor={`−${dinero(totalFijos)}`} color={colores.gasto} />
        {/* Línea separadora. */}
        <View style={estilos.separador} />
        {/* Diferencia. */}
        <FilaDato
          etiqueta={t('Libre tras gastos fijos')}
          valor={dinero(totalIngresos - totalFijos)}
          color={totalIngresos - totalFijos < 0 ? colores.gasto : colores.texto}
          destacado
        />
        {/* Explicación de qué pasa con ese dinero. */}
        <Text style={texto.secundario}>
          {t('Con este dinero se cubren tus gastos del día a día, tu ahorro y tu inversión. Mira la pestaña Resumen para ver cuánto puedes gastar.')}</Text>
      </Tarjeta>
    </Pantalla>
  );
}

// Estilos de la pantalla (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Total en la cabecera de cada tarjeta.
  total: { fontSize: tipografia.normal, fontWeight: '800' },
  // Casilla vacía (círculo con borde).
  casilla: {
    width: 28, // Ancho.
    height: 28, // Alto.
    borderRadius: radio.total, // Redonda.
    borderWidth: 2, // Borde.
    borderColor: c.borde, // Gris.
    alignItems: 'center', // Icono centrado.
    justifyContent: 'center', // Icono centrado.
    marginLeft: espacio.xs, // Separación del importe.
  },
  // Casilla marcada (verde).
  casillaMarcada: { backgroundColor: c.primario, borderColor: c.primario },
  // Línea fina gris.
  separador: { height: 1, backgroundColor: c.borde },
}));
