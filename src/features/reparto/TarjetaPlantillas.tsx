// =============================================================================
// TARJETA "PLANTILLAS RÁPIDAS"
// -----------------------------------------------------------------------------
// Repartos típicos que se aplican con un solo toque (por ejemplo, 70/20/10).
// Al tocar uno se copia al reparto que se está editando; para que se guarde
// hay que pulsar "Guardar reparto" en la tarjeta de personalización.
// =============================================================================

// Componentes básicos de React Native.
import { Pressable, Text, View } from 'react-native';

// Componentes compartidos.
import { BarraSegmentada } from '@/compartido/componentes/Barras';
import { Icono } from '@/compartido/componentes/Icono';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { crearEstilos, espacio, radio, useTema } from '@/compartido/tema';
// Colores de cada grupo.
import { colorGrupo } from './aspecto';
// Plantillas.
import { PLANTILLAS_REPARTO, type PlantillaReparto, type Reparto } from './tipos';

// Propiedades de la tarjeta.
interface Props {
  borrador: Reparto; // Reparto que se está editando (para marcar la plantilla que coincide).
  onAplicar: (plantilla: PlantillaReparto) => void; // Se ejecuta al tocar una plantilla.
}

// ¿El reparto coincide exactamente con la plantilla? (y no usa secciones propias).
function coincide(reparto: Reparto, plantilla: PlantillaReparto): boolean {
  // Cada sección básica con el porcentaje de la plantilla y las propias a 0.
  return reparto.every((s) => (s.personalizada ? s.porcentaje === 0 : s.porcentaje === plantilla[s.grupo]));
}

// Componente TarjetaPlantillas.
export function TarjetaPlantillas({ borrador, onAplicar }: Props) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo="Plantillas rápidas" icono="flash-outline">
      {/* Explicación. */}
      <Text style={texto.secundario}>Toca una para usarla como punto de partida. Después puedes ajustarla a tu gusto.</Text>
      {/* Cuadrícula de plantillas: dos por fila. */}
      <View style={estilos.rejilla}>
        {PLANTILLAS_REPARTO.map((plantilla) => {
          // ¿Es la que está aplicada ahora?
          const elegida = coincide(borrador, plantilla);
          // Dibujamos la plantilla.
          return (
            <Pressable
              key={plantilla.nombre} // Clave única.
              onPress={() => onAplicar(plantilla)} // Aplicar.
              accessibilityRole="button" // Es un botón.
              accessibilityState={{ selected: elegida }} // ¿Está elegida?
              accessibilityLabel={`${plantilla.nombre}: ${plantilla.descripcion}`} // Descripción.
              style={({ pressed }) => [estilos.plantilla, elegida && estilos.elegida, pressed && estilos.pulsada]} // Estilo.
            >
              {/* Fila del icono y la marca de elegida. */}
              <View style={estilos.filaIcono}>
                {/* Icono de la plantilla. */}
                <Icono nombre={plantilla.icono} color={colores.primario} tamano={20} />
                {/* Marca si está elegida. */}
                {elegida ? <Icono nombre="checkmark-circle" color={colores.primario} tamano={18} /> : null}
              </View>
              {/* Nombre. */}
              <Text style={[texto.normal, estilos.nombre]}>{plantilla.nombre}</Text>
              {/* Barra con los tres porcentajes. */}
              <BarraSegmentada
                alto={6}
                segmentos={[
                  { valor: plantilla.gasto, color: colorGrupo('gasto', colores) }, // Gasto.
                  { valor: plantilla.ahorro, color: colorGrupo('ahorro', colores) }, // Ahorro.
                  { valor: plantilla.inversion, color: colorGrupo('inversion', colores) }, // Inversión.
                ]}
              />
              {/* Porcentajes en texto. */}
              <Text style={texto.secundario}>
                {plantilla.gasto} / {plantilla.ahorro} / {plantilla.inversion}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {/* Leyenda de los colores. */}
      <Text style={texto.secundario}>Gasto / Ahorro / Inversión, en %.</Text>
    </Tarjeta>
  );
}

// Estilos del componente (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Cuadrícula de dos columnas.
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  // Cada plantilla: casi media fila.
  plantilla: {
    flexBasis: '46%', // Algo menos de la mitad.
    flexGrow: 1, // Crece para rellenar la fila.
    gap: espacio.s, // Separación interior.
    padding: espacio.m, // Relleno.
    borderRadius: radio.m + 2, // Esquinas.
    borderWidth: 1.5, // Borde.
    borderColor: c.borde, // Color del borde.
    backgroundColor: c.tarjetaSuave, // Fondo suave.
  },
  // Plantilla elegida: borde del color principal.
  elegida: { borderColor: c.primario, backgroundColor: c.primarioSuave },
  // Opacidad al pulsar.
  pulsada: { opacity: 0.7 },
  // Fila del icono.
  filaIcono: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  // Nombre en negrita.
  nombre: { fontWeight: '700' },
}));
