// =============================================================================
// TARJETA DEL DINERO TOTAL (CABECERA DE INICIO)
// -----------------------------------------------------------------------------
// Bloque grande de color verde que abre la página de Inicio. Muestra:
//   - El dinero total sumando todas las cuentas.
//   - En cuántas cuentas está repartido (y si alguna está en negativo).
//   - Los intereses ganados este mes por las cuentas remuneradas.
//   - Unos recuadros ("pastillas") con el dinero por tipo de cuenta (corriente, ahorro...).
// =============================================================================

// Componentes básicos de React Native.
import { StyleSheet, Text, View } from 'react-native';

// Componente de icono.
import { Icono } from '@/compartido/componentes/Icono';
// Tema visual.
import { colores, espacio, radio, tipografia } from '@/compartido/tema';
// Formato de dinero con la moneda elegida.
import { useMoneda } from '@/datos/useMoneda';
// Cálculos de cuentas: total y total por tipo.
import { saldoPorTipo, saldoTotal } from '@/features/cuentas/calculos';
// Tipo Cuenta e información de cada tipo de cuenta.
import { infoTipoCuenta, type Cuenta } from '@/features/cuentas/tipos';
// Suma de las cuentas en negativo.
import { dineroNegativo } from './calculos';

// Propiedades: la lista de cuentas del usuario y los intereses cobrados este mes.
interface Props {
  cuentas: Cuenta[]; // Cuentas a sumar.
  interesesMes: number; // Intereses de las cuentas remuneradas cobrados este mes.
}

// Componente TarjetaTotal.
export function TarjetaTotal({ cuentas, interesesMes }: Props) {
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Dinero total (suma de todos los saldos, incluidos los negativos).
  const total = saldoTotal(cuentas);
  // Parte en negativo (por ejemplo, una tarjeta de crédito). Es 0 o un número negativo.
  const negativo = dineroNegativo(cuentas);
  // Dinero agrupado por tipo de cuenta.
  const porTipo = saldoPorTipo(cuentas);

  // Texto pequeño bajo la cifra según el número de cuentas.
  const detalle =
    cuentas.length === 0
      ? 'Aún no has añadido ninguna cuenta' // Sin cuentas.
      : cuentas.length === 1
        ? 'En 1 cuenta' // Una sola cuenta.
        : `Repartido en ${cuentas.length} cuentas`; // Varias cuentas.

  // Dibujamos la tarjeta.
  return (
    <View style={estilos.tarjeta}>
      {/* Círculos decorativos semitransparentes en la esquina (solo adorno). */}
      <View style={[estilos.burbuja, estilos.burbujaGrande]} />
      <View style={[estilos.burbuja, estilos.burbujaPequena]} />

      {/* Fila superior: icono de cartera y etiqueta. */}
      <View style={estilos.cabecera}>
        {/* Círculo con el icono. */}
        <View style={estilos.circuloIcono}>
          {/* Icono de cartera en blanco. */}
          <Icono nombre="wallet" color={colores.blanco} tamano={18} />
        </View>
        {/* Etiqueta. */}
        <Text style={estilos.etiqueta}>Dinero total</Text>
      </View>

      {/* Cifra grande del total. numberOfLines evita que salte de línea. */}
      <Text style={estilos.total} numberOfLines={1} adjustsFontSizeToFit>
        {dinero(total)}
      </Text>

      {/* Detalle: en cuántas cuentas está repartido. */}
      <Text style={estilos.detalle}>{detalle}</Text>

      {/* Intereses cobrados este mes (si hay cuentas remuneradas). */}
      {interesesMes > 0 ? (
        // Fila con icono y texto.
        <View style={estilos.aviso}>
          {/* Icono de brillo. */}
          <Icono nombre="sparkles" color={colores.blanco} tamano={16} />
          {/* Texto. */}
          <Text style={estilos.textoAviso}>+{dinero(interesesMes)} de intereses este mes</Text>
        </View>
      ) : null}

      {/* Aviso si alguna cuenta está en negativo. */}
      {negativo < 0 ? (
        // Fila con icono de aviso y texto.
        <View style={estilos.aviso}>
          {/* Icono de alerta. */}
          <Icono nombre="alert-circle" color={colores.blanco} tamano={16} />
          {/* Texto del aviso. */}
          <Text style={estilos.textoAviso}>Incluye {dinero(negativo)} de cuentas en negativo</Text>
        </View>
      ) : null}

      {/* Pastillas con el dinero por tipo de cuenta (solo si hay cuentas). */}
      {porTipo.length > 0 ? (
        // Contenedor que coloca las pastillas en filas.
        <View style={estilos.pastillas}>
          {/* Una pastilla por tipo de cuenta. */}
          {porTipo.map((grupo) => (
            // Pastilla: arriba el icono y el nombre del tipo; debajo, el importe.
            <View key={grupo.tipo} style={estilos.pastilla}>
              {/* Fila con el icono y el nombre del tipo. */}
              <View style={estilos.filaPastilla}>
                {/* Icono del tipo de cuenta. */}
                <Icono nombre={infoTipoCuenta(grupo.tipo).icono} color={BLANCO_SUAVE} tamano={14} />
                {/* Nombre del tipo. */}
                <Text style={estilos.tipoPastilla}>{infoTipoCuenta(grupo.tipo).etiqueta}</Text>
              </View>
              {/* Importe del tipo, en negrita. */}
              <Text style={estilos.importePastilla} numberOfLines={1}>
                {dinero(grupo.total)}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

// Blanco con transparencia, para textos y fondos secundarios sobre el verde.
const BLANCO_SUAVE = 'rgba(255, 255, 255, 0.78)';
// Blanco muy transparente, para los fondos de las pastillas y los adornos.
const BLANCO_FONDO = 'rgba(255, 255, 255, 0.16)';

// Estilos del componente.
const estilos = StyleSheet.create({
  // Tarjeta verde con esquinas redondeadas; overflow oculta los adornos que se salen.
  tarjeta: {
    backgroundColor: colores.primario, // Fondo verde de la marca.
    borderRadius: radio.l + 4, // Esquinas algo más redondeadas que una tarjeta normal.
    padding: espacio.xl, // Relleno interior generoso.
    gap: espacio.s, // Separación entre elementos.
    overflow: 'hidden', // Recorta los círculos decorativos.
  },
  // Base de los círculos decorativos: redondos, blancos transparentes y colocados a mano.
  burbuja: { position: 'absolute', borderRadius: radio.total, backgroundColor: BLANCO_FONDO },
  // Círculo grande arriba a la derecha.
  burbujaGrande: { width: 180, height: 180, top: -70, right: -50 },
  // Círculo pequeño a su izquierda, sin tapar la cifra.
  burbujaPequena: { width: 70, height: 70, top: -25, right: 110, opacity: 0.6 },
  // Fila del icono y la etiqueta.
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  // Círculo detrás del icono.
  circuloIcono: {
    width: 32, // Ancho.
    height: 32, // Alto.
    borderRadius: radio.total, // Redondo.
    backgroundColor: BLANCO_FONDO, // Blanco transparente.
    alignItems: 'center', // Icono centrado en horizontal.
    justifyContent: 'center', // Y en vertical.
  },
  // Etiqueta "Dinero total".
  etiqueta: { color: BLANCO_SUAVE, fontSize: tipografia.normal, fontWeight: '600' },
  // Cifra del total: muy grande, blanca y en negrita.
  total: { color: colores.blanco, fontSize: 40, fontWeight: '800', marginTop: espacio.xs },
  // Texto de detalle bajo la cifra.
  detalle: { color: BLANCO_SUAVE, fontSize: tipografia.normal },
  // Fila del aviso de cuentas en negativo.
  aviso: { flexDirection: 'row', alignItems: 'center', gap: espacio.xs },
  // Texto del aviso.
  textoAviso: { color: colores.blanco, fontSize: tipografia.pequeno },
  // Contenedor de pastillas: en fila y saltando de línea si no caben.
  pastillas: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s, marginTop: espacio.s },
  // Cada pastilla: casi media fila (caben dos por fila), con fondo blanco transparente.
  pastilla: {
    flexBasis: '46%', // Algo menos de la mitad (el resto es la separación).
    flexGrow: 1, // Crece para rellenar la fila.
    backgroundColor: BLANCO_FONDO, // Fondo blanco transparente.
    borderRadius: radio.m, // Esquinas redondeadas.
    paddingVertical: espacio.s, // Relleno arriba y abajo.
    paddingHorizontal: espacio.m, // Relleno a los lados.
    gap: 2, // Separación entre el nombre y el importe.
  },
  // Fila del icono y el nombre del tipo.
  filaPastilla: { flexDirection: 'row', alignItems: 'center', gap: espacio.xs },
  // Nombre del tipo, pequeño y en blanco suave.
  tipoPastilla: { color: BLANCO_SUAVE, fontSize: tipografia.pequeno },
  // Importe del tipo, en blanco y negrita.
  importePastilla: { color: colores.blanco, fontSize: tipografia.normal, fontWeight: '700' },
});
