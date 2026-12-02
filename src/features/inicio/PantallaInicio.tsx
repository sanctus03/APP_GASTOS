// =============================================================================
// PANTALLA "INICIO" (PÁGINA PRINCIPAL)
// -----------------------------------------------------------------------------
// Es lo primero que se ve al abrir la app (con el logo centrado arriba). De un
// vistazo muestra:
//   1. El dinero total entre todas las cuentas (bloque grande con degradado).
//      Al tocarlo se abre debajo su evolución prevista con la previsión de las
//      cuentas remuneradas y de inversión.
//   2. "Tus cuentas", en un solo bloque: el gráfico de anillo con cómo se
//      reparte el dinero y la fila deslizable con una ficha por cuenta,
//      ordenadas solas de más a menos dinero. Tocar una abre la pantalla de la
//      cuenta; la ficha "Añadir cuenta" del final crea una nueva.
//   3. Debajo, la capacidad del mes: cuánto puedes gastar (con una barra que
//      cambia de color al acercarte al límite), ahorrar e invertir.
//   4. Los accesos a "Inversión y mercados" y al "Asistente" (el chat de dudas,
//      que solo se abre desde aquí).
// Si todavía no hay cuentas, invita a crear la primera o a probar la app con
// datos de ejemplo.
// =============================================================================

// router permite navegar entre pantallas.
import { router } from 'expo-router';
// useMemo evita repetir cálculos si los datos no han cambiado; useState guarda si se ve la evolución.
import { useMemo, useState } from 'react';
// Componentes básicos de React Native.
import { Text } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { EstadoVacio } from '@/compartido/componentes/Listas';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { useTema } from '@/compartido/tema';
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
// Tarjeta con la capacidad de gasto, ahorro e inversión del mes.
import { TarjetaCapacidades } from './TarjetaCapacidades';
// Bloque "Tus cuentas" (anillo + fichas).
import { TarjetaCuentas } from './TarjetaCuentas';
// Evolución prevista del dinero total.
import { TarjetaEvolucion } from './TarjetaEvolucion';
// Bloque con el total.
import { TarjetaTotal } from './TarjetaTotal';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';
// Acceso a la pantalla de inversión y mercados.
import { TarjetaAccesoInversion } from '@/features/inversion/TarjetaAccesoInversion';
// Acceso al chat del asistente (solo está aquí, en Inicio).
import { TarjetaAccesoAsistente } from '@/features/asistente/TarjetaAccesoAsistente';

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
  // ¿Se ve la evolución del dinero total?
  const [verEvolucion, setVerEvolucion] = useState(false);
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
    const aceptado = !hayOtrosDatos || (await confirmar(t('Cargar datos de ejemplo'), t('Se sustituirán tus datos actuales.'), t('Cargar')));
    // Si acepta, cargamos el ejemplo.
    if (aceptado) cargarDatosEjemplo();
  }

  // Dibujamos la pantalla.
  return (
    <Pantalla>
      {/* Bloque con el dinero total: al tocarlo se abre o cierra su evolución. */}
      <TarjetaTotal cuentas={cuentas} interesesMes={interesesMes} abierta={verEvolucion} onPress={() => setVerEvolucion((v) => !v)} />
      {/* Evolución prevista del dinero total (si se ha abierto y hay cuentas). */}
      {verEvolucion && cuentas.length > 0 ? <TarjetaEvolucion cuentas={cuentas} /> : null}

      {/* Sin cuentas: mensaje de bienvenida. Con cuentas: gráfico y fichas. */}
      {cuentas.length === 0 ? (
        <>
          {/* Tarjeta con el mensaje de "aún no hay cuentas". */}
          <Tarjeta>
            {/* Mensaje vacío con botones. */}
            <EstadoVacio
              icono="card-outline"
              titulo={t('Añade tus cuentas')}
              mensaje={t('Apunta tus cuentas bancarias, de ahorro, de inversión o tu efectivo y verás aquí todo tu dinero de un vistazo.')}
            >
              {/* Botón para crear la primera cuenta. */}
              <Boton titulo={t('Añadir mi primera cuenta')} icono="add" onPress={nuevaCuenta} />
              {/* Botón para ver la app con datos de ejemplo. */}
              <Boton titulo={t('Probar con datos de ejemplo')} icono="flask-outline" variante="secundario" onPress={probarConEjemplo} />
            </EstadoVacio>
          </Tarjeta>

          {/* Acceso al asistente: también sin cuentas, para ayudar a empezar. */}
          <TarjetaAccesoAsistente />
        </>
      ) : (
        <>
          {/* Tus cuentas: gráfico de anillo y fichas en un solo bloque. */}
          <TarjetaCuentas porciones={porciones} hayDinero={hayDinero} onAbrir={abrirCuenta} onNueva={nuevaCuenta} />

          {/* Capacidad de gasto, ahorro e inversión del mes. */}
          <TarjetaCapacidades resumen={resumen} reparto={reparto} />

          {/* Acceso a la pantalla de inversión y mercados. */}
          <TarjetaAccesoInversion />

          {/* Acceso al chat del asistente. */}
          <TarjetaAccesoAsistente />

          {/* Explicación de cómo se actualizan los saldos. */}
          <Text style={texto.secundario}>
            {t('La app no se conecta a tu banco: el saldo lo indicas tú. Cada vez que apuntas un gasto o un ingreso en una cuenta, su saldo se actualiza solo. Puedes corregirlo cuando quieras desde la cuenta, con «Editar».')}</Text>
        </>
      )}
    </Pantalla>
  );
}
