// =============================================================================
// PANTALLA "CONFIGURACIÓN"
// -----------------------------------------------------------------------------
// Reúne todo lo que se puede ajustar en la app, en tres bloques:
//   1. Apariencia: modo claro, oscuro o automático.
//   2. Reparto de ingresos: plantillas rápidas, porcentajes (en % o en euros),
//      secciones propias, base del reparto y vista previa.
//   3. General: moneda, copia de seguridad y datos (ejemplo y borrado).
// =============================================================================

// Constants da acceso a la configuración de la app (por ejemplo, la versión).
import Constants from 'expo-constants';
// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Monedas disponibles.
import { MONEDAS, type CodigoMoneda } from '@/compartido/formato';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// Confirmaciones.
import { confirmar } from '@/compartido/utilidades';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Tarjeta para guardar y recuperar copias de seguridad.
import { TarjetaCopiaSeguridad } from '@/features/copia-seguridad/TarjetaCopiaSeguridad';
// Bloque del reparto de ingresos.
import { ConfiguracionReparto } from '@/features/reparto/ConfiguracionReparto';
// Tarjeta del modo claro u oscuro.
import { TarjetaApariencia } from './TarjetaApariencia';


// Versión de la app para mostrar: la de app.json sin el ".0" final ('1.4.0' → '1.4').
// Se sube con cada entrega: 1.0, 1.1, 1.2... (ver "Versiones" en el README principal).
function versionCorta(version: string | undefined): string {
  // Si no se conoce, la primera; si acaba en ".0", se quita.
  return (version ?? '1.0.0').replace(/\.0$/, '');
}

// Componente de la pantalla.
export default function PantallaConfiguracion() {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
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
    // Si acepta, cargamos.
    if (aceptado) cargarDatosEjemplo();
  }

  // Borra todos los datos tras confirmar.
  async function borrar() {
    // Pedimos confirmación porque no se puede deshacer.
    const aceptado = await confirmar(
      'Borrar todos los datos', // Título.
      'Se eliminarán tus cuentas, movimientos, ingresos, gastos fijos y ajustes. No se puede deshacer.', // Mensaje.
      'Borrar todo', // Texto del botón.
    );
    // Si acepta, borramos.
    if (aceptado) borrarTodo();
  }

  // Dibujamos la pantalla.
  return (
    <Pantalla>
      {/* ---------- 1. Apariencia ---------- */}
      <Text style={texto.seccion}>Apariencia</Text>
      <TarjetaApariencia />

      {/* ---------- 2. Reparto de ingresos ---------- */}
      <View style={estilos.cabeceraSeccion}>
        {/* Título del bloque. */}
        <Text style={texto.seccion}>Reparto de ingresos</Text>
        {/* Explicación. */}
        <Text style={texto.secundario}>
          Decide qué parte de tus ingresos va a gastar, ahorrar e invertir. La app usa este reparto para calcular cuánto
          puedes gastar cada mes.
        </Text>
      </View>
      <ConfiguracionReparto />

      {/* ---------- 3. General ---------- */}
      <Text style={texto.seccion}>General</Text>
      {/* Moneda. */}
      <Tarjeta titulo="Moneda" icono="cash-outline">
        {/* Selector de moneda. */}
        <SelectorOpciones<CodigoMoneda>
          opciones={MONEDAS.map((m) => ({ valor: m.codigo, etiqueta: m.nombre }))}
          valor={moneda}
          onCambiar={cambiarMoneda}
        />
        {/* Aclaración. */}
        <Text style={texto.secundario}>Cambiar la moneda solo cambia cómo se muestran los importes; no los convierte.</Text>
      </Tarjeta>

      {/* Copia de seguridad: guardar y recuperar todos los datos. */}
      <TarjetaCopiaSeguridad />

      {/* Datos. */}
      <Tarjeta titulo="Tus datos" icono="lock-closed-outline">
        {/* Bloque de privacidad. */}
        <View style={estilos.fila}>
          {/* Icono de escudo. */}
          <Icono nombre="shield-checkmark-outline" color={colores.primario} />
          {/* Texto. */}
          <Text style={[texto.normal, estilos.flexible]}>
            Todo se guarda solo en este dispositivo. La app no se conecta a tu banco ni envía tus datos a ningún servidor.
          </Text>
        </View>
        {/* Cargar ejemplo. */}
        <Boton titulo="Cargar datos de ejemplo" icono="flask-outline" variante="secundario" onPress={ejemplo} />
        {/* Borrar todo. */}
        <Boton titulo="Borrar todos los datos" icono="trash-outline" variante="peligro" onPress={borrar} />
      </Tarjeta>

      {/* Versión de la app. */}
      <Text style={[texto.secundario, estilos.centrado]}>Cuentas Claras · versión {versionCorta(Constants.expoConfig?.version)}</Text>
    </Pantalla>
  );
}

// Estilos de la pantalla.
const useEstilos = crearEstilos(() => ({
  // Título del bloque con su explicación.
  cabeceraSeccion: { gap: espacio.xs, marginTop: espacio.s },
  // Fila con icono y texto.
  fila: { flexDirection: 'row', gap: espacio.s, alignItems: 'flex-start' },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
  // Texto centrado.
  centrado: { textAlign: 'center' },
}));
