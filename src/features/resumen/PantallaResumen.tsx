// =============================================================================
// PANTALLA "RESUMEN" (PANTALLA PRINCIPAL)
// -----------------------------------------------------------------------------
// Junta toda la información del mes elegido:
//   1. Capacidad de gasto: cuánto te queda para gastar y a qué ritmo vas.
//   2. Ingresos y gastos del mes.
//   3. Tu reparto: objetivos de ahorro e inversión.
//   4. En qué categorías gastas.
//   5. Tu dinero total en cuentas.
// Si todavía no hay ingresos, muestra la guía de primeros pasos.
// =============================================================================

// useMemo evita repetir cálculos si los datos no han cambiado.
import { useMemo } from 'react';

// Componentes compartidos.
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { SelectorMes } from '@/compartido/componentes/SelectorMes';
// Fecha de hoy.
import { hoyTexto } from '@/compartido/fechas';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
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

// Componente de la pantalla.
export default function PantallaResumen() {
  // Datos del almacén.
  const mes = useAlmacen((estado) => estado.mesSeleccionado); // Mes elegido.
  const movimientos = useAlmacen((estado) => estado.movimientos); // Movimientos.
  const recurrentes = useAlmacen((estado) => estado.recurrentes); // Ingresos y fijos.
  const reparto = useAlmacen((estado) => estado.reparto); // Porcentajes.
  const baseReparto = useAlmacen((estado) => estado.baseReparto); // Base del reparto.
  const cuentas = useAlmacen((estado) => estado.cuentas); // Cuentas.

  // Cálculo completo del mes (solo se repite si cambia alguno de los datos).
  const resumen = useMemo(
    () => calcularResumenMes({ movimientos, recurrentes, reparto, baseReparto }, mes, hoyTexto()), // Cálculo.
    [movimientos, recurrentes, reparto, baseReparto, mes], // Datos de los que depende.
  );
  // Gasto medio de los meses anteriores.
  const media = useMemo(() => mediaGastoVariable(movimientos, mes), [movimientos, mes]);
  // ¿Hay algún ingreso o gasto fijo sin marcar en este mes? (entonces hay importes previstos).
  const hayPrevistos = recurrentes.some((r) => !estaMarcado(movimientos, r.id, mes));

  // Dibujamos la pantalla.
  return (
    <Pantalla>
      {/* Selector de mes. */}
      <SelectorMes />
      {/* Si no hay ingresos, guía de inicio; si los hay, el resumen completo. */}
      {resumen.estado === 'sin-ingresos' ? (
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
      {/* Patrimonio, solo si hay cuentas. */}
      {cuentas.length > 0 ? <TarjetaPatrimonio total={saldoTotal(cuentas)} numeroCuentas={cuentas.length} /> : null}
    </Pantalla>
  );
}
