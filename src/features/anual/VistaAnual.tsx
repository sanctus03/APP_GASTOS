// =============================================================================
// VISTA "AÑO" DEL RESUMEN
// -----------------------------------------------------------------------------
// Resumen de un año entero: selector de año, el año en cifras, el gráfico y la
// tabla mes a mes, ahorro e inversión, y en qué se fue el dinero (por
// categorías). Si el año no tiene ningún movimiento, invita a importar
// extractos del banco para rellenarlo.
// =============================================================================

// Estado local y cálculos memorizados.
import { useMemo, useState } from 'react';
// Navegación.
import { router } from 'expo-router';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { EstadoVacio } from '@/compartido/componentes/Listas';
// Fecha de hoy.
import { hoyTexto } from '@/compartido/fechas';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Quesitos por categoría.
import { quesitosPorCategoria } from '@/features/movimientos/calculos';
// Tarjeta de gastos por categoría (la misma de Movimientos).
import { TarjetaGastosCategoria } from '@/features/movimientos/TarjetaGastosCategoria';
// Cálculos del año.
import { aniosDisponibles, calcularResumenAnual } from './calculos';
// Tarjetas del año.
import { SelectorAnio, TarjetaAhorroInversion, TarjetaAnioEnCifras, TarjetaMesAMes } from './TarjetasAnuales';

// Propiedades de la vista.
interface Props {
  onVerMes: (mes: string) => void; // Abre el resumen de un mes.
}

// Componente de la vista.
export function VistaAnual({ onVerMes }: Props) {
  // Datos del almacén.
  const mesSeleccionado = useAlmacen((estado) => estado.mesSeleccionado); // Mes elegido (para empezar en su año).
  const movimientos = useAlmacen((estado) => estado.movimientos); // Movimientos.
  const recurrentes = useAlmacen((estado) => estado.recurrentes); // Ingresos y fijos.
  const reparto = useAlmacen((estado) => estado.reparto); // Porcentajes.
  const baseReparto = useAlmacen((estado) => estado.baseReparto); // Base del reparto.
  const cuentas = useAlmacen((estado) => estado.cuentas); // Cuentas.
  // Fecha de hoy.
  const hoy = hoyTexto();
  // Años que se pueden ver.
  const anios = useMemo(() => aniosDisponibles(movimientos, hoy), [movimientos, hoy]);
  // Año elegido (empieza en el del mes que se estaba viendo, sin pasar del actual).
  const [anioElegido, setAnio] = useState(() => Math.min(Number(mesSeleccionado.slice(0, 4)), Number(hoy.slice(0, 4))));
  // Año que se muestra (dentro de los posibles).
  const anio = Math.min(Math.max(anioElegido, anios[0]), anios[anios.length - 1]);
  // Categoría elegida en el gráfico de quesitos.
  const [categoria, setCategoria] = useState<string | null>(null);
  // Resumen del año (solo se repite si cambian los datos).
  const resumen = useMemo(
    () => calcularResumenAnual({ movimientos, recurrentes, reparto, baseReparto }, anio, hoy), // Cálculo.
    [movimientos, recurrentes, reparto, baseReparto, anio, hoy], // Datos de los que depende.
  );
  // Quesitos de los gastos del año.
  const quesitos = useMemo(() => quesitosPorCategoria(resumen.gastosDelAnio), [resumen]);
  // Total gastado (de los quesitos).
  const totalGastos = quesitos.reduce((suma, q) => suma + q.total, 0);

  // Cambia de año y quita la categoría elegida.
  function cambiarAnio(nuevo: number) {
    // Nuevo año.
    setAnio(nuevo);
    // Sin categoría elegida.
    setCategoria(null);
  }

  // Dibujamos la vista.
  return (
    <>
      {/* Selector de año. */}
      <SelectorAnio anio={anio} anios={anios} onCambiar={cambiarAnio} />
      {/* Sin datos: mensaje e invitación a importar extractos. */}
      {resumen.mesesConDatos.length === 0 ? (
        <EstadoVacio
          icono="calendar-outline"
          titulo={`Aún no hay datos de ${anio}`}
          mensaje="Apunta tus movimientos o importa los extractos de tu banco en PDF para ver cómo te fue el año."
        >
          <Boton titulo="Importar extracto" icono="document-text-outline" variante="secundario" onPress={() => router.push('/importar-extracto')} />
        </EstadoVacio>
      ) : (
        <>
          {/* El año en cifras. */}
          <TarjetaAnioEnCifras resumen={resumen} />
          {/* Mes a mes. */}
          <TarjetaMesAMes resumen={resumen} onVerMes={onVerMes} />
          {/* Ahorro e inversión. */}
          <TarjetaAhorroInversion resumen={resumen} cuentas={cuentas} esAnioActual={anio === anios[anios.length - 1]} />
          {/* En qué se fue el dinero (si hay gastos). */}
          {quesitos.length > 0 ? (
            <TarjetaGastosCategoria
              titulo={`¿En qué se fue tu dinero en ${anio}?`}
              quesitos={quesitos}
              total={totalGastos}
              seleccionado={categoria}
              onSeleccionar={setCategoria}
              pistas={{ normal: 'Toca un quesito para ver sus datos en el centro.', elegido: 'Toca otra vez para ver el total.' }}
            />
          ) : null}
        </>
      )}
    </>
  );
}
