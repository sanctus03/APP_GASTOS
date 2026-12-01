// =============================================================================
// PANTALLA "REPARTO" (PORCENTAJES DE GASTO, AHORRO E INVERSIÓN)
// -----------------------------------------------------------------------------
// El usuario decide qué porcentaje de sus ingresos destina a gastar, ahorrar e
// invertir. Puede usar una plantilla o ajustar cada porcentaje a mano. La suma
// debe ser 100 %. También elige si los porcentajes se aplican sobre todos los
// ingresos o sobre lo que queda tras pagar los gastos fijos.
// =============================================================================

// useState guarda el borrador del reparto mientras se edita.
import { useState } from 'react';
// Componentes básicos de React Native.
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Componentes compartidos.
import { BarraSegmentada } from '@/compartido/componentes/Barras';
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
import { FilaDato } from '@/compartido/componentes/Listas';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Fechas.
import { hoyTexto, mesActual, nombreMes } from '@/compartido/fechas';
// Tema visual.
import { colores, espacio, estilosTexto, radio } from '@/compartido/tema';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Cálculo del resumen del mes (para la vista previa).
import { calcularResumenMes } from '@/features/resumen/capacidad';
// Cálculos del reparto.
import { completarConGasto, esRepartoValido, sumaReparto } from './calculos';
// Control de cada porcentaje.
import { ControlPorcentaje } from './ControlPorcentaje';
// Tipos y plantillas.
import { PLANTILLAS_REPARTO, type BaseReparto, type Reparto } from './tipos';

// Componente de la pantalla.
export default function PantallaReparto() {
  // Datos del almacén.
  const reparto = useAlmacen((estado) => estado.reparto); // Reparto guardado.
  const baseReparto = useAlmacen((estado) => estado.baseReparto); // Base guardada.
  const movimientos = useAlmacen((estado) => estado.movimientos); // Movimientos.
  const recurrentes = useAlmacen((estado) => estado.recurrentes); // Ingresos y fijos.
  const cambiarReparto = useAlmacen((estado) => estado.cambiarReparto); // Acción guardar reparto.
  const cambiarBaseReparto = useAlmacen((estado) => estado.cambiarBaseReparto); // Acción cambiar base.
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Cambios sin guardar: null mientras el usuario no toque nada.
  const [cambios, setCambios] = useState<Reparto | null>(null);
  // Borrador: los porcentajes que se muestran (los cambios si los hay; si no, los guardados).
  const borrador = cambios ?? reparto;

  // Suma actual del borrador.
  const suma = sumaReparto(borrador);
  // ¿Suma exactamente 100?
  const valido = esRepartoValido(borrador);
  // ¿Hay cambios sin guardar? (solo si el borrador es distinto de lo guardado).
  const cambiado =
    borrador.gasto !== reparto.gasto || borrador.ahorro !== reparto.ahorro || borrador.inversion !== reparto.inversion;

  // Guarda el borrador como reparto definitivo y limpia los cambios pendientes.
  function guardar() {
    // Guardamos en el almacén.
    cambiarReparto(borrador);
    // Ya no hay cambios pendientes.
    setCambios(null);
  }
  // Vista previa: cálculo del mes actual usando el borrador (aunque no esté guardado).
  const vistaPrevia = calcularResumenMes({ movimientos, recurrentes, reparto: borrador, baseReparto }, mesActual(), hoyTexto());

  // Cambia un único porcentaje del borrador.
  function cambiar(campo: keyof Reparto, valor: number) {
    // Copiamos el borrador cambiando solo ese campo.
    setCambios({ ...borrador, [campo]: valor });
  }

  // Dibujamos la pantalla.
  return (
    <Pantalla>
      {/* Explicación inicial. */}
      <Text style={estilosTexto.secundario}>
        Decide qué parte de tus ingresos va a cada destino. La app usará estos porcentajes para calcular cuánto puedes
        gastar cada mes y cuánto deberías ahorrar e invertir.
      </Text>

      {/* Plantillas rápidas. */}
      <Tarjeta titulo="Plantillas rápidas">
        {/* Una fila pulsable por plantilla. */}
        {PLANTILLAS_REPARTO.map((plantilla) => (
          // Al tocar, el borrador pasa a ser la plantilla.
          <Pressable
            key={plantilla.nombre} // Clave única.
            onPress={() => setCambios(plantilla.reparto)} // Aplicamos la plantilla.
            accessibilityRole="button" // Es un botón.
            style={({ pressed }) => [estilos.plantilla, pressed && estilos.pulsado]} // Estilo.
          >
            {/* Textos de la plantilla. */}
            <View style={estilos.flexible}>
              {/* Nombre. */}
              <Text style={estilosTexto.normal}>{plantilla.nombre}</Text>
              {/* Descripción. */}
              <Text style={estilosTexto.secundario}>{plantilla.descripcion}</Text>
            </View>
            {/* Flecha. */}
            <Icono nombre="chevron-forward" color={colores.textoSecundario} />
          </Pressable>
        ))}
      </Tarjeta>

      {/* Ajuste manual de los porcentajes. */}
      <Tarjeta titulo="Tus porcentajes">
        {/* Barra con los tres colores proporcionales. */}
        <BarraSegmentada
          segmentos={[
            { valor: borrador.gasto, color: colores.presupuestoGasto }, // Gasto.
            { valor: borrador.ahorro, color: colores.ahorro }, // Ahorro.
            { valor: borrador.inversion, color: colores.inversion }, // Inversión.
          ]}
        />
        {/* Control del gasto. */}
        <ControlPorcentaje
          etiqueta="Gasto"
          descripcion="Para vivir: gastos fijos y día a día"
          color={colores.presupuestoGasto}
          valor={borrador.gasto}
          importe={dinero(vistaPrevia.objetivoGasto)}
          onCambiar={(valor) => cambiar('gasto', valor)}
        />
        {/* Control del ahorro. */}
        <ControlPorcentaje
          etiqueta="Ahorro"
          descripcion="Colchón y fondo de emergencia"
          color={colores.ahorro}
          valor={borrador.ahorro}
          importe={dinero(vistaPrevia.objetivoAhorro)}
          onCambiar={(valor) => cambiar('ahorro', valor)}
        />
        {/* Control de la inversión. */}
        <ControlPorcentaje
          etiqueta="Inversión"
          descripcion="Fondos, acciones, plan de pensiones..."
          color={colores.inversion}
          valor={borrador.inversion}
          importe={dinero(vistaPrevia.objetivoInversion)}
          onCambiar={(valor) => cambiar('inversion', valor)}
        />
        {/* Indicador de la suma: verde si es 100, naranja si no. */}
        <View style={[estilos.suma, valido ? estilos.sumaValida : estilos.sumaInvalida]}>
          {/* Icono según el estado. */}
          <Icono nombre={valido ? 'checkmark-circle' : 'alert-circle'} color={valido ? colores.ingreso : colores.aviso} />
          {/* Texto según el estado. */}
          <Text style={[estilosTexto.normal, estilos.flexible]}>
            {valido
              ? 'Total: 100 %. ¡Perfecto!' // Suma correcta.
              : suma > 100
                ? `Total: ${suma} %. Te sobran ${suma - 100} puntos.` // Se pasa.
                : `Total: ${suma} %. Te faltan ${100 - suma} puntos por asignar.`}
          </Text>
        </View>
        {/* Si la suma no es 100, ofrecemos completarla automáticamente con el gasto. */}
        {!valido ? (
          <Boton
            titulo="Ajustar el gasto para llegar a 100 %"
            icono="color-wand-outline"
            variante="secundario"
            onPress={() => setCambios(completarConGasto(borrador))}
          />
        ) : null}
        {/* Botón de guardar: activo solo si es válido y hay cambios. */}
        <Boton
          titulo={cambiado ? 'Guardar reparto' : 'Reparto guardado'}
          icono="save-outline"
          deshabilitado={!valido || !cambiado}
          onPress={guardar}
        />
        {/* Si hay cambios, opción de descartarlos. */}
        {cambiado ? <Boton titulo="Descartar cambios" variante="texto" onPress={() => setCambios(null)} /> : null}
      </Tarjeta>

      {/* Elección de la base del reparto. */}
      <Tarjeta titulo="¿Sobre qué se aplican los porcentajes?">
        {/* Selector con las dos opciones. Se guarda al momento. */}
        <SelectorOpciones<BaseReparto>
          opciones={[
            { valor: 'ingresos', etiqueta: 'Todos mis ingresos' }, // Base = ingresos.
            { valor: 'tras-fijos', etiqueta: 'Lo que queda tras los gastos fijos' }, // Base = ingresos − fijos.
          ]}
          valor={baseReparto}
          onCambiar={cambiarBaseReparto}
        />
        {/* Explicación de la opción elegida. */}
        <Text style={estilosTexto.secundario}>
          {baseReparto === 'ingresos'
            ? 'Los porcentajes se calculan sobre todo lo que ingresas. Tus gastos fijos se pagan con la parte de "Gasto" y lo que sobra es para el día a día.'
            : 'Primero se apartan los gastos fijos y los porcentajes se aplican a lo que queda. Toda la parte de "Gasto" es para el día a día.'}
        </Text>
      </Tarjeta>

      {/* Vista previa con los datos del mes actual. */}
      <Tarjeta titulo={`Así quedaría ${nombreMes(mesActual()).toLowerCase()}`}>
        {/* Si no hay ingresos, lo indicamos. */}
        {vistaPrevia.ingresosTotales <= 0 ? (
          <Text style={estilosTexto.secundario}>Añade tus ingresos mensuales en la pestaña Plan para ver la vista previa.</Text>
        ) : (
          // Si hay ingresos, mostramos el desglose.
          <>
            {/* Ingresos. */}
            <FilaDato etiqueta="Ingresos del mes" valor={dinero(vistaPrevia.ingresosTotales)} color={colores.ingreso} />
            {/* Fijos. */}
            <FilaDato etiqueta="Gastos fijos" valor={dinero(vistaPrevia.gastosFijos)} color={colores.gasto} />
            {/* Base. */}
            <FilaDato etiqueta="Base del reparto" valor={dinero(vistaPrevia.baseReparto)} />
            {/* Separador. */}
            <View style={estilos.separador} />
            {/* Ahorro. */}
            <FilaDato etiqueta={`Ahorro (${borrador.ahorro} %)`} valor={dinero(vistaPrevia.objetivoAhorro)} color={colores.ahorro} />
            {/* Inversión. */}
            <FilaDato etiqueta={`Inversión (${borrador.inversion} %)`} valor={dinero(vistaPrevia.objetivoInversion)} color={colores.inversion} />
            {/* Capacidad de gasto del día a día. */}
            <FilaDato
              etiqueta="Para el día a día"
              valor={dinero(vistaPrevia.capacidadGastoVariable)}
              color={vistaPrevia.capacidadGastoVariable < 0 ? colores.gasto : colores.texto}
              destacado
            />
            {/* Aviso si los fijos no caben en la parte de gasto. */}
            {vistaPrevia.fijosSuperanPresupuesto ? (
              <Text style={[estilosTexto.secundario, { color: colores.gasto }]}>
                Tus gastos fijos superan la parte de gasto. Sube el porcentaje de gasto o revisa tus gastos fijos.
              </Text>
            ) : null}
          </>
        )}
      </Tarjeta>
    </Pantalla>
  );
}

// Estilos de la pantalla.
const estilos = StyleSheet.create({
  // Fila de plantilla.
  plantilla: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, paddingVertical: espacio.xs },
  // Opacidad al pulsar.
  pulsado: { opacity: 0.6 },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
  // Caja del indicador de suma.
  suma: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, padding: espacio.m, borderRadius: radio.m },
  // Fondo verde claro si la suma es 100.
  sumaValida: { backgroundColor: colores.primarioSuave },
  // Fondo naranja claro si no.
  sumaInvalida: { backgroundColor: colores.avisoSuave },
  // Línea separadora.
  separador: { height: 1, backgroundColor: colores.borde },
});
