// =============================================================================
// TEMA VISUAL
// -----------------------------------------------------------------------------
// Aquí se definen los colores, espacios, bordes y tamaños de letra de toda la
// aplicación. Si quieres cambiar el aspecto de la app, este es el único archivo
// que tienes que tocar.
// =============================================================================

// Importamos StyleSheet, la herramienta de React Native para crear estilos.
import { StyleSheet } from 'react-native';

// Paleta de colores. "as const" hace que TypeScript trate cada valor como fijo.
export const colores = {
  fondo: '#F4F6F8', // Color de fondo de todas las pantallas (gris muy claro).
  tarjeta: '#FFFFFF', // Fondo de las tarjetas (las cajas blancas).
  texto: '#111827', // Color principal del texto (casi negro).
  textoSecundario: '#6B7280', // Texto menos importante: etiquetas, ayudas.
  borde: '#E5E7EB', // Color de las líneas de separación y bordes.
  primario: '#0E7C66', // Color principal de la marca: botones y pestaña activa.
  primarioSuave: '#E6F4F1', // Versión clara del color principal para fondos.
  ingreso: '#15803D', // Verde para todo lo que es dinero que entra.
  gasto: '#DC2626', // Rojo para todo lo que es dinero que sale.
  gastoSuave: '#FDECEC', // Rojo muy claro para fondos de avisos graves.
  aviso: '#D97706', // Naranja para avisos (vas justo de presupuesto).
  avisoSuave: '#FEF3E2', // Naranja muy claro para fondos de avisos.
  ahorro: '#2563EB', // Azul para la parte de ahorro del reparto.
  inversion: '#7C3AED', // Morado para la parte de inversión del reparto.
  presupuestoGasto: '#F59E0B', // Ámbar para la parte de gasto del reparto.
  blanco: '#FFFFFF', // Blanco puro (texto sobre botones de color).
} as const;

// Espaciados estándar en píxeles para márgenes y rellenos (de menor a mayor).
export const espacio = {
  xs: 4, // Muy pequeño.
  s: 8, // Pequeño.
  m: 12, // Mediano.
  l: 16, // Grande (el margen habitual de las pantallas).
  xl: 24, // Muy grande.
  xxl: 32, // Enorme.
} as const;

// Radios de las esquinas redondeadas.
export const radio = {
  s: 8, // Esquinas poco redondeadas (botones pequeños).
  m: 12, // Esquinas medianas (campos de texto).
  l: 16, // Esquinas muy redondeadas (tarjetas).
  total: 999, // Círculo o "píldora" completa.
} as const;

// Tamaños de letra.
export const tipografia = {
  enorme: 34, // Cifras destacadas (por ejemplo, el dinero disponible).
  titulo: 22, // Títulos de sección.
  subtitulo: 17, // Subtítulos y títulos de tarjeta.
  normal: 15, // Texto normal.
  pequeno: 13, // Texto pequeño: notas y etiquetas.
} as const;

// Ancho máximo del contenido para que en tablets y web no quede demasiado ancho.
export const anchoMaximo = 720;

// Estilos de texto reutilizables en toda la app.
export const estilosTexto = StyleSheet.create({
  // Título grande de una sección.
  titulo: { fontSize: tipografia.titulo, fontWeight: '700', color: colores.texto },
  // Subtítulo o título de una tarjeta.
  subtitulo: { fontSize: tipografia.subtitulo, fontWeight: '600', color: colores.texto },
  // Texto normal.
  normal: { fontSize: tipografia.normal, color: colores.texto },
  // Texto secundario, más pequeño y en gris.
  secundario: { fontSize: tipografia.pequeno, color: colores.textoSecundario },
  // Cifra grande y en negrita.
  cifra: { fontSize: tipografia.enorme, fontWeight: '800', color: colores.texto },
});
