// =============================================================================
// CONFIGURACIÓN DEL REPARTO (GASTO, AHORRO, INVERSIÓN Y SECCIONES PROPIAS)
// -----------------------------------------------------------------------------
// Bloque de la página de Configuración donde el usuario decide qué parte de
// sus ingresos va a cada destino. Contiene:
//   1. Plantillas rápidas (repartos típicos con un toque).
//   2. Personalización: cada sección en % o en euros, añadir secciones propias
//      (por ejemplo "Viajes") y borrarlas. La suma debe ser 100 %.
//   3. Sobre qué se aplican los porcentajes (todos los ingresos o lo que queda
//      tras los gastos fijos).
//   4. Vista previa con los datos del mes actual.
// Los cambios se preparan en un "borrador" y se guardan con "Guardar reparto".
// =============================================================================

// useState guarda el borrador del reparto mientras se edita.
import { useState } from 'react';
// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { BarraSegmentada } from '@/compartido/componentes/Barras';
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
import { FilaDato, Separador } from '@/compartido/componentes/Listas';
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Fechas.
import { hoyTexto, mesActual, nombreMes } from '@/compartido/fechas';
// Formato de porcentajes y símbolo de la moneda.
import { porcentajeATexto, simboloMoneda } from '@/compartido/formato';
// Tema visual.
import { crearEstilos, espacio, radio, useTema } from '@/compartido/tema';
// Crear identificadores.
import { crearId } from '@/compartido/utilidades';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Cálculo del resumen del mes (para la vista previa y para pasar de euros a %).
import { calcularResumenMes } from '@/features/resumen/capacidad';
// Color de cada sección.
import { colorSeccion } from './aspecto';
// Cálculos del reparto.
import { aplicarPlantilla, completarConGasto, crearSeccion, esRepartoValido, repartosIguales, sumaReparto } from './calculos';
// Fila de cada sección.
import { FilaSeccion } from './FilaSeccion';
// Plantillas rápidas.
import { TarjetaPlantillas } from './TarjetaPlantillas';
// Tipos.
import type { BaseReparto, Reparto, SeccionReparto } from './tipos';

// Componente ConfiguracionReparto.
export function ConfiguracionReparto() {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Datos del almacén.
  const reparto = useAlmacen((estado) => estado.reparto); // Reparto guardado.
  const baseReparto = useAlmacen((estado) => estado.baseReparto); // Base guardada.
  const movimientos = useAlmacen((estado) => estado.movimientos); // Movimientos.
  const recurrentes = useAlmacen((estado) => estado.recurrentes); // Ingresos y fijos.
  const cambiarReparto = useAlmacen((estado) => estado.cambiarReparto); // Acción guardar reparto.
  const cambiarBaseReparto = useAlmacen((estado) => estado.cambiarBaseReparto); // Acción cambiar base.
  const moneda = useAlmacen((estado) => estado.moneda); // Moneda elegida.
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Cambios sin guardar: null mientras el usuario no toque nada.
  const [cambios, setCambios] = useState<Reparto | null>(null);
  // Borrador: las secciones que se muestran (los cambios si los hay; si no, las guardadas).
  const borrador = cambios ?? reparto;

  // Suma actual del borrador.
  const suma = sumaReparto(borrador);
  // ¿Suma exactamente 100?
  const valido = esRepartoValido(borrador);
  // ¿Hay cambios sin guardar?
  const cambiado = !repartosIguales(borrador, reparto);
  // Vista previa: cálculo del mes actual con el borrador (aunque no esté guardado).
  const vistaPrevia = calcularResumenMes({ movimientos, recurrentes, reparto: borrador, baseReparto }, mesActual(), hoyTexto());
  // Base del reparto de este mes (para pasar de euros a porcentaje).
  const base = vistaPrevia.baseReparto;

  // Cambia una sección del borrador.
  function cambiarSeccion(nueva: SeccionReparto) {
    // Sustituimos la sección con el mismo id.
    setCambios(borrador.map((s) => (s.id === nueva.id ? nueva : s)));
  }
  // Añade una sección propia al final.
  function anadirSeccion() {
    // Nueva sección con 0 % (el usuario le pone nombre y porcentaje).
    setCambios([...borrador, crearSeccion(borrador, crearId())]);
  }
  // Borra una sección propia.
  function eliminarSeccion(id: string) {
    // Quitamos la sección de la lista.
    setCambios(borrador.filter((s) => s.id !== id));
  }
  // Guarda el borrador como reparto definitivo.
  function guardar() {
    // Ponemos un nombre a las secciones que se quedaron sin él.
    const limpio = borrador.map((s) => ({ ...s, nombre: s.nombre.trim() || 'Sin nombre' }));
    // Guardamos en el almacén.
    cambiarReparto(limpio);
    // Ya no hay cambios pendientes.
    setCambios(null);
  }

  // Dibujamos el bloque.
  return (
    <>
      {/* 1. Plantillas rápidas. */}
      <TarjetaPlantillas borrador={borrador} onAplicar={(plantilla) => setCambios(aplicarPlantilla(borrador, plantilla))} />

      {/* 2. Personalización de las secciones. */}
      <Tarjeta titulo="Personaliza tu reparto" icono="options-outline">
        {/* Explicación. */}
        <Text style={texto.secundario}>
          {base > 0
            ? `Escribe cada parte en % o en ${simboloMoneda(moneda)}. Las cantidades se calculan sobre ${dinero(base)}, la base del reparto de este mes.`
            : 'Escribe cada parte en %. Para escribirla en euros, añade antes tus ingresos en la pestaña Plan.'}
        </Text>
        {/* Barra con todas las secciones. */}
        <BarraSegmentada segmentos={borrador.map((s) => ({ valor: s.porcentaje, color: colorSeccion(s, colores) }))} />
        {/* Una fila por sección. */}
        {borrador.map((seccion) => (
          <FilaSeccion
            key={seccion.id} // Clave única.
            seccion={seccion} // Sección.
            base={base} // Base para los euros.
            onCambiar={cambiarSeccion} // Al cambiarla.
            onEliminar={seccion.personalizada ? () => eliminarSeccion(seccion.id) : undefined} // Solo las propias se borran.
          />
        ))}
        {/* Botón para añadir una sección propia. */}
        <Boton titulo="Añadir sección" icono="add-circle-outline" variante="secundario" onPress={anadirSeccion} />
        {/* Indicador de la suma: verde si es 100, naranja si no. */}
        <View style={[estilos.suma, valido ? estilos.sumaValida : estilos.sumaInvalida]}>
          {/* Icono según el estado. */}
          <Icono nombre={valido ? 'checkmark-circle' : 'alert-circle'} color={valido ? colores.ingreso : colores.aviso} />
          {/* Texto según el estado. */}
          <Text style={[texto.normal, estilos.flexible]}>
            {valido
              ? 'Total: 100 %. ¡Perfecto!' // Suma correcta.
              : suma > 100
                ? `Total: ${porcentajeATexto(suma)}. Te sobran ${porcentajeATexto(suma - 100)}.` // Se pasa.
                : `Total: ${porcentajeATexto(suma)}. Te falta asignar ${porcentajeATexto(100 - suma)}.`}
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
        <Boton titulo={cambiado ? 'Guardar reparto' : 'Reparto guardado'} icono="save-outline" deshabilitado={!valido || !cambiado} onPress={guardar} />
        {/* Si hay cambios, opción de descartarlos. */}
        {cambiado ? <Boton titulo="Descartar cambios" variante="texto" onPress={() => setCambios(null)} /> : null}
      </Tarjeta>

      {/* 3. Elección de la base del reparto (se guarda al momento). */}
      <Tarjeta titulo="¿Sobre qué se aplican los porcentajes?" icono="calculator-outline">
        {/* Selector con las dos opciones. */}
        <SelectorOpciones<BaseReparto>
          opciones={[
            { valor: 'ingresos', etiqueta: 'Todos mis ingresos' }, // Base = ingresos.
            { valor: 'tras-fijos', etiqueta: 'Lo que queda tras los gastos fijos' }, // Base = ingresos − fijos.
          ]}
          valor={baseReparto}
          onCambiar={cambiarBaseReparto}
        />
        {/* Explicación de la opción elegida. */}
        <Text style={texto.secundario}>
          {baseReparto === 'ingresos'
            ? 'Los porcentajes se calculan sobre todo lo que ingresas. Tus gastos fijos se pagan con la parte de gasto y lo que sobra es para el día a día.'
            : 'Primero se apartan los gastos fijos y los porcentajes se aplican a lo que queda. Toda la parte de gasto es para el día a día.'}
        </Text>
      </Tarjeta>

      {/* 4. Vista previa con los datos del mes actual. */}
      <Tarjeta titulo={`Así quedaría ${nombreMes(mesActual()).toLowerCase()}`} icono="eye-outline">
        {/* Si no hay ingresos, lo indicamos. */}
        {vistaPrevia.ingresosTotales <= 0 ? (
          <Text style={texto.secundario}>Añade tus ingresos mensuales en la pestaña Plan para ver la vista previa.</Text>
        ) : (
          // Si hay ingresos, mostramos el desglose.
          <>
            {/* Ingresos. */}
            <FilaDato etiqueta="Ingresos del mes" valor={dinero(vistaPrevia.ingresosTotales)} color={colores.ingreso} />
            {/* Fijos. */}
            <FilaDato etiqueta="Gastos fijos" valor={`−${dinero(vistaPrevia.gastosFijos)}`} color={colores.gasto} />
            {/* Base. */}
            <FilaDato etiqueta="Base del reparto" valor={dinero(vistaPrevia.baseReparto)} />
            {/* Separador. */}
            <Separador />
            {/* Una fila por sección (salvo la de gasto, que se explica con el día a día). */}
            {borrador
              .filter((s) => s.id !== 'gasto')
              .map((s) => (
                <FilaDato
                  key={s.id} // Clave única.
                  punto={colorSeccion(s, colores)} // Puntito de color.
                  etiqueta={`${s.nombre || 'Sin nombre'} (${porcentajeATexto(s.porcentaje)})`} // Nombre y porcentaje.
                  valor={dinero(vistaPrevia.objetivosPorSeccion.find((o) => o.id === s.id)?.importe ?? 0)} // Dinero.
                />
              ))}
            {/* Capacidad de gasto del día a día. */}
            <FilaDato
              etiqueta="Para el día a día"
              valor={dinero(vistaPrevia.capacidadGastoVariable)}
              color={vistaPrevia.capacidadGastoVariable < 0 ? colores.gasto : colores.texto}
              destacado
            />
            {/* Aviso si los fijos no caben en la parte de gasto. */}
            {vistaPrevia.fijosSuperanPresupuesto ? (
              <Text style={[texto.secundario, { color: colores.gasto }]}>
                Tus gastos fijos superan la parte de gasto. Sube el porcentaje de gasto o revisa tus gastos fijos.
              </Text>
            ) : null}
          </>
        )}
      </Tarjeta>
    </>
  );
}

// Estilos del componente (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
  // Caja del indicador de suma.
  suma: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, padding: espacio.m, borderRadius: radio.m },
  // Fondo verde suave si la suma es 100.
  sumaValida: { backgroundColor: c.ingresoSuave },
  // Fondo naranja suave si no.
  sumaInvalida: { backgroundColor: c.avisoSuave },
}));
