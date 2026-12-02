// =============================================================================
// ACCESO A LA PANTALLA DE INVERSIÓN (EN INICIO)
// -----------------------------------------------------------------------------
// Una fila en Inicio con el dinero invertido que abre la pantalla de inversión
// y mercados.
// =============================================================================

// Navegación.
import { router } from 'expo-router';
// Hook para no repetir cálculos.
import { useMemo } from 'react';

// Componentes compartidos.
import { FilaLista } from '@/compartido/componentes/Listas';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { useTema } from '@/compartido/tema';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';
// Resumen de inversiones.
import { resumirInversiones } from './calculos';

// Componente TarjetaAccesoInversion.
export function TarjetaAccesoInversion() {
  // Colores del modo actual.
  const { colores } = useTema();
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Cuentas del usuario.
  const cuentas = useAlmacen((estado) => estado.cuentas);
  // Resumen de las inversiones.
  const resumen = useMemo(() => resumirInversiones(cuentas), [cuentas]);
  // Tarjeta con una fila pulsable.
  return (
    <Tarjeta>
      <FilaLista
        icono="stats-chart" // Icono de gráfico.
        colorIcono={colores.primario} // Color de la app.
        titulo={t('Inversión y mercados')} // Título.
        subtitulo={t('IBEX 35, bolsas del mundo, divisas y cripto')} // Qué hay dentro.
        valor={resumen.cuentas.length > 0 ? dinero(resumen.total) : undefined} // Dinero invertido (si hay).
        onPress={() => router.push('/inversion')} // Abrir la pantalla.
      />
    </Tarjeta>
  );
}
