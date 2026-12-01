// =============================================================================
// SELECTOR DE FECHA
// -----------------------------------------------------------------------------
// Control sencillo para elegir un día: flechas ‹ › para moverse día a día y
// accesos rápidos "Hoy" y "Ayer". Funciona igual en iOS, Android y web sin
// necesitar librerías externas.
// =============================================================================

// Componentes básicos de React Native.
import { Pressable, Text, View } from 'react-native';

// Funciones de fechas.
import { fechaLegible, hoyTexto, sumarDias } from '../fechas';
// Valores del tema visual.
import { crearEstilos, espacio, radio, tipografia, useTema } from '../tema';
// Botón reutilizable.
import { Boton } from './Boton';
// Icono.
import { Icono } from './Icono';

// Propiedades del selector de fecha.
interface Props {
  etiqueta: string; // Título encima del control.
  fecha: string; // Fecha elegida ('AAAA-MM-DD').
  onCambiar: (fecha: string) => void; // Se ejecuta al cambiar la fecha.
}

// Componente SelectorFecha.
export function SelectorFecha({ etiqueta, fecha, onCambiar }: Props) {
  // Fecha de hoy, para el acceso rápido.
  const hoy = hoyTexto();
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Devolvemos el control.
  return (
    // Columna con etiqueta, selector y accesos rápidos.
    <View style={estilos.contenedor}>
      {/* Etiqueta. */}
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      {/* Fila con flecha, fecha y flecha. */}
      <View style={estilos.fila}>
        {/* Día anterior. */}
        <Pressable onPress={() => onCambiar(sumarDias(fecha, -1))} hitSlop={10} accessibilityLabel="Día anterior" style={estilos.flecha}>
          {/* Flecha izquierda. */}
          <Icono nombre="chevron-back" color={colores.primario} />
        </Pressable>
        {/* Fecha legible ("Martes, 1 de diciembre"). */}
        <Text style={estilos.fecha}>{fechaLegible(fecha)}</Text>
        {/* Día siguiente. */}
        <Pressable onPress={() => onCambiar(sumarDias(fecha, 1))} hitSlop={10} accessibilityLabel="Día siguiente" style={estilos.flecha}>
          {/* Flecha derecha. */}
          <Icono nombre="chevron-forward" color={colores.primario} />
        </Pressable>
      </View>
      {/* Accesos rápidos. */}
      <View style={estilos.rapidos}>
        {/* Botón "Hoy". */}
        <Boton titulo="Hoy" variante="secundario" compacto onPress={() => onCambiar(hoy)} />
        {/* Botón "Ayer". */}
        <Boton titulo="Ayer" variante="secundario" compacto onPress={() => onCambiar(sumarDias(hoy, -1))} />
      </View>
    </View>
  );
}

// Estilos del componente (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Separación entre partes.
  contenedor: { gap: espacio.s },
  // Etiqueta en gris.
  etiqueta: { fontSize: tipografia.pequeno, fontWeight: '600', color: c.textoSecundario },
  // Caja blanca con borde.
  fila: {
    flexDirection: 'row', // En fila.
    alignItems: 'center', // Centrado vertical.
    borderWidth: 1, // Borde.
    borderColor: c.borde, // Gris.
    borderRadius: radio.m, // Redondeado.
    backgroundColor: c.tarjetaSuave, // Fondo suave.
  },
  // Flechas con relleno.
  flecha: { padding: espacio.m },
  // Fecha centrada que ocupa el espacio sobrante.
  fecha: { flex: 1, textAlign: 'center', fontSize: tipografia.normal, fontWeight: '600', color: c.texto },
  // Accesos rápidos en fila.
  rapidos: { flexDirection: 'row', gap: espacio.s },
}));
