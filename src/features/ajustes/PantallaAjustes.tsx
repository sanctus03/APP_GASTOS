// =============================================================================
// PANTALLA "AJUSTES"
// -----------------------------------------------------------------------------
// Moneda, datos de ejemplo, borrado de datos, copia de seguridad e información
// de privacidad.
// Se abre desde el icono de engranaje del Resumen.
// =============================================================================

// Constants da acceso a la configuración de la app (por ejemplo, la versión).
import Constants from 'expo-constants';
// Navegación.
import { router } from 'expo-router';
// Componentes básicos de React Native.
import { StyleSheet, Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Monedas disponibles.
import { MONEDAS, type CodigoMoneda } from '@/compartido/formato';
// Tema visual.
import { colores, espacio, estilosTexto } from '@/compartido/tema';
// Confirmaciones.
import { confirmar } from '@/compartido/utilidades';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Tarjeta para guardar y recuperar copias de seguridad.
import { TarjetaCopiaSeguridad } from '@/features/copia-seguridad/TarjetaCopiaSeguridad';

// Componente de la pantalla.
export default function PantallaAjustes() {
  // Datos y acciones del almacén.
  const moneda = useAlmacen((estado) => estado.moneda); // Moneda actual.
  const cambiarMoneda = useAlmacen((estado) => estado.cambiarMoneda); // Cambiar moneda.
  const cargarDatosEjemplo = useAlmacen((estado) => estado.cargarDatosEjemplo); // Datos de ejemplo.
  const borrarTodo = useAlmacen((estado) => estado.borrarTodo); // Borrar todo.

  // Carga los datos de ejemplo tras confirmar.
  async function ejemplo() {
    // Pedimos confirmación porque se sustituyen los datos actuales.
    const aceptado = await confirmar(
      'Cargar datos de ejemplo', // Título.
      'Se sustituirán todos tus datos actuales por un ejemplo para que puedas explorar la app.', // Mensaje.
      'Cargar', // Texto del botón.
    );
    // Si acepta, cargamos y volvemos al resumen.
    if (aceptado) {
      cargarDatosEjemplo(); // Cargamos.
      router.back(); // Cerramos ajustes.
    }
  }

  // Borra todos los datos tras confirmar.
  async function borrar() {
    // Pedimos confirmación porque no se puede deshacer.
    const aceptado = await confirmar(
      'Borrar todos los datos', // Título.
      'Se eliminarán tus cuentas, movimientos, ingresos, gastos fijos y ajustes. No se puede deshacer.', // Mensaje.
      'Borrar todo', // Texto del botón.
    );
    // Si acepta, borramos y volvemos al resumen.
    if (aceptado) {
      borrarTodo(); // Borramos.
      router.back(); // Cerramos ajustes.
    }
  }

  // Dibujamos la pantalla.
  return (
    <Pantalla>
      {/* Moneda. */}
      <Tarjeta titulo="Moneda">
        {/* Selector de moneda. */}
        <SelectorOpciones<CodigoMoneda>
          opciones={MONEDAS.map((m) => ({ valor: m.codigo, etiqueta: m.nombre }))}
          valor={moneda}
          onCambiar={cambiarMoneda}
        />
        {/* Aclaración. */}
        <Text style={estilosTexto.secundario}>Cambiar la moneda solo cambia cómo se muestran los importes; no los convierte.</Text>
      </Tarjeta>

      {/* Datos. */}
      <Tarjeta titulo="Tus datos">
        {/* Bloque de privacidad. */}
        <View style={estilos.fila}>
          {/* Icono de candado. */}
          <Icono nombre="lock-closed-outline" color={colores.primario} />
          {/* Texto. */}
          <Text style={[estilosTexto.normal, estilos.flexible]}>
            Todo se guarda solo en este dispositivo. La app no se conecta a tu banco ni envía tus datos a ningún servidor.
          </Text>
        </View>
        {/* Cargar ejemplo. */}
        <Boton titulo="Cargar datos de ejemplo" icono="flask-outline" variante="secundario" onPress={ejemplo} />
        {/* Borrar todo. */}
        <Boton titulo="Borrar todos los datos" icono="trash-outline" variante="peligro" onPress={borrar} />
      </Tarjeta>

      {/* Copia de seguridad: guardar y recuperar todos los datos. */}
      <TarjetaCopiaSeguridad />

      {/* Versión de la app. */}
      <Text style={[estilosTexto.secundario, estilos.centrado]}>
        Cuentas Claras · versión {Constants.expoConfig?.version ?? '1.0.0'}
      </Text>
    </Pantalla>
  );
}

// Estilos de la pantalla.
const estilos = StyleSheet.create({
  // Fila con icono y texto.
  fila: { flexDirection: 'row', gap: espacio.s, alignItems: 'flex-start' },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
  // Texto centrado.
  centrado: { textAlign: 'center' },
});
