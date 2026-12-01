// =============================================================================
// FICHAS DE CUENTA
// -----------------------------------------------------------------------------
//   - FichaCuenta: un recuadro por cuenta con su icono, nombre, banco, saldo y
//     una barra con la parte del dinero total que tiene. Al tocarla se edita.
//   - FichaNuevaCuenta: recuadro con borde discontinuo para añadir una cuenta.
// Se colocan en una cuadrícula de dos columnas en la página de Inicio.
// =============================================================================

// Componentes básicos de React Native.
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Componentes compartidos.
import { BarraProgreso } from '@/compartido/componentes/Barras';
import { Icono } from '@/compartido/componentes/Icono';
// Formato de porcentajes e importes.
import { formatearPorcentaje, importeATexto } from '@/compartido/formato';
// Tema visual.
import { colores, espacio, estilosTexto, radio } from '@/compartido/tema';
// Formato de dinero con la moneda elegida.
import { useMoneda } from '@/datos/useMoneda';
// Saber si una cuenta da intereses.
import { esRemunerada } from '@/features/cuentas/intereses';
// Información de cada tipo de cuenta (icono y nombre).
import { infoTipoCuenta } from '@/features/cuentas/tipos';
// Tipo de cada trozo del reparto.
import type { PorcionCuenta } from './calculos';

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
    ? `TAE ${importeATexto(cuenta.tae as number)} %` // Cuenta remunerada.
    : cuenta.tipo === 'inversion' && cuenta.rentabilidadEsperada
      ? `${importeATexto(cuenta.rentabilidadEsperada)} % al año` // Inversión con rentabilidad esperada.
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
      <View style={[estilos.franja, { backgroundColor: cuenta.color }]} />
      {/* Fila superior: icono a la izquierda y porcentaje a la derecha. */}
      <View style={estilos.filaSuperior}>
        {/* Círculo con el icono del tipo, en el color de la cuenta. */}
        <View style={[estilos.circulo, { backgroundColor: cuenta.color + '1F' }]}>
          {/* Icono del tipo de cuenta. */}
          <Icono nombre={tipo.icono} color={cuenta.color} tamano={20} />
        </View>
        {/* Porcentaje del dinero total. */}
        <Text style={estilosTexto.secundario}>{formatearPorcentaje(proporcion)}</Text>
      </View>
      {/* Nombre de la cuenta (una línea, con "..." si es largo). */}
      <Text style={estilos.nombre} numberOfLines={1}>
        {cuenta.nombre}
      </Text>
      {/* Tipo y banco. */}
      <Text style={estilosTexto.secundario} numberOfLines={1}>
        {subtitulo}
      </Text>
      {/* Etiqueta de rendimiento (si la hay). */}
      {rendimiento ? (
        // Pastilla verde con icono.
        <View style={estilos.etiquetaRendimiento}>
          {/* Icono de crecimiento. */}
          <Icono nombre="trending-up" color={colores.ingreso} tamano={12} />
          {/* Texto. */}
          <Text style={estilos.textoRendimiento}>{rendimiento}</Text>
        </View>
      ) : null}
      {/* Saldo grande; en rojo si es negativo. */}
      <Text style={[estilos.saldo, cuenta.saldo < 0 && { color: colores.gasto }]} numberOfLines={1} adjustsFontSizeToFit>
        {dinero(cuenta.saldo)}
      </Text>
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
  // Dibujamos la ficha.
  return (
    // Recuadro pulsable con borde discontinuo.
    <Pressable
      onPress={onPress} // Abrir el formulario de cuenta nueva.
      accessibilityRole="button" // Es un botón.
      accessibilityLabel="Añadir cuenta" // Lo que leen los lectores de pantalla.
      style={({ pressed }) => [estilos.ficha, estilos.nueva, pressed && estilos.pulsada]} // Estilo.
    >
      {/* Círculo verde claro con un "+". */}
      <View style={[estilos.circulo, { backgroundColor: colores.primarioSuave }]}>
        {/* Icono "+". */}
        <Icono nombre="add" color={colores.primario} tamano={24} />
      </View>
      {/* Texto. */}
      <Text style={[estilos.nombre, { color: colores.primario }]}>Añadir cuenta</Text>
    </Pressable>
  );
}

// Estilos de las fichas.
const estilos = StyleSheet.create({
  // Recuadro base: ocupa casi media fila para que quepan dos por fila.
  ficha: {
    flexBasis: '46%', // Algo menos de la mitad (el resto es la separación).
    flexGrow: 1, // Crece para rellenar la fila.
    backgroundColor: colores.tarjeta, // Fondo blanco.
    borderRadius: radio.l, // Esquinas redondeadas.
    borderWidth: 1, // Borde fino...
    borderColor: colores.borde, // ...gris claro.
    padding: espacio.l, // Relleno interior.
    paddingTop: espacio.l + 4, // Algo más arriba para dejar sitio a la franja de color.
    gap: espacio.xs, // Separación entre elementos.
    overflow: 'hidden', // Recorta la franja de color con las esquinas redondeadas.
  },
  // Franja de color pegada arriba, de lado a lado.
  franja: { position: 'absolute', top: 0, left: 0, right: 0, height: 5 },
  // Opacidad al pulsar.
  pulsada: { opacity: 0.7 },
  // Fila del icono y el porcentaje.
  filaSuperior: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: espacio.xs },
  // Círculo del icono.
  circulo: { width: 40, height: 40, borderRadius: radio.total, alignItems: 'center', justifyContent: 'center' },
  // Nombre de la cuenta en seminegrita.
  nombre: { fontSize: 15, fontWeight: '600', color: colores.texto },
  // Saldo grande y en negrita.
  saldo: { fontSize: 20, fontWeight: '800', color: colores.texto, marginTop: espacio.xs, marginBottom: espacio.xs },
  // Pastilla de rendimiento: verde claro, ajustada a su contenido.
  etiquetaRendimiento: {
    flexDirection: 'row', // Icono y texto en fila.
    alignItems: 'center', // Centrados.
    alignSelf: 'flex-start', // Solo ocupa lo que necesita.
    gap: 4, // Separación.
    backgroundColor: '#E8F5EC', // Verde muy claro.
    borderRadius: radio.total, // Forma de píldora.
    paddingVertical: 2, // Relleno vertical.
    paddingHorizontal: espacio.s, // Relleno horizontal.
    marginTop: 2, // Separación con el subtítulo.
  },
  // Texto de la pastilla de rendimiento.
  textoRendimiento: { color: colores.ingreso, fontSize: 12, fontWeight: '700' },
  // Ficha de "añadir": borde discontinuo verde, sin fondo y con el contenido centrado.
  nueva: {
    borderStyle: 'dashed', // Borde discontinuo.
    borderColor: colores.primario, // Verde.
    paddingTop: espacio.l, // Sin hueco extra arriba (esta ficha no tiene franja).
    backgroundColor: 'transparent', // Sin fondo.
    alignItems: 'center', // Centrado en horizontal.
    justifyContent: 'center', // Y en vertical.
    minHeight: 110, // Alto mínimo (si comparte fila, se iguala con la ficha de al lado).
    gap: espacio.s, // Separación entre icono y texto.
  },
});
