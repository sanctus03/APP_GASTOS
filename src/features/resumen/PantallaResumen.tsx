// =============================================================================
// PANTALLA "RESUMEN"
// -----------------------------------------------------------------------------
// Arriba se elige el periodo con las ruedas del iPhone: un mes concreto o un
// rango de meses. TODO lo de la pantalla depende de ese periodo:
//   1. Balance: lo que entró, lo que salió y lo que sobró, con su gráfico
//      (día a día si es un mes; mes a mes si son varios).
//   2. Capacidad de gasto (solo con un mes): cuánto te queda y a qué ritmo vas.
//   3. Tu reparto: objetivos de cada sección en el periodo.
//   4. ¿En qué se va tu dinero?: gastos del periodo por categoría (quesitos).
//   5. Ahorro e inversión: lo que ganan (o se prevé que ganen) tus ahorros e
//      inversiones en el periodo y tu objetivo de ahorro.
// Si todavía no hay ingresos ni movimientos, muestra la guía de primeros pasos.
// =============================================================================

// Navegación (para el botón de importar extractos).
import { router } from 'expo-router';
// useMemo evita repetir cálculos si los datos no han cambiado; useState guarda el quesito elegido.
import { useMemo, useState } from 'react';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { EstadoVacio } from '@/compartido/componentes/Listas';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Fechas: hoy y mes actual.
import { hoyTexto, mesActual } from '@/compartido/fechas';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Cálculos y tarjetas del análisis del periodo.
import { acumuladoPorDia, calcularResumenPeriodo, gananciasDelPeriodo, saldoAhorroEInversion } from '@/features/analisis/calculos';
import { TarjetaAhorroInversion, TarjetaBalancePeriodo, type CifrasBalance } from '@/features/analisis/TarjetasAnalisis';
// Gastos por categoría (quesitos) y su tarjeta.
import { movimientosDelMes, quesitosPorCategoria } from '@/features/movimientos/calculos';
import { TarjetaGastosCategoria } from '@/features/movimientos/TarjetaGastosCategoria';
// Periodo elegido y su selector con ruedas.
import { esUnMes, periodoActual, periodoEnFrase } from '@/features/periodo/periodo';
import { SelectorPeriodo } from '@/features/periodo/SelectorPeriodo';
// Saber si un ingreso/gasto fijo está marcado.
import { estaMarcado } from '@/features/plan-mensual/calculos';
// Cálculo de un mes.
import { calcularResumenMes, mediaGastoVariable } from './capacidad';
// Guía de inicio.
import { PrimerosPasos } from './PrimerosPasos';
// Tarjetas del resumen.
import { TarjetaCapacidad } from './TarjetaCapacidad';
import { TarjetaReparto } from './TarjetasResumen';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';
// Idioma elegido (para volver a dibujar los textos al cambiarlo).
import { useIdioma } from '@/compartido/idioma/useIdioma';

// Componente de la pantalla.
export default function PantallaResumen() {
  // Se vuelve a dibujar al cambiar el idioma (sus textos usan t()).
  useIdioma();
  // Datos del almacén.
  const mes = useAlmacen((estado) => estado.mesSeleccionado); // Mes elegido.
  const rango = useAlmacen((estado) => estado.rango); // Rango elegido (o null).
  const movimientos = useAlmacen((estado) => estado.movimientos); // Movimientos.
  const recurrentes = useAlmacen((estado) => estado.recurrentes); // Ingresos y fijos.
  const reparto = useAlmacen((estado) => estado.reparto); // Porcentajes.
  const baseReparto = useAlmacen((estado) => estado.baseReparto); // Base del reparto.
  const cuentas = useAlmacen((estado) => estado.cuentas); // Cuentas.
  const cambiarMes = useAlmacen((estado) => estado.cambiarMes); // Cambia el mes elegido.
  // Quesito (categoría) elegido en el gráfico de gastos.
  const [categoria, setCategoria] = useState<string | null>(null);
  // Fecha de hoy.
  const hoy = hoyTexto();

  // Periodo que se ve (un mes o varios).
  const periodo = useMemo(() => periodoActual(mes, rango), [mes, rango]);
  // ¿Es un solo mes?
  const unMes = esUnMes(periodo);
  // Datos para los cálculos.
  const datos = useMemo(() => ({ movimientos, recurrentes, reparto, baseReparto }), [movimientos, recurrentes, reparto, baseReparto]);
  // Cálculo completo del mes elegido (capacidad, reparto... de un mes).
  const resumenMes = useMemo(() => calcularResumenMes(datos, mes, hoy), [datos, mes, hoy]);
  // Cálculo del periodo (suma de sus meses).
  const resumenPeriodo = useMemo(() => calcularResumenPeriodo(datos, periodo, hoy), [datos, periodo, hoy]);
  // Ganancias de ahorro e inversión en el periodo.
  const ganancias = useMemo(() => gananciasDelPeriodo(cuentas, movimientos, periodo, hoy), [cuentas, movimientos, periodo, hoy]);
  // Gasto medio de los meses anteriores (para la capacidad).
  const media = useMemo(() => mediaGastoVariable(movimientos, mes), [movimientos, mes]);
  // Acumulado día a día del mes (solo con un mes).
  const diario = useMemo(() => (unMes ? acumuladoPorDia(movimientos, mes, hoy) : null), [unMes, movimientos, mes, hoy]);
  // Gastos del periodo: con un mes, todos los del mes; con varios, los de los meses que se cuentan.
  const gastos = useMemo(
    () => (unMes ? movimientosDelMes(movimientos, mes).filter((m) => m.tipo === 'gasto') : resumenPeriodo.gastosDelPeriodo),
    [unMes, movimientos, mes, resumenPeriodo],
  );
  // Quesitos de los gastos por categoría.
  const quesitos = useMemo(() => quesitosPorCategoria(gastos), [gastos]);
  // Total gastado (de los quesitos).
  const totalGastos = quesitos.reduce((suma, q) => suma + q.total, 0);
  // Quesito elegido (si ya no existe al cambiar de periodo, se ignora).
  const quesitoElegido = quesitos.find((q) => q.id === categoria)?.id ?? null;
  // El periodo dentro de una frase ("este mes", "en noviembre", "de octubre a diciembre").
  const frase = unMes && mes === mesActual() ? t('este mes') : periodoEnFrase(periodo);

  // Cifras del balance: del mes (con previstos) o del periodo.
  const cifras: CifrasBalance = unMes
    ? {
        ingresos: resumenMes.ingresosTotales, // Ingresos del mes.
        gastosFijos: resumenMes.gastosFijos, // Fijos del mes.
        gastosDiaADia: resumenMes.gastosVariables, // Día a día del mes.
        ahorro: resumenMes.balance, // Lo que sobra.
        tasaAhorro: resumenMes.ingresosTotales > 0 ? resumenMes.balance / resumenMes.ingresosTotales : null, // Tasa.
        hayPrevistos: recurrentes.some((r) => !estaMarcado(movimientos, r.id, mes)), // ¿Previstos?
      }
    : {
        ingresos: resumenPeriodo.ingresos, // Ingresos del periodo.
        gastosFijos: resumenPeriodo.gastosFijos, // Fijos del periodo.
        gastosDiaADia: resumenPeriodo.gastosDiaADia, // Día a día del periodo.
        ahorro: resumenPeriodo.ahorro, // Lo que sobró.
        tasaAhorro: resumenPeriodo.tasaAhorro, // Tasa.
        hayPrevistos: resumenPeriodo.hayPrevistos, // ¿Previstos?
      };
  // Objetivos del reparto: del mes o sumados en el periodo.
  const objetivosPorSeccion = unMes ? resumenMes.objetivosPorSeccion : resumenPeriodo.objetivosPorSeccion;
  // Objetivo de ahorro + inversión.
  const objetivo = unMes ? resumenMes.objetivoAhorro + resumenMes.objetivoInversion : resumenPeriodo.objetivoAhorro;

  // ¿Mostramos la guía de primeros pasos? (un mes sin ingresos y sin ningún movimiento apuntado).
  const sinEmpezar = unMes && resumenMes.estado === 'sin-ingresos' && movimientos.length === 0;
  // ¿El periodo de varios meses no tiene ningún dato?
  const rangoVacio = !unMes && resumenPeriodo.mesesConDatos.length === 0;

  // Dibujamos la pantalla.
  return (
    <Pantalla titulo={t('Resumen')}>
      {/* Periodo que se ve (un mes o varios). */}
      <SelectorPeriodo />
      {sinEmpezar ? (
        // Aún no hay nada: guía de inicio.
        <PrimerosPasos />
      ) : rangoVacio ? (
        // Varios meses sin datos: mensaje e invitación a importar extractos.
        <Tarjeta>
          <EstadoVacio
            icono="calendar-outline"
            titulo={t('Aún no hay datos en este periodo')}
            mensaje={t('Apunta tus movimientos o importa los extractos de tu banco en PDF para ver cómo te fue.')}
          >
            <Boton titulo={t('Importar extracto')} icono="document-text-outline" variante="secundario" onPress={() => router.push('/importar-extracto')} />
          </EstadoVacio>
        </Tarjeta>
      ) : (
        <>
          {/* 1. Balance del periodo. */}
          <TarjetaBalancePeriodo
            periodo={periodo} // Periodo.
            cifras={cifras} // Cifras.
            meses={resumenPeriodo.meses} // Meses (varios).
            mesesConDatos={resumenPeriodo.mesesConDatos} // Meses que cuentan.
            diario={diario} // Día a día (un mes).
            onVerMes={cambiarMes} // Tocar un mes de la tabla lo abre solo.
          />
          {/* 2. Capacidad de gasto (solo con un mes y si hay ingresos). */}
          {unMes && resumenMes.estado !== 'sin-ingresos' ? <TarjetaCapacidad resumen={resumenMes} media={media} /> : null}
          {/* 3. Reparto. */}
          <TarjetaReparto reparto={reparto} objetivosPorSeccion={objetivosPorSeccion} objetivo={objetivo} sobrante={cifras.ahorro} frase={frase} />
          {/* 4. Gastos por categoría (si hay gastos). */}
          {quesitos.length > 0 ? (
            <TarjetaGastosCategoria
              titulo={t('¿En qué se va tu dinero {0}?', frase)}
              quesitos={quesitos}
              total={totalGastos}
              seleccionado={quesitoElegido}
              onSeleccionar={setCategoria}
              pistas={{ normal: t('Toca un quesito para ver sus datos en el centro.'), elegido: t('Toca otra vez para ver el total.') }}
            />
          ) : null}
          {/* 5. Ahorro e inversión. */}
          <TarjetaAhorroInversion
            ganancias={ganancias} // Ganancias del periodo.
            objetivo={objetivo} // Objetivo del reparto.
            sobrante={cifras.ahorro} // Lo que sobró.
            saldoHoy={saldoAhorroEInversion(cuentas)} // Dinero de hoy en ahorro e inversión.
            frase={frase} // Periodo en una frase.
          />
        </>
      )}
    </Pantalla>
  );
}
