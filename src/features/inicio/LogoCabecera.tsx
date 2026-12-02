// =============================================================================
// LOGO DE LA CABECERA DE INICIO
// -----------------------------------------------------------------------------
// El logo de la app (la "A" verde con un gráfico de barras) centrado en la
// cabecera de la pestaña Inicio, en lugar del título. La imagen sale de
// assets/logo.png, que crea web-app/generar-iconos.py a partir del logo original.
// =============================================================================

// Image dibuja imágenes.
import { Image } from 'react-native';

// Imagen del logo (con las esquinas redondeadas transparentes).
const LOGO = require('../../../assets/logo.png');

// Tamaño del logo en la cabecera, en píxeles.
const TAMANO = 36;

// Componente LogoCabecera.
export function LogoCabecera() {
  // Logo cuadrado; los lectores de pantalla lo leen como el nombre de la página.
  return <Image source={LOGO} style={{ width: TAMANO, height: TAMANO }} accessibilityRole="header" accessibilityLabel="Inicio" />;
}
