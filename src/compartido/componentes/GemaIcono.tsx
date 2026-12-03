// =============================================================================
// GEMA DEL ICONO (BURBUJA DE CRISTAL DE COLOR)
// -----------------------------------------------------------------------------
// El único sitio donde se dibuja un icono dentro de una burbuja de cristal de
// color (1.6.8): en el título de las tarjetas, las filas de las listas, los
// accesos rápidos, el menú «¿Qué quieres apuntar?», las fichas de las cuentas,
// los totales... Es una gota de cristal macizo de color vivo, con su brillo, su
// raya de luz y su sombra de color (ver burbujaColor en tema.ts), y el icono en
// blanco encima. En lugar del icono puede llevar otro contenido (un número).
// =============================================================================

// Tipos de React.
import type { ReactNode } from 'react';
// Componentes y tipos de React Native.
import { View, type StyleProp, type ViewStyle } from 'react-native';

// Valores del tema visual.
import { burbujaColor, radio, useTema } from '../tema';
// Icono y su tipo.
import { Icono, type NombreIcono } from './Icono';

// Propiedades de la gema.
interface Props {
  icono?: NombreIcono; // Icono de dentro (en blanco).
  color?: string; // Color de la burbuja (#RRGGBB); el de la marca si no se indica.
  tamano?: number; // Diámetro en píxeles (30 por defecto).
  tamanoIcono?: number; // Tamaño del icono (el 55 % del diámetro si no se indica).
  children?: ReactNode; // Contenido en lugar del icono (por ejemplo, un número).
  estilo?: StyleProp<ViewStyle>; // Estilos adicionales (márgenes...).
}

// Componente GemaIcono.
export function GemaIcono({ icono, color, tamano = 30, tamanoIcono, children, estilo }: Props) {
  // Colores y modo actual.
  const { colores, oscuro } = useTema();
  // Color de la burbuja (el de la marca si no se indica otro).
  const tinte = color ?? colores.primario;
  // Burbuja redonda con su volumen y el icono (o el contenido) en el centro.
  return (
    <View
      style={[
        {
          width: tamano, // Ancho.
          height: tamano, // Alto.
          borderRadius: radio.total, // Redonda.
          alignItems: 'center', // Centrado en horizontal.
          justifyContent: 'center', // Y en vertical.
        },
        burbujaColor(tinte, oscuro) as ViewStyle, // Cristal de color inflado.
        estilo, // Estilos adicionales.
      ]}
    >
      {/* Icono en blanco (o el contenido que se pase). */}
      {children ?? (icono ? <Icono nombre={icono} tamano={tamanoIcono ?? Math.round(tamano * 0.55)} color="#FFFFFF" /> : null)}
    </View>
  );
}
