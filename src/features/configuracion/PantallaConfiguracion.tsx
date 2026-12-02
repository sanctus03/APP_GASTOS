// =============================================================================
// PANTALLA "CONFIGURACIÓN" (PESTAÑA AJUSTES)
// -----------------------------------------------------------------------------
// Reúne todo lo que se puede ajustar en la app, por apartados:
//   1. Accesibilidad: modo claro, oscuro o automático, e idioma.
//   2. Seguridad: código de bloqueo, Face ID y cifrado de los datos.
//   3. Plantillas: reparto de ingresos en una tarjeta desplegable (plantillas
//      rápidas, "Personalizada" con sus porcentajes y, más abajo, sobre qué se
//      aplican los porcentajes).
//   4. Cuentas: un desplegable con la gestión de cuentas (añadir, abrir,
//      editar o eliminar) y la unidad monetaria.
//   5. Sistema: copia de seguridad cifrada, datos de ejemplo y borrar los datos.
// Las categorías propias se crean y editan en la pestaña Movimientos.
// =============================================================================

// Constants da acceso a la configuración de la app (por ejemplo, la versión).
import Constants from 'expo-constants';
// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// Confirmaciones.
import { confirmar } from '@/compartido/utilidades';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Tarjeta para guardar y recuperar copias de seguridad.
import { TarjetaCopiaSeguridad } from '@/features/copia-seguridad/TarjetaCopiaSeguridad';
// Desplegable de las cuentas y la moneda.
import { TarjetaConfigCuentas } from '@/features/cuentas/TarjetaConfigCuentas';
// Bloque del reparto de ingresos.
import { ConfiguracionReparto } from '@/features/reparto/ConfiguracionReparto';
// Tarjeta del bloqueo con código y el cifrado.
import { TarjetaSeguridad } from '@/features/seguridad/TarjetaSeguridad';
// Tarjeta del modo claro u oscuro.
import { TarjetaApariencia } from './TarjetaApariencia';
// Tarjeta del idioma.
import { TarjetaIdioma } from './TarjetaIdioma';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Título de un apartado con su explicación opcional debajo.
function Apartado({ titulo, explicacion }: { titulo: string; explicacion?: string }) {
  // Textos del modo actual.
  const { texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Título y explicación.
  return (
    <View style={estilos.cabeceraSeccion}>
      {/* Título del apartado. */}
      <Text style={texto.seccion}>{titulo}</Text>
      {/* Explicación (si hay). */}
      {explicacion ? <Text style={texto.secundario}>{explicacion}</Text> : null}
    </View>
  );
}

// Versión de la app para mostrar: la de app.json sin el ".0" final ('1.5.0' → '1.5').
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
  // Acciones del almacén.
  const cargarDatosEjemplo = useAlmacen((estado) => estado.cargarDatosEjemplo); // Datos de ejemplo.
  const borrarTodo = useAlmacen((estado) => estado.borrarTodo); // Borrar todo.

  // Carga los datos de ejemplo tras confirmar.
  async function ejemplo() {
    // Pedimos confirmación porque se sustituyen los datos actuales.
    const aceptado = await confirmar(
      t('Cargar datos de ejemplo'), // Título.
      t('Se sustituirán todos tus datos actuales por un ejemplo para que puedas explorar la app.'), // Mensaje.
      t('Cargar'), // Texto del botón.
    );
    // Si acepta, cargamos.
    if (aceptado) cargarDatosEjemplo();
  }

  // Borra todos los datos tras confirmar.
  async function borrar() {
    // Pedimos confirmación porque no se puede deshacer.
    const aceptado = await confirmar(
      t('Borrar todos los datos'), // Título.
      t('Se eliminarán tus cuentas, movimientos, ingresos, gastos fijos y ajustes. No se puede deshacer.'), // Mensaje.
      t('Borrar todo'), // Texto del botón.
    );
    // Si acepta, borramos.
    if (aceptado) borrarTodo();
  }

  // Dibujamos la pantalla.
  return (
    <Pantalla>
      {/* ---------- 1. Accesibilidad ---------- */}
      <Apartado titulo={t('Accesibilidad')} />
      <TarjetaApariencia />
      <TarjetaIdioma />

      {/* ---------- 2. Seguridad ---------- */}
      <Apartado titulo={t('Seguridad')} explicacion={t('Protege la app con un código. Tus datos se guardan cifrados en este dispositivo.')} />
      <TarjetaSeguridad />

      {/* ---------- 3. Plantillas ---------- */}
      <Apartado
        titulo={t('Plantillas')}
        explicacion={t('Decide qué parte de tus ingresos va a gastar, ahorrar e invertir. La app usa este reparto para calcular cuánto puedes gastar cada mes.')}
      />
      <ConfiguracionReparto />

      {/* ---------- 4. Cuentas (gestión de cuentas y unidad monetaria, en un desplegable) ---------- */}
      <Apartado titulo={t('Cuentas')} />
      <TarjetaConfigCuentas />

      {/* ---------- 5. Sistema ---------- */}
      <Apartado titulo={t('Sistema')} />
      {/* Copia de seguridad: guardar y recuperar todos los datos. */}
      <TarjetaCopiaSeguridad />

      {/* Datos. */}
      <Tarjeta titulo={t('Tus datos')} icono="lock-closed-outline">
        {/* Bloque de privacidad. */}
        <View style={estilos.fila}>
          {/* Icono de escudo. */}
          <Icono nombre="shield-checkmark-outline" color={colores.primario} />
          {/* Texto. */}
          <Text style={[texto.normal, estilos.flexible]}>
            {t('Todo se guarda solo en este dispositivo y cifrado. La app no se conecta a tu banco ni envía tus datos a ningún servidor.')}</Text>
        </View>
        {/* Cargar ejemplo. */}
        <Boton titulo={t('Cargar datos de ejemplo')} icono="flask-outline" variante="secundario" onPress={ejemplo} />
        {/* Borrar todo. */}
        <Boton titulo={t('Borrar todos los datos')} icono="trash-outline" variante="peligro" onPress={borrar} />
      </Tarjeta>

      {/* Versión de la app. */}
      <Text style={[texto.secundario, estilos.centrado]}>{t('Cuentas Claras · versión')}{' '}{versionCorta(Constants.expoConfig?.version)}</Text>
    </Pantalla>
  );
}

// Estilos de la pantalla.
const useEstilos = crearEstilos(() => ({
  // Título del apartado con su explicación.
  cabeceraSeccion: { gap: espacio.xs, marginTop: espacio.s },
  // Fila con icono y texto.
  fila: { flexDirection: 'row', gap: espacio.s, alignItems: 'flex-start' },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
  // Texto centrado.
  centrado: { textAlign: 'center' },
}));
