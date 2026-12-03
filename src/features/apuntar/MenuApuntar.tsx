// =============================================================================
// MENÚ "¿QUÉ QUIERES APUNTAR?"
// -----------------------------------------------------------------------------
// Hoja de cristal que sube desde abajo al tocar el botón "+" (o "Más" en los
// accesos rápidos de Inicio). Enseña una rejilla de baldosas de cristal, una
// por cada cosa que se puede crear: gasto, ingreso, gasto fijo, ingreso
// mensual, extracto del banco y cuenta. Al tocar una, se cierra la hoja y se
// abre su formulario.
// =============================================================================

// Componentes básicos de React Native.
import { Platform, Pressable, Text, View, type ViewStyle } from 'react-native';

// Hoja que sube desde abajo.
import { HojaInferior } from '@/compartido/componentes/HojaInferior';
// Icono.
import { Icono } from '@/compartido/componentes/Icono';
// Tema visual.
import { crearEstilos, espacio, radio, REFLEJO_LENTE, sombraLente, superficieCristal, tipografia, useTema } from '@/compartido/tema';
// Traducción de los textos.
import { t } from '@/compartido/idioma/traducir';
// Opciones del menú.
import { OPCIONES_APUNTAR, type OpcionApuntar } from './opciones';

// Propiedades.
interface Props {
  visible: boolean; // ¿Se ve el menú?
  onCerrar: () => void; // Cierra el menú.
}

// Componente del menú.
export function MenuApuntar({ visible, onCerrar }: Props) {
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Al elegir una opción: cerramos la hoja y abrimos su formulario.
  function elegir(opcion: OpcionApuntar) {
    // Cerramos.
    onCerrar();
    // Abrimos el formulario.
    opcion.abrir();
  }
  // Hoja con la rejilla.
  return (
    <HojaInferior visible={visible} titulo={t('¿Qué quieres apuntar?')} onCerrar={onCerrar}>
      {/* Rejilla de baldosas (dos por fila). */}
      <View style={estilos.rejilla}>
        {OPCIONES_APUNTAR.map((opcion) => (
          <Baldosa key={opcion.id} opcion={opcion} onPress={() => elegir(opcion)} />
        ))}
      </View>
    </HojaInferior>
  );
}

// Una baldosa de cristal con su gema de color, el nombre y la explicación.
function Baldosa({ opcion, onPress }: { opcion: OpcionApuntar; onPress: () => void }) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Color de la opción.
  const color = opcion.color(colores);
  // Baldosa pulsable.
  return (
    <Pressable
      onPress={onPress} // Abre el formulario.
      accessibilityRole="button" // Es un botón.
      accessibilityLabel={`${opcion.titulo}. ${opcion.detalle}`} // Texto leído.
      style={({ pressed }) => [estilos.baldosa, pressed && estilos.pulsada]} // Estilo.
    >
      {/* Gema de color con el icono. */}
      <View style={[estilos.gema, { backgroundColor: color + '24', borderColor: color + '40', boxShadow: sombraLente(colores, color) } as ViewStyle]}>
        <Icono nombre={opcion.icono} tamano={20} color={color} />
      </View>
      {/* Nombre. */}
      <Text style={estilos.titulo} numberOfLines={1}>
        {opcion.titulo}
      </Text>
      {/* Explicación. */}
      <Text style={texto.secundario} numberOfLines={2}>
        {opcion.detalle}
      </Text>
    </Pressable>
  );
}

// Estilos (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Rejilla: filas de dos baldosas.
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s + 2, paddingBottom: espacio.xs },
  // Baldosa de cristal (casi media fila).
  baldosa: {
    ...superficieCristal(c), // Cristal.
    flexBasis: '47%', // Casi la mitad (el resto es la separación).
    flexGrow: 1, // Rellena la fila.
    borderRadius: radio.l, // Redondeada.
    padding: espacio.m + 2, // Relleno.
    gap: 4, // Separación.
    // En la web, el hundimiento es una transición suave.
    ...(Platform.OS === 'web' ? ({ transitionProperty: 'transform', transitionDuration: '140ms', cursor: 'pointer' } as ViewStyle) : null),
  },
  // Al pulsar se hunde (más pequeña y un poco más abajo).
  pulsada: { transform: [{ scale: 0.97 }, { translateY: 2 }] },
  // Gema del icono.
  gema: {
    width: 38, // Ancho.
    height: 38, // Alto.
    borderRadius: radio.m, // Redondeada.
    borderWidth: 1, // Canto.
    alignItems: 'center', // Centrado.
    justifyContent: 'center', // Centrado.
    marginBottom: espacio.xs, // Separación con el nombre.
    backgroundImage: REFLEJO_LENTE, // Reflejo de cristal (lente).
  },
  // Nombre de la opción.
  titulo: { fontSize: tipografia.normal, fontWeight: '700', color: c.texto },
}));
