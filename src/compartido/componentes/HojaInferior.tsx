// =============================================================================
// HOJA INFERIOR DE CRISTAL (VENTANA QUE SUBE DESDE ABAJO)
// -----------------------------------------------------------------------------
// Ventana al estilo del iPhone que sube desde el borde de abajo, con el resto
// de la pantalla oscurecido y desenfocado. Es una lámina de cristal esmerilado
// con un "asa" arriba. La cabecera tiene:
//   - "Cancelar", un título y "Hecho" (si se pasa onAceptar): para las ruedas
//     de fecha y de periodo.
//   - Solo el título y una "X" para cerrar (si no hay onAceptar): para menús,
//     como el de "¿Qué quieres apuntar?".
// Al abrirse, el fondo se funde y la hoja sube con una curva suave (sin
// animación si está activado "Reducir movimiento"). Deja libre la barra de
// inicio del iPhone (la rayita de abajo).
// =============================================================================

// ReactNode es el tipo de "cualquier cosa que se puede dibujar".
import type { ReactNode } from 'react';
// Componentes básicos de React Native.
import { Modal, Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
// Márgenes que el móvil reserva abajo (la barra de inicio del iPhone).
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Tema visual.
import { anchoMaximo, BRILLO_TECLA, crearEstilos, desenfoque, espacio, radio, reflejoCristal, sombraCristal, sombraTecla, tipografia, useTema } from '../tema';
// ¿Hay que reducir el movimiento?
import { useMovimientoReducido } from '../efectos/efectos';
// Botón reutilizable.
import { Boton } from './Boton';
// Icono para la "X" de cerrar.
import { Icono } from './Icono';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Propiedades de la hoja.
interface Props {
  visible: boolean; // ¿Se ve la hoja?
  titulo: string; // Título del centro.
  onCerrar: () => void; // Al pulsar "Cancelar", la "X" o tocar fuera.
  onAceptar?: () => void; // Al pulsar "Hecho" (si no se pasa, la hoja es un menú con "X").
  children: ReactNode; // Contenido de la hoja.
}

// Componente HojaInferior.
export function HojaInferior({ visible, titulo, onCerrar, onAceptar, children }: Props) {
  // Ventana transparente (las animaciones las hacemos nosotros); el botón "atrás" de Android la cierra.
  return (
    <Modal visible={visible} transparent animationType={Platform.OS === 'web' ? 'none' : 'slide'} onRequestClose={onCerrar}>
      {/* El contenido solo existe mientras se ve (así empieza siempre de nuevo). */}
      {visible ? (
        <ContenidoHoja titulo={titulo} onCerrar={onCerrar} onAceptar={onAceptar}>
          {children}
        </ContenidoHoja>
      ) : null}
    </Modal>
  );
}

// Contenido de la hoja: fondo oscuro y la hoja con su cabecera.
function ContenidoHoja({ titulo, onCerrar, onAceptar, children }: Omit<Props, 'visible'>) {
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Margen de abajo del móvil (barra de inicio).
  const margenes = useSafeAreaInsets();
  // ¿Sin animaciones?
  const reducido = useMovimientoReducido();
  // En la web se animan con CSS (en el móvil, el Modal ya sube solo).
  const animar = Platform.OS === 'web' && !reducido;
  // Dibujamos la hoja.
  return (
    <View style={estilos.pantalla}>
      {/* Fondo oscurecido y desenfocado: al tocarlo se cierra sin cambiar nada. */}
      <Pressable
        style={[estilos.fondo, desenfoque(colores, 6) as ViewStyle, animar && estilosWeb.fundido]} // Velo.
        onPress={onCerrar} // Cierra.
        accessibilityLabel={t('Cerrar sin cambiar')} // Texto leído.
      />
      {/* Hoja de cristal (deja libre la barra de inicio del iPhone). */}
      <View
        style={[
          estilos.hoja, // Forma y cristal.
          desenfoque(colores, 30) as ViewStyle, // Desenfoque de lo de detrás.
          { paddingBottom: espacio.l + margenes.bottom, boxShadow: sombraCristal(colores, 3) } as ViewStyle, // Hueco abajo y sombra.
          animar && estilosWeb.subida, // Sube desde abajo.
        ]}
        accessibilityViewIsModal // Los lectores de pantalla solo leen la hoja.
      >
        {/* Asa: rayita de arriba (indica que es una hoja). */}
        <View style={estilos.asa} />
        {/* Cabecera. */}
        {onAceptar ? (
          // Con "Hecho": Cancelar · título · Hecho.
          <View style={estilos.cabecera}>
            <Boton titulo={t('Cancelar')} variante="texto" compacto onPress={onCerrar} />
            <Text style={estilos.titulo} numberOfLines={1}>
              {titulo}
            </Text>
            <Boton titulo={t('Hecho')} variante="texto" compacto onPress={onAceptar} />
          </View>
        ) : (
          // Menú: título a la izquierda y "X" a la derecha.
          <View style={estilos.cabecera}>
            <Text style={[estilos.titulo, estilos.tituloIzquierda]} numberOfLines={1}>
              {titulo}
            </Text>
            <Pressable
              onPress={onCerrar} // Cierra.
              accessibilityRole="button" // Es un botón.
              accessibilityLabel={t('Cerrar')} // Texto leído.
              hitSlop={10} // Zona táctil ampliada.
              style={({ pressed }) => [estilos.cerrar, pressed && estilos.cerrarPulsado]} // Estilo.
            >
              {/* Icono de la X. */}
              <Icono nombre="close" tamano={18} color={colores.textoSecundario} />
            </Pressable>
          </View>
        )}
        {/* Contenido. */}
        {children}
      </View>
    </View>
  );
}

// Estilos de la hoja (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Ocupa toda la pantalla y coloca la hoja abajo.
  pantalla: { flex: 1, justifyContent: 'flex-end' },
  // Velo semitransparente detrás de la hoja.
  fondo: { ...StyleSheet.absoluteFill, backgroundColor: c.velo },
  // Hoja de cristal con las esquinas de arriba muy redondeadas.
  hoja: {
    backgroundColor: c.cristalBarra, // Cristal.
    backgroundImage: reflejoCristal(c), // Reflejos del cristal.
    borderWidth: 1, // Canto...
    borderBottomWidth: 0, // ...salvo abajo...
    borderColor: c.cristalBorde, // ...luminoso.
    borderTopLeftRadius: radio.l + 6, // Esquina de arriba a la izquierda.
    borderTopRightRadius: radio.l + 6, // Esquina de arriba a la derecha.
    paddingTop: espacio.s, // Relleno de arriba.
    paddingHorizontal: espacio.l, // Relleno de los lados.
    gap: espacio.m, // Separación entre partes.
    width: '100%', // Todo el ancho...
    maxWidth: anchoMaximo, // ...hasta un máximo (tablets y ordenador).
    alignSelf: 'center', // Centrada.
  },
  // Asa de arriba.
  asa: { width: 38, height: 5, borderRadius: radio.total, backgroundColor: c.textoSecundario, opacity: 0.35, alignSelf: 'center' },
  // Cabecera con los botones a los lados y el título en medio.
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espacio.s, minHeight: 36 },
  // Título de la hoja.
  titulo: { flex: 1, textAlign: 'center', fontSize: tipografia.subtitulo, fontWeight: '800', color: c.texto },
  // Título de los menús: a la izquierda y más grande.
  tituloIzquierda: { textAlign: 'left', fontSize: tipografia.titulo, letterSpacing: -0.4 },
  // Botón redondo de la X.
  cerrar: {
    width: 32, // Ancho.
    height: 32, // Alto.
    borderRadius: radio.total, // Redondo.
    alignItems: 'center', // Centrado.
    justifyContent: 'center', // Centrado.
    backgroundColor: c.cristal, // Cristal.
    backgroundImage: BRILLO_TECLA, // Franja de luz arriba.
    borderWidth: 1, // Canto...
    borderColor: c.cristalBorde, // ...luminoso.
    boxShadow: sombraTecla(c, c.textoSecundario), // Tecla de cristal en relieve.
  },
  // X pulsada: se hunde.
  cerrarPulsado: { transform: [{ scale: 0.9 }, { translateY: 1 }], boxShadow: sombraTecla(c, c.textoSecundario, true) },
}));

// Animaciones CSS de la web (las hace el navegador sin JavaScript).
const estilosWeb = StyleSheet.create({
  // El velo aparece fundiéndose.
  fundido: {
    animationKeyframes: [{ '0%': { opacity: 0 }, '100%': { opacity: 1 } }], // De invisible a visible.
    animationDuration: '220ms', // Rápido.
    animationTimingFunction: 'ease-out', // Frena al final.
  } as ViewStyle,
  // La hoja sube desde abajo.
  subida: {
    animationKeyframes: [{ '0%': { transform: 'translateY(100%)' }, '100%': { transform: 'translateY(0)' } }], // De fuera a su sitio.
    animationDuration: '380ms', // Algo más lenta que el velo.
    animationTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)', // Arranca rápido y frena suave.
  } as ViewStyle,
});
