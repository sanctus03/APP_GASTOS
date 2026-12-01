// =============================================================================
// PANTALLA "INICIO" (PÁGINA PRINCIPAL)
// -----------------------------------------------------------------------------
// Es lo primero que se ve al abrir la app. De un vistazo muestra:
//   1. El dinero total entre todas las cuentas (bloque verde grande).
//   2. Un gráfico de anillo con cómo se reparte el dinero entre las cuentas.
//   3. Una ficha por cuenta con su saldo. Tocarla abre la pantalla de la
//      cuenta (con su previsión); la ficha "Añadir cuenta" crea una nueva.
// Si todavía no hay cuentas, invita a crear la primera o a probar la app con
// datos de ejemplo.
// =============================================================================

// router permite navegar entre pantallas.
import { router } from 'expo-router';
// useMemo evita repetir cálculos si los datos no han cambiado.
import { useMemo } from 'react';
// Componentes básicos de React Native.
import { StyleSheet, Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { EstadoVacio } from '@/compartido/componentes/Listas';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { espacio, estilosTexto } from '@/compartido/tema';
// Pedir confirmación antes de sustituir datos.
import { confirmar } from '@/compartido/utilidades';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Fecha: mes actual.
import { mesActual } from '@/compartido/fechas';
// Intereses cobrados en un mes.
import { interesesDelMes } from '@/features/cuentas/intereses';
// Cálculos de esta página.
import { dineroPositivo, repartoPorCuenta } from './calculos';
// Fichas de cuenta.
import { FichaCuenta, FichaNuevaCuenta } from './FichaCuenta';
// Gráfico de anillo con el reparto.
import { GraficoCuentas } from './GraficoCuentas';
// Bloque verde con el total.
import { TarjetaTotal } from './TarjetaTotal';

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
  // Datos del almacén.
  const cuentas = useAlmacen((estado) => estado.cuentas); // Cuentas.
  const hayOtrosDatos = useAlmacen((estado) => estado.movimientos.length > 0 || estado.recurrentes.length > 0); // ¿Hay algo más guardado?
  const cargarDatosEjemplo = useAlmacen((estado) => estado.cargarDatosEjemplo); // Acción de datos de ejemplo.

  // Cuentas ordenadas de más a menos dinero, con su parte del total (solo se recalcula si cambian).
  const porciones = useMemo(() => repartoPorCuenta(cuentas), [cuentas]);
  // Intereses de las cuentas remuneradas cobrados este mes.
  const interesesMes = useAlmacen((estado) => interesesDelMes(estado.movimientos, mesActual()));
  // ¿Hay algo de dinero en positivo? (si no, el gráfico no tiene nada que mostrar).
  const hayDinero = dineroPositivo(cuentas) > 0;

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
      {/* Bloque verde con el dinero total. */}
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
          {/* Gráfico de anillo, solo si hay dinero que repartir. */}
          {hayDinero ? <GraficoCuentas porciones={porciones} /> : null}

          {/* Título de la sección de fichas. */}
          <View style={estilos.cabeceraSeccion}>
            {/* Título. */}
            <Text style={estilosTexto.subtitulo}>Tus cuentas</Text>
            {/* Ayuda. */}
            <Text style={estilosTexto.secundario}>Toca una para ver más</Text>
          </View>

          {/* Cuadrícula de fichas: dos por fila. */}
          <View style={estilos.rejilla}>
            {/* Una ficha por cuenta, de más a menos dinero. */}
            {porciones.map((porcion) => (
              // Ficha de la cuenta; al tocarla se abre su pantalla.
              <FichaCuenta key={porcion.cuenta.id} porcion={porcion} onPress={() => abrirCuenta(porcion.cuenta.id)} />
            ))}
            {/* Ficha final para añadir otra cuenta. */}
            <FichaNuevaCuenta onPress={nuevaCuenta} />
          </View>

          {/* Explicación de cómo se actualizan los saldos. */}
          <Text style={estilosTexto.secundario}>
            La app no se conecta a tu banco: el saldo lo indicas tú. Cada vez que apuntas un gasto o un ingreso en una
            cuenta, su saldo se actualiza solo. Puedes corregirlo cuando quieras desde la cuenta, con «Editar».
          </Text>
        </>
      )}
    </Pantalla>
  );
}

// Estilos de la pantalla.
const estilos = StyleSheet.create({
  // Fila del título de sección con la ayuda a la derecha.
  cabeceraSeccion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: espacio.xs },
  // Cuadrícula: fichas en fila que saltan de línea, con separación entre ellas.
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.m },
});
