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
import { Pressable, Text, View } from 'react-native';

// Icono y su tipo.
import { type NombreIcono } from '@/compartido/componentes/Icono';
// Tema visual.
import { crearEstilos, espacio, radio, superficieCristal, tipografia, useTema } from '@/compartido/tema';
// Traducción de los textos.
import { t } from '@/compartido/idioma/traducir';
// Menú completo y sus opciones.
import { MenuApuntar } from '@/features/apuntar/MenuApuntar';
import { opcionApuntar } from '@/features/apuntar/opciones';
// Burbuja de cristal de color con un icono.
import { GemaIcono } from '@/compartido/componentes/GemaIcono';
// Rebote de gelatina al soltar.
import { transicionGelatina } from '@/compartido/efectos/gelatina';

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
        {/* Burbuja de cristal de color con el icono en blanco. */}
        <GemaIcono icono={icono} color={color} tamano={42} tamanoIcono={21} />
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
    // Se hunde al pulsar y vuelve con un rebote de gelatina (en la web).
    ...transicionGelatina(),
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
  // Nombre del botón.
  etiqueta: { fontSize: tipografia.pequeno, fontWeight: '600', color: c.texto },
}));
