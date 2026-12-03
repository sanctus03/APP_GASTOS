// =============================================================================
// FICHAS DE CUENTA
// -----------------------------------------------------------------------------
//   - FichaCuenta: un recuadro por cuenta con su icono, nombre, banco, saldo y
//     una barra con la parte del dinero total que tiene. Al tocarla se edita.
//   - FichaNuevaCuenta: recuadro con borde discontinuo para añadir una cuenta.
// Se colocan en una fila que se desliza de lado en la página de Inicio, así
// que todas tienen el mismo ancho (ANCHO_FICHA).
// =============================================================================

// Componentes básicos de React Native.
import { Pressable, Text, View, type ViewStyle } from 'react-native';

// Componentes compartidos.
import { BarraProgreso } from '@/compartido/componentes/Barras';
import { Icono } from '@/compartido/componentes/Icono';
// Formato de porcentajes e importes.
import { formatearPorcentaje, importeATexto } from '@/compartido/formato';
// Tema visual.
import { BRILLO_TECLA, crearEstilos, espacio, hueco, radio, REFLEJO_LENTE, sombraLente, sombraTecla, superficieCristal, tipografia, tuboGel, useTema } from '@/compartido/tema';
// Formato de dinero con la moneda elegida.
import { useMoneda } from '@/datos/useMoneda';
// Saber si una cuenta da intereses.
import { esRemunerada } from '@/features/cuentas/intereses';
// Información de cada tipo de cuenta (icono y nombre).
import { infoTipoCuenta } from '@/features/cuentas/tipos';
// Tipo de cada trozo del reparto.
import type { PorcionCuenta } from './calculos';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Ancho de cada ficha en píxeles (la fila deslizable lo usa para "encajar" las fichas).
export const ANCHO_FICHA = 176;

// -----------------------------------------------------------------------------
// FichaCuenta
// -----------------------------------------------------------------------------
// Propiedades de la ficha.
interface PropsFicha {
  porcion: PorcionCuenta; // La cuenta y su parte del total.
  onPress: () => void; // Acción al tocarla (abrir su formulario).
}

// Recuadro con la información de una cuenta.
export function FichaCuenta({ porcion, onPress }: PropsFicha) {
  // Colores y textos del modo actual.
  const { colores, texto, oscuro } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Separamos la cuenta y su proporción.
  const { cuenta, proporcion } = porcion;
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Información del tipo de cuenta (icono y nombre).
  const tipo = infoTipoCuenta(cuenta.tipo);
  // Subtítulo: tipo y banco (si lo hay) separados por un punto.
  const subtitulo = [tipo.etiqueta, cuenta.banco].filter(Boolean).join(' · ');
  // Etiqueta de rendimiento: la TAE en cuentas remuneradas o la rentabilidad esperada en las de inversión.
  const rendimiento = esRemunerada(cuenta)
    ? t('TAE {0} %', importeATexto(cuenta.tae as number)) // Cuenta remunerada.
    : cuenta.tipo === 'inversion' && cuenta.rentabilidadEsperada
      ? t('{0} % al año', importeATexto(cuenta.rentabilidadEsperada)) // Inversión con rentabilidad esperada.
      : null; // Sin etiqueta.

  // Dibujamos la ficha.
  return (
    // Recuadro pulsable.
    <Pressable
      onPress={onPress} // Abrir el formulario.
      accessibilityRole="button" // Es un botón.
      accessibilityLabel={`${cuenta.nombre}: ${dinero(cuenta.saldo)}`} // Lo que leen los lectores de pantalla.
      style={({ pressed }) => [estilos.ficha, pressed && estilos.pulsada]} // Estilo.
    >
      {/* Franja superior con el color de la cuenta. */}
      <View style={[estilos.franja, tuboGel(cuenta.color, oscuro) as ViewStyle]} />
      {/* Fila superior: icono a la izquierda y porcentaje a la derecha. */}
      <View style={estilos.filaSuperior}>
        {/* Círculo con el icono del tipo, en el color de la cuenta. */}
        <View style={[estilos.circulo, { backgroundColor: cuenta.color + '1F', borderColor: cuenta.color + '30', boxShadow: sombraLente(colores, cuenta.color) } as ViewStyle]}>
          {/* Icono del tipo de cuenta. */}
          <Icono nombre={tipo.icono} color={cuenta.color} tamano={20} />
        </View>
        {/* Porcentaje del dinero total. */}
        <Text style={[texto.secundario, estilos.porcentaje]}>{formatearPorcentaje(proporcion)}</Text>
      </View>
      {/* Nombre de la cuenta (una línea, con "..." si es largo). */}
      <Text style={estilos.nombre} numberOfLines={1}>
        {cuenta.nombre}
      </Text>
      {/* Tipo y banco. */}
      <Text style={[texto.secundario, estilos.subtitulo]} numberOfLines={1}>
        {subtitulo}
      </Text>
      {/* Saldo grande; en rojo si es negativo. */}
      <Text style={[estilos.saldo, cuenta.saldo < 0 && { color: colores.gasto }]} numberOfLines={1} adjustsFontSizeToFit>
        {dinero(cuenta.saldo)}
      </Text>
      {/* Etiqueta de rendimiento (si la hay); si no, un hueco del mismo alto para que las fichas igualen. */}
      {rendimiento ? (
        // Pastilla verde con icono.
        <View style={estilos.etiquetaRendimiento}>
          {/* Icono de crecimiento. */}
          <Icono nombre="trending-up" color={colores.ingreso} tamano={12} />
          {/* Texto. */}
          <Text style={estilos.textoRendimiento} numberOfLines={1}>
            {rendimiento}
            {cuenta.irpf ? t(' · IRPF') : ''}
          </Text>
        </View>
      ) : (
        <View style={estilos.huecoRendimiento} />
      )}
      {/* Barra con la parte del total, en el color de la cuenta. */}
      <BarraProgreso proporcion={proporcion} color={cuenta.color} alto={6} />
    </Pressable>
  );
}

// -----------------------------------------------------------------------------
// FichaNuevaCuenta
// -----------------------------------------------------------------------------
// Recuadro para añadir una cuenta nueva.
export function FichaNuevaCuenta({ onPress }: { onPress: () => void }) {
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Dibujamos la ficha.
  return (
    // Recuadro pulsable con borde discontinuo.
    <Pressable
      onPress={onPress} // Abrir el formulario de cuenta nueva.
      accessibilityRole="button" // Es un botón.
      accessibilityLabel={t('Añadir cuenta')} // Lo que leen los lectores de pantalla.
      style={({ pressed }) => [estilos.ficha, estilos.nueva, pressed && estilos.pulsada]} // Estilo.
    >
      {/* Círculo verde claro con un "+". */}
      <View style={[estilos.circulo, { backgroundColor: colores.primarioSuave, borderColor: colores.primario + '30', boxShadow: sombraLente(colores, colores.primario) } as ViewStyle]}>
        {/* Icono "+". */}
        <Icono nombre="add" color={colores.primario} tamano={24} />
      </View>
      {/* Texto. */}
      <Text style={[estilos.nombre, estilos.textoNueva, { color: colores.primario }]}>{t('Añadir cuenta')}</Text>
    </Pressable>
  );
}

// Estilos de las fichas (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Recuadro base con ancho fijo (todas iguales en la fila deslizable).
  ficha: {
    width: ANCHO_FICHA, // Ancho fijo.
    ...superficieCristal(c), // Lámina de cristal (relleno translúcido, canto, reflejo y sombra).
    borderRadius: radio.l, // Esquinas redondeadas.
    padding: espacio.l, // Relleno interior.
    paddingTop: espacio.l + 4, // Algo más arriba para dejar sitio a la franja de color.
    gap: espacio.xs, // Separación entre elementos.
    overflow: 'hidden', // Recorta la franja de color con las esquinas redondeadas.
  },
  // Franja de gel de color pegada arriba, de lado a lado.
  franja: { position: 'absolute', top: 0, left: 0, right: 0, height: 5 },
  // Al pulsar: se hunde (más pequeña y un poco más abajo).
  pulsada: { transform: [{ scale: 0.97 }, { translateY: 2 }] },
  // Fila del icono y el porcentaje.
  filaSuperior: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: espacio.xs },
  // Círculo del icono: una lente de cristal del color de la cuenta.
  circulo: { width: 40, height: 40, borderRadius: radio.total, borderWidth: 1, alignItems: 'center', justifyContent: 'center', backgroundImage: REFLEJO_LENTE },
  // Porcentaje del total, en negrita suave.
  porcentaje: { fontWeight: '700' },
  // Nombre de la cuenta en seminegrita.
  nombre: { fontSize: tipografia.normal, fontWeight: '700', color: c.texto },
  // Subtítulo (tipo y banco), algo más pequeño.
  subtitulo: { fontSize: tipografia.pequeno },
  // Saldo grande y en negrita.
  saldo: { fontSize: 21, fontWeight: '800', color: c.texto, marginTop: espacio.s, letterSpacing: -0.3 },
  // Pastilla de rendimiento: verde claro, ajustada a su contenido.
  etiquetaRendimiento: {
    flexDirection: 'row', // Icono y texto en fila.
    alignItems: 'center', // Centrados.
    alignSelf: 'flex-start', // Solo ocupa lo que necesita.
    gap: 4, // Separación.
    backgroundColor: c.ingresoSuave, // Verde muy suave.
    backgroundImage: BRILLO_TECLA, // Franja de luz arriba.
    boxShadow: sombraTecla(c, c.ingreso), // Pequeña tecla con canto verde.
    borderRadius: radio.total, // Forma de píldora.
    paddingVertical: 2, // Relleno vertical.
    paddingHorizontal: espacio.s, // Relleno horizontal.
    marginBottom: espacio.xs, // Separación con la barra.
    maxWidth: '100%', // Nunca más ancha que la ficha.
  },
  // Hueco del mismo alto que la pastilla (para cuentas sin rendimiento).
  huecoRendimiento: { height: 20, marginBottom: espacio.xs },
  // Texto de la pastilla de rendimiento.
  textoRendimiento: { color: c.ingreso, fontSize: 12, fontWeight: '700', flexShrink: 1 },
  // Ficha de "añadir": un hueco hundido en el cristal con borde discontinuo y el contenido centrado.
  nueva: {
    ...hueco(c), // Hundida (fondo, sombras).
    width: 132, // Más estrecha que una ficha normal.
    borderStyle: 'dashed', // Borde discontinuo.
    borderColor: c.primario, // Color principal.
    paddingTop: espacio.l, // Sin hueco extra arriba (esta ficha no tiene franja).
    backgroundImage: 'none', // Sin reflejo.
    alignItems: 'center', // Centrado en horizontal.
    justifyContent: 'center', // Y en vertical.
    gap: espacio.s, // Separación entre icono y texto.
  },
  // Texto "Añadir cuenta" centrado.
  textoNueva: { textAlign: 'center' },
}));
