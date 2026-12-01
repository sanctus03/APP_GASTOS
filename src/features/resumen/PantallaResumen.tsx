// =============================================================================
// PANTALLA "RESUMEN" (PANTALLA PRINCIPAL)
// -----------------------------------------------------------------------------
// Arriba se elige qué ver: el MES o el AÑO entero (ver features/anual).
// En la vista de mes junta toda la información del mes elegido:
//   1. Capacidad de gasto: cuánto te queda para gastar y a qué ritmo vas.
//   2. Ingresos y gastos del mes.
//   3. Tu reparto: objetivos de ahorro e inversión.
//   4. En qué categorías gastas.
//   5. Tu dinero total en cuentas.
// Si todavía no hay ingresos, muestra la guía de primeros pasos.
// =============================================================================

// useMemo evita repetir cálculos si los datos no han cambiado; useState guarda la vista elegida.
import { useMemo, useState } from 'react';

// Componentes compartidos.
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { SelectorMes } from '@/compartido/componentes/SelectorMes';
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
// Fecha de hoy.
import { hoyTexto } from '@/compartido/fechas';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Vista del año entero.
import { VistaAnual } from '@/features/anual/VistaAnual';
// Saldo total de las cuentas.
import { saldoTotal } from '@/features/cuentas/calculos';
// Saber si un ingreso/gasto fijo está marcado.
import { estaMarcado } from '@/features/plan-mensual/calculos';
// Cálculo principal.
import { calcularResumenMes, mediaGastoVariable } from './capacidad';
// Guía de inicio.
import { PrimerosPasos } from './PrimerosPasos';
// Tarjetas del resumen.
import { TarjetaCapacidad } from './TarjetaCapacidad';
import { TarjetaBalance, TarjetaCategorias, TarjetaPatrimonio, TarjetaReparto } from './TarjetasResumen';

// Vistas posibles del resumen: un mes o un año.
type Vista = 'mes' | 'anio';

// Componente de la pantalla.
export default function PantallaResumen() {
  // Datos del almacén.
  const mes = useAlmacen((estado) => estado.mesSeleccionado); // Mes elegido.
  const movimientos = useAlmacen((estado) => estado.movimientos); // Movimientos.
  const recurrentes = useAlmacen((estado) => estado.recurrentes); // Ingresos y fijos.
  const reparto = useAlmacen((estado) => estado.reparto); // Porcentajes.
  const baseReparto = useAlmacen((estado) => estado.baseReparto); // Base del reparto.
  const cuentas = useAlmacen((estado) => estado.cuentas); // Cuentas.
  const cambiarMes = useAlmacen((estado) => estado.cambiarMes); // Cambia el mes elegido.
  // Vista elegida (mes o año).
  const [vista, setVista] = useState<Vista>('mes');

  // Cálculo completo del mes (solo se repite si cambia alguno de los datos).
  const resumen = useMemo(
    () => calcularResumenMes({ movimientos, recurrentes, reparto, baseReparto }, mes, hoyTexto()), // Cálculo.
    [movimientos, recurrentes, reparto, baseReparto, mes], // Datos de los que depende.
  );
  // Gasto medio de los meses anteriores.
  const media = useMemo(() => mediaGastoVariable(movimientos, mes), [movimientos, mes]);
  // ¿Hay algún ingreso o gasto fijo sin marcar en este mes? (entonces hay importes previstos).
  const hayPrevistos = recurrentes.some((r) => !estaMarcado(movimientos, r.id, mes));

  // Abre el resumen de un mes desde la vista del año.
  function verMes(nuevoMes: string) {
    // Elegimos el mes.
    cambiarMes(nuevoMes);
    // Y pasamos a la vista de mes.
    setVista('mes');
  }

  // Dibujamos la pantalla.
  return (
    <Pantalla>
      {/* Mes o año (solo cuando ya hay ingresos o movimientos). */}
      {resumen.estado !== 'sin-ingresos' || movimientos.length > 0 ? (
        <SelectorOpciones<Vista>
          opciones={[
            { valor: 'mes', etiqueta: 'Mes', icono: 'calendar-clear-outline' }, // Vista del mes.
            { valor: 'anio', etiqueta: 'Año', icono: 'stats-chart-outline' }, // Vista del año.
          ]}
          valor={vista}
          onCambiar={setVista}
        />
      ) : null}
      {/* Vista del año. */}
      {vista === 'anio' ? <VistaAnual onVerMes={verMes} /> : null}
      {/* Selector de mes (vista del mes). */}
      {vista === 'mes' ? <SelectorMes /> : null}
      {/* Vista del mes: si no hay ingresos, guía de inicio; si los hay, el resumen completo. */}
      {vista === 'anio' ? null : resumen.estado === 'sin-ingresos' ? (
        <PrimerosPasos />
      ) : (
        <>
          {/* Capacidad de gasto. */}
          <TarjetaCapacidad resumen={resumen} media={media} />
          {/* Ingresos y gastos. */}
          <TarjetaBalance resumen={resumen} hayPrevistos={hayPrevistos} />
          {/* Reparto. */}
          <TarjetaReparto resumen={resumen} reparto={reparto} />
          {/* Categorías. */}
          <TarjetaCategorias resumen={resumen} />
        </>
      )}
      {/* Patrimonio, solo en la vista del mes y si hay cuentas. */}
      {vista === 'mes' && cuentas.length > 0 ? <TarjetaPatrimonio total={saldoTotal(cuentas)} numeroCuentas={cuentas.length} /> : null}
    </Pantalla>
  );
}
