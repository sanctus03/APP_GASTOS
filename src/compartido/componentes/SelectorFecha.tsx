// =============================================================================
// SELECTOR DE FECHA
// -----------------------------------------------------------------------------
// Campo para elegir un día. Muestra la fecha en palabras; al tocarlo se abre
// una ventana con las ruedas del iPhone (Día · Mes · Año). Debajo hay accesos
// rápidos "Hoy" y "Ayer". Funciona igual en iOS, Android y web sin librerías
// externas.
// =============================================================================

// useState guarda si la ventana de las ruedas está abierta.
import { useState } from 'react';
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
// Ventana con las ruedas de fecha.
import { HojaFecha } from './RuedaFecha';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Propiedades del selector de fecha.
interface Props {
  etiqueta: string; // Título encima del control.
  fecha: string; // Fecha elegida ('AAAA-MM-DD').
  onCambiar: (fecha: string) => void; // Se ejecuta al cambiar la fecha.
}

// Componente SelectorFecha.
export function SelectorFecha({ etiqueta, fecha, onCambiar }: Props) {
  // Fecha de hoy, para los accesos rápidos.
  const hoy = hoyTexto();
  // ¿Está abierta la ventana de las ruedas?
  const [abierta, setAbierta] = useState(false);
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Devolvemos el control.
  return (
    // Columna con etiqueta, campo y accesos rápidos.
    <View style={estilos.contenedor}>
      {/* Etiqueta. */}
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      {/* Campo con la fecha: al tocarlo se abren las ruedas. */}
      <Pressable
        onPress={() => setAbierta(true)} // Abre la ventana.
        accessibilityRole="button" // Es un botón para los lectores de pantalla.
        accessibilityLabel={t('{0}: {1}. Toca para cambiarla', etiqueta, fechaLegible(fecha))} // Texto leído.
        style={({ pressed }) => [estilos.campo, pressed && estilos.pulsado]} // Estilo.
      >
        {/* Icono de calendario. */}
        <Icono nombre="calendar-outline" color={colores.primario} />
        {/* Fecha legible ("Martes, 1 de diciembre") y año. */}
        <Text style={estilos.fecha}>
          {t('{0} de {1}', fechaLegible(fecha), fecha.slice(0, 4))}
        </Text>
        {/* Flecha que indica que se despliega. */}
        <Icono nombre="chevron-down" tamano={18} color={colores.textoSecundario} />
      </Pressable>
      {/* Accesos rápidos. */}
      <View style={estilos.rapidos}>
        {/* Botón "Hoy". */}
        <Boton titulo={t('Hoy')} variante="secundario" compacto onPress={() => onCambiar(hoy)} />
        {/* Botón "Ayer". */}
        <Boton titulo={t('Ayer')} variante="secundario" compacto onPress={() => onCambiar(sumarDias(hoy, -1))} />
      </View>
      {/* Ventana con las ruedas Día · Mes · Año. */}
      <HojaFecha
        visible={abierta} // ¿Se ve?
        fecha={fecha} // Empieza en la fecha elegida.
        conDia // Se elige también el día.
        onCerrar={() => setAbierta(false)} // Cancelar.
        onAceptar={(nueva) => {
          // Guardamos la nueva fecha...
          onCambiar(nueva);
          // ...y cerramos la ventana.
          setAbierta(false);
        }}
      />
    </View>
  );
}

// Estilos del componente (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Separación entre partes.
  contenedor: { gap: espacio.s },
  // Etiqueta en gris.
  etiqueta: { fontSize: tipografia.pequeno, fontWeight: '600', color: c.textoSecundario },
  // Campo con borde y fondo suave.
  campo: {
    flexDirection: 'row', // En fila.
    alignItems: 'center', // Centrado vertical.
    gap: espacio.s, // Separación entre icono, fecha y flecha.
    borderWidth: 1, // Borde.
    borderColor: c.borde, // Gris.
    borderRadius: radio.m, // Redondeado.
    backgroundColor: c.tarjetaSuave, // Fondo suave.
    boxShadow: `inset 0 1px 2px 0 ${c.cristalSombra}`, // Hundido en el cristal (1.6.5).
    paddingHorizontal: espacio.m, // Relleno a los lados.
    paddingVertical: espacio.m, // Relleno arriba y abajo.
  },
  // Mientras se pulsa.
  pulsado: { opacity: 0.75 },
  // Fecha que ocupa el espacio sobrante.
  fecha: { flex: 1, fontSize: tipografia.normal, fontWeight: '600', color: c.texto },
  // Accesos rápidos en fila.
  rapidos: { flexDirection: 'row', gap: espacio.s },
}));
