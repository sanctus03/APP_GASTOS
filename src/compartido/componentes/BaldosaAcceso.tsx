// =============================================================================
// BALDOSA DE ACCESO
// -----------------------------------------------------------------------------
// Tarjeta de cristal pequeña que abre otra pantalla: una gema con el icono
// arriba, el nombre, una explicación corta y, si hay, una cifra (por ejemplo,
// el dinero invertido). Al pulsarla se hunde (efecto 3D). Se usan de dos en
// dos, una al lado de la otra (en Inicio: Inversión y Asistente).
// =============================================================================

// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Valores del tema visual.
import { crearEstilos, espacio, tipografia, useTema } from '../tema';
// Icono y su tipo.
import { Icono, type NombreIcono } from './Icono';
// Tarjeta de cristal y gema.
import { Tarjeta } from './Tarjeta';
import { GemaIcono } from './GemaIcono';

// Propiedades.
interface Props {
  icono: NombreIcono; // Icono de la gema.
  color?: string; // Color de la gema (el de la marca si no se indica).
  titulo: string; // Nombre.
  detalle: string; // Explicación corta.
  cifra?: string; // Cifra opcional (debajo, en negrita).
  onPress: () => void; // Abre la pantalla.
}

// Componente de la baldosa.
export function BaldosaAcceso({ icono, color, titulo, detalle, cifra, onPress }: Props) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Tarjeta pulsable.
  return (
    <Tarjeta onPress={onPress} etiquetaAccesible={`${titulo}. ${detalle}`} estilo={estilos.baldosa}>
      {/* Fila de arriba: gema y flecha. */}
      <View style={estilos.arriba}>
        <GemaIcono icono={icono} color={color} tamano={38} />
        <Icono nombre="chevron-forward" tamano={18} color={colores.textoSecundario} />
      </View>
      {/* Nombre. */}
      <Text style={estilos.titulo} numberOfLines={2}>
        {titulo}
      </Text>
      {/* Explicación. */}
      <Text style={texto.secundario} numberOfLines={2}>
        {detalle}
      </Text>
      {/* Cifra (si hay). */}
      {cifra ? (
        <Text style={estilos.cifra} numberOfLines={1} adjustsFontSizeToFit>
          {cifra}
        </Text>
      ) : null}
    </Tarjeta>
  );
}

// Estilos (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Baldosa: ocupa su mitad de la fila, con menos separación interior.
  baldosa: { flex: 1, gap: espacio.xs, padding: espacio.m + 2 },
  // Fila de la gema y la flecha.
  arriba: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: espacio.xs },
  // Nombre en negrita.
  titulo: { fontSize: tipografia.normal, fontWeight: '700', color: c.texto },
  // Cifra destacada.
  cifra: { fontSize: tipografia.subtitulo, fontWeight: '800', color: c.texto, marginTop: 2, letterSpacing: -0.3 },
}));
