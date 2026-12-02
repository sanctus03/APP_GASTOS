// =============================================================================
// TARJETA DESPLEGABLE
// -----------------------------------------------------------------------------
// Tarjeta que se abre y se cierra al tocar su cabecera. Cerrada solo enseña
// el icono, el título, un resumen y una flecha; abierta enseña también su
// contenido. Así los apartados largos de Ajustes no ocupan toda la pantalla.
// El contenido solo se dibuja cuando está abierta (la app va más ligera).
// =============================================================================

// Hooks y tipos de React.
import { useState, type ReactNode } from 'react';
// Componentes básicos de React Native.
import { Pressable, Text, View } from 'react-native';

// Valores del tema visual.
import { crearEstilos, espacio, radio, tipografia, useTema } from '../tema';
// Icono y su tipo.
import { Icono, type NombreIcono } from './Icono';
// Tarjeta base.
import { Tarjeta } from './Tarjeta';

// Propiedades de la tarjeta desplegable.
interface Props {
  titulo: string; // Título de la cabecera.
  resumen?: string; // Texto gris bajo el título (por ejemplo, "3 cuentas · Euro").
  icono: NombreIcono; // Icono de la cabecera.
  abiertaAlEmpezar?: boolean; // ¿Empieza abierta? (cerrada por defecto).
  children: ReactNode; // Contenido que se ve al abrirla.
}

// Componente TarjetaDesplegable.
export function TarjetaDesplegable({ titulo, resumen, icono, abiertaAlEmpezar = false, children }: Props) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // ¿Está abierta?
  const [abierta, setAbierta] = useState(abiertaAlEmpezar);
  // Dibujamos la tarjeta.
  return (
    <Tarjeta>
      {/* Cabecera pulsable: icono, título, resumen y flecha. */}
      <Pressable
        onPress={() => setAbierta((a) => !a)} // Abre o cierra.
        accessibilityRole="button" // Es un botón.
        accessibilityState={{ expanded: abierta }} // ¿Abierta?
        accessibilityLabel={titulo} // Texto leído.
        style={({ pressed }) => [estilos.cabecera, pressed && estilos.pulsada]} // Estilo.
      >
        {/* Icono en un círculo. */}
        <View style={estilos.circulo}>
          <Icono nombre={icono} tamano={16} color={colores.primario} />
        </View>
        {/* Título y resumen. */}
        <View style={estilos.flexible}>
          {/* Título. */}
          <Text style={estilos.titulo}>{titulo}</Text>
          {/* Resumen (si hay). */}
          {resumen ? (
            <Text style={texto.secundario} numberOfLines={2}>
              {resumen}
            </Text>
          ) : null}
        </View>
        {/* Flecha. */}
        <Icono nombre={abierta ? 'chevron-up' : 'chevron-down'} tamano={20} color={colores.textoSecundario} />
      </Pressable>
      {/* Contenido (solo si está abierta). */}
      {abierta ? children : null}
    </Tarjeta>
  );
}

// Estilos de la tarjeta.
const useEstilos = crearEstilos((c) => ({
  // Cabecera en fila.
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espacio.m },
  // Cabecera mientras se pulsa.
  pulsada: { opacity: 0.7 },
  // Círculo del icono.
  circulo: { width: 28, height: 28, borderRadius: radio.total, backgroundColor: c.primarioSuave, alignItems: 'center', justifyContent: 'center' },
  // Textos que ocupan el espacio sobrante.
  flexible: { flex: 1, gap: 2 },
  // Título.
  titulo: { fontSize: tipografia.subtitulo, fontWeight: '700', color: c.texto, letterSpacing: -0.2 },
}));
