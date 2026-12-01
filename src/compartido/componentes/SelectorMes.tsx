// =============================================================================
// SELECTOR DE MES
// -----------------------------------------------------------------------------
// Barra con flechas ‹ › para moverse entre meses. El mes elegido se comparte
// entre las pestañas Resumen, Movimientos y Plan mensual.
// =============================================================================

// Componentes básicos de React Native.
import { Pressable, Text, View } from 'react-native';

// Almacén de datos de la app (aquí vive el mes seleccionado).
import { useAlmacen } from '@/datos/almacen';
// Funciones de fechas.
import { mesActual, nombreMes, sumarMeses } from '../fechas';
// Valores del tema visual.
import { crearEstilos, espacio, radio, tipografia, useTema } from '../tema';
// Componente de icono.
import { Icono } from './Icono';

// Componente SelectorMes.
export function SelectorMes() {
  // Leemos el mes seleccionado del almacén.
  const mes = useAlmacen((estado) => estado.mesSeleccionado);
  // Leemos la acción para cambiarlo.
  const cambiarMes = useAlmacen((estado) => estado.cambiarMes);
  // ¿Estamos viendo el mes actual?
  const esActual = mes === mesActual();
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Devolvemos la barra.
  return (
    // Fila con flecha izquierda, nombre del mes y flecha derecha.
    <View style={estilos.fila}>
      {/* Flecha para ir al mes anterior. */}
      <Pressable
        onPress={() => cambiarMes(sumarMeses(mes, -1))} // Restamos un mes.
        accessibilityLabel="Mes anterior" // Texto para lectores de pantalla.
        hitSlop={12} // Amplía la zona táctil para que sea fácil de pulsar.
        style={estilos.flecha} // Estilo.
      >
        {/* Icono de flecha a la izquierda. */}
        <Icono nombre="chevron-back" color={colores.primario} />
      </Pressable>
      {/* Zona central: nombre del mes y, si no es el actual, enlace para volver. */}
      <Pressable onPress={() => cambiarMes(mesActual())} style={estilos.centro} accessibilityLabel="Volver al mes actual">
        {/* Nombre del mes. */}
        <Text style={estilos.nombre}>{nombreMes(mes)}</Text>
        {/* Si no es el mes actual, mostramos una pista para volver a él. */}
        {!esActual ? <Text style={estilos.volver}>Toca para volver al mes actual</Text> : null}
      </Pressable>
      {/* Flecha para ir al mes siguiente. */}
      <Pressable
        onPress={() => cambiarMes(sumarMeses(mes, 1))} // Sumamos un mes.
        accessibilityLabel="Mes siguiente" // Texto para lectores de pantalla.
        hitSlop={12} // Zona táctil ampliada.
        style={estilos.flecha} // Estilo.
      >
        {/* Icono de flecha a la derecha. */}
        <Icono nombre="chevron-forward" color={colores.primario} />
      </Pressable>
    </View>
  );
}

// Estilos del componente (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Fila blanca redondeada con borde.
  fila: {
    flexDirection: 'row', // Elementos en fila.
    alignItems: 'center', // Centrados verticalmente.
    backgroundColor: c.tarjeta, // Fondo de tarjeta.
    borderRadius: radio.l, // Esquinas redondeadas.
    borderWidth: 1, // Borde fino.
    borderColor: c.borde, // Gris claro.
    paddingVertical: espacio.s, // Relleno vertical.
  },
  // Botones de flecha con relleno.
  flecha: { paddingHorizontal: espacio.l, paddingVertical: espacio.s },
  // Zona central que ocupa el espacio sobrante.
  centro: { flex: 1, alignItems: 'center' },
  // Nombre del mes en negrita.
  nombre: { fontSize: tipografia.subtitulo, fontWeight: '700', color: c.texto },
  // Pista pequeña en verde.
  volver: { fontSize: 11, color: c.primario },
}));
