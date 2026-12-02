// =============================================================================
// WIDGET DE MERCADOS (VERSIÓN WEB)
// -----------------------------------------------------------------------------
// Marco (iframe) con el resumen de mercados de TradingView. Va aislado:
//   - Es otra web (tradingview-widget.com): el navegador no le deja leer nada
//     de la app, ni la app ejecuta código suyo.
//   - "sandbox" le quita además el permiso de cambiar la página de la app o
//     abrir ventanas emergentes engañosas; solo puede abrir pestañas nuevas
//     cuando tocas un valor (para ver su gráfico en TradingView).
//   - "no-referrer": TradingView no sabe desde qué página se le llama.
// La política de seguridad de la web (CSP) solo permite marcos de TradingView.
// =============================================================================

// Tema (claro u oscuro).
import { useTema } from '@/compartido/tema';
// Idioma elegido.
import { useAlmacen } from '@/datos/almacen';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';
// Dirección del widget.
import { urlWidgetMercados } from './mercados';

// Alto del widget (píxeles): lista de valores y gráfico.
const ALTO = 560;

// Componente WidgetMercados.
export function WidgetMercados() {
  // ¿Modo oscuro?
  const { oscuro } = useTema();
  // Idioma de la app (el widget sale en el mismo).
  const idioma = useAlmacen((estado) => estado.idioma);
  // Marco con el widget.
  return (
    <iframe
      src={urlWidgetMercados(idioma, oscuro)} // Dirección del widget con su configuración.
      title={t('Mercados en directo (TradingView)')} // Nombre para los lectores de pantalla.
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" // Solo lo imprescindible (su propio origen, no el de la app).
      referrerPolicy="no-referrer" // Sin decir desde dónde se abre.
      loading="lazy" // Se carga al verse.
      style={{ width: '100%', height: ALTO, border: 'none', display: 'block', background: 'transparent' }} // Todo el ancho, sin borde.
    />
  );
}
