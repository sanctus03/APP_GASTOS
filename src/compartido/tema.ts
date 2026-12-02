// =============================================================================
// TEMA VISUAL (MODO CLARO Y MODO OSCURO)
// -----------------------------------------------------------------------------
// Aquí se definen los colores, espacios, bordes y tamaños de letra de toda la
// aplicación. Hay DOS paletas de colores con los mismos nombres: una para el
// modo claro y otra para el modo oscuro. Cada pantalla pide los colores con el
// hook useTema() y así cambia sola cuando el usuario cambia el modo en
// Configuración.
//
// Cómo se usa en un componente:
//   const { colores, texto } = useTema();      // Colores y estilos de texto del modo actual.
//   const estilos = useEstilos();              // Estilos del componente (ver crearEstilos).
// =============================================================================

// StyleSheet crea estilos; useColorScheme dice si el móvil está en modo claro u oscuro.
import { StyleSheet, useColorScheme } from 'react-native';

// Almacén de datos: ahí se guarda la apariencia elegida por el usuario.
import { useAlmacen } from '@/datos/almacen';

// -----------------------------------------------------------------------------
// Paletas de colores
// -----------------------------------------------------------------------------
// Lista de todos los colores que usa la app. Las dos paletas tienen estos nombres.
export interface Colores {
  fondo: string; // Fondo de todas las pantallas.
  tarjeta: string; // Fondo de las tarjetas (las cajas).
  tarjetaSuave: string; // Fondo de zonas dentro de una tarjeta (un poco distinto del de la tarjeta).
  texto: string; // Color principal del texto.
  textoSecundario: string; // Texto menos importante: etiquetas, ayudas.
  borde: string; // Líneas de separación y bordes.
  primario: string; // Color de la marca: botones, pestaña activa, enlaces.
  primarioSuave: string; // Versión suave del color principal para fondos.
  sobrePrimario: string; // Color del texto que va encima de un fondo de color principal.
  ingreso: string; // Verde para el dinero que entra.
  ingresoSuave: string; // Verde muy suave para fondos.
  gasto: string; // Rojo para el dinero que sale.
  gastoSuave: string; // Rojo muy suave para fondos de avisos graves.
  aviso: string; // Naranja para avisos (vas justo de presupuesto).
  avisoSuave: string; // Naranja muy suave para fondos de avisos.
  ahorro: string; // Azul de la parte de ahorro del reparto.
  inversion: string; // Morado de la parte de inversión del reparto.
  presupuestoGasto: string; // Ámbar de la parte de gasto del reparto.
  blanco: string; // Blanco puro (texto sobre bloques de color).
  degradadoInicio: string; // Color de arriba a la izquierda del bloque del dinero total.
  degradadoFin: string; // Color de abajo a la derecha del bloque del dinero total.
  sombra: string; // Color de las sombras de las tarjetas.
}

// Paleta del MODO CLARO: fondos claros y texto oscuro.
export const paletaClara: Colores = {
  fondo: '#F2F4F7', // Gris muy claro.
  tarjeta: '#FFFFFF', // Blanco.
  tarjetaSuave: '#F6F8FA', // Gris casi blanco.
  texto: '#0F172A', // Azul pizarra casi negro.
  textoSecundario: '#64748B', // Gris pizarra.
  borde: '#E3E8EF', // Gris claro.
  primario: '#0E7C66', // Verde azulado de la marca.
  primarioSuave: '#E2F3EF', // Verde azulado muy claro.
  sobrePrimario: '#FFFFFF', // Texto blanco sobre el verde.
  ingreso: '#15803D', // Verde.
  ingresoSuave: '#E6F5EA', // Verde muy claro.
  gasto: '#DC2626', // Rojo.
  gastoSuave: '#FDECEC', // Rojo muy claro.
  aviso: '#D97706', // Naranja.
  avisoSuave: '#FEF3E2', // Naranja muy claro.
  ahorro: '#2563EB', // Azul.
  inversion: '#7C3AED', // Morado.
  presupuestoGasto: '#F59E0B', // Ámbar.
  blanco: '#FFFFFF', // Blanco.
  degradadoInicio: '#109A7E', // Verde azulado claro.
  degradadoFin: '#0A5A55', // Verde azulado oscuro.
  sombra: '#0F172A', // Sombra azulada muy suave (se usa con poca opacidad).
};

// Paleta del MODO OSCURO: fondos oscuros y texto claro. Los colores de marca son
// algo más claros para que se lean bien sobre el fondo oscuro.
export const paletaOscura: Colores = {
  fondo: '#0B1016', // Casi negro azulado.
  tarjeta: '#141B24', // Gris azulado muy oscuro.
  tarjetaSuave: '#1A2330', // Un punto más claro que la tarjeta.
  texto: '#E8EDF3', // Blanco roto.
  textoSecundario: '#94A3B8', // Gris azulado claro.
  borde: '#243041', // Gris azulado oscuro.
  primario: '#34C3A3', // Verde azulado luminoso.
  primarioSuave: '#12302B', // Verde azulado muy oscuro.
  sobrePrimario: '#04231C', // Texto casi negro sobre el verde luminoso (se lee mejor que el blanco).
  ingreso: '#4ADE80', // Verde claro.
  ingresoSuave: '#11291B', // Verde muy oscuro.
  gasto: '#F87171', // Rojo claro.
  gastoSuave: '#2E1518', // Rojo muy oscuro.
  aviso: '#FBBF24', // Ámbar claro.
  avisoSuave: '#2D2210', // Ámbar muy oscuro.
  ahorro: '#60A5FA', // Azul claro.
  inversion: '#A78BFA', // Morado claro.
  presupuestoGasto: '#FBBF24', // Ámbar claro.
  blanco: '#FFFFFF', // Blanco.
  degradadoInicio: '#11735F', // Verde azulado.
  degradadoFin: '#0A3B3A', // Verde azulado muy oscuro.
  sombra: '#000000', // Negro.
};

// -----------------------------------------------------------------------------
// Medidas (iguales en los dos modos)
// -----------------------------------------------------------------------------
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
  l: 18, // Esquinas muy redondeadas (tarjetas).
  total: 999, // Círculo o "píldora" completa.
} as const;

// Tamaños de letra.
export const tipografia = {
  enorme: 34, // Cifras destacadas (por ejemplo, el dinero disponible).
  titulo: 22, // Títulos de sección.
  subtitulo: 17, // Subtítulos y títulos de tarjeta.
  normal: 15, // Texto normal.
  pequeno: 13, // Texto pequeño: notas y etiquetas.
  diminuto: 11, // Texto muy pequeño: ejes de los gráficos.
} as const;

// Ancho máximo del contenido para que en tablets y web no quede demasiado ancho.
export const anchoMaximo = 720;

// -----------------------------------------------------------------------------
// Estilos de texto reutilizables (uno por cada paleta)
// -----------------------------------------------------------------------------
// Crea los estilos de texto con los colores de una paleta.
function crearEstilosTexto(c: Colores) {
  // Devolvemos la hoja de estilos.
  return StyleSheet.create({
    // Título grande de una sección.
    titulo: { fontSize: tipografia.titulo, fontWeight: '800', color: c.texto, letterSpacing: -0.3 },
    // Subtítulo o título de una tarjeta.
    subtitulo: { fontSize: tipografia.subtitulo, fontWeight: '700', color: c.texto, letterSpacing: -0.2 },
    // Texto normal.
    normal: { fontSize: tipografia.normal, color: c.texto },
    // Texto secundario, más pequeño y en gris.
    secundario: { fontSize: tipografia.pequeno, color: c.textoSecundario, lineHeight: 18 },
    // Cifra grande y en negrita.
    cifra: { fontSize: tipografia.enorme, fontWeight: '800', color: c.texto, letterSpacing: -0.5 },
    // Encabezado de sección fuera de las tarjetas (pequeño, en mayúsculas y gris).
    seccion: { fontSize: 12, fontWeight: '700', color: c.textoSecundario, letterSpacing: 0.8, textTransform: 'uppercase' },
  });
}

// Tipo de los estilos de texto (el mismo para las dos paletas).
export type EstilosTexto = ReturnType<typeof crearEstilosTexto>;

// Todo lo que depende del modo: la paleta, los estilos de texto y si es oscuro.
export interface Tema {
  colores: Colores; // Paleta de colores.
  texto: EstilosTexto; // Estilos de texto con esos colores.
  oscuro: boolean; // true si es el modo oscuro.
}

// Tema claro ya preparado (se crea una sola vez al abrir la app).
export const temaClaro: Tema = { colores: paletaClara, texto: crearEstilosTexto(paletaClara), oscuro: false };
// Tema oscuro ya preparado.
export const temaOscuro: Tema = { colores: paletaOscura, texto: crearEstilosTexto(paletaOscura), oscuro: true };

// -----------------------------------------------------------------------------
// Apariencia elegida por el usuario
// -----------------------------------------------------------------------------
// 'claro' y 'oscuro' fuerzan un modo; 'sistema' sigue el modo del móvil.
export type Apariencia = 'claro' | 'oscuro' | 'sistema';

// Decide si se usa el modo oscuro según la elección del usuario y el modo del móvil.
export function usarModoOscuro(apariencia: Apariencia, modoSistema: string | null | undefined): boolean {
  // Si el usuario eligió un modo concreto, se respeta.
  if (apariencia !== 'sistema') return apariencia === 'oscuro';
  // Si eligió "automático", seguimos al móvil.
  return modoSistema === 'dark';
}

// Hook que devuelve el tema actual. Las pantallas se vuelven a dibujar solas cuando cambia.
export function useTema(): Tema {
  // Modo elegido en Configuración.
  const apariencia = useAlmacen((estado) => estado.apariencia);
  // Idioma elegido: no se usa aquí, pero así todas las pantallas (que usan useTema) se
  // vuelven a dibujar con los textos traducidos en cuanto cambias el idioma.
  useAlmacen((estado) => estado.idioma);
  // Modo del móvil (o del navegador): 'light', 'dark' o null.
  const modoSistema = useColorScheme();
  // Devolvemos el tema claro u oscuro.
  return usarModoOscuro(apariencia, modoSistema) ? temaOscuro : temaClaro;
}

// -----------------------------------------------------------------------------
// Estilos que dependen del modo
// -----------------------------------------------------------------------------
// Tipo de una hoja de estilos (lo que acepta StyleSheet.create).
type HojaEstilos = Parameters<typeof StyleSheet.create>[0];

// crearEstilos recibe una función que construye los estilos a partir de una paleta
// y devuelve un hook. El hook da los estilos del modo actual. Cada hoja de estilos
// se crea una sola vez por paleta y se guarda para no repetir el trabajo.
//
// Ejemplo al final de un archivo:
//   const useEstilos = crearEstilos((c) => ({ caja: { backgroundColor: c.tarjeta } }));
// Y dentro del componente:
//   const estilos = useEstilos();
export function crearEstilos<T extends HojaEstilos>(
  fabrica: (colores: Colores) => T & HojaEstilos, // Función que crea los estilos con una paleta.
): () => Readonly<T> {
  // Memoria con la hoja de estilos ya creada para cada paleta.
  const memoria = new Map<Colores, Readonly<T>>();
  // Devolvemos el hook.
  return function useEstilos(): Readonly<T> {
    // Paleta del modo actual.
    const { colores } = useTema();
    // Buscamos si ya creamos los estilos para esta paleta.
    const guardados = memoria.get(colores);
    // Si ya existen, los devolvemos tal cual.
    if (guardados) return guardados;
    // Si no, los creamos con la paleta...
    const nuevos = StyleSheet.create(fabrica(colores));
    // ...los guardamos para la próxima vez...
    memoria.set(colores, nuevos);
    // ...y los devolvemos.
    return nuevos;
  };
}

// Sombra suave para tarjetas y botones flotantes (solo se nota en modo claro).
export function sombraSuave(c: Colores, intensidad = 1) {
  // Devolvemos las propiedades de sombra para iOS, Android y web.
  return {
    shadowColor: c.sombra, // Color de la sombra.
    shadowOpacity: c === paletaOscura ? 0 : 0.06 * intensidad, // Transparencia (sin sombra en modo oscuro).
    shadowRadius: 12 * intensidad, // Difuminado.
    shadowOffset: { width: 0, height: 4 * intensidad }, // Desplazamiento hacia abajo.
    elevation: c === paletaOscura ? 0 : 2 * intensidad, // Sombra en Android.
  };
}
