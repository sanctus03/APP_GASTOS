// =============================================================================
// TEMA VISUAL (MODO CLARO Y MODO OSCURO)
// -----------------------------------------------------------------------------
// Aquí se definen los colores, espacios, bordes y tamaños de letra de toda la
// aplicación. Hay DOS paletas de colores con los mismos nombres: una para el
// modo claro y otra para el modo oscuro. Cada pantalla pide los colores con el
// hook useTema() y así cambia sola cuando el usuario cambia el modo en
// Configuración.
//
// Desde la 1.6.5 la app tiene estética de CRISTAL (como el "Liquid Glass" de
// iOS): las tarjetas y barras son translúcidas, con un canto luminoso arriba y
// una sombra suave que las despega del fondo, y detrás hay unas manchas de luz
// de colores (el "aura") que se ven a través del cristal. Si el usuario elige
// "Transparencia: sólida" en Ajustes, se usan las versiones SÓLIDAS de las
// paletas (mismos nombres, superficies opacas y sin desenfoque).
//
// Cómo se usa en un componente:
//   const { colores, texto } = useTema();      // Colores y estilos de texto del modo actual.
//   const estilos = useEstilos();              // Estilos del componente (ver crearEstilos).
// =============================================================================

// StyleSheet crea estilos; useColorScheme dice si el móvil está en modo claro u oscuro; Platform distingue la web.
import { Platform, StyleSheet, useColorScheme } from 'react-native';

// Almacén de datos: ahí se guarda la apariencia elegida por el usuario.
import { useAlmacen } from '@/datos/almacen';
// Preferencia de transparencia (cristal o sólida).
import { useEfectos } from './efectos/efectos';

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
  // ----- Cristal (1.6.5) -----
  cristal: string; // Relleno translúcido de las tarjetas de cristal.
  cristalBarra: string; // Relleno algo más opaco de las barras flotantes (pestañas, cabecera) y de las hojas.
  cristalBorde: string; // Canto fino del cristal.
  cristalBrillo: string; // Reflejo de luz en el canto de arriba (da sensación de volumen).
  cristalReflejo: string; // Reflejo diagonal sobre el cristal (brillo de la esquina de arriba a la izquierda).
  cristalSombra: string; // Sombra que proyecta el cristal sobre el fondo.
  aura1: string; // Mancha de luz de arriba a la izquierda (verde de la marca).
  aura2: string; // Mancha de luz de arriba a la derecha (azul).
  aura3: string; // Mancha de luz de abajo a la derecha (morado).
  aura4: string; // Mancha de luz de abajo a la izquierda (ámbar).
  velo: string; // Fondo oscurecido detrás de las ventanas que suben desde abajo.
}

// Paleta del MODO CLARO: fondos claros y texto oscuro.
export const paletaClara: Colores = {
  fondo: '#F2F4F7', // Gris muy claro.
  tarjeta: '#FFFFFF', // Blanco.
  tarjetaSuave: 'rgba(241, 245, 249, 0.66)', // Hueco de cristal algo más gris (campos y zonas dentro de una tarjeta).
  texto: '#0F172A', // Azul pizarra casi negro.
  textoSecundario: '#5B6B82', // Gris pizarra (un punto más oscuro para leerse bien sobre el cristal).
  borde: 'rgba(100, 116, 139, 0.2)', // Gris pizarra translúcido (líneas y bordes sobre el cristal).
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
  cristal: 'rgba(255, 255, 255, 0.55)', // Blanco translúcido.
  cristalBarra: 'rgba(255, 255, 255, 0.72)', // Blanco translúcido algo más tapado.
  cristalBorde: 'rgba(255, 255, 255, 0.85)', // Canto blanco casi opaco.
  cristalBrillo: 'rgba(255, 255, 255, 0.95)', // Reflejo blanco.
  cristalReflejo: 'rgba(255, 255, 255, 0.45)', // Brillo diagonal.
  cristalSombra: 'rgba(30, 50, 80, 0.14)', // Sombra azulada suave.
  aura1: 'rgba(45, 212, 191, 0.55)', // Verde agua.
  aura2: 'rgba(96, 165, 250, 0.45)', // Azul cielo.
  aura3: 'rgba(167, 139, 250, 0.42)', // Lavanda.
  aura4: 'rgba(251, 191, 36, 0.28)', // Ámbar muy suave.
  velo: 'rgba(15, 23, 42, 0.28)', // Gris azulado transparente.
};

// Paleta del MODO OSCURO: fondos oscuros y texto claro. Los colores de marca son
// algo más claros para que se lean bien sobre el fondo oscuro.
export const paletaOscura: Colores = {
  fondo: '#0B1016', // Casi negro azulado.
  tarjeta: '#141B24', // Gris azulado muy oscuro.
  tarjetaSuave: 'rgba(8, 12, 20, 0.32)', // Hueco de cristal algo más oscuro (campos y zonas dentro de una tarjeta).
  texto: '#E8EDF3', // Blanco roto.
  textoSecundario: '#9AA9BD', // Gris azulado claro.
  borde: 'rgba(148, 163, 184, 0.18)', // Gris azulado translúcido.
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
  cristal: 'rgba(30, 41, 59, 0.42)', // Pizarra translúcida.
  cristalBarra: 'rgba(17, 24, 34, 0.70)', // Pizarra muy oscura translúcida.
  cristalBorde: 'rgba(255, 255, 255, 0.10)', // Canto blanco muy tenue.
  cristalBrillo: 'rgba(255, 255, 255, 0.16)', // Reflejo tenue.
  cristalReflejo: 'rgba(255, 255, 255, 0.06)', // Brillo diagonal muy tenue.
  cristalSombra: 'rgba(0, 0, 0, 0.55)', // Sombra negra.
  aura1: 'rgba(16, 185, 150, 0.36)', // Verde agua profundo.
  aura2: 'rgba(37, 99, 235, 0.34)', // Azul profundo.
  aura3: 'rgba(124, 58, 237, 0.32)', // Morado profundo.
  aura4: 'rgba(217, 119, 6, 0.18)', // Ámbar muy tenue.
  velo: 'rgba(0, 0, 0, 0.5)', // Negro transparente.
};

// Versión SÓLIDA de una paleta (opción "Transparencia: sólida"): el cristal pasa a ser opaco,
// sin reflejos y con el fondo liso (sin manchas de luz). Se lee mejor y gasta menos.
// "huecos" y "bordes" son los colores opacos de las zonas interiores y de las líneas.
function paletaSolida(p: Colores, huecos: string, bordes: string): Colores {
  // Copiamos la paleta y cambiamos solo lo del cristal.
  return {
    ...p, // Resto de colores igual.
    tarjetaSuave: huecos, // Zonas interiores opacas.
    borde: bordes, // Líneas opacas.
    cristal: p.tarjeta, // Tarjetas opacas.
    cristalBarra: p.tarjeta, // Barras opacas.
    cristalBorde: bordes, // Borde gris normal.
    cristalBrillo: 'rgba(255, 255, 255, 0)', // Sin reflejo.
    cristalReflejo: 'rgba(255, 255, 255, 0)', // Sin brillo diagonal.
    aura1: 'rgba(0, 0, 0, 0)', // Sin manchas de luz.
    aura2: 'rgba(0, 0, 0, 0)', // Sin manchas de luz.
    aura3: 'rgba(0, 0, 0, 0)', // Sin manchas de luz.
    aura4: 'rgba(0, 0, 0, 0)', // Sin manchas de luz.
  };
}

// Paleta clara sólida.
export const paletaClaraSolida: Colores = paletaSolida(paletaClara, '#F6F8FA', '#E3E8EF');
// Paleta oscura sólida.
export const paletaOscuraSolida: Colores = paletaSolida(paletaOscura, '#1A2330', '#243041');

// ¿Es una de las dos paletas oscuras? (para las sombras, que solo se notan en claro).
export function esPaletaOscura(c: Colores): boolean {
  // Comparamos con las dos versiones de la paleta oscura.
  return c === paletaOscura || c === paletaOscuraSolida;
}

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
  l: 22, // Esquinas muy redondeadas (tarjetas de cristal).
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
  cristal: boolean; // true si las superficies son de cristal (false = sólidas).
}

// Tema claro ya preparado (se crea una sola vez al abrir la app).
export const temaClaro: Tema = { colores: paletaClara, texto: crearEstilosTexto(paletaClara), oscuro: false, cristal: true };
// Tema oscuro ya preparado.
export const temaOscuro: Tema = { colores: paletaOscura, texto: crearEstilosTexto(paletaOscura), oscuro: true, cristal: true };
// Tema claro con superficies sólidas.
const temaClaroSolido: Tema = { colores: paletaClaraSolida, texto: crearEstilosTexto(paletaClaraSolida), oscuro: false, cristal: false };
// Tema oscuro con superficies sólidas.
const temaOscuroSolido: Tema = { colores: paletaOscuraSolida, texto: crearEstilosTexto(paletaOscuraSolida), oscuro: true, cristal: false };

// Elige uno de los cuatro temas ya preparados.
export function elegirTema(oscuro: boolean, cristal: boolean): Tema {
  // Oscuro o claro, con cristal o sólido.
  if (oscuro) return cristal ? temaOscuro : temaOscuroSolido;
  // Claro.
  return cristal ? temaClaro : temaClaroSolido;
}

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
  // Transparencia elegida en Ajustes → Apariencia (cristal o sólida).
  const transparencia = useEfectos((estado) => estado.transparencia);
  // Modo del móvil (o del navegador): 'light', 'dark' o null.
  const modoSistema = useColorScheme();
  // Devolvemos el tema que toca (claro u oscuro, con cristal o sólido).
  return elegirTema(usarModoOscuro(apariencia, modoSistema), transparencia === 'cristal');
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
    shadowOpacity: esPaletaOscura(c) ? 0 : 0.06 * intensidad, // Transparencia (sin sombra en modo oscuro).
    shadowRadius: 12 * intensidad, // Difuminado.
    shadowOffset: { width: 0, height: 4 * intensidad }, // Desplazamiento hacia abajo.
    elevation: esPaletaOscura(c) ? 0 : 2 * intensidad, // Sombra en Android.
  };
}

// -----------------------------------------------------------------------------
// Cristal y profundidad (1.6.5)
// -----------------------------------------------------------------------------
// ¿Estamos en la web? (allí se puede desenfocar lo que hay detrás de una superficie).
const ES_WEB = Platform.OS === 'web';

// Sombra de una superficie de cristal: el reflejo de luz del canto de arriba (por dentro),
// una sombra pegada (contacto) y otra amplia y difusa que la "levanta" del fondo.
// "altura" va de 1 (tarjeta) a 3 (botón flotante o ventana): cuanto más alta, más sombra.
export function sombraCristal(c: Colores, altura: 1 | 2 | 3 = 1): string {
  // Distancia y difuminado de la sombra amplia según la altura.
  const y = [0, 10, 16, 24][altura]; // Desplazamiento hacia abajo.
  const difuminado = [0, 30, 40, 56][altura]; // Difuminado.
  // Reflejo de arriba, sombra de contacto y sombra amplia (formato CSS, válido en web y en el móvil).
  return `inset 0 1px 0 0 ${c.cristalBrillo}, 0 1px 2px 0 ${c.cristalSombra}, 0 ${y}px ${difuminado}px -12px ${c.cristalSombra}`;
}

// Reflejo diagonal del cristal: un brillo que baja desde la esquina de arriba a la izquierda.
export function reflejoCristal(c: Colores): string {
  // Degradado de brillo a transparente.
  return `linear-gradient(155deg, ${c.cristalReflejo} 0%, rgba(255, 255, 255, 0) 42%)`;
}

// Desenfoque de lo que hay detrás (solo web y solo con cristal). Se usa SOLO en lo que flota
// encima del contenido (barra de pestañas, cabecera, ventanas): en las tarjetas no hace falta
// porque detrás solo está el aura, que ya es borrosa, y así la app va más fluida.
export function desenfoque(c: Colores, intensidad = 24): Record<string, string> {
  // Sin cristal (sólida) o fuera de la web: nada.
  if (!ES_WEB || c === paletaClaraSolida || c === paletaOscuraSolida) return {};
  // Desenfoque y algo más de color (como el cristal de iOS).
  return { backdropFilter: `blur(${intensidad}px) saturate(180%)` };
}

// Estilo completo de una superficie de cristal (tarjetas, fichas, campos...).
export function superficieCristal(c: Colores, altura: 1 | 2 | 3 = 1) {
  // Devolvemos relleno, canto, sombra y reflejo.
  return {
    backgroundColor: c.cristal, // Relleno translúcido.
    borderWidth: 1, // Canto fino...
    borderColor: c.cristalBorde, // ...luminoso.
    boxShadow: sombraCristal(c, altura), // Reflejo y sombras.
    backgroundImage: reflejoCristal(c), // Brillo diagonal.
  } as const;
}

// Degradado de un botón "de gel" (relieve 3D): más claro arriba y más oscuro abajo.
export function degradadoGel(color: string, oscuro: boolean): string {
  // Brillo de arriba (más fuerte en claro).
  const brillo = oscuro ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.35)';
  // Sombra de abajo.
  const fondo = oscuro ? 'rgba(0, 0, 0, 0.18)' : 'rgba(0, 0, 0, 0.12)';
  // Degradado vertical sobre el color del botón.
  return `linear-gradient(180deg, ${brillo} 0%, rgba(255, 255, 255, 0) 52%, ${fondo} 100%)`;
}

// Fondo de la app con las manchas de luz (aura) que se ven a través del cristal (formato CSS).
export function fondoAura(c: Colores): string {
  // Cuatro manchas difusas en las esquinas.
  return [
    `radial-gradient(70% 45% at 0% 0%, ${c.aura1} 0%, rgba(0, 0, 0, 0) 70%)`, // Arriba a la izquierda.
    `radial-gradient(60% 40% at 100% 18%, ${c.aura2} 0%, rgba(0, 0, 0, 0) 70%)`, // Arriba a la derecha.
    `radial-gradient(65% 45% at 100% 88%, ${c.aura3} 0%, rgba(0, 0, 0, 0) 70%)`, // Abajo a la derecha.
    `radial-gradient(60% 40% at 0% 100%, ${c.aura4} 0%, rgba(0, 0, 0, 0) 70%)`, // Abajo a la izquierda.
  ].join(', ');
}
