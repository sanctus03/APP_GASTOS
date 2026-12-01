// =============================================================================
// PANTALLA "INICIO" (PÁGINA PRINCIPAL)
// -----------------------------------------------------------------------------
// Es lo primero que se ve al abrir la app. De un vistazo muestra:
//   1. El dinero total entre todas las cuentas (bloque grande con degradado).
//   2. Una fila deslizable con una ficha por cuenta, ordenadas solas de más a
//      menos dinero. Tocar una abre la pantalla de la cuenta (con su
//      previsión); la ficha "Añadir cuenta" del final crea una nueva.
//   3. Un gráfico de anillo con cómo se reparte el dinero entre las cuentas.
//   4. Debajo, la capacidad del mes: cuánto puedes gastar, ahorrar e invertir.
// Si todavía no hay cuentas, invita a crear la primera o a probar la app con
// datos de ejemplo.
// =============================================================================

// router permite navegar entre pantallas.
import { router } from 'expo-router';
// useMemo evita repetir cálculos si los datos no han cambiado.
import { useMemo } from 'react';
// Componentes básicos de React Native.
import { Platform, ScrollView, Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { EstadoVacio } from '@/compartido/componentes/Listas';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// Pedir confirmación antes de sustituir datos.
import { confirmar } from '@/compartido/utilidades';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Fechas: mes actual y día de hoy.
import { hoyTexto, mesActual } from '@/compartido/fechas';
// Intereses cobrados en un mes.
import { interesesDelMes } from '@/features/cuentas/intereses';
// Cálculo de la capacidad del mes.
import { calcularResumenMes } from '@/features/resumen/capacidad';
// Cálculos de esta página.
import { dineroPositivo, repartoPorCuenta } from './calculos';
// Fichas de cuenta.
import { ANCHO_FICHA, FichaCuenta, FichaNuevaCuenta } from './FichaCuenta';
// Gráfico de anillo con el reparto.
import { GraficoCuentas } from './GraficoCuentas';
// Tarjeta con la capacidad de gasto, ahorro e inversión del mes.
import { TarjetaCapacidades } from './TarjetaCapacidades';
// Bloque con el total.
import { TarjetaTotal } from './TarjetaTotal';

// Separación entre fichas de la fila deslizable.
const SEPARACION_FICHAS = espacio.m;

// Abre la pantalla de una cuenta (saldo, previsión y movimientos).
function abrirCuenta(id: string) {
  // Navegamos a la ruta /cuenta/[id] pasando el id.
  router.push({ pathname: '/cuenta/[id]', params: { id } });
}

// Abre el formulario para crear una cuenta nueva.
function nuevaCuenta() {
  // Navegamos a la ruta /editar-cuenta/nueva.
  router.push({ pathname: '/editar-cuenta/[id]', params: { id: 'nueva' } });
}

// Componente de la pantalla.
export default function PantallaInicio() {
  // Textos del modo actual.
  const { texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Datos del almacén.
  const cuentas = useAlmacen((estado) => estado.cuentas); // Cuentas.
  const movimientos = useAlmacen((estado) => estado.movimientos); // Gastos e ingresos.
  const recurrentes = useAlmacen((estado) => estado.recurrentes); // Ingresos mensuales y gastos fijos.
  const reparto = useAlmacen((estado) => estado.reparto); // Secciones del reparto.
  const baseReparto = useAlmacen((estado) => estado.baseReparto); // Base del reparto.
  const hayOtrosDatos = useAlmacen((estado) => estado.movimientos.length > 0 || estado.recurrentes.length > 0); // ¿Hay algo más guardado?
  const cargarDatosEjemplo = useAlmacen((estado) => estado.cargarDatosEjemplo); // Acción de datos de ejemplo.

  // Cuentas ordenadas de más a menos dinero, con su parte del total (solo se recalcula si cambian).
  const porciones = useMemo(() => repartoPorCuenta(cuentas), [cuentas]);
  // Intereses de las cuentas remuneradas cobrados este mes.
  const interesesMes = useAlmacen((estado) => interesesDelMes(estado.movimientos, mesActual()));
  // ¿Hay algo de dinero en positivo? (si no, el gráfico no tiene nada que mostrar).
  const hayDinero = dineroPositivo(cuentas) > 0;
  // Capacidad del mes en curso (solo se recalcula si cambian los datos).
  const resumen = useMemo(
    () => calcularResumenMes({ movimientos, recurrentes, reparto, baseReparto }, mesActual(), hoyTexto()), // Cálculo.
    [movimientos, recurrentes, reparto, baseReparto], // Datos de los que depende.
  );

  // Carga los datos de ejemplo; si ya hay datos, pide confirmación antes.
  async function probarConEjemplo() {
    // Solo preguntamos si se va a sustituir algo.
    const aceptado = !hayOtrosDatos || (await confirmar('Cargar datos de ejemplo', 'Se sustituirán tus datos actuales.', 'Cargar'));
    // Si acepta, cargamos el ejemplo.
    if (aceptado) cargarDatosEjemplo();
  }

  // Dibujamos la pantalla.
  return (
    <Pantalla>
      {/* Bloque con el dinero total. */}
      <TarjetaTotal cuentas={cuentas} interesesMes={interesesMes} />

      {/* Sin cuentas: mensaje de bienvenida. Con cuentas: gráfico y fichas. */}
      {cuentas.length === 0 ? (
        // Tarjeta con el mensaje de "aún no hay cuentas".
        <Tarjeta>
          {/* Mensaje vacío con botones. */}
          <EstadoVacio
            icono="card-outline"
            titulo="Añade tus cuentas"
            mensaje="Apunta tus cuentas bancarias, de ahorro, de inversión o tu efectivo y verás aquí todo tu dinero de un vistazo."
          >
            {/* Botón para crear la primera cuenta. */}
            <Boton titulo="Añadir mi primera cuenta" icono="add" onPress={nuevaCuenta} />
            {/* Botón para ver la app con datos de ejemplo. */}
            <Boton titulo="Probar con datos de ejemplo" icono="flask-outline" variante="secundario" onPress={probarConEjemplo} />
          </EstadoVacio>
        </Tarjeta>
      ) : (
        <>
          {/* Título de la sección de fichas. */}
          <View style={estilos.cabeceraSeccion}>
            {/* Título con el número de cuentas. */}
            <Text style={texto.subtitulo}>Tus cuentas · {cuentas.length}</Text>
            {/* Ayuda. */}
            <Text style={texto.secundario}>{cuentas.length > 1 ? 'Desliza para ver más' : 'Toca para ver más'}</Text>
          </View>

          {/* Fila deslizable de fichas, de más a menos dinero. */}
          <ScrollView
            horizontal // Se desliza de lado.
            showsHorizontalScrollIndicator={Platform.OS === 'web'} // Barra solo en web (para usarla con el ratón).
            snapToInterval={ANCHO_FICHA + SEPARACION_FICHAS} // Al soltar, encaja en la ficha más cercana.
            decelerationRate="fast" // Frena rápido para que el encaje se note.
            style={estilos.fila} // Sale hasta los bordes de la pantalla.
            contentContainerStyle={estilos.contenidoFila} // Relleno y separación entre fichas.
          >
            {/* Una ficha por cuenta, de más a menos dinero. */}
            {porciones.map((porcion) => (
              // Ficha de la cuenta; al tocarla se abre su pantalla.
              <FichaCuenta key={porcion.cuenta.id} porcion={porcion} onPress={() => abrirCuenta(porcion.cuenta.id)} />
            ))}
            {/* Ficha final para añadir otra cuenta. */}
            <FichaNuevaCuenta onPress={nuevaCuenta} />
          </ScrollView>

          {/* Gráfico de anillo, solo si hay dinero que repartir. */}
          {hayDinero ? <GraficoCuentas porciones={porciones} /> : null}

          {/* Capacidad de gasto, ahorro e inversión del mes. */}
          <TarjetaCapacidades resumen={resumen} reparto={reparto} />

          {/* Explicación de cómo se actualizan los saldos. */}
          <Text style={texto.secundario}>
            La app no se conecta a tu banco: el saldo lo indicas tú. Cada vez que apuntas un gasto o un ingreso en una
            cuenta, su saldo se actualiza solo. Puedes corregirlo cuando quieras desde la cuenta, con «Editar».
          </Text>
        </>
      )}
    </Pantalla>
  );
}

// Estilos de la pantalla (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos(() => ({
  // Fila del título de sección con la ayuda a la derecha.
  cabeceraSeccion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: espacio.xs, marginBottom: -espacio.s },
  // Fila deslizable: se estira hasta los bordes de la pantalla (anula el margen de la página).
  fila: { marginHorizontal: -espacio.l, flexGrow: 0 },
  // Contenido de la fila: mismo margen que la página, separación entre fichas y sitio para la sombra.
  contenidoFila: { paddingHorizontal: espacio.l, paddingVertical: espacio.xs, gap: SEPARACION_FICHAS, alignItems: 'stretch' },
}));
