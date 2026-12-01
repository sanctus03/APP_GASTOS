// =============================================================================
// ICONO
// -----------------------------------------------------------------------------
// Muestra un icono de la colección "Ionicons" (incluida en Expo). Todos los
// iconos de la app pasan por aquí, así que es fácil cambiar de colección.
// Lista de iconos disponibles: https://icons.expo.fyi (filtrar por Ionicons).
// =============================================================================

// Ionicons es la colección de iconos que usamos.
import Ionicons from '@expo/vector-icons/Ionicons';
// ComponentProps permite saber qué propiedades acepta un componente.
import type { ComponentProps } from 'react';

// Tema actual (para el color por defecto).
import { useTema } from '../tema';

// Tipo con todos los nombres de icono válidos (TypeScript avisa si escribimos uno que no existe).
export type NombreIcono = ComponentProps<typeof Ionicons>['name'];

// Propiedades que acepta el componente Icono.
interface Props {
  nombre: NombreIcono; // Nombre del icono, por ejemplo 'cart'.
  tamano?: number; // Tamaño en píxeles (opcional, 20 por defecto).
  color?: string; // Color (opcional, el color de texto del modo actual por defecto).
}

// Componente que dibuja el icono.
export function Icono({ nombre, tamano = 20, color }: Props) {
  // Colores del modo actual (claro u oscuro).
  const { colores } = useTema();
  // Devolvemos el icono de Ionicons con el nombre, tamaño y color indicados.
  return <Ionicons name={nombre} size={tamano} color={color ?? colores.texto} />;
}
