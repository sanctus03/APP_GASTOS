// =============================================================================
// ACCESOS RÁPIDOS (INICIO)
// -----------------------------------------------------------------------------
// Fila de cuatro botones redondos de cristal debajo del dinero total, para lo
// que más se hace en la app sin cambiar de pestaña:
//   Gasto · Ingreso · Extracto · Más
// Los tres primeros abren su formulario directamente; "Más" abre el menú
// completo "¿Qué quieres apuntar?" (gasto fijo, ingreso mensual, cuenta...).
// =============================================================================

// useState guarda si el menú está abierto.
import { useState } from 'react';
// Componentes básicos de React Native.
import { Platform, Pressable, Text, View, type ViewStyle } from 'react-native';

// Icono y su tipo.
import { Icono, type NombreIcono } from '@/compartido/componentes/Icono';
// Tema visual.
import { crearEstilos, espacio, radio, REFLEJO_LENTE, sombraLente, superficieCristal, tipografia, useTema } from '@/compartido/tema';
// Traducción de los textos.
import { t } from '@/compartido/idioma/traducir';
// Menú completo y sus opciones.
import { MenuApuntar } from '@/features/apuntar/MenuApuntar';
import { opcionApuntar } from '@/features/apuntar/opciones';

// Componente de la fila.
export function AccionesRapidas() {
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // ¿Está abierto el menú completo?
  const [menu, setMenu] = useState(false);
  // Opciones que van directas.
  const gasto = opcionApuntar('gasto'); // Gasto.
  const ingreso = opcionApuntar('ingreso'); // Ingreso.
  const extracto = opcionApuntar('extracto'); // Extracto.
  // Fila de botones y menú.
  return (
    <View style={estilos.fila}>
      {/* Gasto. */}
      <Accion icono={gasto.icono} color={gasto.color(colores)} etiqueta={gasto.titulo} onPress={gasto.abrir} />
      {/* Ingreso. */}
      <Accion icono={ingreso.icono} color={ingreso.color(colores)} etiqueta={ingreso.titulo} onPress={ingreso.abrir} />
      {/* Extracto (con un nombre corto que quepa). */}
      <Accion icono={extracto.icono} color={extracto.color(colores)} etiqueta={t('Extracto')} onPress={extracto.abrir} />
      {/* Más: abre el menú completo. */}
      <Accion icono="add" color={colores.primario} etiqueta={t('Más')} onPress={() => setMenu(true)} />
      {/* Menú completo. */}
      <MenuApuntar visible={menu} onCerrar={() => setMenu(false)} />
    </View>
  );
}

// Un botón redondo de cristal con su icono de color y su nombre debajo.
function Accion({ icono, color, etiqueta, onPress }: { icono: NombreIcono; color: string; etiqueta: string; onPress: () => void }) {
  // Colores del modo actual (para el volumen de la gema).
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Botón pulsable.
  return (
    <Pressable
      onPress={onPress} // Acción.
      accessibilityRole="button" // Es un botón.
      accessibilityLabel={etiqueta} // Texto leído.
      style={({ pressed }) => [estilos.accion, pressed && estilos.pulsada]} // Estilo.
    >
      {/* Burbuja de cristal con el icono. */}
      <View style={estilos.burbuja}>
        {/* Gema de color dentro de la burbuja. */}
        <View style={[estilos.gema, { backgroundColor: color + '22', borderColor: color + '38', boxShadow: sombraLente(colores, color) } as ViewStyle]}>
          <Icono nombre={icono} tamano={20} color={color} />
        </View>
      </View>
      {/* Nombre. */}
      <Text style={estilos.etiqueta} numberOfLines={1}>
        {etiqueta}
      </Text>
    </Pressable>
  );
}

// Estilos (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Fila con los cuatro botones repartidos.
  fila: { flexDirection: 'row', justifyContent: 'space-between', gap: espacio.s },
  // Cada botón: columna con la burbuja y el nombre.
  accion: {
    flex: 1, // Todos iguales.
    alignItems: 'center', // Centrados.
    gap: espacio.xs + 2, // Separación.
    // En la web, el hundimiento es una transición suave.
    ...(Platform.OS === 'web' ? ({ transitionProperty: 'transform', transitionDuration: '140ms', cursor: 'pointer' } as ViewStyle) : null),
  },
  // Al pulsar se hunde (más pequeña y un poco más abajo, como una tecla).
  pulsada: { transform: [{ scale: 0.93 }, { translateY: 2 }] },
  // Burbuja de cristal redonda.
  burbuja: {
    ...superficieCristal(c, 2), // Cristal grueso en relieve.
    width: 60, // Ancho.
    height: 60, // Alto.
    borderRadius: radio.total, // Redonda.
    alignItems: 'center', // Centrado.
    justifyContent: 'center', // Centrado.
  },
  // Gema de color dentro de la burbuja.
  gema: {
    width: 40, // Ancho.
    height: 40, // Alto.
    borderRadius: radio.total, // Redonda.
    borderWidth: 1, // Canto.
    alignItems: 'center', // Centrado.
    justifyContent: 'center', // Centrado.
    backgroundImage: REFLEJO_LENTE, // Reflejo de canica (lente de cristal).
  },
  // Nombre del botón.
  etiqueta: { fontSize: tipografia.pequeno, fontWeight: '600', color: c.texto },
}));
